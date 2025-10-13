import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, AnyFilesInterceptor } from '@nestjs/platform-express';
import { MulterModule } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { ApiKeyGuard } from '../../common/guards/api-key.guard';
import { RunsService } from './runs.service';
import { CreateRunDto, RunResponseDto, DeleteRunDto } from '../../common/dto/run.dto';
import { ValidationPipe } from '../../common/pipes/validation.pipe';
import { MultipartDebugInterceptor } from '../../common/interceptors/multipart-debug.interceptor';
import { KotlinMultipartInterceptor } from '../../common/interceptors/kotlin-multipart.interceptor';

@Controller()
@UseGuards(ApiKeyGuard, AuthGuard('jwt'))
export class RunsController {
  constructor(private runsService: RunsService) {}

  @Get('runs')
  async findAll(@Request() req: any): Promise<RunResponseDto[]> {
    return this.runsService.findAll(req.user._id);
  }

  @Post('run')
  @UseInterceptors(KotlinMultipartInterceptor)
  async create(
    @Request() req: any,
    @Body() body: any,
  ): Promise<RunResponseDto> {
    
    
    // Extract files from processed structure
    const mapPicture = req.files?.[0]; // MAP_PICTURE is now the first (and only) file
    
    
    
    // Get RUN_DATA from body (processed by interceptor)
    let runDataString = body.RUN_DATA || body.run_data || body.runData;

    // Check if RUN_DATA is provided
    if (!runDataString) {
      throw new BadRequestException({
        error: 'BAD_REQUEST',
        message: 'RUN_DATA is required'
      });
    }

    

    let createRunDto: CreateRunDto;
    
    try {
      createRunDto = JSON.parse(runDataString);
      
    } catch (error) {
      throw new BadRequestException({
        error: 'BAD_REQUEST',
        message: `Invalid RUN_DATA JSON format: ${error.message}`
      });
    }

    // Validate the parsed data
    const validationPipe = new ValidationPipe();
    createRunDto = await validationPipe.transform(createRunDto, { type: 'body', metatype: CreateRunDto });

    

    return this.runsService.create(createRunDto, req.user._id, mapPicture);
  }

  @Post('run-json')
  async createWithJson(
    @Request() req: any,
    @Body() createRunDto: CreateRunDto,
  ): Promise<RunResponseDto> {
    
    
    // Validate the data
    const validationPipe = new ValidationPipe();
    const validatedDto = await validationPipe.transform(createRunDto, { type: 'body', metatype: CreateRunDto });

    return this.runsService.create(validatedDto, req.user._id);
  }

  @Delete('run')
  async remove(
    @Query('id') id: string,
    @Request() req: any,
  ): Promise<void> {
    if (!id) {
      throw new BadRequestException({
        error: 'BAD_REQUEST',
        message: 'Run ID is required'
      });
    }

    return this.runsService.remove(id, req.user._id);
  }
}
