import { Action, Command, Ctx, Help, Start, Update } from 'nestjs-telegraf';
import { ResultsService } from '../results/results.service';
import { UsersService } from '../users/users.service';
import type { MyContext } from './bot.types';
import { QUIZ_DATA } from './questions.data';

type InlineKeyboard = {
  reply_markup: {
    inline_keyboard: { text: string; callback_data: string }[][];
  };
};

@Update()
export class BotUpdate {
  constructor(
    private readonly usersService: UsersService,
    private readonly resultsService: ResultsService,
  ) {}

  @Start()
  async onStart(@Ctx() ctx: MyContext) {
    if (!ctx.from) return;

    const { id, first_name, username } = ctx.from;
    await this.usersService.findOrCreate(id, first_name, username ?? '');

    ctx.session = { step: 0, score: 0, category: '', messageId: undefined };

    await ctx.reply(`Xush kelibsiz, ${first_name}! Bo'limni tanlang:`, {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Matematika ➕', callback_data: 'start_math' }],
          [{ text: 'Ingliz tili 🇬🇧', callback_data: 'start_english' }],
        ],
      },
    });
  }

  @Help()
  async onHelp(@Ctx() ctx: MyContext) {
    await ctx.reply(
      '📚 <b>Bot buyruqlari:</b>\n\n' +
        '/start — Bosh menyu\n' +
        '/help — Yordam\n' +
        '/result — Oxirgi natijam\n' +
        '/stats — Umumiy statistika',
      { parse_mode: 'HTML' },
    );
  }

  @Command('result')
  async onResult(@Ctx() ctx: MyContext) {
    if (!ctx.from) return;

    const results = await this.resultsService.getLastResults(ctx.from.id);

    if (!results.length) {
      await ctx.reply(
        '📭 Hali hech qanday test yakunlamadingiz!\n\n/start — Testni boshlash',
      );
      return;
    }

    let text = '📊 <b>Oxirgi natijalaringiz:</b>\n\n';
    results.forEach((r, i) => {
      const categoryName =
        r.category === 'math' ? 'Matematika ➕' : 'Ingliz tili 🇬🇧';
      const percent = Math.round((r.score / 10) * 100);
      const medal =
        percent === 100
          ? '🏆'
          : percent >= 70
            ? '🥇'
            : percent >= 50
              ? '🥈'
              : '🥉';
      text += `${i + 1}. ${categoryName} — ${medal} <b>${r.score}/10</b> (${percent}%)\n`;
    });

    await ctx.reply(text, { parse_mode: 'HTML' });
  }

  @Command('stats')
  async onStats(@Ctx() ctx: MyContext) {
    if (!ctx.from) return;

    const stats = await this.resultsService.getUserStats(ctx.from.id);

    await ctx.reply(
      '📈 <b>Sizning statistikangiz:</b>\n\n' +
        `🎯 Jami testlar: <b>${stats.total}</b>\n` +
        `✅ O'rtacha ball: <b>${stats.avgScore}/10</b>\n` +
        `🏆 Eng yuqori ball: <b>${stats.bestScore}/10</b>\n` +
        `📚 Matematika: <b>${stats.mathCount}</b> ta\n` +
        `🇬🇧 Ingliz tili: <b>${stats.englishCount}</b> ta`,
      { parse_mode: 'HTML' },
    );
  }

  @Action(/^start_(.+)$/)
  async startQuiz(@Ctx() ctx: MyContext) {
    const category = ctx.match[1];
    ctx.session = { step: 0, score: 0, category, messageId: undefined };
    await ctx.answerCbQuery();
    await this.sendFirstQuestion(ctx);
  }

  @Action(/^ans_(.+)$/)
  async handleAnswer(@Ctx() ctx: MyContext) {
    const userAnswer = ctx.match[1];
    const session = ctx.session;

    if (!session?.category) {
      await ctx.answerCbQuery('Session tugagan. /start bosing.');
      return;
    }

    const questions = QUIZ_DATA[session.category];
    const currentQuestion = questions[session.step];
    const isCorrect = userAnswer === currentQuestion.correct;

    if (isCorrect) {
      session.score++;
      await ctx.answerCbQuery('✅ Togri!');
    } else {
      await ctx.answerCbQuery(`❌ Notogri! Togri: ${currentQuestion.correct}`);
    }

    session.step++;
    ctx.session = session;

    await this.sendNextQuestion(ctx);
  }

  @Action('main_menu')
  async mainMenu(@Ctx() ctx: MyContext) {
    await ctx.answerCbQuery();
    ctx.session = { step: 0, score: 0, category: '', messageId: undefined };

    await ctx.editMessageText("Bo'limni tanlang:", {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Matematika ➕', callback_data: 'start_math' }],
          [{ text: 'Ingliz tili 🇬🇧', callback_data: 'start_english' }],
        ],
      },
    });
  }

  // ─── Private metodlar ───────────────────────

  private async sendFirstQuestion(ctx: MyContext) {
    const session = ctx.session;
    const questions = QUIZ_DATA[session.category];
    const q = questions[0];

    const sent = await ctx.reply(
      this.buildText(session.category, 0, q.text, questions.length),
      { parse_mode: 'HTML', ...this.buildKeyboard(q.options) },
    );

    ctx.session = { ...session, messageId: sent.message_id };
  }

  private async sendNextQuestion(ctx: MyContext) {
    const session = ctx.session;
    const questions = QUIZ_DATA[session.category];

    if (session.step >= questions.length) {
      await this.finishQuiz(ctx, questions.length);
      return;
    }

    const q = questions[session.step];

    try {
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        session.messageId,
        undefined,
        this.buildText(
          session.category,
          session.step,
          q.text,
          questions.length,
        ),
        { parse_mode: 'HTML', ...this.buildKeyboard(q.options) },
      );
    } catch {
      await this.sendFirstQuestion(ctx);
    }
  }

  private async finishQuiz(ctx: MyContext, total: number) {
    const session = ctx.session;
    const { id, username } = ctx.from!;

    await this.resultsService.createResult(
      id,
      username ?? 'hidden',
      session.category,
      session.score,
    );

    const percent = Math.round((session.score / total) * 100);
    const medal =
      percent === 100
        ? '🏆'
        : percent >= 70
          ? '🥇'
          : percent >= 50
            ? '🥈'
            : '🥉';

    const text =
      `${medal} <b>Test yakunlandi!</b>\n\n` +
      `📊 Natija: <b>${session.score} / ${total}</b> (${percent}%)\n` +
      `✅ Natija bazaga saqlandi.`;

    const finishKeyboard: InlineKeyboard = {
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: '🔄 Qayta boshlash',
              callback_data: `start_${session.category}`,
            },
          ],
          [{ text: '🏠 Bosh menyu', callback_data: 'main_menu' }],
        ],
      },
    };

    try {
      await ctx.telegram.editMessageText(
        ctx.chat!.id,
        session.messageId,
        undefined,
        text,
        { parse_mode: 'HTML', ...finishKeyboard },
      );
    } catch {
      await ctx.reply(text, { parse_mode: 'HTML', ...finishKeyboard });
    }

    ctx.session = { step: 0, score: 0, category: '', messageId: undefined };
  }

  private buildText(
    category: string,
    step: number,
    questionText: string,
    total: number,
  ): string {
    const name = category === 'math' ? 'Matematika ➕' : 'Ingliz tili 🇬🇧';
    const bar = '🟦'.repeat(step + 1) + '⬜'.repeat(total - step - 1);
    return `${bar}\n📚 <b>${name}</b> — ${step + 1}/${total}\n\n❓ ${questionText}`;
  }

  private buildKeyboard(options: string[]): InlineKeyboard {
    const rows: { text: string; callback_data: string }[][] = [];
    for (let i = 0; i < options.length; i += 2) {
      const row: { text: string; callback_data: string }[] = [
        { text: options[i], callback_data: `ans_${options[i]}` },
      ];
      if (options[i + 1]) {
        row.push({
          text: options[i + 1],
          callback_data: `ans_${options[i + 1]}`,
        });
      }
      rows.push(row);
    }
    return { reply_markup: { inline_keyboard: rows } };
  }
}
