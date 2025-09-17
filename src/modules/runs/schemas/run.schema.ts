import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RunDocument = Run & Document;

@Schema({ timestamps: true })
export class Run {
  @Prop({ required: true })
  id: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  dateTimeUtc: string;

  @Prop({ required: true, min: 0 })
  durationMillis: number;

  @Prop({ required: true, min: 0 })
  distanceMeters: number;

  @Prop({ required: true })
  lat: number;

  @Prop({ required: true })
  long: number;

  @Prop({ required: true, min: 0 })
  avgSpeedKmh: number;

  @Prop({ required: true, min: 0 })
  maxSpeedKmh: number;

  @Prop({ required: true, min: 0 })
  totalElevationMeters: number;

  @Prop({ default: null })
  mapPictureUrl: string | null;
}

export const RunSchema = SchemaFactory.createForClass(Run);

// Create indexes
RunSchema.index({ userId: 1 });
RunSchema.index({ dateTimeUtc: -1 });
RunSchema.index({ id: 1 });
