/**
 * Sticker-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  ChatId,
  Message,
  Sticker,
  StickerSet,
  InputFile,
  InputSticker,
  File,
} from '../types/telegram-api.js';
import type { SendStickerOptions, CreateNewStickerSetOptions } from '../types/options.js';

/**
 * Extend TelegramBot with sticker methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    sendSticker(chatId: ChatId, sticker: InputFile, options?: SendStickerOptions): Promise<Message>;
    getStickerSet(name: string): Promise<StickerSet>;
    getCustomEmojiStickers(customEmojiIds: string[]): Promise<Sticker[]>;
    uploadStickerFile(userId: number, sticker: InputFile, stickerFormat: string): Promise<File>;
    createNewStickerSet(userId: number, name: string, title: string, stickers: InputSticker[], options?: CreateNewStickerSetOptions): Promise<boolean>;
    addStickerToSet(userId: number, name: string, sticker: InputSticker): Promise<boolean>;
    setStickerPositionInSet(sticker: string, position: number): Promise<boolean>;
    deleteStickerFromSet(sticker: string): Promise<boolean>;
    replaceStickerInSet(userId: number, name: string, oldSticker: string, sticker: InputSticker): Promise<boolean>;
    setStickerSetTitle(name: string, title: string): Promise<boolean>;
    setStickerSetThumbnail(name: string, userId: number, format: string, thumbnail?: InputFile): Promise<boolean>;
    setCustomEmojiStickerSetThumbnail(name: string, customEmojiId?: string): Promise<boolean>;
    deleteStickerSet(name: string): Promise<boolean>;
    setStickerEmojiList(sticker: string, emojiList: string[]): Promise<boolean>;
    setStickerKeywords(sticker: string, keywords?: string[]): Promise<boolean>;
    setStickerMaskPosition(sticker: string, maskPosition?: unknown): Promise<boolean>;
    getForumTopicIconStickers(): Promise<Sticker[]>;
  }
}

/**
 * Install sticker methods on TelegramBot prototype
 */
export function installStickerMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.sendSticker = async function (
    chatId: ChatId,
    sticker: InputFile,
    options: SendStickerOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendSticker', {
      chat_id: chatId,
      sticker,
      ...options,
    });
  };

  proto.getStickerSet = async function (name: string): Promise<StickerSet> {
    return this._request<StickerSet>('getStickerSet', { name });
  };

  proto.getCustomEmojiStickers = async function (customEmojiIds: string[]): Promise<Sticker[]> {
    return this._request<Sticker[]>('getCustomEmojiStickers', {
      custom_emoji_ids: customEmojiIds,
    });
  };

  proto.uploadStickerFile = async function (
    userId: number,
    sticker: InputFile,
    stickerFormat: string
  ): Promise<File> {
    return this._request<File>('uploadStickerFile', {
      user_id: userId,
      sticker,
      sticker_format: stickerFormat,
    });
  };

  proto.createNewStickerSet = async function (
    userId: number,
    name: string,
    title: string,
    stickers: InputSticker[],
    options: CreateNewStickerSetOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('createNewStickerSet', {
      user_id: userId,
      name,
      title,
      stickers,
      ...options,
    });
  };

  proto.addStickerToSet = async function (
    userId: number,
    name: string,
    sticker: InputSticker
  ): Promise<boolean> {
    return this._request<boolean>('addStickerToSet', {
      user_id: userId,
      name,
      sticker,
    });
  };

  proto.setStickerPositionInSet = async function (sticker: string, position: number): Promise<boolean> {
    return this._request<boolean>('setStickerPositionInSet', { sticker, position });
  };

  proto.deleteStickerFromSet = async function (sticker: string): Promise<boolean> {
    return this._request<boolean>('deleteStickerFromSet', { sticker });
  };

  proto.replaceStickerInSet = async function (
    userId: number,
    name: string,
    oldSticker: string,
    sticker: InputSticker
  ): Promise<boolean> {
    return this._request<boolean>('replaceStickerInSet', {
      user_id: userId,
      name,
      old_sticker: oldSticker,
      sticker,
    });
  };

  proto.setStickerSetTitle = async function (name: string, title: string): Promise<boolean> {
    return this._request<boolean>('setStickerSetTitle', { name, title });
  };

  proto.setStickerSetThumbnail = async function (
    name: string,
    userId: number,
    format: string,
    thumbnail?: InputFile
  ): Promise<boolean> {
    return this._request<boolean>('setStickerSetThumbnail', {
      name,
      user_id: userId,
      format,
      thumbnail,
    });
  };

  proto.setCustomEmojiStickerSetThumbnail = async function (
    name: string,
    customEmojiId?: string
  ): Promise<boolean> {
    return this._request<boolean>('setCustomEmojiStickerSetThumbnail', {
      name,
      custom_emoji_id: customEmojiId,
    });
  };

  proto.deleteStickerSet = async function (name: string): Promise<boolean> {
    return this._request<boolean>('deleteStickerSet', { name });
  };

  proto.setStickerEmojiList = async function (sticker: string, emojiList: string[]): Promise<boolean> {
    return this._request<boolean>('setStickerEmojiList', {
      sticker,
      emoji_list: emojiList,
    });
  };

  proto.setStickerKeywords = async function (sticker: string, keywords?: string[]): Promise<boolean> {
    return this._request<boolean>('setStickerKeywords', { sticker, keywords });
  };

  proto.setStickerMaskPosition = async function (sticker: string, maskPosition?: unknown): Promise<boolean> {
    return this._request<boolean>('setStickerMaskPosition', {
      sticker,
      mask_position: maskPosition,
    });
  };

  proto.getForumTopicIconStickers = async function (): Promise<Sticker[]> {
    return this._request<Sticker[]>('getForumTopicIconStickers');
  };
}
