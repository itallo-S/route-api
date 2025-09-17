import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Run, RunDocument } from './schemas/run.schema';
import { S3Service } from '../../common/services/s3.service';
import { CreateRunDto, RunResponseDto } from '../../common/dto/run.dto';

@Injectable()
export class RunsService {
  constructor(
    @InjectModel(Run.name) private runModel: Model<RunDocument>,
    private s3Service: S3Service,
  ) {}

  async findAll(userId: string): Promise<RunResponseDto[]> {
    const runs = await this.runModel
      .find({ userId })
      .sort({ dateTimeUtc: -1 })
      .lean()
      .exec();

    return runs.map(run => {
        console.log('Run map:', run.mapPictureUrl);
        return {
            id: run.id,
            dateTimeUtc: run.dateTimeUtc,
            durationMillis: run.durationMillis,
            distanceMeters: run.distanceMeters,
            lat: run.lat,
            long: run.long,
            avgSpeedKmh: run.avgSpeedKmh,
            maxSpeedKmh: run.maxSpeedKmh,
            totalElevationMeters: run.totalElevationMeters,
            mapPictureUrl: run.mapPictureUrl,
          }
    });
  }

  async create(
    createRunDto: CreateRunDto,
    userId: string,
    mapPicture?: Express.Multer.File,
  ): Promise<RunResponseDto> {
    // Check if run with this ID already exists
    const existingRun = await this.runModel.findOne({ id: createRunDto.id }).exec();
    if (existingRun) {
      throw new ConflictException({
        error: 'CONFLICT',
        message: 'Run with this ID already exists'
      });
    }

    let mapPictureUrl: string | null = null;

    // Upload image to S3 if provided
    if (mapPicture) {
      try {
        const uploadResult = await this.s3Service.uploadImage(mapPicture, userId);
        mapPictureUrl = uploadResult.url;
      } catch (error) {
        throw new Error('Failed to upload image');
      }
    }

    // Convert epochMillis to ISO string
    const dateTimeUtc = new Date(createRunDto.epochMillis).toISOString();

    // Create run
    const run = new this.runModel({
      ...createRunDto,
      userId,
      dateTimeUtc,
      mapPictureUrl,
    });

    const savedRun = await run.save();

    return {
      id: savedRun.id,
      dateTimeUtc: savedRun.dateTimeUtc,
      durationMillis: savedRun.durationMillis,
      distanceMeters: savedRun.distanceMeters,
      lat: savedRun.lat,
      long: savedRun.long,
      avgSpeedKmh: savedRun.avgSpeedKmh,
      maxSpeedKmh: savedRun.maxSpeedKmh,
      totalElevationMeters: savedRun.totalElevationMeters,
      mapPictureUrl: savedRun.mapPictureUrl,
    };
  }

  async remove(id: string, userId: string): Promise<void> {
    // Find run
    const run = await this.runModel.findOne({ id, userId }).exec();
    if (!run) {
      throw new NotFoundException({
        error: 'NOT_FOUND',
        message: 'Run not found'
      });
    }

    // Delete image from S3 if exists
    if (run.mapPictureUrl) {
      try {
        const imageKey = this.s3Service.extractKeyFromUrl(run.mapPictureUrl);
        await this.s3Service.deleteImage(imageKey);
      } catch (error) {
        // Continue with run deletion even if image deletion fails
        console.error('Error deleting image from S3:', error);
      }
    }

    // Delete run from database
    await this.runModel.deleteOne({ id, userId }).exec();
  }
}
