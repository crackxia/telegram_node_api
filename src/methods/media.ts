/**
 * Media-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  Message,
  ChatId,
  InputFile,
  InputMedia,
} from '../types/telegram-api.js';
import type {
  SendPhotoOptions,
  SendAudioOptions,
  SendDocumentOptions,
  SendVideoOptions,
  SendAnimationOptions,
  SendVoiceOptions,
  SendVideoNoteOptions,
  SendMediaGroupOptions,
  SendLocationOptions,
  SendVenueOptions,
  SendContactOptions,
  SendPollOptions,
  SendDiceOptions,
  EditMessageLiveLocationOptions,
  EditMessageMediaOptions,
} from '../types/options.js';

/**
 * Extend TelegramBot with media methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    /**
     * Send a photo
     * @param chatId - Target chat ID
     * @param photo - Photo to send (file_id, URL, or InputFile)
     * @param options - Additional options
     * @returns Sent message
     */
    sendPhoto(chatId: ChatId, photo: InputFile, options?: SendPhotoOptions): Promise<Message>;

    /**
     * Send an audio file
     * @param chatId - Target chat ID
     * @param audio - Audio to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendAudio(chatId: ChatId, audio: InputFile, options?: SendAudioOptions): Promise<Message>;

    /**
     * Send a document
     * @param chatId - Target chat ID
     * @param document - Document to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendDocument(chatId: ChatId, document: InputFile, options?: SendDocumentOptions): Promise<Message>;

    /**
     * Send a video
     * @param chatId - Target chat ID
     * @param video - Video to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendVideo(chatId: ChatId, video: InputFile, options?: SendVideoOptions): Promise<Message>;

    /**
     * Send an animation (GIF or H.264/MPEG-4 AVC video without sound)
     * @param chatId - Target chat ID
     * @param animation - Animation to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendAnimation(chatId: ChatId, animation: InputFile, options?: SendAnimationOptions): Promise<Message>;

    /**
     * Send a voice message
     * @param chatId - Target chat ID
     * @param voice - Voice to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendVoice(chatId: ChatId, voice: InputFile, options?: SendVoiceOptions): Promise<Message>;

    /**
     * Send a video note
     * @param chatId - Target chat ID
     * @param videoNote - Video note to send
     * @param options - Additional options
     * @returns Sent message
     */
    sendVideoNote(chatId: ChatId, videoNote: InputFile, options?: SendVideoNoteOptions): Promise<Message>;

    /**
     * Send a group of photos, videos, documents or audios as an album
     * @param chatId - Target chat ID
     * @param media - Array of InputMedia objects
     * @param options - Additional options
     * @returns Array of sent messages
     */
    sendMediaGroup(chatId: ChatId, media: InputMedia[], options?: SendMediaGroupOptions): Promise<Message[]>;

    /**
     * Send a location
     * @param chatId - Target chat ID
     * @param latitude - Latitude
     * @param longitude - Longitude
     * @param options - Additional options
     * @returns Sent message
     */
    sendLocation(
      chatId: ChatId,
      latitude: number,
      longitude: number,
      options?: SendLocationOptions
    ): Promise<Message>;

    /**
     * Edit a live location message
     * @param latitude - New latitude
     * @param longitude - New longitude
     * @param options - Edit options
     * @returns Edited message or true for inline messages
     */
    editMessageLiveLocation(
      latitude: number,
      longitude: number,
      options: EditMessageLiveLocationOptions
    ): Promise<Message | boolean>;

    /**
     * Stop updating a live location message
     * @param options - Options with chat_id/message_id or inline_message_id
     * @returns Edited message or true for inline messages
     */
    stopMessageLiveLocation(options: EditMessageLiveLocationOptions): Promise<Message | boolean>;

    /**
     * Send a venue
     * @param chatId - Target chat ID
     * @param latitude - Latitude
     * @param longitude - Longitude
     * @param title - Venue name
     * @param address - Venue address
     * @param options - Additional options
     * @returns Sent message
     */
    sendVenue(
      chatId: ChatId,
      latitude: number,
      longitude: number,
      title: string,
      address: string,
      options?: SendVenueOptions
    ): Promise<Message>;

    /**
     * Send a contact
     * @param chatId - Target chat ID
     * @param phoneNumber - Contact's phone number
     * @param firstName - Contact's first name
     * @param options - Additional options
     * @returns Sent message
     */
    sendContact(
      chatId: ChatId,
      phoneNumber: string,
      firstName: string,
      options?: SendContactOptions
    ): Promise<Message>;

    /**
     * Send a poll
     * @param chatId - Target chat ID
     * @param question - Poll question
     * @param pollOptions - Array of answer options
     * @param options - Additional options
     * @returns Sent message
     */
    sendPoll(
      chatId: ChatId,
      question: string,
      pollOptions: Array<{ text: string; text_parse_mode?: string; text_entities?: unknown[] }>,
      options?: SendPollOptions
    ): Promise<Message>;

    /**
     * Stop a poll
     * @param chatId - Chat ID
     * @param messageId - Message ID
     * @param options - Additional options
     * @returns Stopped poll
     */
    stopPoll(chatId: ChatId, messageId: number, options?: { reply_markup?: unknown }): Promise<unknown>;

    /**
     * Send a dice
     * @param chatId - Target chat ID
     * @param options - Additional options
     * @returns Sent message
     */
    sendDice(chatId: ChatId, options?: SendDiceOptions): Promise<Message>;

    /**
     * Edit message media
     * @param media - New media content
     * @param options - Edit options
     * @returns Edited message or true for inline messages
     */
    editMessageMedia(media: InputMedia, options: EditMessageMediaOptions): Promise<Message | boolean>;
  }
}

/**
 * Install media methods on TelegramBot prototype
 */
export function installMediaMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.sendPhoto = async function (
    chatId: ChatId,
    photo: InputFile,
    options: SendPhotoOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendPhoto', {
      chat_id: chatId,
      photo,
      ...options,
    });
  };

  proto.sendAudio = async function (
    chatId: ChatId,
    audio: InputFile,
    options: SendAudioOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendAudio', {
      chat_id: chatId,
      audio,
      ...options,
    });
  };

  proto.sendDocument = async function (
    chatId: ChatId,
    document: InputFile,
    options: SendDocumentOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendDocument', {
      chat_id: chatId,
      document,
      ...options,
    });
  };

  proto.sendVideo = async function (
    chatId: ChatId,
    video: InputFile,
    options: SendVideoOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendVideo', {
      chat_id: chatId,
      video,
      ...options,
    });
  };

  proto.sendAnimation = async function (
    chatId: ChatId,
    animation: InputFile,
    options: SendAnimationOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendAnimation', {
      chat_id: chatId,
      animation,
      ...options,
    });
  };

  proto.sendVoice = async function (
    chatId: ChatId,
    voice: InputFile,
    options: SendVoiceOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendVoice', {
      chat_id: chatId,
      voice,
      ...options,
    });
  };

  proto.sendVideoNote = async function (
    chatId: ChatId,
    videoNote: InputFile,
    options: SendVideoNoteOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendVideoNote', {
      chat_id: chatId,
      video_note: videoNote,
      ...options,
    });
  };

  proto.sendMediaGroup = async function (
    chatId: ChatId,
    media: InputMedia[],
    options: SendMediaGroupOptions = {}
  ): Promise<Message[]> {
    return this._request<Message[]>('sendMediaGroup', {
      chat_id: chatId,
      media,
      ...options,
    });
  };

  proto.sendLocation = async function (
    chatId: ChatId,
    latitude: number,
    longitude: number,
    options: SendLocationOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendLocation', {
      chat_id: chatId,
      latitude,
      longitude,
      ...options,
    });
  };

  proto.editMessageLiveLocation = async function (
    latitude: number,
    longitude: number,
    options: EditMessageLiveLocationOptions
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('editMessageLiveLocation', {
      latitude,
      longitude,
      ...options,
    });
  };

  proto.stopMessageLiveLocation = async function (
    options: EditMessageLiveLocationOptions
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('stopMessageLiveLocation', options);
  };

  proto.sendVenue = async function (
    chatId: ChatId,
    latitude: number,
    longitude: number,
    title: string,
    address: string,
    options: SendVenueOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendVenue', {
      chat_id: chatId,
      latitude,
      longitude,
      title,
      address,
      ...options,
    });
  };

  proto.sendContact = async function (
    chatId: ChatId,
    phoneNumber: string,
    firstName: string,
    options: SendContactOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendContact', {
      chat_id: chatId,
      phone_number: phoneNumber,
      first_name: firstName,
      ...options,
    });
  };

  proto.sendPoll = async function (
    chatId: ChatId,
    question: string,
    pollOptions: Array<{ text: string; text_parse_mode?: string; text_entities?: unknown[] }>,
    options: SendPollOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendPoll', {
      chat_id: chatId,
      question,
      options: pollOptions,
      ...options,
    });
  };

  proto.stopPoll = async function (
    chatId: ChatId,
    messageId: number,
    options: { reply_markup?: unknown } = {}
  ): Promise<unknown> {
    return this._request<unknown>('stopPoll', {
      chat_id: chatId,
      message_id: messageId,
      ...options,
    });
  };

  proto.sendDice = async function (
    chatId: ChatId,
    options: SendDiceOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendDice', {
      chat_id: chatId,
      ...options,
    });
  };

  proto.editMessageMedia = async function (
    media: InputMedia,
    options: EditMessageMediaOptions
  ): Promise<Message | boolean> {
    return this._request<Message | boolean>('editMessageMedia', {
      media,
      ...options,
    });
  };
}
