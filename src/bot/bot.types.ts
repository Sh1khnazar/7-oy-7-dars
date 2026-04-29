import { Context } from 'telegraf';

export interface SessionData {
  step: number;
  score: number;
  category: string;
  messageId?: number;
}

export interface MyContext extends Context {
  session: SessionData;
  match: RegExpExecArray;
}
