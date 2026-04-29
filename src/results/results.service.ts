import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Result } from './results.schema';

@Injectable()
export class ResultsService {
  constructor(@InjectModel(Result.name) private resultModel: Model<Result>) {}

  async createResult(
    chatId: number,
    username: string,
    category: string,
    score: number,
  ) {
    const newResult = new this.resultModel({
      chatId,
      username,
      category,
      score,
    });
    return newResult.save();
  }
  async getLastResults(chatId: number) {
    return this.resultModel
      .find({ chatId })
      .sort({ createdAt: -1 })
      .limit(5)
      .exec();
  }

  async getUserStats(chatId: number) {
    const results = await this.resultModel.find({ chatId }).exec();

    if (!results.length) {
      return {
        total: 0,
        avgScore: 0,
        bestScore: 0,
        mathCount: 0,
        englishCount: 0,
      };
    }

    const total = results.length;
    const avgScore = Math.round(
      results.reduce((sum, r) => sum + r.score, 0) / total,
    );
    const bestScore = Math.max(...results.map((r) => r.score));
    const mathCount = results.filter((r) => r.category === 'math').length;
    const englishCount = results.filter((r) => r.category === 'english').length;

    return { total, avgScore, bestScore, mathCount, englishCount };
  }
}
