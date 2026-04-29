import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { TelegrafModule } from 'nestjs-telegraf';
import { session } from 'telegraf';
import { BotModule } from './bot/bot.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        uri: c.get('MONGO_URI'),
      }),
    }),

    TelegrafModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        token: c.get('BOT_TOKEN') as string,
        middlewares: [
          session({
            defaultSession: () => ({
              step: 0,
              score: 0,
              category: '',
              messageId: undefined,
            }),
          }),
        ],
      }),
    }),

    BotModule,
  ],
})
export class AppModule {}
