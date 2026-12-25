import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { LoginCommand, LoginResponse } from './interfaces/login.interface.js';
import {
  RegisterCommand,
  RegisterResponse,
} from './interfaces/register.interface.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

const salt = 10;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async login(command: LoginCommand): Promise<LoginResponse> {
    try {
      const { username, password } = command;
      const user = await this.findOne(username);

      const isCorrectPassword = await bcrypt.compare(
        password,
        user?.password || '',
      );

      if (!user || !isCorrectPassword) {
        throw new UnauthorizedException('Wrong username or password');
      }

      const accessToken = await this.signJwtToken(user);

      return { accessToken };
    } catch (error) {
      throw error;
    }
  }

  async register(command: RegisterCommand): Promise<RegisterResponse> {
    try {
      const { username, password } = command;

      const existedUser = await this.findOne(username);

      if (existedUser) {
        throw new ConflictException('User already exists');
      }
      const passwordHash = await bcrypt.hash(password, salt);

      const user = await this.users.save({ username, password: passwordHash });

      const accessToken = await this.signJwtToken(user);

      return { accessToken };
    } catch (error) {
      throw error;
    }
  }

  async findOne(username: string) {
    return await this.users.findOneBy({ username });
  }

  async signJwtToken(user: User) {
    return await this.jwt.signAsync({
      sub: user.id,
    });
  }
}
