import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;
}

export class RefreshTokenDto {
  @IsString()
  refreshToken: string;

  @IsString()
  userId: string;
}

export class LoginResponseDto {
  accessToken: string;
  refreshToken: string;
  accessTokenExpirationTimestamp: number;
  userId: string;
}

export class AccessTokenResponseDto {
  accessToken: string;
  expirationTimestamp: number;
}
