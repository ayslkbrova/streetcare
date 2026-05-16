import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { getRepository } from 'typeorm';
import { UserEntity } from '../database/entities/user.entity';
import { ProfileEntity } from '../database/entities/profile.entity';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import * as bcrypt from 'bcrypt';
import * as jwt from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor() {}

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const { email, password, confirmPassword, firstName, lastName } = registerDto;

    // Validate passwords match
    if (password !== confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    // Check if user already exists
    const existingUser = await UserEntity.findOne({ where: { email } });
    if (existingUser) {
      throw new BadRequestException('Email already registered');
    }

    // Create user
    const user = new UserEntity();
    user.email = email;
    user.password = password; // Will be hashed by BeforeInsert hook
    await user.save();

    // Create profile
    const profile = new ProfileEntity();
    profile.user_id = user.id;
    profile.firstName = firstName || '';
    profile.lastName = lastName || '';
    await profile.save();

    // Generate token
    const token = this.generateToken(user.id, user.email);

    return {
      id: user.id,
      email: user.email,
      token,
      profile: {
        firstName: profile.firstName,
        lastName: profile.lastName,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const { email, password } = loginDto;

    // Find user
    const user = await UserEntity.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Get profile
    const profile = await ProfileEntity.findOne({ where: { user_id: user.id } });

    // Generate token
    const token = this.generateToken(user.id, user.email);

    return {
      id: user.id,
      email: user.email,
      token,
      profile: {
        firstName: profile?.firstName || '',
        lastName: profile?.lastName || '',
      },
    };
  }

  private generateToken(userId: number, email: string): string {
    const payload = { userId, email };
    // Note: In production, use @nestjs/jwt with proper configuration
    // For now, create a simple JWT-like token
    return Buffer.from(JSON.stringify(payload)).toString('base64');
  }

  async verifyToken(token: string): Promise<any> {
    try {
      const decoded = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
      return decoded;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
