/**
 * Forum topic-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type { ChatId, ForumTopic } from '../types/telegram-api.js';
import type { CreateForumTopicOptions, EditForumTopicOptions } from '../types/options.js';

/**
 * Extend TelegramBot with forum methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    createForumTopic(chatId: ChatId, name: string, options?: CreateForumTopicOptions): Promise<ForumTopic>;
    editForumTopic(chatId: ChatId, messageThreadId: number, options?: EditForumTopicOptions): Promise<boolean>;
    closeForumTopic(chatId: ChatId, messageThreadId: number): Promise<boolean>;
    reopenForumTopic(chatId: ChatId, messageThreadId: number): Promise<boolean>;
    deleteForumTopic(chatId: ChatId, messageThreadId: number): Promise<boolean>;
    unpinAllForumTopicMessages(chatId: ChatId, messageThreadId: number): Promise<boolean>;
    editGeneralForumTopic(chatId: ChatId, name: string): Promise<boolean>;
    closeGeneralForumTopic(chatId: ChatId): Promise<boolean>;
    reopenGeneralForumTopic(chatId: ChatId): Promise<boolean>;
    hideGeneralForumTopic(chatId: ChatId): Promise<boolean>;
    unhideGeneralForumTopic(chatId: ChatId): Promise<boolean>;
    unpinAllGeneralForumTopicMessages(chatId: ChatId): Promise<boolean>;
  }
}

/**
 * Install forum methods on TelegramBot prototype
 */
export function installForumMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.createForumTopic = async function (
    chatId: ChatId,
    name: string,
    options: CreateForumTopicOptions = {}
  ): Promise<ForumTopic> {
    return this._request<ForumTopic>('createForumTopic', {
      chat_id: chatId,
      name,
      ...options,
    });
  };

  proto.editForumTopic = async function (
    chatId: ChatId,
    messageThreadId: number,
    options: EditForumTopicOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('editForumTopic', {
      chat_id: chatId,
      message_thread_id: messageThreadId,
      ...options,
    });
  };

  proto.closeForumTopic = async function (chatId: ChatId, messageThreadId: number): Promise<boolean> {
    return this._request<boolean>('closeForumTopic', {
      chat_id: chatId,
      message_thread_id: messageThreadId,
    });
  };

  proto.reopenForumTopic = async function (chatId: ChatId, messageThreadId: number): Promise<boolean> {
    return this._request<boolean>('reopenForumTopic', {
      chat_id: chatId,
      message_thread_id: messageThreadId,
    });
  };

  proto.deleteForumTopic = async function (chatId: ChatId, messageThreadId: number): Promise<boolean> {
    return this._request<boolean>('deleteForumTopic', {
      chat_id: chatId,
      message_thread_id: messageThreadId,
    });
  };

  proto.unpinAllForumTopicMessages = async function (chatId: ChatId, messageThreadId: number): Promise<boolean> {
    return this._request<boolean>('unpinAllForumTopicMessages', {
      chat_id: chatId,
      message_thread_id: messageThreadId,
    });
  };

  proto.editGeneralForumTopic = async function (chatId: ChatId, name: string): Promise<boolean> {
    return this._request<boolean>('editGeneralForumTopic', { chat_id: chatId, name });
  };

  proto.closeGeneralForumTopic = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('closeGeneralForumTopic', { chat_id: chatId });
  };

  proto.reopenGeneralForumTopic = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('reopenGeneralForumTopic', { chat_id: chatId });
  };

  proto.hideGeneralForumTopic = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('hideGeneralForumTopic', { chat_id: chatId });
  };

  proto.unhideGeneralForumTopic = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('unhideGeneralForumTopic', { chat_id: chatId });
  };

  proto.unpinAllGeneralForumTopicMessages = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('unpinAllGeneralForumTopicMessages', { chat_id: chatId });
  };
}
