import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class MultipartDebugInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    console.log('=== MULTIPART DEBUG INTERCEPTOR ===');
    console.log('Content-Type:', request.headers['content-type']);
    console.log('Request body keys:', Object.keys(request.body || {}));
    console.log('Request body:', request.body);
    console.log('Request files:', request.files);
    console.log('Request file:', request.file);
    console.log('=== END MULTIPART DEBUG ===');
    
    return next.handle();
  }
}
