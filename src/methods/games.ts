/**
 * Game-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  ChatId,
  Message,
  GameHighScore,
} from '../types/telegram-api.js';
import type { SendGameOptions, SetGameScoreOptions, GetGameHighScoresOptions } from '../types/options.js';

/**
 * Extend TelegramBot with game methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    sendGame(chatId: ChatId, gameShortName: string, options?: SendGameOptions): Promise<Message>;
    setGameScore(userId: number, score: number, options?: SetGameScoreOptions): Promise<Message | boolean>;
    getGameHighScores(userId: number, options?: GetGameHighScoresOptions): Promise<GameHighScore[]>;
  }
}

/**
 * Install game methods on TelegramBot prototype
 */
export function installGameMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.sendGame = async function (
    chatId: ChatId,
    gameShortName: string,
    options: SendGameOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendGame', {
      chat_id: chatId,
      game_short_name: gameShortName,
      ...options,
    });
  };

  proto.setGameScore = async function (
    userId: number,
    score: number,
    options: SetGameScoreOptions = {}
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('setGameScore', {
      user_id: userId,
      score,
      ...options,
    });
  };

  proto.getGameHighScores = async function (
    userId: number,
    options: GetGameHighScoresOptions = {}
  ): Promise<GameHighScore[]> {
    return this._request<GameHighScore[]>('getGameHighScores', {
      user_id: userId,
      ...options,
    });
  };
}
