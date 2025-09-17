import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly s3: AWS.S3;
  private readonly bucketName: string;

  constructor(private configService: ConfigService) {
    this.bucketName = this.configService.get<string>('S3_BUCKET_NAME', 'route-images');
    
    this.s3 = new AWS.S3({
      endpoint: this.configService.get<string>('S3_ENDPOINT', 'http://localhost:4566'),
      accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID', 'test'),
      secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY', 'test'),
      region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
      s3ForcePathStyle: true, // Required for LocalStack
      signatureVersion: 'v4'
    });

    this.initializeBucket();
  }

  private async initializeBucket(): Promise<void> {
    try {
      // Check if bucket exists
      await this.s3.headBucket({ Bucket: this.bucketName }).promise();
      this.logger.log(`S3 bucket '${this.bucketName}' already exists`);
    } catch (error) {
      if (error.statusCode === 404) {
        // Bucket doesn't exist, create it
        try {
          await this.s3.createBucket({ Bucket: this.bucketName }).promise();
          this.logger.log(`S3 bucket '${this.bucketName}' created successfully`);
        } catch (createError) {
          this.logger.error('Error creating S3 bucket:', createError);
        }
      } else {
        this.logger.error('Error checking S3 bucket:', error);
      }
    }

    // Configure CORS for the bucket
    await this.configureCORS();
  }

  private async configureCORS(): Promise<void> {
    try {
      const corsConfiguration = {
        Bucket: this.bucketName,
        CORSConfiguration: {
          CORSRules: [
            {
              AllowedHeaders: ['*'],
              AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
              AllowedOrigins: ['*'], // Allow all origins for development
              ExposeHeaders: ['ETag', 'x-amz-request-id'],
              MaxAgeSeconds: 3000
            }
          ]
        }
      };

      await this.s3.putBucketCors(corsConfiguration).promise();
      this.logger.log(`CORS configured for bucket '${this.bucketName}'`);
    } catch (error) {
      this.logger.error('Error configuring CORS:', error);
    }
  }

  async uploadImage(file: Express.Multer.File, userId: string): Promise<{ url: string; key: string }> {
    try {
      const fileExtension = file.originalname.split('.').pop();
      const fileName = `runs/${userId}/${uuidv4()}.${fileExtension}`;
      
      const uploadParams: AWS.S3.PutObjectRequest = {
        Bucket: this.bucketName,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read'
      };

      const result = await this.s3.upload(uploadParams).promise();
      
      // For Android emulator, use 10.0.2.2 instead of localhost
      // This allows the Android emulator to access the host machine's LocalStack
      const publicUrl = result.Location.replace('localhost', '10.0.2.2');
      
      this.logger.log(`Image uploaded: ${publicUrl}`);
      this.logger.log(`Original URL: ${result.Location}`);
      
      return {
        url: publicUrl,
        key: fileName
      };
    } catch (error) {
      this.logger.error('Error uploading to S3:', error);
      throw new Error('Failed to upload image');
    }
  }

  async deleteImage(imageKey: string): Promise<void> {
    try {
      const deleteParams: AWS.S3.DeleteObjectRequest = {
        Bucket: this.bucketName,
        Key: imageKey
      };

      await this.s3.deleteObject(deleteParams).promise();
      this.logger.log(`Image deleted: ${imageKey}`);
    } catch (error) {
      this.logger.error('Error deleting from S3:', error);
      throw new Error('Failed to delete image');
    }
  }

  extractKeyFromUrl(url: string): string {
    // Extract the key from S3 URL
    // URL format: http://localhost:4566/bucket-name/key
    const urlParts = url.split('/');
    return urlParts.slice(3).join('/'); // Remove protocol, host, and bucket name
  }
}
