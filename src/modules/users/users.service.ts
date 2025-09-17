import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async create(email: string, password: string): Promise<UserDocument> {
    const user = new this.userModel({ email, password });
    return user.save();
  }

  async addRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(
      userId,
      { $push: { refreshTokens: { token: refreshToken } } }
    ).exec();
  }

  async removeRefreshToken(userId: string, refreshToken: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(
      userId,
      { $pull: { refreshTokens: { token: refreshToken } } }
    ).exec();
  }

  async hasRefreshToken(userId: string, refreshToken: string): Promise<boolean> {
    const user = await this.userModel.findOne({
      _id: userId,
      'refreshTokens.token': refreshToken
    }).exec();
    return !!user;
  }
}
