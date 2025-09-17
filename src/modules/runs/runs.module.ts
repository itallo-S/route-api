import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MulterModule } from '@nestjs/platform-express';
import { Run, RunSchema } from './schemas/run.schema';
import { RunsController } from './runs.controller';
import { RunsService } from './runs.service';
import { S3Service } from '../../common/services/s3.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Run.name, schema: RunSchema }]),
    MulterModule.register({
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
    }),
  ],
  controllers: [RunsController],
  providers: [RunsService, S3Service],
})
export class RunsModule {}
