import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DataSource, IsNull } from 'typeorm';
import { NotificationEntity, NotificationType } from '../database/entities/notification.entity';
import { InjuredAnimalEntity } from '../database/entities/injured.animal.entity';
import { LostFoundEntity } from '../database/entities/lost.found.entity';
import { NotificationsQueryDto } from './dto/notifications-query.dto';

type NotificationInsert = Pick<
  NotificationEntity,
  'user_id' | 'type' | 'target_type' | 'target_id' | 'data'
>;

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly dataSource: DataSource) {}

  async notifyNearbyInjured(animal: InjuredAnimalEntity): Promise<void> {
    if (!animal.location_point) return;
    try {
      await this.dataSource.query(
        `WITH report AS (
           SELECT ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography AS location
         )
         INSERT INTO notifications (user_id, type, target_type, target_id, data)
         SELECT recipient.id, $4, 'injured', $5,
           jsonb_build_object(
             'title', $6::text,
             'distanceMeters', ST_Distance(recipient.notify_location, report.location),
             'urgencyLevel', $7::text
           )
         FROM users recipient
         CROSS JOIN report
         WHERE recipient.notify_enabled = true
           AND recipient.is_blocked = false
           AND recipient.notify_location IS NOT NULL
           AND recipient.id <> $1
           AND ST_DWithin(recipient.notify_location, report.location, recipient.notify_radius_m)`,
        [
          animal.user_id,
          animal.location_point.coordinates[0],
          animal.location_point.coordinates[1],
          NotificationType.NEARBY_INJURED,
          animal.id,
          animal.animal_name || animal.condition,
          animal.urgency_level,
        ],
      );
    } catch (error) {
      this.logFailure('nearby injured notification insert failed', error);
    }
  }

  async notifyNearbyLostFound(item: LostFoundEntity): Promise<void> {
    if (!item.location_point) return;
    try {
      await this.dataSource.query(
        `WITH report AS (
           SELECT ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography AS location
         )
         INSERT INTO notifications (user_id, type, target_type, target_id, data)
         SELECT recipient.id, $4, 'lostFound', $5,
           jsonb_build_object(
             'title', COALESCE($6::text, $7::text),
             'kind', $8::text,
             'distanceMeters', ST_Distance(recipient.notify_location, report.location)
           )
         FROM users recipient
         CROSS JOIN report
         WHERE recipient.notify_enabled = true
           AND recipient.is_blocked = false
           AND recipient.notify_location IS NOT NULL
           AND recipient.id <> $1
           AND ST_DWithin(recipient.notify_location, report.location, recipient.notify_radius_m)`,
        [
          item.user_id,
          item.location_point.coordinates[0],
          item.location_point.coordinates[1],
          NotificationType.NEARBY_LOST_FOUND,
          item.id,
          item.pet_name,
          item.description,
          item.status,
        ],
      );
    } catch (error) {
      this.logFailure('nearby lost/found notification insert failed', error);
    }
  }

  async notifyShelterStatus(
    userId: number,
    shelterId: number,
    name: string,
    approved: boolean,
    reason: string | null,
  ): Promise<void> {
    await this.insertBestEffort({
      user_id: userId,
      type: approved ? NotificationType.SHELTER_APPROVED : NotificationType.SHELTER_REJECTED,
      target_type: 'shelter',
      target_id: shelterId,
      data: { name, reason },
    }, 'shelter status notification insert failed');
  }

  async notifyContentRemoved(
    userId: number,
    type: string,
    id: number,
    contentType: string,
    title: string,
    reason: string,
  ): Promise<void> {
    await this.insertBestEffort({
      user_id: userId,
      type: NotificationType.CONTENT_REMOVED,
      target_type: type,
      target_id: id,
      data: { contentType, title, reason },
    }, 'content removal notification insert failed');
  }

  async list(userId: number, query: NotificationsQueryDto) {
    const { page, limit } = this.pagination(query);
    const repository = this.dataSource.getRepository(NotificationEntity);
    const [items, total, unread] = await Promise.all([
      repository.find({
        where: { user_id: userId },
        order: { created_at: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      repository.countBy({ user_id: userId }),
      repository.countBy({ user_id: userId, read_at: IsNull() }),
    ]);
    return {
      items: items.map((item) => this.toResponse(item)),
      total,
      unread,
      page,
      limit,
    };
  }

  async unreadCount(userId: number): Promise<{ count: number }> {
    const count = await this.dataSource.getRepository(NotificationEntity)
      .countBy({ user_id: userId, read_at: IsNull() });
    return { count };
  }

  async markRead(userId: number, id: number) {
    const result = await this.dataSource.getRepository(NotificationEntity)
      .createQueryBuilder()
      .update()
      .set({ read_at: () => 'now()' })
      .where('id = :id AND user_id = :userId', { id, userId })
      .andWhere('read_at IS NULL')
      .execute();
    if (result.affected === 0) {
      const exists = await this.dataSource.getRepository(NotificationEntity).exist({ where: { id, user_id: userId } });
      if (!exists) throw new NotFoundException('Notification not found');
    }
    return { message: 'Notification marked as read' };
  }

  async markAllRead(userId: number) {
    await this.dataSource.getRepository(NotificationEntity)
      .createQueryBuilder()
      .update()
      .set({ read_at: () => 'now()' })
      .where('user_id = :userId AND read_at IS NULL', { userId })
      .execute();
    return { message: 'Notifications marked as read' };
  }

  private async insertBestEffort(
    notification: NotificationInsert,
    message: string,
  ): Promise<void> {
    try {
      await this.dataSource.query(
        `INSERT INTO notifications (user_id, type, target_type, target_id, data)
         VALUES ($1, $2, $3, $4, $5::jsonb)`,
        [
          notification.user_id,
          notification.type,
          notification.target_type,
          notification.target_id,
          notification.data === null ? null : JSON.stringify(notification.data),
        ],
      );
    } catch (error) {
      this.logFailure(message, error);
    }
  }

  private pagination(query: NotificationsQueryDto) {
    const parse = (value: string | undefined, fallback: number, name: string) => {
      if (value === undefined) return fallback;
      const parsed = Number(value);
      if (!Number.isSafeInteger(parsed) || parsed < 1) {
        throw new BadRequestException(`${name} must be a positive integer`);
      }
      return parsed;
    };
    const page = parse(query.page, 1, 'page');
    const limit = parse(query.limit, 20, 'limit');
    if (limit > 100) throw new BadRequestException('limit cannot exceed 100');
    return { page, limit };
  }

  private toResponse(item: NotificationEntity) {
    return {
      id: item.id,
      type: item.type,
      targetType: item.target_type,
      targetId: item.target_id,
      data: item.data,
      readAt: item.read_at,
      createdAt: item.created_at,
    };
  }

  private logFailure(message: string, error: unknown) {
    this.logger.error(message, error instanceof Error ? error.stack : String(error));
  }
}
