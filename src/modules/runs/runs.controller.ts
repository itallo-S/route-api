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
    console.log('=== RUN CREATION DEBUG ===');
    console.log('Received body:', body);
    console.log('Body keys:', Object.keys(body));
    console.log('Body type:', typeof body);
    console.log('Raw request body:', req.body);
    console.log('Request headers:', req.headers);
    console.log('Request files:', req.files);
    
    // Extract files from processed structure
    const mapPicture = req.files?.[0]; // MAP_PICTURE is now the first (and only) file
    
    console.log('Map picture:', mapPicture ? 'Present' : 'Not present');
    
    // Get RUN_DATA from body (processed by interceptor)
    let runDataString = body.RUN_DATA || body.run_data || body.runData;

    // Check if RUN_DATA is provided
    if (!runDataString) {
      console.error('RUN_DATA not found in request body');
      console.error('Available fields in body:', Object.keys(body));
      console.error('Available fields in req.body:', Object.keys(req.body || {}));
      console.error('Full body content:', JSON.stringify(body, null, 2));
      throw new BadRequestException({
        error: 'BAD_REQUEST',
        message: 'RUN_DATA is required'
      });
    }

    console.log('RUN_DATA found:', runDataString);
    console.log('RUN_DATA type:', typeof runDataString);

    let createRunDto: CreateRunDto;
    
    try {
      createRunDto = JSON.parse(runDataString);
      console.log('Successfully parsed RUN_DATA:', createRunDto);
    } catch (error) {
      console.error('JSON Parse Error:', error);
      console.error('RUN_DATA received:', runDataString);
      console.error('RUN_DATA length:', runDataString.length);
      throw new BadRequestException({
        error: 'BAD_REQUEST',
        message: `Invalid RUN_DATA JSON format: ${error.message}`
      });
    }

    // Validate the parsed data
    const validationPipe = new ValidationPipe();
    createRunDto = await validationPipe.transform(createRunDto, { type: 'body', metatype: CreateRunDto });

    console.log('Validated DTO:', createRunDto);
    console.log('=== END DEBUG ===');

    return this.runsService.create(createRunDto, req.user._id, mapPicture);
  }

  @Post('run-json')
  async createWithJson(
    @Request() req: any,
    @Body() createRunDto: CreateRunDto,
  ): Promise<RunResponseDto> {
    console.log('Received JSON run data:', createRunDto);
    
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
