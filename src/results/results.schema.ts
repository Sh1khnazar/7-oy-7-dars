import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Result extends Document {
  @Prop({ required: true })
  declare chatId: number;

  @Prop()
  declare username: string;

  @Prop({ required: true })
  declare category: string;

  @Prop({ required: true })
  declare score: number;
}

export const ResultSchema = SchemaFactory.createForClass(Result);
