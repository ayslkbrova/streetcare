import { BadRequestException, ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserEntity } from '../database/entities/user.entity';
import { ProfileEntity } from '../database/entities/profile.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { JwtPayload } from './jwt-payload';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly dataSource: DataSource,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const exists = await UserEntity.exists({ where: { email: dto.email } });
    if (exists) {
      throw new ConflictException('Email already registered');
    }

    // Transaction: either both user and profile are created, or neither is
    const { user, profile } = await this.dataSource.transaction(async (manager) => {
      const user = manager.create(UserEntity, { email: dto.email, password: dto.password });
      await manager.save(user); // password hashed in @BeforeInsert

      const profile = manager.create(ProfileEntity, {
        user_id: user.id,
        firstName: dto.firstName?.trim() ?? '',
        lastName: dto.lastName?.trim() ?? '',
      });
      await manager.save(profile);
      return { user, profile };
    });

    return this.buildResponse(user, profile);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    // password has select:false, so ask for it explicitly
    const user = await UserEntity.findOne({
      where: { email: dto.email },
      select: { id: true, email: true, password: true, role: true, is_blocked: true },
    });

    if (user?.is_blocked) throw new ForbiddenException('Account is blocked');

    // Same message for "no user" and "wrong password" — don't reveal which emails exist
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const profile = await ProfileEntity.findOne({ where: { user_id: user.id } });
    return this.buildResponse(user, profile);
  }

  private async buildResponse(user: UserEntity, profile: ProfileEntity | null): Promise<AuthResponseDto> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role };
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      token: await this.jwtService.signAsync(payload),
      profile: {
        firstName: profile?.firstName ?? '',
        lastName: profile?.lastName ?? '',
      },
    };
  }
}
