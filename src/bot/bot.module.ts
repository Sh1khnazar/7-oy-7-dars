import { Module } from '@nestjs/common';
import { ResultsModule } from '../results/results.module';
import { UsersModule } from '../users/users.module';
import { BotUpdate } from './bot.update';

@Module({
  imports: [UsersModule, ResultsModule],
  providers: [BotUpdate],
})
export class BotModule {}
