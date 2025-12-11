/**
 * Configuration options for TelegramBot
 */

import type {
  ChatId,
  ParseMode,
  MessageEntity,
  ReplyMarkup,
  ReplyParameters,
  LinkPreviewOptions,
  InlineQueryResult,
  BotCommandScope,
  BotCommand,
  ChatPermissions,
  ChatAdministratorRights,
  InputMedia,
  InputPaidMedia,
  InputSticker,
  MaskPosition,
  LabeledPrice,
  ShippingOption,
  PassportElementError,
  ReactionType,
  InputFile,
} from './telegram-api.js';

// ============================================================================
// Constructor Options
// ============================================================================

/**
 * Options for the TelegramBot constructor
 */
export interface TelegramBotOptions {
  /**
   * Set to true to enable polling or provide polling options
   * @default false
   */
  polling?: boolean | PollingOptions;

  /**
   * Set to true to enable webhook or provide webhook options
   * @default false
   */
  webHook?: boolean | WebHookOptions;

  /**
   * Set to true to use the test environment
   * @default false
   */
  testEnvironment?: boolean;

  /**
   * Base API URL
   * @default 'https://api.telegram.org'
   */
  baseApiUrl?: string;

  /**
   * Allow passing file paths as arguments when sending files
   * @default true
   */
  filepath?: boolean;

  /**
   * Custom request options
   */
  request?: RequestOptions;

  /**
   * Set to true to stop after first match in onText callbacks
   * @default false
   */
  onlyFirstMatch?: boolean;

  /**
   * Set to true if Node.js terminates on unhandled rejections
   * @default false
   */
  badRejection?: boolean;
}

/**
 * Options for polling
 */
export interface PollingOptions {
  /**
   * Start polling immediately
   * @default true
   */
  autoStart?: boolean;

  /**
   * Interval between requests in milliseconds
   * @default 300
   */
  interval?: number;

  /**
   * @deprecated Use params.timeout instead
   * Timeout in seconds for long polling
   */
  timeout?: number;

  /**
   * Parameters for getUpdates API call
   */
  params?: GetUpdatesOptions;
}

/**
 * Options for getUpdates
 */
export interface GetUpdatesOptions {
  /**
   * Identifier of the first update to be returned
   */
  offset?: number;

  /**
   * Limits the number of updates to be retrieved
   * @default 100
   */
  limit?: number;

  /**
   * Timeout in seconds for long polling
   * @default 10
   */
  timeout?: number;

  /**
   * List of the update types you want your bot to receive
   */
  allowed_updates?: string[] | string;
}

/**
 * Options for webhook
 */
export interface WebHookOptions {
  /**
   * Open webhook immediately
   * @default true
   */
  autoOpen?: boolean;

  /**
   * Host to bind to
   * @default '0.0.0.0'
   */
  host?: string;

  /**
   * Port to bind to
   * @default 8443
   */
  port?: number;

  /**
   * Path to PEM private key file
   */
  key?: string;

  /**
   * Path to PEM certificate file
   */
  cert?: string;

  /**
   * Path to PFX file
   */
  pfx?: string;

  /**
   * Options for https.createServer()
   */
  https?: HttpsServerOptions;

  /**
   * Health check endpoint
   * @default '/healthz'
   */
  healthEndpoint?: string;
}

/**
 * HTTPS server options
 */
export interface HttpsServerOptions {
  key?: string | Buffer;
  cert?: string | Buffer;
  pfx?: string | Buffer;
  passphrase?: string;
}

/**
 * Custom request options
 */
export interface RequestOptions {
  /**
   * Request timeout in milliseconds
   */
  timeout?: number;

  /**
   * Proxy URL
   */
  proxy?: string;

  /**
   * Custom headers
   */
  headers?: Record<string, string>;

  /**
   * Agent for making requests
   */
  agent?: unknown;
}

// ============================================================================
// File Options
// ============================================================================

/**
 * Options for file uploads
 */
export interface FileOptions {
  /**
   * File name
   */
  filename?: string;

  /**
   * MIME type of the file
   */
  contentType?: string;
}

// ============================================================================
// Method Options
// ============================================================================

/**
 * Base options for sending messages
 */
export interface SendBasicOptions {
  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;

  /**
   * Unique identifier for the target message thread (topic)
   */
  message_thread_id?: number;

  /**
   * Sends the message silently
   */
  disable_notification?: boolean;

  /**
   * Protects the contents of the sent message from forwarding and saving
   */
  protect_content?: boolean;

  /**
   * Unique identifier of the message effect
   */
  message_effect_id?: string;

  /**
   * Description of the message to reply to
   */
  reply_parameters?: ReplyParameters;

  /**
   * Additional interface options
   */
  reply_markup?: ReplyMarkup;
}

/**
 * Options for sendMessage
 */
export interface SendMessageOptions extends SendBasicOptions {
  /**
   * Mode for parsing entities in the message text
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in message text
   */
  entities?: MessageEntity[];

  /**
   * Link preview generation options
   */
  link_preview_options?: LinkPreviewOptions;
}

/**
 * Options for sendPhoto
 */
export interface SendPhotoOptions extends SendBasicOptions {
  /**
   * Photo caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the photo caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Pass True if the caption must be shown above the message media
   */
  show_caption_above_media?: boolean;

  /**
   * Pass True if the photo needs to be covered with a spoiler animation
   */
  has_spoiler?: boolean;
}

/**
 * Options for sendAudio
 */
export interface SendAudioOptions extends SendBasicOptions {
  /**
   * Audio caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the audio caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Duration of the audio in seconds
   */
  duration?: number;

  /**
   * Performer
   */
  performer?: string;

  /**
   * Track name
   */
  title?: string;

  /**
   * Thumbnail of the file
   */
  thumbnail?: InputFile;
}

/**
 * Options for sendDocument
 */
export interface SendDocumentOptions extends SendBasicOptions {
  /**
   * Document caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the document caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Thumbnail of the file
   */
  thumbnail?: InputFile;

  /**
   * Disables automatic server-side content type detection
   */
  disable_content_type_detection?: boolean;
}

/**
 * Options for sendVideo
 */
export interface SendVideoOptions extends SendBasicOptions {
  /**
   * Video caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the video caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Pass True if the caption must be shown above the message media
   */
  show_caption_above_media?: boolean;

  /**
   * Duration of sent video in seconds
   */
  duration?: number;

  /**
   * Video width
   */
  width?: number;

  /**
   * Video height
   */
  height?: number;

  /**
   * Thumbnail of the file
   */
  thumbnail?: InputFile;

  /**
   * Pass True if the uploaded video is suitable for streaming
   */
  supports_streaming?: boolean;

  /**
   * Pass True if the video needs to be covered with a spoiler animation
   */
  has_spoiler?: boolean;
}

/**
 * Options for sendAnimation
 */
export interface SendAnimationOptions extends SendBasicOptions {
  /**
   * Animation caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the animation caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Pass True if the caption must be shown above the message media
   */
  show_caption_above_media?: boolean;

  /**
   * Duration of sent animation in seconds
   */
  duration?: number;

  /**
   * Animation width
   */
  width?: number;

  /**
   * Animation height
   */
  height?: number;

  /**
   * Thumbnail of the file
   */
  thumbnail?: InputFile;

  /**
   * Pass True if the animation needs to be covered with a spoiler animation
   */
  has_spoiler?: boolean;
}

/**
 * Options for sendVoice
 */
export interface SendVoiceOptions extends SendBasicOptions {
  /**
   * Voice message caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the voice message caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Duration of the voice message in seconds
   */
  duration?: number;
}

/**
 * Options for sendVideoNote
 */
export interface SendVideoNoteOptions extends SendBasicOptions {
  /**
   * Duration of sent video in seconds
   */
  duration?: number;

  /**
   * Video width and height
   */
  length?: number;

  /**
   * Thumbnail of the file
   */
  thumbnail?: InputFile;
}

/**
 * Options for sendLocation
 */
export interface SendLocationOptions extends SendBasicOptions {
  /**
   * The radius of uncertainty for the location
   */
  horizontal_accuracy?: number;

  /**
   * Period in seconds during which the location will be updated
   */
  live_period?: number;

  /**
   * The direction in which user is moving
   */
  heading?: number;

  /**
   * Maximum distance for proximity alerts
   */
  proximity_alert_radius?: number;
}

/**
 * Options for editMessageLiveLocation
 */
export interface EditMessageLiveLocationOptions {
  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;

  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;

  /**
   * Direction in which the user is moving
   */
  heading?: number;

  /**
   * Radius of uncertainty for the location
   */
  horizontal_accuracy?: number;

  /**
   * New live location duration in seconds
   */
  live_period?: number;

  /**
   * Maximum distance for proximity alerts
   */
  proximity_alert_radius?: number;

  /**
   * Inline keyboard markup
   */
  reply_markup?: ReplyMarkup;
}

/**
 * Options for sendVenue
 */
export interface SendVenueOptions extends SendBasicOptions {
  /**
   * Foursquare identifier of the venue
   */
  foursquare_id?: string;

  /**
   * Foursquare type of the venue
   */
  foursquare_type?: string;

  /**
   * Google Places identifier of the venue
   */
  google_place_id?: string;

  /**
   * Google Places type of the venue
   */
  google_place_type?: string;
}

/**
 * Options for sendContact
 */
export interface SendContactOptions extends SendBasicOptions {
  /**
   * Contact's last name
   */
  last_name?: string;

  /**
   * Additional data about the contact in the form of a vCard
   */
  vcard?: string;
}

/**
 * Options for sendPoll
 */
export interface SendPollOptions extends SendBasicOptions {
  /**
   * True, if the poll needs to be anonymous
   */
  is_anonymous?: boolean;

  /**
   * Poll type
   */
  type?: 'quiz' | 'regular';

  /**
   * True, if the poll allows multiple answers
   */
  allows_multiple_answers?: boolean;

  /**
   * 0-based identifier of the correct answer option (required for quiz mode)
   */
  correct_option_id?: number;

  /**
   * Text shown when a user chooses an incorrect answer
   */
  explanation?: string;

  /**
   * Mode for parsing entities in the explanation
   */
  explanation_parse_mode?: ParseMode;

  /**
   * List of special entities in the explanation
   */
  explanation_entities?: MessageEntity[];

  /**
   * Amount of time in seconds the poll will be active after creation
   */
  open_period?: number;

  /**
   * Point in time when the poll will be automatically closed
   */
  close_date?: number;

  /**
   * True, if the poll needs to be immediately closed
   */
  is_closed?: boolean;

  /**
   * Mode for parsing entities in the question
   */
  question_parse_mode?: ParseMode;

  /**
   * List of special entities in the question
   */
  question_entities?: MessageEntity[];
}

/**
 * Options for sendDice
 */
export interface SendDiceOptions extends SendBasicOptions {
  /**
   * Emoji on which the dice throw animation is based
   */
  emoji?: string;
}

/**
 * Options for sendSticker
 */
export interface SendStickerOptions extends SendBasicOptions {
  /**
   * Emoji associated with the sticker
   */
  emoji?: string;
}

/**
 * Options for sendMediaGroup
 */
export interface SendMediaGroupOptions {
  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;

  /**
   * Unique identifier for the target message thread
   */
  message_thread_id?: number;

  /**
   * Sends messages silently
   */
  disable_notification?: boolean;

  /**
   * Protects the contents of the sent messages
   */
  protect_content?: boolean;

  /**
   * Unique identifier of the message effect
   */
  message_effect_id?: string;

  /**
   * Description of the message to reply to
   */
  reply_parameters?: ReplyParameters;
}

/**
 * Options for copyMessage
 */
export interface CopyMessageOptions extends SendBasicOptions {
  /**
   * New caption for media
   */
  caption?: string;

  /**
   * Mode for parsing entities in the new caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the new caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Pass True if the caption must be shown above the message media
   */
  show_caption_above_media?: boolean;
}

/**
 * Options for copyMessages
 */
export interface CopyMessagesOptions {
  /**
   * Unique identifier for the target message thread
   */
  message_thread_id?: number;

  /**
   * Sends messages silently
   */
  disable_notification?: boolean;

  /**
   * Protects the contents of the sent messages
   */
  protect_content?: boolean;

  /**
   * Pass True to copy the messages without their captions
   */
  remove_caption?: boolean;
}

/**
 * Options for forwardMessage
 */
export interface ForwardMessageOptions {
  /**
   * Unique identifier for the target message thread
   */
  message_thread_id?: number;

  /**
   * Sends the message silently
   */
  disable_notification?: boolean;

  /**
   * Protects the contents of the forwarded message
   */
  protect_content?: boolean;
}

/**
 * Options for forwardMessages
 */
export interface ForwardMessagesOptions extends ForwardMessageOptions {}

/**
 * Options for answerCallbackQuery
 */
export interface AnswerCallbackQueryOptions {
  /**
   * Text of the notification
   */
  text?: string;

  /**
   * If True, an alert will be shown
   */
  show_alert?: boolean;

  /**
   * URL that will be opened by the user's client
   */
  url?: string;

  /**
   * Maximum amount of time in seconds that the result can be cached
   */
  cache_time?: number;
}

/**
 * Options for editMessageText
 */
export interface EditMessageTextOptions {
  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;

  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;

  /**
   * Mode for parsing entities in the message text
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in message text
   */
  entities?: MessageEntity[];

  /**
   * Link preview generation options
   */
  link_preview_options?: LinkPreviewOptions;

  /**
   * Inline keyboard markup
   */
  reply_markup?: ReplyMarkup;
}

/**
 * Options for editMessageCaption
 */
export interface EditMessageCaptionOptions {
  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;

  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;

  /**
   * New caption of the message
   */
  caption?: string;

  /**
   * Mode for parsing entities in the message caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Pass True if the caption must be shown above the message media
   */
  show_caption_above_media?: boolean;

  /**
   * Inline keyboard markup
   */
  reply_markup?: ReplyMarkup;
}

/**
 * Options for editMessageMedia
 */
export interface EditMessageMediaOptions {
  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;

  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;

  /**
   * Inline keyboard markup
   */
  reply_markup?: ReplyMarkup;
}

/**
 * Options for editMessageReplyMarkup
 */
export interface EditMessageReplyMarkupOptions {
  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;

  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;
}

/**
 * Options for deleteMessage
 */
export interface DeleteMessageOptions {
  /**
   * Unique identifier of the business connection
   */
  business_connection_id?: string;
}

/**
 * Options for answerInlineQuery
 */
export interface AnswerInlineQueryOptions {
  /**
   * Maximum amount of time in seconds that the result can be cached
   */
  cache_time?: number;

  /**
   * Pass True if results may be cached on the server side only for the user
   */
  is_personal?: boolean;

  /**
   * Offset that a client should send in the next query
   */
  next_offset?: string;

  /**
   * Button to be shown above inline query results
   */
  button?: InlineQueryResultsButton;
}

/**
 * Button to be shown above inline query results
 */
export interface InlineQueryResultsButton {
  /**
   * Label text on the button
   */
  text: string;

  /**
   * Description of the Web App
   */
  web_app?: { url: string };

  /**
   * Deep-linking parameter
   */
  start_parameter?: string;
}

/**
 * Options for getUserProfilePhotos
 */
export interface GetUserProfilePhotosOptions {
  /**
   * Sequential number of the first photo to be returned
   */
  offset?: number;

  /**
   * Limits the number of photos to be retrieved
   */
  limit?: number;
}

/**
 * Options for banChatMember
 */
export interface BanChatMemberOptions {
  /**
   * Date when the user will be unbanned (Unix time)
   */
  until_date?: number;

  /**
   * Pass True to delete all messages from the chat
   */
  revoke_messages?: boolean;
}

/**
 * Options for unbanChatMember
 */
export interface UnbanChatMemberOptions {
  /**
   * Do nothing if the user is not banned
   */
  only_if_banned?: boolean;
}

/**
 * Options for restrictChatMember
 */
export interface RestrictChatMemberOptions {
  /**
   * Pass True if chat permissions are set independently
   */
  use_independent_chat_permissions?: boolean;

  /**
   * Date when restrictions will be lifted (Unix time)
   */
  until_date?: number;
}

/**
 * Options for promoteChatMember
 */
export interface PromoteChatMemberOptions {
  is_anonymous?: boolean;
  can_manage_chat?: boolean;
  can_delete_messages?: boolean;
  can_manage_video_chats?: boolean;
  can_restrict_members?: boolean;
  can_promote_members?: boolean;
  can_change_info?: boolean;
  can_invite_users?: boolean;
  can_post_stories?: boolean;
  can_edit_stories?: boolean;
  can_delete_stories?: boolean;
  can_post_messages?: boolean;
  can_edit_messages?: boolean;
  can_pin_messages?: boolean;
  can_manage_topics?: boolean;
}

/**
 * Options for createChatInviteLink
 */
export interface CreateChatInviteLinkOptions {
  /**
   * Invite link name
   */
  name?: string;

  /**
   * Point in time when the link will expire (Unix time)
   */
  expire_date?: number;

  /**
   * Maximum number of users that can join using this link
   */
  member_limit?: number;

  /**
   * True, if users joining via the link need to be approved
   */
  creates_join_request?: boolean;
}

/**
 * Options for editChatInviteLink
 */
export interface EditChatInviteLinkOptions extends CreateChatInviteLinkOptions {}

/**
 * Options for sendInvoice
 */
export interface SendInvoiceOptions extends SendBasicOptions {
  /**
   * The maximum accepted amount for tips in the smallest units of the currency
   */
  max_tip_amount?: number;

  /**
   * Suggested amounts of tip in the smallest units of the currency
   */
  suggested_tip_amounts?: number[];

  /**
   * Unique deep-linking parameter
   */
  start_parameter?: string;

  /**
   * JSON-serialized data about the invoice
   */
  provider_data?: string;

  /**
   * URL of the product photo
   */
  photo_url?: string;

  /**
   * Photo size in bytes
   */
  photo_size?: number;

  /**
   * Photo width
   */
  photo_width?: number;

  /**
   * Photo height
   */
  photo_height?: number;

  /**
   * Pass True if you require the user's full name
   */
  need_name?: boolean;

  /**
   * Pass True if you require the user's phone number
   */
  need_phone_number?: boolean;

  /**
   * Pass True if you require the user's email address
   */
  need_email?: boolean;

  /**
   * Pass True if you require the user's shipping address
   */
  need_shipping_address?: boolean;

  /**
   * Pass True if the user's phone number should be sent to provider
   */
  send_phone_number_to_provider?: boolean;

  /**
   * Pass True if the user's email address should be sent to provider
   */
  send_email_to_provider?: boolean;

  /**
   * Pass True if the final price depends on the shipping method
   */
  is_flexible?: boolean;
}

/**
 * Options for sendGame
 */
export interface SendGameOptions extends SendBasicOptions {}

/**
 * Options for setGameScore
 */
export interface SetGameScoreOptions {
  /**
   * Pass True if the high score should be forced
   */
  force?: boolean;

  /**
   * Pass True if the game message should not be edited
   */
  disable_edit_message?: boolean;

  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;
}

/**
 * Options for getGameHighScores
 */
export interface GetGameHighScoresOptions {
  /**
   * Required if inline_message_id is not specified
   */
  chat_id?: ChatId;

  /**
   * Required if inline_message_id is not specified
   */
  message_id?: number;

  /**
   * Required if chat_id and message_id are not specified
   */
  inline_message_id?: string;
}

/**
 * Options for setWebHook
 */
export interface SetWebHookOptions {
  /**
   * Upload your public key certificate
   */
  certificate?: InputFile;

  /**
   * The fixed IP address which will be used to send webhook requests
   */
  ip_address?: string;

  /**
   * Maximum allowed number of simultaneous connections
   */
  max_connections?: number;

  /**
   * List of update types you want your bot to receive
   */
  allowed_updates?: string[];

  /**
   * Pass True to drop all pending updates
   */
  drop_pending_updates?: boolean;

  /**
   * A secret token to be sent in a header
   */
  secret_token?: string;
}

/**
 * Options for deleteWebHook
 */
export interface DeleteWebHookOptions {
  /**
   * Pass True to drop all pending updates
   */
  drop_pending_updates?: boolean;
}

/**
 * Options for createForumTopic
 */
export interface CreateForumTopicOptions {
  /**
   * Color of the topic icon
   */
  icon_color?: number;

  /**
   * Custom emoji identifier of the topic icon
   */
  icon_custom_emoji_id?: string;
}

/**
 * Options for editForumTopic
 */
export interface EditForumTopicOptions {
  /**
   * New topic name
   */
  name?: string;

  /**
   * Custom emoji identifier of the topic icon
   */
  icon_custom_emoji_id?: string;
}

/**
 * Options for stopPolling
 */
export interface StopPollingOptions {
  /**
   * Cancel the current request
   */
  cancel?: boolean;

  /**
   * Reason for stopping
   */
  reason?: string;
}

/**
 * Options for startPolling
 */
export interface StartPollingOptions {
  /**
   * Restart polling if already running
   */
  restart?: boolean;
}

/**
 * Options for sendPaidMedia
 */
export interface SendPaidMediaOptions extends SendBasicOptions {
  /**
   * Media caption
   */
  caption?: string;

  /**
   * Mode for parsing entities in the media caption
   */
  parse_mode?: ParseMode;

  /**
   * List of special entities that appear in the caption
   */
  caption_entities?: MessageEntity[];

  /**
   * Pass True if the caption must be shown above the message media
   */
  show_caption_above_media?: boolean;

  /**
   * Bot-defined paid media payload
   */
  payload?: string;
}

/**
 * Options for creating a new sticker set
 */
export interface CreateNewStickerSetOptions {
  /**
   * Type of stickers in the set
   */
  sticker_type?: 'regular' | 'mask' | 'custom_emoji';

  /**
   * Pass True if stickers in the set must be repainted
   */
  needs_repainting?: boolean;
}

/**
 * Options for adding a sticker to a set
 */
export interface AddStickerToSetOptions {}

/**
 * Options for setMyCommands
 */
export interface SetMyCommandsOptions {
  /**
   * A JSON-serialized object describing scope of users
   */
  scope?: BotCommandScope;

  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for getMyCommands
 */
export interface GetMyCommandsOptions {
  /**
   * A JSON-serialized object describing scope of users
   */
  scope?: BotCommandScope;

  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for deleteMyCommands
 */
export interface DeleteMyCommandsOptions extends GetMyCommandsOptions {}

/**
 * Options for setMyName
 */
export interface SetMyNameOptions {
  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for getMyName
 */
export interface GetMyNameOptions {
  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for setMyDescription
 */
export interface SetMyDescriptionOptions {
  /**
   * New bot description
   */
  description?: string;

  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for getMyDescription
 */
export interface GetMyDescriptionOptions {
  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for setMyShortDescription
 */
export interface SetMyShortDescriptionOptions {
  /**
   * New short description for the bot
   */
  short_description?: string;

  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for getMyShortDescription
 */
export interface GetMyShortDescriptionOptions {
  /**
   * A two-letter ISO 639-1 language code
   */
  language_code?: string;
}

/**
 * Options for setChatMenuButton
 */
export interface SetChatMenuButtonOptions {
  /**
   * Unique identifier for the target private chat
   */
  chat_id?: ChatId;
}

/**
 * Options for getChatMenuButton
 */
export interface GetChatMenuButtonOptions {
  /**
   * Unique identifier for the target private chat
   */
  chat_id?: ChatId;
}

/**
 * Options for setMyDefaultAdministratorRights
 */
export interface SetMyDefaultAdministratorRightsOptions {
  /**
   * A JSON-serialized object describing new default administrator rights
   */
  rights?: ChatAdministratorRights;

  /**
   * Pass True to change default rights for channels
   */
  for_channels?: boolean;
}

/**
 * Options for getMyDefaultAdministratorRights
 */
export interface GetMyDefaultAdministratorRightsOptions {
  /**
   * Pass True to get default rights for channels
   */
  for_channels?: boolean;
}

/**
 * Options for setMessageReaction
 */
export interface SetMessageReactionOptions {
  /**
   * Pass True to set the reaction with a big animation
   */
  is_big?: boolean;
}

/**
 * Options for setChatPermissions
 */
export interface SetChatPermissionsOptions {
  /**
   * Pass True if chat permissions are set independently
   */
  use_independent_chat_permissions?: boolean;
}
