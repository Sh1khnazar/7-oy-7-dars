import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async findOrCreate(chatId: number, firstName: string, username: string) {
    return this.userModel.findOneAndUpdate(
      { chatId },
      { $setOnInsert: { chatId, firstName, username } },
      { upsert: true, returnDocument: 'after' },
    );
  }

  async findAll() {
    return this.userModel.find().exec();
  }

  async findOne(chatId: number) {
    return this.userModel.findOne({ chatId }).exec();
  }

  async count() {
    return this.userModel.countDocuments().exec();
  }
}
