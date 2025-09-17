import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class ApiKeyGuard {
  constructor(private configService: ConfigService) {}

  canActivate(context: any): boolean {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];
    
    if (!apiKey) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'API key is required'
      });
    }

    const validApiKey = this.configService.get<string>('API_KEY');
    if (apiKey !== validApiKey) {
      throw new UnauthorizedException({
        error: 'UNAUTHORIZED',
        message: 'Invalid API key'
      });
    }

    return true;
  }
}
