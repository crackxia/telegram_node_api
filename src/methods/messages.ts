/**
 * Message-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  Message,
  MessageIdResult,
  ChatId,
} from '../types/telegram-api.js';
import type {
  SendMessageOptions,
  ForwardMessageOptions,
  ForwardMessagesOptions,
  CopyMessageOptions,
  CopyMessagesOptions,
  EditMessageTextOptions,
  EditMessageCaptionOptions,
  EditMessageReplyMarkupOptions,
  DeleteMessageOptions,
} from '../types/options.js';

/**
 * Extend TelegramBot with message methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    /**
     * Send text messages
     * @param chatId - Target chat ID
     * @param text - Text to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendMessage(chatId: ChatId, text: string, options?: SendMessageOptions): Promise<Message>;

    /**
     * Forward a message
     * @param chatId - Target chat ID
     * @param fromChatId - Source chat ID
     * @param messageId - Message ID to forward
     * @param options - Additional options
     * @returns Forwarded message
     */
    forwardMessage(
      chatId: ChatId,
      fromChatId: ChatId,
      messageId: number,
      options?: ForwardMessageOptions
    ): Promise<Message>;

    /**
     * Forward multiple messages
     * @param chatId - Target chat ID
     * @param fromChatId - Source chat ID
     * @param messageIds - Message IDs to forward
     * @param options - Additional options
     * @returns Array of message IDs
     */
    forwardMessages(
      chatId: ChatId,
      fromChatId: ChatId,
      messageIds: number[],
      options?: ForwardMessagesOptions
    ): Promise<MessageIdResult[]>;

    /**
     * Copy a message
     * @param chatId - Target chat ID
     * @param fromChatId - Source chat ID
     * @param messageId - Message ID to copy
     * @param options - Additional options
     * @returns Message ID of the copy
     */
    copyMessage(
      chatId: ChatId,
      fromChatId: ChatId,
      messageId: number,
      options?: CopyMessageOptions
    ): Promise<MessageIdResult>;

    /**
     * Copy multiple messages
     * @param chatId - Target chat ID
     * @param fromChatId - Source chat ID
     * @param messageIds - Message IDs to copy
     * @param options - Additional options
     * @returns Array of message IDs
     */
    copyMessages(
      chatId: ChatId,
      fromChatId: ChatId,
      messageIds: number[],
      options?: CopyMessagesOptions
    ): Promise<MessageIdResult[]>;

    /**
     * Edit text of a message
     * @param text - New text
     * @param options - Edit options (must include chat_id/message_id or inline_message_id)
     * @returns Edited message or true for inline messages
     */
    editMessageText(text: string, options: EditMessageTextOptions): Promise<Message | boolean>;

    /**
     * Edit caption of a message
     * @param options - Edit options
     * @returns Edited message or true for inline messages
     */
    editMessageCaption(options: EditMessageCaptionOptions): Promise<Message | boolean>;

    /**
     * Edit reply markup of a message
     * @param replyMarkup - New reply markup
     * @param options - Edit options
     * @returns Edited message or true for inline messages
     */
    editMessageReplyMarkup(
      replyMarkup: unknown,
      options: EditMessageReplyMarkupOptions
    ): Promise<Message | boolean>;

    /**
     * Delete a message
     * @param chatId - Chat ID
     * @param messageId - Message ID
     * @param options - Additional options
     * @returns True on success
     */
    deleteMessage(chatId: ChatId, messageId: number, options?: DeleteMessageOptions): Promise<boolean>;

    /**
     * Delete multiple messages
     * @param chatId - Chat ID
     * @param messageIds - Message IDs to delete
     * @returns True on success
     */
    deleteMessages(chatId: ChatId, messageIds: number[]): Promise<boolean>;

    /**
     * Send chat action (typing, uploading, etc.)
     * @param chatId - Chat ID
     * @param action - Action to send
     * @param options - Additional options
     * @returns True on success
     */
    sendChatAction(
      chatId: ChatId,
      action: string,
      options?: { business_connection_id?: string; message_thread_id?: number }
    ): Promise<boolean>;

    /**
     * Change reactions on a message
     * @param chatId - Chat ID
     * @param messageId - Message ID
     * @param options - Reaction options
     * @returns True on success
     */
    setMessageReaction(
      chatId: ChatId,
      messageId: number,
      options?: { reaction?: Array<{ type: string; emoji?: string; custom_emoji_id?: string }>; is_big?: boolean }
    ): Promise<boolean>;
  }
}

/**
 * Install message methods on TelegramBot prototype
 */
export function installMessageMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.sendMessage = async function (
    chatId: ChatId,
    text: string,
    options: SendMessageOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendMessage', {
      chat_id: chatId,
      text,
      ...options,
    });
  };

  proto.forwardMessage = async function (
    chatId: ChatId,
    fromChatId: ChatId,
    messageId: number,
    options: ForwardMessageOptions = {}
  ): Promise<Message> {
    return this._request<Message>('forwardMessage', {
      chat_id: chatId,
      from_chat_id: fromChatId,
      message_id: messageId,
      ...options,
    });
  };

  proto.forwardMessages = async function (
    chatId: ChatId,
    fromChatId: ChatId,
    messageIds: number[],
    options: ForwardMessagesOptions = {}
  ): Promise<MessageIdResult[]> {
    return this._request<MessageIdResult[]>('forwardMessages', {
      chat_id: chatId,
      from_chat_id: fromChatId,
      message_ids: messageIds,
      ...options,
    });
  };

  proto.copyMessage = async function (
    chatId: ChatId,
    fromChatId: ChatId,
    messageId: number,
    options: CopyMessageOptions = {}
  ): Promise<MessageIdResult> {
    return this._request<MessageIdResult>('copyMessage', {
      chat_id: chatId,
      from_chat_id: fromChatId,
      message_id: messageId,
      ...options,
    });
  };

  proto.copyMessages = async function (
    chatId: ChatId,
    fromChatId: ChatId,
    messageIds: number[],
    options: CopyMessagesOptions = {}
  ): Promise<MessageIdResult[]> {
    return this._request<MessageIdResult[]>('copyMessages', {
      chat_id: chatId,
      from_chat_id: fromChatId,
      message_ids: messageIds,
      ...options,
    });
  };

  proto.editMessageText = async function (
    text: string,
    options: EditMessageTextOptions
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('editMessageText', {
      text,
      ...options,
    });
  };

  proto.editMessageCaption = async function (
    options: EditMessageCaptionOptions
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('editMessageCaption', options);
  };

  proto.editMessageReplyMarkup = async function (
    replyMarkup: unknown,
    options: EditMessageReplyMarkupOptions
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('editMessageReplyMarkup', {
      reply_markup: replyMarkup,
      ...options,
    });
  };

  proto.deleteMessage = async function (
    chatId: ChatId,
    messageId: number,
    options: DeleteMessageOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('deleteMessage', {
      chat_id: chatId,
      message_id: messageId,
      ...options,
    });
  };

  proto.deleteMessages = async function (
    chatId: ChatId,
    messageIds: number[]
  ): Promise<boolean> {
    return this._request<boolean>('deleteMessages', {
      chat_id: chatId,
      message_ids: messageIds,
    });
  };

  proto.sendChatAction = async function (
    chatId: ChatId,
    action: string,
    options: { business_connection_id?: string; message_thread_id?: number } = {}
  ): Promise<boolean> {
    return this._request<boolean>('sendChatAction', {
      chat_id: chatId,
      action,
      ...options,
    });
  };

  proto.setMessageReaction = async function (
    chatId: ChatId,
    messageId: number,
    options: { reaction?: Array<{ type: string; emoji?: string; custom_emoji_id?: string }>; is_big?: boolean } = {}
  ): Promise<boolean> {
    return this._request<boolean>('setMessageReaction', {
      chat_id: chatId,
      message_id: messageId,
      ...options,
    });
  };
}
