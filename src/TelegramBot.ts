/**
 * TelegramBot - Main class for interacting with the Telegram Bot API
 */

import { EventEmitter } from 'eventemitter3';
import createDebug from 'debug';
import { createReadStream, existsSync } from 'node:fs';
import { createWriteStream } from 'node:fs';
import { basename, join } from 'node:path';
import { PassThrough, Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileTypeFromBuffer } from 'file-type';
import mime from 'mime';

import { errors, FatalError, ParseError, TelegramError } from './errors/index.js';
import { TelegramBotPolling } from './TelegramBotPolling.js';
import { TelegramBotWebHook } from './TelegramBotWebHook.js';
import { deprecate } from './utils/deprecate.js';
import { request, requestStream, stringify } from './utils/http.js';

import type {
  Update,
  Message,
  User,
  File,
  ChatId,
  InputFile,
  MessageEntity,
  ReplyMarkup,
  ReplyParameters,
} from './types/telegram-api.js';

import type {
  TelegramBotOptions,
  FileOptions,
  GetUpdatesOptions,
  StartPollingOptions,
  StopPollingOptions,
} from './types/options.js';

import type {
  TelegramBotEvents,
  TelegramBotEventName,
  MessageType,
  MessageMetadata,
  TextRegexpCallback,
  ReplyListener,
} from './types/events.js';

const debug = createDebug('node-telegram-bot-api');

/**
 * Message types that can be emitted as events
 */
const _messageTypes: MessageType[] = [
  'text',
  'animation',
  'audio',
  'channel_chat_created',
  'contact',
  'delete_chat_photo',
  'dice',
  'document',
  'game',
  'group_chat_created',
  'invoice',
  'left_chat_member',
  'location',
  'migrate_from_chat_id',
  'migrate_to_chat_id',
  'new_chat_members',
  'new_chat_photo',
  'new_chat_title',
  'passport_data',
  'photo',
  'pinned_message',
  'poll',
  'sticker',
  'successful_payment',
  'supergroup_chat_created',
  'video',
  'video_note',
  'voice',
  'video_chat_started',
  'video_chat_ended',
  'video_chat_participants_invited',
  'video_chat_scheduled',
  'message_auto_delete_timer_changed',
  'chat_invite_link',
  'chat_member_updated',
  'web_app_data',
  'message_reaction',
];

/**
 * Deprecated message types
 */
const _deprecatedMessageTypes = ['new_chat_participant', 'left_chat_participant'];

/**
 * Formatted send data result
 */
interface FormattedData {
  formData: FormData | null;
  value: string | null;
}

/**
 * TelegramBot class for interacting with the Telegram Bot API
 */
export class TelegramBot extends EventEmitter<TelegramBotEvents> {
  /**
   * Error classes
   */
  static readonly errors = errors;

  /**
   * Message types that the library handles
   */
  static readonly messageTypes: readonly MessageType[] = _messageTypes;

  /**
   * Bot token
   */
  readonly token: string;

  /**
   * Bot options
   */
  readonly options: TelegramBotOptions & {
    baseApiUrl: string;
    filepath: boolean;
    badRejection: boolean;
    testEnvironment: boolean;
    onlyFirstMatch: boolean;
  };

  /** Text regexp callbacks */
  private _textRegexpCallbacks: TextRegexpCallback[] = [];

  /** Reply listener ID counter */
  private _replyListenerId = 0;

  /** Reply listeners */
  private _replyListeners: ReplyListener[] = [];

  /** Polling instance */
  private _polling: TelegramBotPolling | null = null;

  /** WebHook instance */
  private _webHook: TelegramBotWebHook | null = null;

  /**
   * Creates a new TelegramBot instance
   * @param token - Bot token from @BotFather
   * @param options - Configuration options
   */
  constructor(token: string, options: TelegramBotOptions = {}) {
    super();

    this.token = token;
    this.options = {
      ...options,
      polling: options.polling ?? false,
      webHook: options.webHook ?? false,
      baseApiUrl: options.baseApiUrl ?? 'https://api.telegram.org',
      filepath: options.filepath ?? true,
      badRejection: options.badRejection ?? false,
      testEnvironment: options.testEnvironment ?? false,
      onlyFirstMatch: options.onlyFirstMatch ?? false,
    };

    // Auto-start polling if enabled
    if (options.polling) {
      const pollingOptions = typeof options.polling === 'boolean' ? {} : options.polling;
      const autoStart = pollingOptions.autoStart ?? true;
      if (autoStart) {
        void this.startPolling();
      }
    }

    // Auto-open webhook if enabled
    if (options.webHook) {
      const webHookOptions = typeof options.webHook === 'boolean' ? {} : options.webHook;
      const autoOpen = webHookOptions.autoOpen ?? true;
      if (autoOpen) {
        void this.openWebHook();
      }
    }
  }

  /**
   * Add listener for the specified event
   * @param event - Event name
   * @param listener - Event listener
   */
  on<K extends TelegramBotEventName>(
    event: K,
    listener: (...args: TelegramBotEvents[K]) => void
  ): this {
    if (_deprecatedMessageTypes.includes(event as string)) {
      const url = 'https://github.com/yagop/node-telegram-bot-api/blob/master/doc/usage.md#events';
      deprecate(`Events ${_deprecatedMessageTypes.join(',')} are deprecated. See the updated list of events: ${url}`);
    }
    return super.on(event, listener);
  }

  // ===========================================================================
  // Internal Methods
  // ===========================================================================

  /**
   * Builds API URL for the given method
   * @param method - API method name
   * @returns Full API URL
   */
  private _buildURL(method: string): string {
    const testPath = this.options.testEnvironment ? '/test' : '';
    return `${this.options.baseApiUrl}/bot${this.token}${testPath}/${method}`;
  }

  /**
   * Makes a request to the Telegram API
   * @param method - API method name
   * @param params - Request parameters
   * @returns API response result
   */
  async _request<T>(method: string, params: object = {}): Promise<T> {
    // Convert to Record for internal use
    const paramsRecord = params as Record<string, unknown>;
    if (!this.token) {
      throw new FatalError('Telegram Bot Token not provided!');
    }

    const url = this._buildURL(method);

    // Fix special parameters
    this._fixReplyMarkup(paramsRecord);
    this._fixEntitiesField(paramsRecord);
    this._fixReplyParameters(paramsRecord);
    this._fixMessageIds(paramsRecord);

    // Check if we need multipart form data
    const hasFile = this._hasFileData(paramsRecord);

    let body: FormData | string;
    let headers: Record<string, string> | undefined;

    if (hasFile) {
      body = await this._buildFormData(paramsRecord);
    } else {
      body = JSON.stringify(paramsRecord);
      headers = { 'Content-Type': 'application/json' };
    }

    debug('HTTP request to %s: %j', method, paramsRecord);

    return request<T>(url, {
      method: 'POST',
      body,
      headers,
      timeout: this.options.request?.timeout,
    });
  }

  /**
   * Fix reply_markup parameter by JSON-serializing it
   */
  private _fixReplyMarkup(obj: Record<string, unknown>): void {
    const replyMarkup = obj['reply_markup'];
    if (replyMarkup && typeof replyMarkup !== 'string') {
      obj['reply_markup'] = stringify(replyMarkup);
    }
  }

  /**
   * Fix entities fields by JSON-serializing them
   */
  private _fixEntitiesField(obj: Record<string, unknown>): void {
    const fields = ['entities', 'caption_entities', 'explanation_entities'];
    for (const field of fields) {
      const value = obj[field];
      if (value && typeof value !== 'string') {
        obj[field] = stringify(value);
      }
    }
  }

  /**
   * Fix reply_parameters by JSON-serializing it
   */
  private _fixReplyParameters(obj: Record<string, unknown>): void {
    const replyParams = obj['reply_parameters'];
    if (replyParams && typeof replyParams !== 'string') {
      obj['reply_parameters'] = stringify(replyParams);
    }
  }

  /**
   * Fix message_ids by JSON-serializing it
   */
  private _fixMessageIds(obj: Record<string, unknown>): void {
    const messageIds = obj['message_ids'];
    if (messageIds && typeof messageIds !== 'string') {
      obj['message_ids'] = stringify(messageIds);
    }
  }

  /**
   * Check if parameters contain file data
   */
  private _hasFileData(params: Record<string, unknown>): boolean {
    for (const value of Object.values(params)) {
      if (Buffer.isBuffer(value) || value instanceof Readable) {
        return true;
      }
      if (typeof value === 'string' && this.options.filepath && existsSync(value)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Build FormData from parameters
   */
  private async _buildFormData(params: Record<string, unknown>): Promise<FormData> {
    const formData = new FormData();

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) {
        continue;
      }

      if (Buffer.isBuffer(value)) {
        const fileType = await fileTypeFromBuffer(value);
        const mimeType = fileType?.mime ?? 'application/octet-stream';
        const ext = fileType?.ext ?? 'bin';
        const blob = new Blob([value], { type: mimeType });
        formData.append(key, blob, `file.${ext}`);
      } else if (value instanceof Readable) {
        // Collect stream into buffer
        const chunks: Buffer[] = [];
        for await (const chunk of value) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
        }
        const buffer = Buffer.concat(chunks);
        const fileType = await fileTypeFromBuffer(buffer);
        const mimeType = fileType?.mime ?? 'application/octet-stream';
        const ext = fileType?.ext ?? 'bin';
        const blob = new Blob([buffer], { type: mimeType });
        formData.append(key, blob, `file.${ext}`);
      } else if (typeof value === 'string' && this.options.filepath && existsSync(value)) {
        // File path
        const stream = createReadStream(value);
        const chunks: Buffer[] = [];
        for await (const chunk of stream) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
        }
        const buffer = Buffer.concat(chunks);
        const mimeType = mime.getType(value) ?? 'application/octet-stream';
        const blob = new Blob([buffer], { type: mimeType });
        formData.append(key, blob, basename(value));
      } else if (typeof value === 'object') {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, String(value));
      }
    }

    return formData;
  }

  // ===========================================================================
  // Polling & WebHook Methods
  // ===========================================================================

  /**
   * Start polling for updates
   * @param options - Polling options
   */
  async startPolling(options: StartPollingOptions = {}): Promise<void> {
    if (this.hasOpenWebHook()) {
      throw new FatalError('Polling and WebHook are mutually exclusive');
    }

    const restart = options.restart ?? true;

    if (!this._polling) {
      this._polling = new TelegramBotPolling(this);
    }

    return this._polling.start({ restart });
  }

  /**
   * @deprecated Use startPolling() instead
   */
  initPolling(): Promise<void> {
    deprecate('TelegramBot#initPolling() is deprecated. Use TelegramBot#startPolling() instead.');
    return this.startPolling();
  }

  /**
   * Stop polling
   * @param options - Stop options
   */
  async stopPolling(options?: StopPollingOptions): Promise<void> {
    if (!this._polling) {
      return;
    }
    return this._polling.stop(options);
  }

  /**
   * Check if polling is active
   */
  isPolling(): boolean {
    return this._polling?.isPolling() ?? false;
  }

  /**
   * Open WebHook server
   */
  async openWebHook(): Promise<void> {
    if (this.isPolling()) {
      throw new FatalError('WebHook and Polling are mutually exclusive');
    }

    if (!this._webHook) {
      this._webHook = new TelegramBotWebHook(this);
    }

    return this._webHook.open();
  }

  /**
   * Close WebHook server
   */
  async closeWebHook(): Promise<void> {
    if (!this._webHook) {
      return;
    }
    return this._webHook.close();
  }

  /**
   * Check if WebHook is open
   */
  hasOpenWebHook(): boolean {
    return this._webHook?.isOpen() ?? false;
  }

  // ===========================================================================
  // Update Processing
  // ===========================================================================

  /**
   * Process an incoming update
   * @param update - The update to process
   */
  processUpdate(update: Update): void {
    debug('Process Update %j', update);

    const {
      message,
      edited_message: editedMessage,
      channel_post: channelPost,
      edited_channel_post: editedChannelPost,
      business_connection: businessConnection,
      business_message: businessMessage,
      edited_business_message: editedBusinessMessage,
      deleted_business_messages: deletedBusinessMessages,
      message_reaction: messageReaction,
      message_reaction_count: messageReactionCount,
      inline_query: inlineQuery,
      chosen_inline_result: chosenInlineResult,
      callback_query: callbackQuery,
      shipping_query: shippingQuery,
      pre_checkout_query: preCheckoutQuery,
      purchased_paid_media: purchasedPaidMedia,
      poll,
      poll_answer: pollAnswer,
      my_chat_member: myChatMember,
      chat_member: chatMember,
      chat_join_request: chatJoinRequest,
      chat_boost: chatBoost,
      removed_chat_boost: removedChatBoost,
    } = update;

    if (message) {
      this._processMessage(message);
    } else if (editedMessage) {
      debug('Process Update edited_message %j', editedMessage);
      this.emit('edited_message', editedMessage);
      if (editedMessage.text) {
        this.emit('edited_message_text', editedMessage);
      }
      if (editedMessage.caption) {
        this.emit('edited_message_caption', editedMessage);
      }
    } else if (channelPost) {
      debug('Process Update channel_post %j', channelPost);
      this.emit('channel_post', channelPost);
    } else if (editedChannelPost) {
      debug('Process Update edited_channel_post %j', editedChannelPost);
      this.emit('edited_channel_post', editedChannelPost);
      if (editedChannelPost.text) {
        this.emit('edited_channel_post_text', editedChannelPost);
      }
      if (editedChannelPost.caption) {
        this.emit('edited_channel_post_caption', editedChannelPost);
      }
    } else if (businessConnection) {
      debug('Process Update business_connection %j', businessConnection);
      this.emit('business_connection', businessConnection);
    } else if (businessMessage) {
      debug('Process Update business_message %j', businessMessage);
      this.emit('business_message', businessMessage);
    } else if (editedBusinessMessage) {
      debug('Process Update edited_business_message %j', editedBusinessMessage);
      this.emit('edited_business_message', editedBusinessMessage);
    } else if (deletedBusinessMessages) {
      debug('Process Update deleted_business_messages %j', deletedBusinessMessages);
      this.emit('deleted_business_messages', deletedBusinessMessages);
    } else if (messageReaction) {
      debug('Process Update message_reaction %j', messageReaction);
      this.emit('message_reaction', messageReaction);
    } else if (messageReactionCount) {
      debug('Process Update message_reaction_count %j', messageReactionCount);
      this.emit('message_reaction_count', messageReactionCount);
    } else if (inlineQuery) {
      debug('Process Update inline_query %j', inlineQuery);
      this.emit('inline_query', inlineQuery);
    } else if (chosenInlineResult) {
      debug('Process Update chosen_inline_result %j', chosenInlineResult);
      this.emit('chosen_inline_result', chosenInlineResult);
    } else if (callbackQuery) {
      debug('Process Update callback_query %j', callbackQuery);
      this.emit('callback_query', callbackQuery);
    } else if (shippingQuery) {
      debug('Process Update shipping_query %j', shippingQuery);
      this.emit('shipping_query', shippingQuery);
    } else if (preCheckoutQuery) {
      debug('Process Update pre_checkout_query %j', preCheckoutQuery);
      this.emit('pre_checkout_query', preCheckoutQuery);
    } else if (purchasedPaidMedia) {
      debug('Process Update purchased_paid_media %j', purchasedPaidMedia);
      this.emit('purchased_paid_media', purchasedPaidMedia);
    } else if (poll) {
      debug('Process Update poll %j', poll);
      this.emit('poll_state', poll);
    } else if (pollAnswer) {
      debug('Process Update poll_answer %j', pollAnswer);
      this.emit('poll_answer', pollAnswer);
    } else if (chatMember) {
      debug('Process Update chat_member %j', chatMember);
      this.emit('chat_member', chatMember);
    } else if (myChatMember) {
      debug('Process Update my_chat_member %j', myChatMember);
      this.emit('my_chat_member', myChatMember);
    } else if (chatJoinRequest) {
      debug('Process Update chat_join_request %j', chatJoinRequest);
      this.emit('chat_join_request', chatJoinRequest);
    } else if (chatBoost) {
      debug('Process Update chat_boost %j', chatBoost);
      this.emit('chat_boost', chatBoost);
    } else if (removedChatBoost) {
      debug('Process Update removed_chat_boost %j', removedChatBoost);
      this.emit('removed_chat_boost', removedChatBoost);
    }
  }

  /**
   * Process a message
   */
  private _processMessage(message: Message): void {
    debug('Process Update message %j', message);

    const metadata: MessageMetadata = {};

    // Find message type
    metadata.type = _messageTypes.find((messageType) => {
      return message[messageType as keyof Message] !== undefined;
    });

    // Emit message event
    this.emit('message', message, metadata);

    // Emit specific type event
    if (metadata.type) {
      debug('Emitting %s: %j', metadata.type, message);
      // Type assertion needed due to the dynamic nature of the event
      (this.emit as (event: string, ...args: unknown[]) => boolean)(
        metadata.type,
        message,
        metadata
      );
    }

    // Process text regexp callbacks
    if (message.text) {
      debug('Text message');
      this._textRegexpCallbacks.some((reg) => {
        debug('Matching %s with %s', message.text, reg.regexp);

        let regexp = reg.regexp;
        if (!(regexp instanceof RegExp)) {
          regexp = new RegExp(regexp as unknown as string);
          reg.regexp = regexp;
        }

        const result = regexp.exec(message.text!);
        if (!result) {
          return false;
        }

        // Reset index for global regexps
        regexp.lastIndex = 0;
        debug('Matches %s', regexp);
        reg.callback(message, result);

        // Return true to exit .some() if onlyFirstMatch
        return this.options.onlyFirstMatch;
      });
    }

    // Process reply listeners
    if (message.reply_to_message) {
      this._replyListeners.forEach((reply) => {
        if (
          String(reply.chatId) === String(message.chat.id) &&
          reply.messageId === message.reply_to_message!.message_id
        ) {
          reply.callback(message);
        }
      });
    }
  }

  // ===========================================================================
  // Text & Reply Listeners
  // ===========================================================================

  /**
   * Register a RegExp to test against incoming text messages
   * @param regexp - Regular expression to match
   * @param callback - Callback function
   */
  onText(regexp: RegExp, callback: (msg: Message, match: RegExpExecArray | null) => void): void {
    this._textRegexpCallbacks.push({ regexp, callback });
  }

  /**
   * Remove a listener registered with onText()
   * @param regexp - RegExp used in onText()
   * @returns The removed listener or null
   */
  removeTextListener(regexp: RegExp): TextRegexpCallback | null {
    const index = this._textRegexpCallbacks.findIndex(
      (listener) => String(listener.regexp) === String(regexp)
    );
    if (index === -1) {
      return null;
    }
    return this._textRegexpCallbacks.splice(index, 1)[0] ?? null;
  }

  /**
   * Remove all text listeners
   */
  clearTextListeners(): void {
    this._textRegexpCallbacks = [];
  }

  /**
   * Register a reply listener
   * @param chatId - Chat ID
   * @param messageId - Message ID to wait for reply
   * @param callback - Callback function
   * @returns Listener ID
   */
  onReplyToMessage(
    chatId: ChatId,
    messageId: number,
    callback: (msg: Message) => void
  ): number {
    const id = ++this._replyListenerId;
    this._replyListeners.push({ id, chatId, messageId, callback });
    return id;
  }

  /**
   * Remove a reply listener
   * @param replyListenerId - Listener ID
   * @returns The removed listener or null
   */
  removeReplyListener(replyListenerId: number): ReplyListener | null {
    const index = this._replyListeners.findIndex((l) => l.id === replyListenerId);
    if (index === -1) {
      return null;
    }
    return this._replyListeners.splice(index, 1)[0] ?? null;
  }

  /**
   * Remove all reply listeners
   */
  clearReplyListeners(): void {
    this._replyListeners = [];
  }

  // ===========================================================================
  // File Methods
  // ===========================================================================

  /**
   * Get link for a file
   * @param fileId - File identifier
   * @param form - Additional options
   * @returns File URI
   */
  async getFileLink(fileId: string, form: Record<string, unknown> = {}): Promise<string> {
    const file = await this.getFile(fileId, form);
    return `${this.options.baseApiUrl}/file/bot${this.token}/${file.file_path}`;
  }

  /**
   * Get a readable stream for a file
   * @param fileId - File identifier
   * @param form - Additional options
   * @returns Readable stream
   */
  getFileStream(fileId: string, form: Record<string, unknown> = {}): PassThrough {
    const fileStream = new PassThrough();
    (fileStream as PassThrough & { path: string }).path = fileId;

    this.getFileLink(fileId, form)
      .then(async (fileURI) => {
        fileStream.emit('info', { uri: fileURI });
        const stream = await requestStream(fileURI);
        stream.pipe(fileStream);
      })
      .catch((error: Error) => {
        fileStream.emit('error', error);
      });

    return fileStream;
  }

  /**
   * Download a file
   * @param fileId - File identifier
   * @param downloadDir - Directory to save file
   * @param form - Additional options
   * @returns Path to downloaded file
   */
  async downloadFile(
    fileId: string,
    downloadDir: string,
    form: Record<string, unknown> = {}
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const fileStream = this.getFileStream(fileId, form);

      fileStream.on('info', (info: { uri: string }) => {
        const fileName = info.uri.slice(info.uri.lastIndexOf('/') + 1);
        const filePath = join(downloadDir, fileName);

        pipeline(fileStream, createWriteStream(filePath))
          .then(() => resolve(filePath))
          .catch(reject);
      });

      fileStream.on('error', reject);
    });
  }

  // ===========================================================================
  // Core API Methods (will be extended in methods/ modules)
  // ===========================================================================

  /**
   * Get updates using long polling
   * @param options - Options for getUpdates
   * @returns Array of updates
   */
  getUpdates(options: GetUpdatesOptions = {}): Promise<Update[]> {
    return this._request<Update[]>('getUpdates', options);
  }

  /**
   * Get information about the bot
   * @returns Bot user object
   */
  getMe(): Promise<User> {
    return this._request<User>('getMe');
  }

  /**
   * Log out from the cloud Bot API server
   */
  logOut(): Promise<boolean> {
    return this._request<boolean>('logOut');
  }

  /**
   * Close the bot instance
   */
  close(): Promise<boolean> {
    return this._request<boolean>('close');
  }

  /**
   * Get basic info about a file
   * @param fileId - File identifier
   * @param form - Additional options
   * @returns File object
   */
  getFile(fileId: string, form: Record<string, unknown> = {}): Promise<File> {
    return this._request<File>('getFile', { file_id: fileId, ...form });
  }
}

export default TelegramBot;
