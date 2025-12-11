/**
 * Inline mode API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  InlineQueryResult,
  SentWebAppMessage,
} from '../types/telegram-api.js';
import type {
  AnswerInlineQueryOptions,
  AnswerCallbackQueryOptions,
} from '../types/options.js';

/**
 * Extend TelegramBot with inline methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    answerInlineQuery(inlineQueryId: string, results: InlineQueryResult[], options?: AnswerInlineQueryOptions): Promise<boolean>;
    answerCallbackQuery(callbackQueryId: string, options?: AnswerCallbackQueryOptions): Promise<boolean>;
    answerWebAppQuery(webAppQueryId: string, result: InlineQueryResult): Promise<SentWebAppMessage>;
  }
}

/**
 * Install inline methods on TelegramBot prototype
 */
export function installInlineMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.answerInlineQuery = async function (
    inlineQueryId: string,
    results: InlineQueryResult[],
    options: AnswerInlineQueryOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('answerInlineQuery', {
      inline_query_id: inlineQueryId,
      results,
      ...options,
    });
  };

  proto.answerCallbackQuery = async function (
    callbackQueryId: string,
    options: AnswerCallbackQueryOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('answerCallbackQuery', {
      callback_query_id: callbackQueryId,
      ...options,
    });
  };

  proto.answerWebAppQuery = async function (
    webAppQueryId: string,
    result: InlineQueryResult
  ): Promise<SentWebAppMessage> {
    return this._request<SentWebAppMessage>('answerWebAppQuery', {
      web_app_query_id: webAppQueryId,
      result,
    });
  };
}
