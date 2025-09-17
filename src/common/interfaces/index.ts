export interface User {
  _id: string;
  email: string;
  password: string;
  refreshTokens: RefreshToken[];
  createdAt: Date;
  updatedAt: Date;
}

export interface RefreshToken {
  token: string;
  createdAt: Date;
}

export interface Run {
  _id: string;
  id: string;
  userId: string;
  dateTimeUtc: string;
  durationMillis: number;
  distanceMeters: number;
  lat: number;
  long: number;
  avgSpeedKmh: number;
  maxSpeedKmh: number;
  totalElevationMeters: number;
  mapPictureUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface JwtPayload {
  userId: string;
  email?: string;
}

export interface RequestWithUser extends Request {
  user: User;
}
