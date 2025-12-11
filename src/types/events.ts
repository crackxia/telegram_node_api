/**
 * Event types for TelegramBot
 */

import type {
  Message,
  CallbackQuery,
  InlineQuery,
  ChosenInlineResult,
  ShippingQuery,
  PreCheckoutQuery,
  Poll,
  PollAnswer,
  ChatMemberUpdated,
  ChatJoinRequest,
  ChatBoostUpdated,
  ChatBoostRemoved,
  MessageReactionUpdated,
  MessageReactionCountUpdated,
  BusinessConnection,
  BusinessMessagesDeleted,
  PaidMediaPurchased,
} from './telegram-api.js';

/**
 * Message types that can be emitted as events
 */
export type MessageType =
  | 'text'
  | 'animation'
  | 'audio'
  | 'channel_chat_created'
  | 'contact'
  | 'delete_chat_photo'
  | 'dice'
  | 'document'
  | 'game'
  | 'group_chat_created'
  | 'invoice'
  | 'left_chat_member'
  | 'location'
  | 'migrate_from_chat_id'
  | 'migrate_to_chat_id'
  | 'new_chat_members'
  | 'new_chat_photo'
  | 'new_chat_title'
  | 'passport_data'
  | 'photo'
  | 'pinned_message'
  | 'poll'
  | 'sticker'
  | 'successful_payment'
  | 'supergroup_chat_created'
  | 'video'
  | 'video_note'
  | 'voice'
  | 'video_chat_started'
  | 'video_chat_ended'
  | 'video_chat_participants_invited'
  | 'video_chat_scheduled'
  | 'message_auto_delete_timer_changed'
  | 'chat_invite_link'
  | 'chat_member_updated'
  | 'web_app_data'
  | 'message_reaction';

/**
 * Metadata about a message event
 */
export interface MessageMetadata {
  /**
   * Type of message content
   */
  type?: MessageType;
}

/**
 * Text regexp callback info
 */
export interface TextRegexpCallback {
  /**
   * Regular expression to match
   */
  regexp: RegExp;

  /**
   * Callback function
   */
  callback: (msg: Message, match: RegExpExecArray | null) => void;
}

/**
 * Reply listener info
 */
export interface ReplyListener {
  /**
   * Unique identifier for this listener
   */
  id: number;

  /**
   * Chat ID to listen in
   */
  chatId: number | string;

  /**
   * Message ID to listen for replies to
   */
  messageId: number;

  /**
   * Callback function
   */
  callback: (msg: Message) => void;
}

/**
 * Event map for TelegramBot
 * Maps event names to their argument types
 */
export interface TelegramBotEvents {
  // ============================================================================
  // Message Events
  // ============================================================================

  /** Emitted when any message is received */
  message: [message: Message, metadata: MessageMetadata];

  /** Emitted when a text message is received */
  text: [message: Message, metadata: MessageMetadata];

  /** Emitted when a photo message is received */
  photo: [message: Message, metadata: MessageMetadata];

  /** Emitted when an audio message is received */
  audio: [message: Message, metadata: MessageMetadata];

  /** Emitted when a video message is received */
  video: [message: Message, metadata: MessageMetadata];

  /** Emitted when a voice message is received */
  voice: [message: Message, metadata: MessageMetadata];

  /** Emitted when a document message is received */
  document: [message: Message, metadata: MessageMetadata];

  /** Emitted when a sticker message is received */
  sticker: [message: Message, metadata: MessageMetadata];

  /** Emitted when an animation message is received */
  animation: [message: Message, metadata: MessageMetadata];

  /** Emitted when a video note message is received */
  video_note: [message: Message, metadata: MessageMetadata];

  /** Emitted when a contact message is received */
  contact: [message: Message, metadata: MessageMetadata];

  /** Emitted when a location message is received */
  location: [message: Message, metadata: MessageMetadata];

  /** Emitted when a venue message is received */
  venue: [message: Message, metadata: MessageMetadata];

  /** Emitted when a dice message is received */
  dice: [message: Message, metadata: MessageMetadata];

  /** Emitted when a game message is received */
  game: [message: Message, metadata: MessageMetadata];

  /** Emitted when a poll message is received */
  poll: [message: Message, metadata: MessageMetadata];

  /** Emitted when an invoice message is received */
  invoice: [message: Message, metadata: MessageMetadata];

  /** Emitted when a successful payment message is received */
  successful_payment: [message: Message, metadata: MessageMetadata];

  /** Emitted when passport data is received */
  passport_data: [message: Message, metadata: MessageMetadata];

  /** Emitted when new chat members join */
  new_chat_members: [message: Message, metadata: MessageMetadata];

  /** Emitted when a chat member leaves */
  left_chat_member: [message: Message, metadata: MessageMetadata];

  /** Emitted when the chat title is changed */
  new_chat_title: [message: Message, metadata: MessageMetadata];

  /** Emitted when the chat photo is changed */
  new_chat_photo: [message: Message, metadata: MessageMetadata];

  /** Emitted when the chat photo is deleted */
  delete_chat_photo: [message: Message, metadata: MessageMetadata];

  /** Emitted when a group is created */
  group_chat_created: [message: Message, metadata: MessageMetadata];

  /** Emitted when a supergroup is created */
  supergroup_chat_created: [message: Message, metadata: MessageMetadata];

  /** Emitted when a channel is created */
  channel_chat_created: [message: Message, metadata: MessageMetadata];

  /** Emitted when a message is pinned */
  pinned_message: [message: Message, metadata: MessageMetadata];

  /** Emitted when a chat migrates to a supergroup */
  migrate_to_chat_id: [message: Message, metadata: MessageMetadata];

  /** Emitted when a chat migrates from a group */
  migrate_from_chat_id: [message: Message, metadata: MessageMetadata];

  /** Emitted when auto-delete timer is changed */
  message_auto_delete_timer_changed: [message: Message, metadata: MessageMetadata];

  /** Emitted when web app data is received */
  web_app_data: [message: Message, metadata: MessageMetadata];

  /** Emitted when a video chat is scheduled */
  video_chat_scheduled: [message: Message, metadata: MessageMetadata];

  /** Emitted when a video chat starts */
  video_chat_started: [message: Message, metadata: MessageMetadata];

  /** Emitted when a video chat ends */
  video_chat_ended: [message: Message, metadata: MessageMetadata];

  /** Emitted when participants are invited to a video chat */
  video_chat_participants_invited: [message: Message, metadata: MessageMetadata];

  // ============================================================================
  // Edited Message Events
  // ============================================================================

  /** Emitted when a message is edited */
  edited_message: [message: Message];

  /** Emitted when a message text is edited */
  edited_message_text: [message: Message];

  /** Emitted when a message caption is edited */
  edited_message_caption: [message: Message];

  // ============================================================================
  // Channel Post Events
  // ============================================================================

  /** Emitted when a channel post is received */
  channel_post: [message: Message];

  /** Emitted when a channel post is edited */
  edited_channel_post: [message: Message];

  /** Emitted when a channel post text is edited */
  edited_channel_post_text: [message: Message];

  /** Emitted when a channel post caption is edited */
  edited_channel_post_caption: [message: Message];

  // ============================================================================
  // Business Events
  // ============================================================================

  /** Emitted when a business connection is established or updated */
  business_connection: [connection: BusinessConnection];

  /** Emitted when a business message is received */
  business_message: [message: Message];

  /** Emitted when a business message is edited */
  edited_business_message: [message: Message];

  /** Emitted when business messages are deleted */
  deleted_business_messages: [messages: BusinessMessagesDeleted];

  // ============================================================================
  // Query Events
  // ============================================================================

  /** Emitted when a callback query is received */
  callback_query: [query: CallbackQuery];

  /** Emitted when an inline query is received */
  inline_query: [query: InlineQuery];

  /** Emitted when an inline query result is chosen */
  chosen_inline_result: [result: ChosenInlineResult];

  // ============================================================================
  // Payment Events
  // ============================================================================

  /** Emitted when a shipping query is received */
  shipping_query: [query: ShippingQuery];

  /** Emitted when a pre-checkout query is received */
  pre_checkout_query: [query: PreCheckoutQuery];

  /** Emitted when paid media is purchased */
  purchased_paid_media: [media: PaidMediaPurchased];

  // ============================================================================
  // Poll Events
  // ============================================================================

  /** Emitted when a poll state changes */
  poll_state: [poll: Poll];

  /** Emitted when a poll answer is received */
  poll_answer: [answer: PollAnswer];

  // ============================================================================
  // Chat Member Events
  // ============================================================================

  /** Emitted when a chat member's status is updated */
  chat_member: [member: ChatMemberUpdated];

  /** Emitted when the bot's chat member status is updated */
  my_chat_member: [member: ChatMemberUpdated];

  /** Emitted when a user requests to join a chat */
  chat_join_request: [request: ChatJoinRequest];

  // ============================================================================
  // Boost Events
  // ============================================================================

  /** Emitted when a chat is boosted */
  chat_boost: [boost: ChatBoostUpdated];

  /** Emitted when a chat boost is removed */
  removed_chat_boost: [boost: ChatBoostRemoved];

  // ============================================================================
  // Reaction Events
  // ============================================================================

  /** Emitted when a message reaction is updated */
  message_reaction: [reaction: MessageReactionUpdated];

  /** Emitted when message reaction counts are updated */
  message_reaction_count: [count: MessageReactionCountUpdated];

  // ============================================================================
  // Error Events
  // ============================================================================

  /** Emitted when a polling error occurs */
  polling_error: [error: Error];

  /** Emitted when a webhook error occurs */
  webhook_error: [error: Error];

  /** Emitted when a fatal error occurs */
  error: [error: Error];
}

/**
 * All event names that can be emitted
 */
export type TelegramBotEventName = keyof TelegramBotEvents;

/**
 * Event listener function type
 */
export type TelegramBotEventListener<E extends TelegramBotEventName> = (
  ...args: TelegramBotEvents[E]
) => void;
