import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ unique: true, required: true })
  declare chatId: number;

  @Prop()
  declare firstName: string;

  @Prop()
  declare username: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
