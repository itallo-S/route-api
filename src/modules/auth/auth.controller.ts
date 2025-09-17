import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, RefreshTokenDto, LoginResponseDto, AccessTokenResponseDto } from '../../common/dto/auth.dto';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { AuthGuard } from '@nestjs/passport';

@Controller()
@UseGuards(ApiKeyGuard)
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<LoginResponseDto> {
    return this.authService.login(loginDto);
  }

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<void> {
    return this.authService.register(registerDto);
  }

  @Post('accessToken')
  async refreshAccessToken(@Body() refreshTokenDto: RefreshTokenDto): Promise<AccessTokenResponseDto> {
    return this.authService.refreshAccessToken(refreshTokenDto);
  }

  @Get('logout')
  async logoutInfo(): Promise<{ message: string; method: string }> {
    return {
      message: 'Logout endpoint requires POST method with refreshToken in body',
      method: 'POST'
    };
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  async logout(@Request() req: any, @Body() body: { refreshToken: string }): Promise<void> {
    return this.authService.logout(req.user._id, body.refreshToken);
  }
}
