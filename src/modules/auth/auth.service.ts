import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto, RefreshTokenDto, LoginResponseDto, AccessTokenResponseDto } from '../../common/dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && await bcrypt.compare(password, user.password)) {
      const { password, ...result } = user.toObject();
      return result;
    }
    return null;
  }

  async register(registerDto: RegisterDto): Promise<void> {
    const { email, password } = registerDto;

    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException({
        error: 'CONFLICT',
        message: 'User already exists'
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    await this.usersService.create(email, hashedPassword);
  }

  async login(loginDto: LoginDto): Promise<LoginResponseDto> {
    const { email, password } = loginDto;

    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid credentials'
      });
    }

    // Generate tokens
    const payload = { userId: user._id, email: user.email };
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '1h')
    });

    const refreshToken = this.jwtService.sign(
      { userId: user._id },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d')
      }
    );

    // Store refresh token
    await this.usersService.addRefreshToken(user._id, refreshToken);

    // Calculate expiration timestamp
    const decoded = this.jwtService.decode(accessToken) as any;
    const accessTokenExpirationTimestamp = decoded.exp * 1000; // Convert to milliseconds

    return {
      accessToken,
      refreshToken,
      accessTokenExpirationTimestamp,
      userId: user._id
    };
  }

  async refreshAccessToken(refreshTokenDto: RefreshTokenDto): Promise<AccessTokenResponseDto> {
    const { refreshToken, userId } = refreshTokenDto;

    // Verify refresh token exists
    const hasToken = await this.usersService.hasRefreshToken(userId, refreshToken);
    if (!hasToken) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid refresh token'
      });
    }

    // Generate new access token
    const payload = { userId };
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '1h')
    });

    // Calculate expiration timestamp
    const decoded = this.jwtService.decode(accessToken) as any;
    const expirationTimestamp = decoded.exp * 1000; // Convert to milliseconds

    return {
      accessToken,
      expirationTimestamp
    };
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    await this.usersService.removeRefreshToken(userId, refreshToken);
  }
}
