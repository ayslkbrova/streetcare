import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager, EntityTarget, SelectQueryBuilder } from 'typeorm';
import { AdminActionEntity } from '../database/entities/admin-action.entity';
import { InjuredAnimalEntity } from '../database/entities/injured.animal.entity';
import { LostFoundEntity } from '../database/entities/lost.found.entity';
import { PostEntity } from '../database/entities/post.entity';
import { ShelterEntity } from '../database/entities/shelter.entity';
import { UserEntity, UserRole } from '../database/entities/user.entity';
import { InjuredAnimalStatus } from '../shared/enums/injured.animal.status.enum';
import { ShelterStatus } from '../shared/enums/shelter.status.enum';
import { DeleteContentDto, UpdateShelterStatusDto, UpdateUserAdminDto } from './dto/admin-mutations.dto';
import { AdminContentQueryDto, AdminSheltersQueryDto, AdminUsersQueryDto, PaginationQueryDto } from './dto/admin-queries.dto';
import { NotificationsService } from '../notifications/notifications.service';

type Page = { page: number; limit: number };
type ContentType = AdminContentQueryDto['type'];

@Injectable()
export class AdminService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getStats() {
    const [users, blockedUsers, injuredActive, injuredResolved, lostFoundOpen, lostFoundResolved,
      sheltersPending, sheltersApproved, sheltersRejected, posts] = await Promise.all([
      this.dataSource.getRepository(UserEntity).count(),
      this.dataSource.getRepository(UserEntity).countBy({ is_blocked: true }),
      this.dataSource.getRepository(InjuredAnimalEntity).countBy({ status: InjuredAnimalStatus.ACTIVE }),
      this.dataSource.getRepository(InjuredAnimalEntity).countBy({ status: InjuredAnimalStatus.RESOLVED }),
      this.dataSource.getRepository(LostFoundEntity).countBy({ is_resolved: false }),
      this.dataSource.getRepository(LostFoundEntity).countBy({ is_resolved: true }),
      this.dataSource.getRepository(ShelterEntity).countBy({ status: ShelterStatus.PENDING }),
      this.dataSource.getRepository(ShelterEntity).countBy({ status: ShelterStatus.APPROVED }),
      this.dataSource.getRepository(ShelterEntity).countBy({ status: ShelterStatus.REJECTED }),
      this.dataSource.getRepository(PostEntity).count(),
    ]);
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [newInjured, newLostFound, newShelters, newPosts] = await Promise.all([
      this.countCreatedSince(InjuredAnimalEntity, since),
      this.countCreatedSince(LostFoundEntity, since),
      this.countCreatedSince(ShelterEntity, since),
      this.countCreatedSince(PostEntity, since),
    ]);

    return {
      users,
      blockedUsers,
      injured: { active: injuredActive, resolved: injuredResolved },
      lostFound: { open: lostFoundOpen, resolved: lostFoundResolved },
      shelters: { pending: sheltersPending, approved: sheltersApproved, rejected: sheltersRejected },
      posts,
      newItemsLast7Days: newInjured + newLostFound + newShelters + newPosts,
    };
  }

  async getShelters(query: AdminSheltersQueryDto) {
    const { page, limit } = this.pagination(query);
    const builder = this.dataSource.getRepository(ShelterEntity).createQueryBuilder('shelter')
      .leftJoinAndSelect('shelter.user', 'user')
      .leftJoinAndSelect('user.profile', 'profile')
      .addSelect('ST_Y(shelter.location_point::geometry)', 'latitude')
      .addSelect('ST_X(shelter.location_point::geometry)', 'longitude')
      .orderBy('shelter.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    if (query.status) builder.andWhere('shelter.status = :status', { status: query.status });
    const [{ entities, raw }, total] = await Promise.all([
      builder.getRawAndEntities(),
      builder.getCount(),
    ]);
    return {
      items: entities.map((shelter, index) => ({
        id: shelter.id,
        title: shelter.title,
        type: shelter.type,
        address: shelter.address,
        latitude: raw[index]?.latitude == null ? null : Number(raw[index].latitude),
        longitude: raw[index]?.longitude == null ? null : Number(raw[index].longitude),
        status: shelter.status,
        rejectionReason: shelter.rejection_reason,
        author: this.userName(shelter.user),
        email: shelter.user?.email ?? '',
        createdAt: shelter.created_at,
      })),
      total,
      page,
      limit,
    };
  }

  async updateShelterStatus(adminId: number, id: number, dto: UpdateShelterStatusDto) {
    if (dto.status === 'rejected' && !dto.reason?.trim()) {
      throw new BadRequestException('A rejection reason is required');
    }
    const updated = await this.dataSource.transaction(async (manager) => {
      const shelters = manager.getRepository(ShelterEntity);
      const shelter = await shelters.findOneBy({ id });
      if (!shelter) throw new NotFoundException('Shelter not found');
      shelter.status = dto.status === 'approved' ? ShelterStatus.APPROVED : ShelterStatus.REJECTED;
      shelter.rejection_reason = dto.status === 'rejected' ? dto.reason!.trim() : null;
      await shelters.save(shelter);
      await this.recordAction(manager, adminId, 'update_status', 'shelter', id, {
        status: dto.status,
        reason: shelter.rejection_reason,
      });
      return {
        id: shelter.id,
        status: shelter.status,
        rejectionReason: shelter.rejection_reason,
        userId: shelter.user_id,
        name: shelter.title,
      };
    });
    await this.notificationsService.notifyShelterStatus(
      updated.userId,
      updated.id,
      updated.name,
      dto.status === 'approved',
      updated.rejectionReason,
    );
    return {
      id: updated.id,
      status: updated.status,
      rejectionReason: updated.rejectionReason,
    };
  }

  async getContent(query: AdminContentQueryDto) {
    const { page, limit } = this.pagination(query);
    const search = query.search?.trim();
    const builder = this.contentQuery(query.type);
    if (search) {
      builder.andWhere(
        `(${this.contentTitleExpression(query.type)} ILIKE :search OR profile.firstName ILIKE :search OR profile.lastName ILIKE :search OR user.email ILIKE :search)`,
        { search: `%${search}%` },
      );
    }
    builder.orderBy('item.created_at', 'DESC').skip((page - 1) * limit).take(limit);
    const [entities, total] = await Promise.all([builder.getMany(), builder.getCount()]);
    return {
      items: entities.map((entity) => this.toContentItem(query.type, entity)),
      total,
      page,
      limit,
    };
  }

  async deleteContent(adminId: number, rawType: string, id: number, dto: DeleteContentDto) {
    const type = this.parseContentType(rawType);
    if (!dto.reason?.trim()) throw new BadRequestException('A deletion reason is required');
    const removed = await this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(this.contentEntity(type));
      const item = await repository.findOneBy({ id } as never);
      if (!item) throw new NotFoundException('Content not found');
      const ownerId = item.user_id;
      const title = this.contentItemTitle(type, item);
      await repository.remove(item);
      await this.recordAction(manager, adminId, 'delete', type, id, { reason: dto.reason.trim() });
      return { ownerId, title };
    });
    await this.notificationsService.notifyContentRemoved(
      removed.ownerId,
      type,
      id,
      type,
      removed.title,
      dto.reason.trim(),
    );
    return { message: 'Content deleted successfully' };
  }

  async getUsers(query: AdminUsersQueryDto) {
    const { page, limit } = this.pagination(query);
    const builder = this.dataSource.getRepository(UserEntity).createQueryBuilder('user')
      .leftJoinAndSelect('user.profile', 'profile')
      .orderBy('user.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    if (query.search?.trim()) {
      builder.andWhere(
        '(user.email ILIKE :search OR profile.firstName ILIKE :search OR profile.lastName ILIKE :search)',
        { search: `%${query.search.trim()}%` },
      );
    }
    const [users, total] = await builder.getManyAndCount();
    const ids = users.map((user) => user.id);
    const counts = await Promise.all([
      this.itemCounts(InjuredAnimalEntity, ids),
      this.itemCounts(LostFoundEntity, ids),
      this.itemCounts(PostEntity, ids),
      this.itemCounts(ShelterEntity, ids),
    ]);
    const itemCounts = new Map<number, number>();
    for (const result of counts) {
      for (const [userId, count] of result) itemCounts.set(userId, (itemCounts.get(userId) ?? 0) + count);
    }
    return {
      items: users.map((user) => ({
        id: user.id,
        email: user.email,
        name: this.userName(user),
        role: user.role,
        isBlocked: user.is_blocked,
        createdAt: user.created_at,
        itemsCount: itemCounts.get(user.id) ?? 0,
      })),
      total,
      page,
      limit,
    };
  }

  async updateUser(adminId: number, id: number, dto: UpdateUserAdminDto) {
    if (dto.role === undefined && dto.isBlocked === undefined) {
      throw new BadRequestException('At least one field is required');
    }
    if (adminId === id && (dto.role === UserRole.USER || dto.isBlocked === true)) {
      throw new BadRequestException('You cannot block or demote yourself');
    }
    return this.dataSource.transaction(async (manager) => {
      const users = manager.getRepository(UserEntity);
      const user = await users.findOneBy({ id });
      if (!user) throw new NotFoundException('User not found');
      if (dto.role !== undefined) user.role = dto.role;
      if (dto.isBlocked !== undefined) user.is_blocked = dto.isBlocked;
      await users.save(user);
      await this.recordAction(manager, adminId, 'update_user', 'user', id, {
        role: dto.role,
        isBlocked: dto.isBlocked,
      });
      return { id: user.id, role: user.role, isBlocked: user.is_blocked };
    });
  }

  async getActions(query: PaginationQueryDto) {
    const { page, limit } = this.pagination(query);
    const repository = this.dataSource.getRepository(AdminActionEntity);
    const [actions, total] = await repository.createQueryBuilder('action')
      .leftJoinAndSelect('action.admin', 'admin')
      .leftJoinAndSelect('admin.profile', 'profile')
      .orderBy('action.created_at', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    return {
      items: actions.map((action) => ({
        id: action.id,
        adminId: action.admin_id,
        adminName: action.admin ? this.userName(action.admin) : null,
        action: action.action,
        targetType: action.target_type,
        targetId: action.target_id,
        details: action.details,
        createdAt: action.created_at,
      })),
      total,
      page,
      limit,
    };
  }

  private pagination(query: PaginationQueryDto): Page {
    const parse = (value: string | undefined, fallback: number, name: string) => {
      if (value === undefined) return fallback;
      const parsed = Number(value);
      if (!Number.isSafeInteger(parsed) || parsed < 1) throw new BadRequestException(`${name} must be a positive integer`);
      return parsed;
    };
    const page = parse(query.page, 1, 'page');
    const limit = parse(query.limit, 20, 'limit');
    if (limit > 100) throw new BadRequestException('limit cannot exceed 100');
    return { page, limit };
  }

  private async countCreatedSince<T extends { created_at: Date }>(
    target: EntityTarget<T>,
    since: Date,
  ): Promise<number> {
    return this.dataSource.getRepository(target).createQueryBuilder('item')
      .where('item.created_at >= :since', { since })
      .getCount();
  }

  private async itemCounts<T extends { user_id: number }>(
    target: EntityTarget<T>,
    ids: number[],
  ): Promise<Map<number, number>> {
    if (!ids.length) return new Map();
    const rows = await this.dataSource.getRepository(target).createQueryBuilder('item')
      .select('item.user_id', 'userId')
      .addSelect('COUNT(*)', 'count')
      .where('item.user_id IN (:...ids)', { ids })
      .groupBy('item.user_id')
      .getRawMany<{ userId: number; count: string }>();
    return new Map(rows.map((row) => [Number(row.userId), Number(row.count)]));
  }

  private contentQuery(type: ContentType): SelectQueryBuilder<InjuredAnimalEntity | LostFoundEntity | PostEntity | ShelterEntity> {
    const entity = this.contentEntity(type);
    const alias = 'item';
    const builder = this.dataSource.getRepository(entity).createQueryBuilder(alias) as SelectQueryBuilder<
      InjuredAnimalEntity | LostFoundEntity | PostEntity | ShelterEntity
    >;
    builder.leftJoinAndSelect(`${alias}.user`, 'user')
      .leftJoinAndSelect('user.profile', 'profile');
    builder.addSelect(this.contentTitleExpression(type), 'title_search');
    return builder;
  }

  private contentTitleExpression(type: ContentType): string {
    if (type === 'injured') return 'COALESCE(item.animal_name, item.condition)';
    if (type === 'lostFound') return 'COALESCE(item.pet_name, item.description)';
    return 'item.title';
  }

  private contentHref(type: ContentType, id: number): string {
    if (type === 'injured') return `/dashboard/injured/${id}`;
    if (type === 'lostFound') return `/dashboard/lost-found/${id}`;
    if (type === 'shelter') return `/dashboard/shelters/${id}`;
    return `/dashboard/my-posts/${id}`;
  }

  private contentItemTitle(
    type: ContentType,
    entity: InjuredAnimalEntity | LostFoundEntity | PostEntity | ShelterEntity,
  ): string {
    if (type === 'injured') {
      const item = entity as InjuredAnimalEntity;
      return item.animal_name || item.condition;
    }
    if (type === 'lostFound') {
      const item = entity as LostFoundEntity;
      return item.pet_name || item.description;
    }
    return (entity as PostEntity | ShelterEntity).title;
  }

  private toContentItem(
    type: ContentType,
    entity: InjuredAnimalEntity | LostFoundEntity | PostEntity | ShelterEntity,
  ) {
    if (type === 'injured') {
      const item = entity as InjuredAnimalEntity;
      return {
        id: item.id,
        type,
        title: item.animal_name || item.condition,
        imageUrl: item.image_url,
        status: item.status,
        createdAt: item.created_at,
        author: this.userName(item.user),
        email: item.user?.email ?? '',
        href: this.contentHref(type, item.id),
        location: item.location,
      };
    }
    if (type === 'lostFound') {
      const item = entity as LostFoundEntity;
      return {
        id: item.id,
        type,
        title: item.pet_name || item.description,
        imageUrl: item.image_url,
        status: item.is_resolved ? 'resolved' : item.status,
        createdAt: item.created_at,
        author: this.userName(item.user),
        email: item.user?.email ?? '',
        href: this.contentHref(type, item.id),
        location: item.location,
      };
    }
    if (type === 'post') {
      const item = entity as PostEntity;
      return {
        id: item.id,
        type,
        title: item.title,
        imageUrl: item.image_url,
        status: item.status,
        createdAt: item.created_at,
        author: this.userName(item.user),
        email: item.user?.email ?? '',
        href: this.contentHref(type, item.id),
        location: item.location,
      };
    }
    const item = entity as ShelterEntity;
    return {
      id: item.id,
      type,
      title: item.title,
      imageUrl: null,
      status: item.status,
      createdAt: item.created_at,
      author: this.userName(item.user),
      email: item.user?.email ?? '',
      href: this.contentHref(type, item.id),
      location: item.address,
    };
  }

  private parseContentType(type: string): ContentType {
    if (['injured', 'lostFound', 'post', 'shelter'].includes(type)) return type as ContentType;
    throw new BadRequestException('Invalid content type');
  }

  private contentEntity(type: ContentType): EntityTarget<InjuredAnimalEntity | LostFoundEntity | PostEntity | ShelterEntity> {
    switch (type) {
      case 'injured': return InjuredAnimalEntity;
      case 'lostFound': return LostFoundEntity;
      case 'post': return PostEntity;
      case 'shelter': return ShelterEntity;
    }
  }

  private userName(user: UserEntity): string {
    return [user.profile?.firstName, user.profile?.lastName].filter(Boolean).join(' ').trim() || user.email;
  }

  private async recordAction(
    manager: EntityManager,
    adminId: number,
    action: string,
    targetType: string,
    targetId: number,
    details: Record<string, unknown>,
  ) {
    const audit = manager.create(AdminActionEntity, {
      admin_id: adminId,
      action,
      target_type: targetType,
      target_id: targetId,
      details,
    });
    await manager.save(audit);
  }
}
