import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import * as multer from 'multer';

@Injectable()
export class KotlinMultipartInterceptor implements NestInterceptor {
  private multerInstance = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
  });

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    return new Promise((resolve, reject) => {
      // Use any() to handle all fields, then process them
      this.multerInstance.any()(request, response, (err: any) => {
        if (err) {
          reject(err);
          return;
        }

        // Process the files array to separate text fields from actual files
        const files = request.files || [];
        const textFields: any = {};
        const actualFiles: any[] = [];

        files.forEach((file: any) => {
          
          if (file.fieldname === 'RUN_DATA') {
            // RUN_DATA is a text field, store it in body
            const runDataString = file.buffer.toString('utf8');
            textFields.RUN_DATA = runDataString;
          } else if (file.fieldname === 'MAP_PICTURE') {
            // MAP_PICTURE is an actual file
            actualFiles.push(file);
          } else {
            // Handle any other fields that might be text
            if (file.mimetype === 'text/plain' || !file.mimetype || file.mimetype === 'application/octet-stream') {
              const fieldValue = file.buffer.toString('utf8');
              textFields[file.fieldname] = fieldValue;
            } else {
              actualFiles.push(file);
            }
          }
        });

        // Set the processed data
        request.body = { ...request.body, ...textFields };
        request.files = actualFiles;

        resolve(next.handle());
      });
    });
  }
}
