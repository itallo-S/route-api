import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateRunDto {
  @IsNumber()
  @Min(0)
  durationMillis: number;

  @IsNumber()
  @Min(0)
  distanceMeters: number;

  @IsNumber()
  epochMillis: number;

  @IsNumber()
  lat: number;

  @IsNumber()
  long: number;

  @IsNumber()
  @Min(0)
  avgSpeedKmh: number;

  @IsNumber()
  @Min(0)
  maxSpeedKmh: number;

  @IsNumber()
  @Min(0)
  totalElevationMeters: number;

  @IsString()
  id: string;
}

export class RunResponseDto {
  id: string;
  dateTimeUtc: string;
  durationMillis: number;
  distanceMeters: number;
  lat: number;
  long: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  totalElevationMeters: number;
  mapPictureUrl: string | null;
}

export class DeleteRunDto {
  @IsString()
  id: string;
}
