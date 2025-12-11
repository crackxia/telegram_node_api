/**
 * Chat-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  ChatId,
  Chat,
  ChatFullInfo,
  ChatInviteLink,
  ChatPermissions,
} from '../types/telegram-api.js';
import type {
  CreateChatInviteLinkOptions,
  EditChatInviteLinkOptions,
  SetChatPermissionsOptions,
} from '../types/options.js';

/**
 * Extend TelegramBot with chat methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    getChat(chatId: ChatId): Promise<ChatFullInfo>;
    leaveChat(chatId: ChatId): Promise<boolean>;
    setChatTitle(chatId: ChatId, title: string): Promise<boolean>;
    setChatDescription(chatId: ChatId, description: string): Promise<boolean>;
    setChatPhoto(chatId: ChatId, photo: unknown): Promise<boolean>;
    deleteChatPhoto(chatId: ChatId): Promise<boolean>;
    pinChatMessage(chatId: ChatId, messageId: number, options?: { disable_notification?: boolean }): Promise<boolean>;
    unpinChatMessage(chatId: ChatId, messageId?: number): Promise<boolean>;
    unpinAllChatMessages(chatId: ChatId): Promise<boolean>;
    exportChatInviteLink(chatId: ChatId): Promise<string>;
    createChatInviteLink(chatId: ChatId, options?: CreateChatInviteLinkOptions): Promise<ChatInviteLink>;
    editChatInviteLink(chatId: ChatId, inviteLink: string, options?: EditChatInviteLinkOptions): Promise<ChatInviteLink>;
    revokeChatInviteLink(chatId: ChatId, inviteLink: string): Promise<ChatInviteLink>;
    setChatPermissions(chatId: ChatId, permissions: ChatPermissions, options?: SetChatPermissionsOptions): Promise<boolean>;
    setChatStickerSet(chatId: ChatId, stickerSetName: string): Promise<boolean>;
    deleteChatStickerSet(chatId: ChatId): Promise<boolean>;
  }
}

/**
 * Install chat methods on TelegramBot prototype
 */
export function installChatMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.getChat = async function (chatId: ChatId): Promise<ChatFullInfo> {
    return this._request<ChatFullInfo>('getChat', { chat_id: chatId });
  };

  proto.leaveChat = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('leaveChat', { chat_id: chatId });
  };

  proto.setChatTitle = async function (chatId: ChatId, title: string): Promise<boolean> {
    return this._request<boolean>('setChatTitle', { chat_id: chatId, title });
  };

  proto.setChatDescription = async function (chatId: ChatId, description: string): Promise<boolean> {
    return this._request<boolean>('setChatDescription', { chat_id: chatId, description });
  };

  proto.setChatPhoto = async function (chatId: ChatId, photo: unknown): Promise<boolean> {
    return this._request<boolean>('setChatPhoto', { chat_id: chatId, photo });
  };

  proto.deleteChatPhoto = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('deleteChatPhoto', { chat_id: chatId });
  };

  proto.pinChatMessage = async function (
    chatId: ChatId,
    messageId: number,
    options: { disable_notification?: boolean } = {}
  ): Promise<boolean> {
    return this._request<boolean>('pinChatMessage', {
      chat_id: chatId,
      message_id: messageId,
      ...options,
    });
  };

  proto.unpinChatMessage = async function (chatId: ChatId, messageId?: number): Promise<boolean> {
    return this._request<boolean>('unpinChatMessage', {
      chat_id: chatId,
      message_id: messageId,
    });
  };

  proto.unpinAllChatMessages = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('unpinAllChatMessages', { chat_id: chatId });
  };

  proto.exportChatInviteLink = async function (chatId: ChatId): Promise<string> {
    return this._request<string>('exportChatInviteLink', { chat_id: chatId });
  };

  proto.createChatInviteLink = async function (
    chatId: ChatId,
    options: CreateChatInviteLinkOptions = {}
  ): Promise<ChatInviteLink> {
    return this._request<ChatInviteLink>('createChatInviteLink', {
      chat_id: chatId,
      ...options,
    });
  };

  proto.editChatInviteLink = async function (
    chatId: ChatId,
    inviteLink: string,
    options: EditChatInviteLinkOptions = {}
  ): Promise<ChatInviteLink> {
    return this._request<ChatInviteLink>('editChatInviteLink', {
      chat_id: chatId,
      invite_link: inviteLink,
      ...options,
    });
  };

  proto.revokeChatInviteLink = async function (
    chatId: ChatId,
    inviteLink: string
  ): Promise<ChatInviteLink> {
    return this._request<ChatInviteLink>('revokeChatInviteLink', {
      chat_id: chatId,
      invite_link: inviteLink,
    });
  };

  proto.setChatPermissions = async function (
    chatId: ChatId,
    permissions: ChatPermissions,
    options: SetChatPermissionsOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('setChatPermissions', {
      chat_id: chatId,
      permissions,
      ...options,
    });
  };

  proto.setChatStickerSet = async function (chatId: ChatId, stickerSetName: string): Promise<boolean> {
    return this._request<boolean>('setChatStickerSet', {
      chat_id: chatId,
      sticker_set_name: stickerSetName,
    });
  };

  proto.deleteChatStickerSet = async function (chatId: ChatId): Promise<boolean> {
    return this._request<boolean>('deleteChatStickerSet', { chat_id: chatId });
  };
}
