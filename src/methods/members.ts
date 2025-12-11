/**
 * Chat member management API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  ChatId,
  ChatMember,
  UserProfilePhotos,
} from '../types/telegram-api.js';
import type {
  BanChatMemberOptions,
  UnbanChatMemberOptions,
  RestrictChatMemberOptions,
  PromoteChatMemberOptions,
  GetUserProfilePhotosOptions,
} from '../types/options.js';

/**
 * Extend TelegramBot with member management methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    getChatMember(chatId: ChatId, userId: number): Promise<ChatMember>;
    getChatMemberCount(chatId: ChatId): Promise<number>;
    getChatAdministrators(chatId: ChatId): Promise<ChatMember[]>;
    banChatMember(chatId: ChatId, userId: number, options?: BanChatMemberOptions): Promise<boolean>;
    unbanChatMember(chatId: ChatId, userId: number, options?: UnbanChatMemberOptions): Promise<boolean>;
    restrictChatMember(chatId: ChatId, userId: number, permissions: unknown, options?: RestrictChatMemberOptions): Promise<boolean>;
    promoteChatMember(chatId: ChatId, userId: number, options?: PromoteChatMemberOptions): Promise<boolean>;
    setChatAdministratorCustomTitle(chatId: ChatId, userId: number, customTitle: string): Promise<boolean>;
    banChatSenderChat(chatId: ChatId, senderChatId: number): Promise<boolean>;
    unbanChatSenderChat(chatId: ChatId, senderChatId: number): Promise<boolean>;
    approveChatJoinRequest(chatId: ChatId, userId: number): Promise<boolean>;
    declineChatJoinRequest(chatId: ChatId, userId: number): Promise<boolean>;
    getUserProfilePhotos(userId: number, options?: GetUserProfilePhotosOptions): Promise<UserProfilePhotos>;
  }
}

/**
 * Install member methods on TelegramBot prototype
 */
export function installMemberMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.getChatMember = async function (chatId: ChatId, userId: number): Promise<ChatMember> {
    return this._request<ChatMember>('getChatMember', {
      chat_id: chatId,
      user_id: userId,
    });
  };

  proto.getChatMemberCount = async function (chatId: ChatId): Promise<number> {
    return this._request<number>('getChatMemberCount', { chat_id: chatId });
  };

  proto.getChatAdministrators = async function (chatId: ChatId): Promise<ChatMember[]> {
    return this._request<ChatMember[]>('getChatAdministrators', { chat_id: chatId });
  };

  proto.banChatMember = async function (
    chatId: ChatId,
    userId: number,
    options: BanChatMemberOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('banChatMember', {
      chat_id: chatId,
      user_id: userId,
      ...options,
    });
  };

  proto.unbanChatMember = async function (
    chatId: ChatId,
    userId: number,
    options: UnbanChatMemberOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('unbanChatMember', {
      chat_id: chatId,
      user_id: userId,
      ...options,
    });
  };

  proto.restrictChatMember = async function (
    chatId: ChatId,
    userId: number,
    permissions: unknown,
    options: RestrictChatMemberOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('restrictChatMember', {
      chat_id: chatId,
      user_id: userId,
      permissions,
      ...options,
    });
  };

  proto.promoteChatMember = async function (
    chatId: ChatId,
    userId: number,
    options: PromoteChatMemberOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('promoteChatMember', {
      chat_id: chatId,
      user_id: userId,
      ...options,
    });
  };

  proto.setChatAdministratorCustomTitle = async function (
    chatId: ChatId,
    userId: number,
    customTitle: string
  ): Promise<boolean> {
    return this._request<boolean>('setChatAdministratorCustomTitle', {
      chat_id: chatId,
      user_id: userId,
      custom_title: customTitle,
    });
  };

  proto.banChatSenderChat = async function (chatId: ChatId, senderChatId: number): Promise<boolean> {
    return this._request<boolean>('banChatSenderChat', {
      chat_id: chatId,
      sender_chat_id: senderChatId,
    });
  };

  proto.unbanChatSenderChat = async function (chatId: ChatId, senderChatId: number): Promise<boolean> {
    return this._request<boolean>('unbanChatSenderChat', {
      chat_id: chatId,
      sender_chat_id: senderChatId,
    });
  };

  proto.approveChatJoinRequest = async function (chatId: ChatId, userId: number): Promise<boolean> {
    return this._request<boolean>('approveChatJoinRequest', {
      chat_id: chatId,
      user_id: userId,
    });
  };

  proto.declineChatJoinRequest = async function (chatId: ChatId, userId: number): Promise<boolean> {
    return this._request<boolean>('declineChatJoinRequest', {
      chat_id: chatId,
      user_id: userId,
    });
  };

  proto.getUserProfilePhotos = async function (
    userId: number,
    options: GetUserProfilePhotosOptions = {}
  ): Promise<UserProfilePhotos> {
    return this._request<UserProfilePhotos>('getUserProfilePhotos', {
      user_id: userId,
      ...options,
    });
  };
}
