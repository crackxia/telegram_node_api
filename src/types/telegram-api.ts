/**
 * Telegram Bot API Types
 * Based on Bot API 7.11 (December 2024)
 * @see https://core.telegram.org/bots/api
 */

// ============================================================================
// Basic Types
// ============================================================================

/** Unique identifier for a chat or user */
export type ChatId = number | string;

/** Unique identifier for a message */
export type MessageId = number;

/** Unique identifier for a file */
export type FileId = string;

/** Parse mode for text formatting */
export type ParseMode = 'Markdown' | 'MarkdownV2' | 'HTML';

/** Input file: can be file_id, URL, or local file path */
export type InputFile = string | Buffer | NodeJS.ReadableStream;

// ============================================================================
// User & Chat Types
// ============================================================================

/**
 * This object represents a Telegram user or bot.
 */
export interface User {
  /** Unique identifier for this user or bot */
  id: number;
  /** True, if this user is a bot */
  is_bot: boolean;
  /** User's or bot's first name */
  first_name: string;
  /** User's or bot's last name */
  last_name?: string;
  /** User's or bot's username */
  username?: string;
  /** IETF language tag of the user's language */
  language_code?: string;
  /** True, if this user is a Telegram Premium user */
  is_premium?: boolean;
  /** True, if this user added the bot to the attachment menu */
  added_to_attachment_menu?: boolean;
  /** True, if the bot can be invited to groups */
  can_join_groups?: boolean;
  /** True, if privacy mode is disabled for the bot */
  can_read_all_group_messages?: boolean;
  /** True, if the bot supports inline queries */
  supports_inline_queries?: boolean;
  /** True, if the bot can be connected to a Telegram Business account */
  can_connect_to_business?: boolean;
  /** True, if the bot has a main Web App */
  has_main_web_app?: boolean;
}

/**
 * Type of chat
 */
export type ChatType = 'private' | 'group' | 'supergroup' | 'channel';

/**
 * This object represents a chat.
 */
export interface Chat {
  /** Unique identifier for this chat */
  id: number;
  /** Type of the chat */
  type: ChatType;
  /** Title, for supergroups, channels and group chats */
  title?: string;
  /** Username, for private chats, supergroups and channels if available */
  username?: string;
  /** First name of the other party in a private chat */
  first_name?: string;
  /** Last name of the other party in a private chat */
  last_name?: string;
  /** True, if the supergroup chat is a forum */
  is_forum?: boolean;
}

/**
 * This object contains full information about a chat.
 */
export interface ChatFullInfo extends Chat {
  /** Chat photo */
  photo?: ChatPhoto;
  /** If non-empty, the list of all active chat usernames */
  active_usernames?: string[];
  /** For private chats, the date of birth of the user */
  birthdate?: Birthdate;
  /** For private chats with business accounts, the intro of the business */
  business_intro?: BusinessIntro;
  /** For private chats with business accounts, the location of the business */
  business_location?: BusinessLocation;
  /** For private chats with business accounts, the opening hours of the business */
  business_opening_hours?: BusinessOpeningHours;
  /** For private chats, the personal channel of the user */
  personal_chat?: Chat;
  /** List of available reactions allowed in the chat */
  available_reactions?: ReactionType[];
  /** Identifier of the accent color for the chat name */
  accent_color_id?: number;
  /** The maximum number of reactions that can be set on a message in the chat */
  max_reaction_count?: number;
  /** Custom emoji identifier of the emoji chosen by the chat for the reply header */
  background_custom_emoji_id?: string;
  /** Identifier of the accent color for the chat's profile background */
  profile_accent_color_id?: number;
  /** Custom emoji identifier of the emoji chosen by the chat for its profile background */
  profile_background_custom_emoji_id?: string;
  /** Custom emoji identifier of the emoji status of the chat */
  emoji_status_custom_emoji_id?: string;
  /** Expiration date of the emoji status of the chat */
  emoji_status_expiration_date?: number;
  /** Bio of the other party in a private chat */
  bio?: string;
  /** True, if privacy settings of the other party allows to use tg://user?id=<user_id> links */
  has_private_forwards?: boolean;
  /** True, if the privacy settings of the other party restrict sending voice and video note messages */
  has_restricted_voice_and_video_messages?: boolean;
  /** True, if users need to join the supergroup before they can send messages */
  join_to_send_messages?: boolean;
  /** True, if all users directly joining the supergroup without using an invite link need to be approved */
  join_by_request?: boolean;
  /** Description, for groups, supergroups and channel chats */
  description?: string;
  /** Primary invite link, for groups, supergroups and channel chats */
  invite_link?: string;
  /** The most recent pinned message */
  pinned_message?: Message;
  /** Default chat member permissions, for groups and supergroups */
  permissions?: ChatPermissions;
  /** True, if paid media messages can be sent or forwarded to the channel chat */
  can_send_paid_media?: boolean;
  /** For supergroups, the minimum allowed delay between consecutive messages sent by each unprivileged user */
  slow_mode_delay?: number;
  /** For supergroups, the minimum number of boosts that a non-administrator user needs to add */
  unrestrict_boost_count?: number;
  /** The time after which all messages sent to the chat will be automatically deleted */
  message_auto_delete_time?: number;
  /** True, if aggressive anti-spam checks are enabled in the supergroup */
  has_aggressive_anti_spam_enabled?: boolean;
  /** True, if non-administrators can only get the list of bots and administrators in the chat */
  has_hidden_members?: boolean;
  /** True, if messages from the chat can't be forwarded to other chats */
  has_protected_content?: boolean;
  /** True, if new chat members will have access to old messages */
  has_visible_history?: boolean;
  /** For supergroups, name of the group sticker set */
  sticker_set_name?: string;
  /** True, if the bot can change the group sticker set */
  can_set_sticker_set?: boolean;
  /** For supergroups, the name of the group's custom emoji sticker set */
  custom_emoji_sticker_set_name?: string;
  /** Unique identifier for the linked chat */
  linked_chat_id?: number;
  /** For supergroups, the location to which the supergroup is connected */
  location?: ChatLocation;
}

/**
 * This object represents a chat photo.
 */
export interface ChatPhoto {
  /** File identifier of small (160x160) chat photo */
  small_file_id: string;
  /** Unique file identifier of small (160x160) chat photo */
  small_file_unique_id: string;
  /** File identifier of big (640x640) chat photo */
  big_file_id: string;
  /** Unique file identifier of big (640x640) chat photo */
  big_file_unique_id: string;
}

/**
 * Represents the birthdate of a user.
 */
export interface Birthdate {
  /** Day of the user's birth */
  day: number;
  /** Month of the user's birth */
  month: number;
  /** Year of the user's birth */
  year?: number;
}

/**
 * Contains information about the start page settings of a Telegram Business account.
 */
export interface BusinessIntro {
  /** Title text of the business intro */
  title?: string;
  /** Message text of the business intro */
  message?: string;
  /** Sticker of the business intro */
  sticker?: Sticker;
}

/**
 * Contains information about the location of a Telegram Business account.
 */
export interface BusinessLocation {
  /** Address of the business */
  address: string;
  /** Location of the business */
  location?: Location;
}

/**
 * Describes the opening hours of a business.
 */
export interface BusinessOpeningHours {
  /** Unique name of the time zone for which the opening hours are defined */
  time_zone_name: string;
  /** List of time intervals describing business opening hours */
  opening_hours: BusinessOpeningHoursInterval[];
}

/**
 * Describes an interval of time during which a business is open.
 */
export interface BusinessOpeningHoursInterval {
  /** The minute's sequence number in a week, starting on Monday */
  opening_minute: number;
  /** The minute's sequence number in a week, starting on Monday */
  closing_minute: number;
}

/**
 * Represents a location to which a chat is connected.
 */
export interface ChatLocation {
  /** The location to which the supergroup is connected */
  location: Location;
  /** Location address */
  address: string;
}

/**
 * Describes actions that a non-administrator user is allowed to take in a chat.
 */
export interface ChatPermissions {
  /** True, if the user is allowed to send text messages, contacts, giveaways, giveaway winners, invoices, locations and venues */
  can_send_messages?: boolean;
  /** True, if the user is allowed to send audios */
  can_send_audios?: boolean;
  /** True, if the user is allowed to send documents */
  can_send_documents?: boolean;
  /** True, if the user is allowed to send photos */
  can_send_photos?: boolean;
  /** True, if the user is allowed to send videos */
  can_send_videos?: boolean;
  /** True, if the user is allowed to send video notes */
  can_send_video_notes?: boolean;
  /** True, if the user is allowed to send voice notes */
  can_send_voice_notes?: boolean;
  /** True, if the user is allowed to send polls */
  can_send_polls?: boolean;
  /** True, if the user is allowed to send animations, games, stickers and use inline bots */
  can_send_other_messages?: boolean;
  /** True, if the user is allowed to add web page previews to their messages */
  can_add_web_page_previews?: boolean;
  /** True, if the user is allowed to change the chat title, photo and other settings */
  can_change_info?: boolean;
  /** True, if the user is allowed to invite new users to the chat */
  can_invite_users?: boolean;
  /** True, if the user is allowed to pin messages */
  can_pin_messages?: boolean;
  /** True, if the user is allowed to create forum topics */
  can_manage_topics?: boolean;
}

// ============================================================================
// Message Types
// ============================================================================

/**
 * This object represents a message.
 */
export interface Message {
  /** Unique message identifier inside this chat */
  message_id: number;
  /** Unique identifier of a message thread to which the message belongs */
  message_thread_id?: number;
  /** Sender of the message */
  from?: User;
  /** Sender of the message when sent on behalf of a chat */
  sender_chat?: Chat;
  /** If the sender of the message boosted the chat, the number of boosts added by the user */
  sender_boost_count?: number;
  /** The bot that actually sent the message on behalf of the business account */
  sender_business_bot?: User;
  /** Date the message was sent in Unix time */
  date: number;
  /** Unique identifier of the business connection from which the message was received */
  business_connection_id?: string;
  /** Chat the message belongs to */
  chat: Chat;
  /** Information about the original message for forwarded messages */
  forward_origin?: MessageOrigin;
  /** True, if the message is sent to a forum topic */
  is_topic_message?: boolean;
  /** True, if the message is a channel post that was automatically forwarded */
  is_automatic_forward?: boolean;
  /** For replies in the same chat and message thread, the original message */
  reply_to_message?: Message;
  /** Information about the message that is being replied to */
  external_reply?: ExternalReplyInfo;
  /** For replies that quote part of the original message, the quoted part of the message */
  quote?: TextQuote;
  /** For replies to a story, the original story */
  reply_to_story?: Story;
  /** Bot through which the message was sent */
  via_bot?: User;
  /** Date the message was last edited in Unix time */
  edit_date?: number;
  /** True, if the message can't be forwarded */
  has_protected_content?: boolean;
  /** True, if the message was sent by an implicit action */
  is_from_offline?: boolean;
  /** The unique identifier of a media message group this message belongs to */
  media_group_id?: string;
  /** Signature of the post author for messages in channels */
  author_signature?: string;
  /** For text messages, the actual UTF-8 text of the message */
  text?: string;
  /** For text messages, special entities like usernames, URLs, bot commands, etc. */
  entities?: MessageEntity[];
  /** Options used for link preview generation for the message */
  link_preview_options?: LinkPreviewOptions;
  /** Unique identifier of the message effect added to the message */
  effect_id?: string;
  /** Message is an animation, information about the animation */
  animation?: Animation;
  /** Message is an audio file, information about the file */
  audio?: Audio;
  /** Message is a general file, information about the file */
  document?: Document;
  /** Message contains paid media; information about the paid media */
  paid_media?: PaidMediaInfo;
  /** Message is a photo, available sizes of the photo */
  photo?: PhotoSize[];
  /** Message is a sticker, information about the sticker */
  sticker?: Sticker;
  /** Message is a forwarded story */
  story?: Story;
  /** Message is a video, information about the video */
  video?: Video;
  /** Message is a video note, information about the video message */
  video_note?: VideoNote;
  /** Message is a voice message, information about the file */
  voice?: Voice;
  /** Caption for the animation, audio, document, paid media, photo, video or voice */
  caption?: string;
  /** For messages with a caption, special entities like usernames, URLs, bot commands, etc. */
  caption_entities?: MessageEntity[];
  /** True, if the caption must be shown above the message media */
  show_caption_above_media?: boolean;
  /** True, if the message media is covered by a spoiler animation */
  has_media_spoiler?: boolean;
  /** Message is a shared contact, information about the contact */
  contact?: Contact;
  /** Message is a dice with random value */
  dice?: Dice;
  /** Message is a game, information about the game */
  game?: Game;
  /** Message is a native poll, information about the poll */
  poll?: Poll;
  /** Message is a venue, information about the venue */
  venue?: Venue;
  /** Message is a shared location, information about the location */
  location?: Location;
  /** New members that were added to the group or supergroup */
  new_chat_members?: User[];
  /** A member was removed from the group */
  left_chat_member?: User;
  /** A chat title was changed to this value */
  new_chat_title?: string;
  /** A chat photo was change to this value */
  new_chat_photo?: PhotoSize[];
  /** Service message: the chat photo was deleted */
  delete_chat_photo?: boolean;
  /** Service message: the group has been created */
  group_chat_created?: boolean;
  /** Service message: the supergroup has been created */
  supergroup_chat_created?: boolean;
  /** Service message: the channel has been created */
  channel_chat_created?: boolean;
  /** Service message: auto-delete timer settings changed in the chat */
  message_auto_delete_timer_changed?: MessageAutoDeleteTimerChanged;
  /** The group has been migrated to a supergroup with the specified identifier */
  migrate_to_chat_id?: number;
  /** The supergroup has been migrated from a group with the specified identifier */
  migrate_from_chat_id?: number;
  /** Specified message was pinned */
  pinned_message?: MaybeInaccessibleMessage;
  /** Message is an invoice for a payment, information about the invoice */
  invoice?: Invoice;
  /** Message is a service message about a successful payment, information about the payment */
  successful_payment?: SuccessfulPayment;
  /** Message is a service message about a refunded payment, information about the payment */
  refunded_payment?: RefundedPayment;
  /** Service message: users were shared with the bot */
  users_shared?: UsersShared;
  /** Service message: a chat was shared with the bot */
  chat_shared?: ChatShared;
  /** The domain name of the website on which the user has logged in */
  connected_website?: string;
  /** Service message: the user allowed the bot to write messages after adding it to the attachment menu */
  write_access_allowed?: WriteAccessAllowed;
  /** Telegram Passport data */
  passport_data?: PassportData;
  /** Service message: a user in the chat triggered another user's proximity alert */
  proximity_alert_triggered?: ProximityAlertTriggered;
  /** Service message: user boosted the chat */
  boost_added?: ChatBoostAdded;
  /** Service message: chat background set */
  chat_background_set?: ChatBackground;
  /** Service message: forum topic created */
  forum_topic_created?: ForumTopicCreated;
  /** Service message: forum topic edited */
  forum_topic_edited?: ForumTopicEdited;
  /** Service message: forum topic closed */
  forum_topic_closed?: ForumTopicClosed;
  /** Service message: forum topic reopened */
  forum_topic_reopened?: ForumTopicReopened;
  /** Service message: the 'General' forum topic hidden */
  general_forum_topic_hidden?: GeneralForumTopicHidden;
  /** Service message: the 'General' forum topic unhidden */
  general_forum_topic_unhidden?: GeneralForumTopicUnhidden;
  /** Service message: a scheduled giveaway was created */
  giveaway_created?: GiveawayCreated;
  /** The message is a scheduled giveaway message */
  giveaway?: Giveaway;
  /** A giveaway with public winners was completed */
  giveaway_winners?: GiveawayWinners;
  /** Service message: a giveaway without public winners was completed */
  giveaway_completed?: GiveawayCompleted;
  /** Service message: video chat scheduled */
  video_chat_scheduled?: VideoChatScheduled;
  /** Service message: video chat started */
  video_chat_started?: VideoChatStarted;
  /** Service message: video chat ended */
  video_chat_ended?: VideoChatEnded;
  /** Service message: new participants invited to a video chat */
  video_chat_participants_invited?: VideoChatParticipantsInvited;
  /** Service message: data sent by a Web App */
  web_app_data?: WebAppData;
  /** Inline keyboard attached to the message */
  reply_markup?: InlineKeyboardMarkup;
}

/**
 * This object describes a message that was deleted or is otherwise inaccessible to the bot.
 */
export interface InaccessibleMessage {
  /** Chat the message belonged to */
  chat: Chat;
  /** Unique message identifier inside the chat */
  message_id: number;
  /** Always 0. The field can be used to differentiate regular and inaccessible messages. */
  date: 0;
}

/**
 * This object describes a message that can be inaccessible to the bot.
 */
export type MaybeInaccessibleMessage = Message | InaccessibleMessage;

/**
 * This object represents one special entity in a text message.
 */
export interface MessageEntity {
  /** Type of the entity */
  type: MessageEntityType;
  /** Offset in UTF-16 code units to the start of the entity */
  offset: number;
  /** Length of the entity in UTF-16 code units */
  length: number;
  /** For "text_link" only, URL that will be opened after user taps on the text */
  url?: string;
  /** For "text_mention" only, the mentioned user */
  user?: User;
  /** For "pre" only, the programming language of the entity text */
  language?: string;
  /** For "custom_emoji" only, unique identifier of the custom emoji */
  custom_emoji_id?: string;
}

/**
 * Type of the message entity
 */
export type MessageEntityType =
  | 'mention'
  | 'hashtag'
  | 'cashtag'
  | 'bot_command'
  | 'url'
  | 'email'
  | 'phone_number'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'spoiler'
  | 'blockquote'
  | 'expandable_blockquote'
  | 'code'
  | 'pre'
  | 'text_link'
  | 'text_mention'
  | 'custom_emoji';

/**
 * Describes the origin of a message.
 */
export type MessageOrigin =
  | MessageOriginUser
  | MessageOriginHiddenUser
  | MessageOriginChat
  | MessageOriginChannel;

/**
 * The message was originally sent by a known user.
 */
export interface MessageOriginUser {
  type: 'user';
  date: number;
  sender_user: User;
}

/**
 * The message was originally sent by an unknown user.
 */
export interface MessageOriginHiddenUser {
  type: 'hidden_user';
  date: number;
  sender_user_name: string;
}

/**
 * The message was originally sent on behalf of a chat to a group chat.
 */
export interface MessageOriginChat {
  type: 'chat';
  date: number;
  sender_chat: Chat;
  author_signature?: string;
}

/**
 * The message was originally sent to a channel chat.
 */
export interface MessageOriginChannel {
  type: 'channel';
  date: number;
  chat: Chat;
  message_id: number;
  author_signature?: string;
}

/**
 * This object contains information about a message that is being replied to.
 */
export interface ExternalReplyInfo {
  origin: MessageOrigin;
  chat?: Chat;
  message_id?: number;
  link_preview_options?: LinkPreviewOptions;
  animation?: Animation;
  audio?: Audio;
  document?: Document;
  paid_media?: PaidMediaInfo;
  photo?: PhotoSize[];
  sticker?: Sticker;
  story?: Story;
  video?: Video;
  video_note?: VideoNote;
  voice?: Voice;
  has_media_spoiler?: boolean;
  contact?: Contact;
  dice?: Dice;
  game?: Game;
  giveaway?: Giveaway;
  giveaway_winners?: GiveawayWinners;
  invoice?: Invoice;
  location?: Location;
  poll?: Poll;
  venue?: Venue;
}

/**
 * Contains information about the quoted part of a message.
 */
export interface TextQuote {
  text: string;
  entities?: MessageEntity[];
  position: number;
  is_manual?: boolean;
}

/**
 * Describes reply parameters for the message that is being sent.
 */
export interface ReplyParameters {
  /** Identifier of the message that will be replied to in the current chat */
  message_id: number;
  /** If the message to be replied to is from a different chat */
  chat_id?: ChatId;
  /** Pass True if the message should be sent even if the specified message to be replied to is not found */
  allow_sending_without_reply?: boolean;
  /** Quoted part of the message to be replied to */
  quote?: string;
  /** Mode for parsing entities in the quote */
  quote_parse_mode?: ParseMode;
  /** A JSON-serialized list of special entities that appear in the quote */
  quote_entities?: MessageEntity[];
  /** Position of the quote in the original message in UTF-16 code units */
  quote_position?: number;
}

/**
 * Describes the options used for link preview generation.
 */
export interface LinkPreviewOptions {
  /** True, if the link preview is disabled */
  is_disabled?: boolean;
  /** URL to use for the link preview */
  url?: string;
  /** True, if the media in the link preview is supposed to be shrunk */
  prefer_small_media?: boolean;
  /** True, if the media in the link preview is supposed to be enlarged */
  prefer_large_media?: boolean;
  /** True, if the link preview must be shown above the message text */
  show_above_text?: boolean;
}

// ============================================================================
// Media Types
// ============================================================================

/**
 * This object represents an animation file.
 */
export interface Animation {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  duration: number;
  thumbnail?: PhotoSize;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}

/**
 * This object represents an audio file.
 */
export interface Audio {
  file_id: string;
  file_unique_id: string;
  duration: number;
  performer?: string;
  title?: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
  thumbnail?: PhotoSize;
}

/**
 * This object represents a general file.
 */
export interface Document {
  file_id: string;
  file_unique_id: string;
  thumbnail?: PhotoSize;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}

/**
 * This object represents one size of a photo or a file / sticker thumbnail.
 */
export interface PhotoSize {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  file_size?: number;
}

/**
 * This object represents a sticker.
 */
export interface Sticker {
  file_id: string;
  file_unique_id: string;
  type: 'regular' | 'mask' | 'custom_emoji';
  width: number;
  height: number;
  is_animated: boolean;
  is_video: boolean;
  thumbnail?: PhotoSize;
  emoji?: string;
  set_name?: string;
  premium_animation?: File;
  mask_position?: MaskPosition;
  custom_emoji_id?: string;
  needs_repainting?: boolean;
  file_size?: number;
}

/**
 * This object represents a video file.
 */
export interface Video {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  duration: number;
  thumbnail?: PhotoSize;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}

/**
 * This object represents a video message (available in Telegram apps as of v.4.0).
 */
export interface VideoNote {
  file_id: string;
  file_unique_id: string;
  length: number;
  duration: number;
  thumbnail?: PhotoSize;
  file_size?: number;
}

/**
 * This object represents a voice note.
 */
export interface Voice {
  file_id: string;
  file_unique_id: string;
  duration: number;
  mime_type?: string;
  file_size?: number;
}

/**
 * This object represent a user's profile pictures.
 */
export interface UserProfilePhotos {
  /** Total number of profile pictures the target user has */
  total_count: number;
  /** Requested profile pictures (in up to 4 sizes each) */
  photos: PhotoSize[][];
}

/**
 * This object represents a file ready to be downloaded.
 */
export interface File {
  file_id: string;
  file_unique_id: string;
  file_size?: number;
  file_path?: string;
}

/**
 * This object describes the position on faces where a mask should be placed.
 */
export interface MaskPosition {
  point: 'forehead' | 'eyes' | 'mouth' | 'chin';
  x_shift: number;
  y_shift: number;
  scale: number;
}

// ============================================================================
// Paid Media Types
// ============================================================================

/**
 * Describes the paid media added to a message.
 */
export interface PaidMediaInfo {
  star_count: number;
  paid_media: PaidMedia[];
}

/**
 * Describes paid media.
 */
export type PaidMedia = PaidMediaPreview | PaidMediaPhoto | PaidMediaVideo;

export interface PaidMediaPreview {
  type: 'preview';
  width?: number;
  height?: number;
  duration?: number;
}

export interface PaidMediaPhoto {
  type: 'photo';
  photo: PhotoSize[];
}

export interface PaidMediaVideo {
  type: 'video';
  video: Video;
}

// ============================================================================
// Contact, Location, Venue Types
// ============================================================================

/**
 * This object represents a phone contact.
 */
export interface Contact {
  phone_number: string;
  first_name: string;
  last_name?: string;
  user_id?: number;
  vcard?: string;
}

/**
 * This object represents a point on the map.
 */
export interface Location {
  latitude: number;
  longitude: number;
  horizontal_accuracy?: number;
  live_period?: number;
  heading?: number;
  proximity_alert_radius?: number;
}

/**
 * This object represents a venue.
 */
export interface Venue {
  location: Location;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
}

// ============================================================================
// Poll Types
// ============================================================================

/**
 * This object contains information about a poll.
 */
export interface Poll {
  id: string;
  question: string;
  question_entities?: MessageEntity[];
  options: PollOption[];
  total_voter_count: number;
  is_closed: boolean;
  is_anonymous: boolean;
  type: 'regular' | 'quiz';
  allows_multiple_answers: boolean;
  correct_option_id?: number;
  explanation?: string;
  explanation_entities?: MessageEntity[];
  open_period?: number;
  close_date?: number;
}

/**
 * This object contains information about one answer option in a poll.
 */
export interface PollOption {
  text: string;
  text_entities?: MessageEntity[];
  voter_count: number;
}

/**
 * This object represents an answer of a user in a non-anonymous poll.
 */
export interface PollAnswer {
  poll_id: string;
  voter_chat?: Chat;
  user?: User;
  option_ids: number[];
}

// ============================================================================
// Dice Type
// ============================================================================

/**
 * This object represents an animated emoji that displays a random value.
 */
export interface Dice {
  emoji: string;
  value: number;
}

// ============================================================================
// Game Types
// ============================================================================

/**
 * This object represents a game.
 */
export interface Game {
  title: string;
  description: string;
  photo: PhotoSize[];
  text?: string;
  text_entities?: MessageEntity[];
  animation?: Animation;
}

/**
 * This object represents one row of the high scores table for a game.
 */
export interface GameHighScore {
  position: number;
  user: User;
  score: number;
}

// ============================================================================
// Story Type
// ============================================================================

/**
 * This object represents a story.
 */
export interface Story {
  chat: Chat;
  id: number;
}

// ============================================================================
// Service Message Types
// ============================================================================

export interface MessageAutoDeleteTimerChanged {
  message_auto_delete_time: number;
}

export interface UsersShared {
  request_id: number;
  users: SharedUser[];
}

export interface SharedUser {
  user_id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo?: PhotoSize[];
}

export interface ChatShared {
  request_id: number;
  chat_id: number;
  title?: string;
  username?: string;
  photo?: PhotoSize[];
}

export interface WriteAccessAllowed {
  from_request?: boolean;
  web_app_name?: string;
  from_attachment_menu?: boolean;
}

export interface ProximityAlertTriggered {
  traveler: User;
  watcher: User;
  distance: number;
}

export interface ChatBoostAdded {
  boost_count: number;
}

export interface ChatBackground {
  type: BackgroundType;
}

export type BackgroundType =
  | BackgroundTypeFill
  | BackgroundTypeWallpaper
  | BackgroundTypePattern
  | BackgroundTypeChatTheme;

export interface BackgroundTypeFill {
  type: 'fill';
  fill: BackgroundFill;
  dark_theme_dimming: number;
}

export interface BackgroundTypeWallpaper {
  type: 'wallpaper';
  document: Document;
  dark_theme_dimming: number;
  is_blurred?: boolean;
  is_moving?: boolean;
}

export interface BackgroundTypePattern {
  type: 'pattern';
  document: Document;
  fill: BackgroundFill;
  intensity: number;
  is_inverted?: boolean;
  is_moving?: boolean;
}

export interface BackgroundTypeChatTheme {
  type: 'chat_theme';
  theme_name: string;
}

export type BackgroundFill =
  | BackgroundFillSolid
  | BackgroundFillGradient
  | BackgroundFillFreeformGradient;

export interface BackgroundFillSolid {
  type: 'solid';
  color: number;
}

export interface BackgroundFillGradient {
  type: 'gradient';
  top_color: number;
  bottom_color: number;
  rotation_angle: number;
}

export interface BackgroundFillFreeformGradient {
  type: 'freeform_gradient';
  colors: number[];
}

// ============================================================================
// Forum Topic Types
// ============================================================================

export interface ForumTopicCreated {
  name: string;
  icon_color: number;
  icon_custom_emoji_id?: string;
}

export interface ForumTopicEdited {
  name?: string;
  icon_custom_emoji_id?: string;
}

export interface ForumTopicClosed {}
export interface ForumTopicReopened {}
export interface GeneralForumTopicHidden {}
export interface GeneralForumTopicUnhidden {}

export interface ForumTopic {
  message_thread_id: number;
  name: string;
  icon_color: number;
  icon_custom_emoji_id?: string;
}

// ============================================================================
// Giveaway Types
// ============================================================================

export interface GiveawayCreated {
  prize_star_count?: number;
}

export interface Giveaway {
  chats: Chat[];
  winners_selection_date: number;
  winner_count: number;
  only_new_members?: boolean;
  has_public_winners?: boolean;
  prize_description?: string;
  country_codes?: string[];
  prize_star_count?: number;
  premium_subscription_month_count?: number;
}

export interface GiveawayWinners {
  chat: Chat;
  giveaway_message_id: number;
  winners_selection_date: number;
  winner_count: number;
  winners: User[];
  additional_chat_count?: number;
  prize_star_count?: number;
  premium_subscription_month_count?: number;
  unclaimed_prize_count?: number;
  only_new_members?: boolean;
  was_refunded?: boolean;
  prize_description?: string;
}

export interface GiveawayCompleted {
  winner_count: number;
  unclaimed_prize_count?: number;
  giveaway_message?: Message;
  is_star_giveaway?: boolean;
}

// ============================================================================
// Video Chat Types
// ============================================================================

export interface VideoChatScheduled {
  start_date: number;
}

export interface VideoChatStarted {}

export interface VideoChatEnded {
  duration: number;
}

export interface VideoChatParticipantsInvited {
  users: User[];
}

// ============================================================================
// Web App Types
// ============================================================================

export interface WebAppData {
  data: string;
  button_text: string;
}

export interface WebAppInfo {
  url: string;
}

export interface SentWebAppMessage {
  inline_message_id?: string;
}

export interface MenuButton {
  type: 'commands' | 'web_app' | 'default';
  text?: string;
  web_app?: WebAppInfo;
}

export interface MenuButtonCommands {
  type: 'commands';
}

export interface MenuButtonWebApp {
  type: 'web_app';
  text: string;
  web_app: WebAppInfo;
}

export interface MenuButtonDefault {
  type: 'default';
}

// ============================================================================
// Keyboard Types
// ============================================================================

/**
 * This object represents an inline keyboard.
 */
export interface InlineKeyboardMarkup {
  inline_keyboard: InlineKeyboardButton[][];
}

/**
 * This object represents one button of an inline keyboard.
 */
export interface InlineKeyboardButton {
  text: string;
  url?: string;
  callback_data?: string;
  web_app?: WebAppInfo;
  login_url?: LoginUrl;
  switch_inline_query?: string;
  switch_inline_query_current_chat?: string;
  switch_inline_query_chosen_chat?: SwitchInlineQueryChosenChat;
  callback_game?: CallbackGame;
  pay?: boolean;
}

/**
 * This object represents a custom keyboard with reply options.
 */
export interface ReplyKeyboardMarkup {
  keyboard: KeyboardButton[][];
  is_persistent?: boolean;
  resize_keyboard?: boolean;
  one_time_keyboard?: boolean;
  input_field_placeholder?: string;
  selective?: boolean;
}

/**
 * This object represents one button of the reply keyboard.
 */
export interface KeyboardButton {
  text: string;
  request_users?: KeyboardButtonRequestUsers;
  request_chat?: KeyboardButtonRequestChat;
  request_contact?: boolean;
  request_location?: boolean;
  request_poll?: KeyboardButtonPollType;
  web_app?: WebAppInfo;
}

export interface KeyboardButtonRequestUsers {
  request_id: number;
  user_is_bot?: boolean;
  user_is_premium?: boolean;
  max_quantity?: number;
  request_name?: boolean;
  request_username?: boolean;
  request_photo?: boolean;
}

export interface KeyboardButtonRequestChat {
  request_id: number;
  chat_is_channel: boolean;
  chat_is_forum?: boolean;
  chat_has_username?: boolean;
  chat_is_created?: boolean;
  user_administrator_rights?: ChatAdministratorRights;
  bot_administrator_rights?: ChatAdministratorRights;
  bot_is_member?: boolean;
  request_title?: boolean;
  request_username?: boolean;
  request_photo?: boolean;
}

export interface KeyboardButtonPollType {
  type?: 'quiz' | 'regular';
}

/**
 * Upon receiving a message with this object, Telegram clients will remove the current custom keyboard.
 */
export interface ReplyKeyboardRemove {
  remove_keyboard: true;
  selective?: boolean;
}

/**
 * Upon receiving a message with this object, Telegram clients will display a reply interface.
 */
export interface ForceReply {
  force_reply: true;
  input_field_placeholder?: string;
  selective?: boolean;
}

/**
 * Reply markup type union
 */
export type ReplyMarkup =
  | InlineKeyboardMarkup
  | ReplyKeyboardMarkup
  | ReplyKeyboardRemove
  | ForceReply;

export interface LoginUrl {
  url: string;
  forward_text?: string;
  bot_username?: string;
  request_write_access?: boolean;
}

export interface SwitchInlineQueryChosenChat {
  query?: string;
  allow_user_chats?: boolean;
  allow_bot_chats?: boolean;
  allow_group_chats?: boolean;
  allow_channel_chats?: boolean;
}

export interface CallbackGame {}

// ============================================================================
// Callback Query
// ============================================================================

/**
 * This object represents an incoming callback query from a callback button.
 */
export interface CallbackQuery {
  id: string;
  from: User;
  message?: MaybeInaccessibleMessage;
  inline_message_id?: string;
  chat_instance: string;
  data?: string;
  game_short_name?: string;
}

// ============================================================================
// Inline Query Types
// ============================================================================

/**
 * This object represents an incoming inline query.
 */
export interface InlineQuery {
  id: string;
  from: User;
  query: string;
  offset: string;
  chat_type?: 'sender' | 'private' | 'group' | 'supergroup' | 'channel';
  location?: Location;
}

/**
 * This object represents a result of an inline query.
 */
export interface ChosenInlineResult {
  result_id: string;
  from: User;
  location?: Location;
  inline_message_id?: string;
  query: string;
}

/**
 * Represents a result of an inline query.
 */
export type InlineQueryResult =
  | InlineQueryResultArticle
  | InlineQueryResultPhoto
  | InlineQueryResultGif
  | InlineQueryResultMpeg4Gif
  | InlineQueryResultVideo
  | InlineQueryResultAudio
  | InlineQueryResultVoice
  | InlineQueryResultDocument
  | InlineQueryResultLocation
  | InlineQueryResultVenue
  | InlineQueryResultContact
  | InlineQueryResultGame
  | InlineQueryResultCachedPhoto
  | InlineQueryResultCachedGif
  | InlineQueryResultCachedMpeg4Gif
  | InlineQueryResultCachedSticker
  | InlineQueryResultCachedDocument
  | InlineQueryResultCachedVideo
  | InlineQueryResultCachedVoice
  | InlineQueryResultCachedAudio;

export interface InlineQueryResultArticle {
  type: 'article';
  id: string;
  title: string;
  input_message_content: InputMessageContent;
  reply_markup?: InlineKeyboardMarkup;
  url?: string;
  hide_url?: boolean;
  description?: string;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}

export interface InlineQueryResultPhoto {
  type: 'photo';
  id: string;
  photo_url: string;
  thumbnail_url: string;
  photo_width?: number;
  photo_height?: number;
  title?: string;
  description?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultGif {
  type: 'gif';
  id: string;
  gif_url: string;
  gif_width?: number;
  gif_height?: number;
  gif_duration?: number;
  thumbnail_url: string;
  thumbnail_mime_type?: 'image/jpeg' | 'image/gif' | 'video/mp4';
  title?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultMpeg4Gif {
  type: 'mpeg4_gif';
  id: string;
  mpeg4_url: string;
  mpeg4_width?: number;
  mpeg4_height?: number;
  mpeg4_duration?: number;
  thumbnail_url: string;
  thumbnail_mime_type?: 'image/jpeg' | 'image/gif' | 'video/mp4';
  title?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultVideo {
  type: 'video';
  id: string;
  video_url: string;
  mime_type: 'text/html' | 'video/mp4';
  thumbnail_url: string;
  title: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  video_width?: number;
  video_height?: number;
  video_duration?: number;
  description?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultAudio {
  type: 'audio';
  id: string;
  audio_url: string;
  title: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  performer?: string;
  audio_duration?: number;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultVoice {
  type: 'voice';
  id: string;
  voice_url: string;
  title: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  voice_duration?: number;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultDocument {
  type: 'document';
  id: string;
  title: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  document_url: string;
  mime_type: 'application/pdf' | 'application/zip';
  description?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}

export interface InlineQueryResultLocation {
  type: 'location';
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  horizontal_accuracy?: number;
  live_period?: number;
  heading?: number;
  proximity_alert_radius?: number;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}

export interface InlineQueryResultVenue {
  type: 'venue';
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}

export interface InlineQueryResultContact {
  type: 'contact';
  id: string;
  phone_number: string;
  first_name: string;
  last_name?: string;
  vcard?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}

export interface InlineQueryResultGame {
  type: 'game';
  id: string;
  game_short_name: string;
  reply_markup?: InlineKeyboardMarkup;
}

export interface InlineQueryResultCachedPhoto {
  type: 'photo';
  id: string;
  photo_file_id: string;
  title?: string;
  description?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedGif {
  type: 'gif';
  id: string;
  gif_file_id: string;
  title?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedMpeg4Gif {
  type: 'mpeg4_gif';
  id: string;
  mpeg4_file_id: string;
  title?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedSticker {
  type: 'sticker';
  id: string;
  sticker_file_id: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedDocument {
  type: 'document';
  id: string;
  title: string;
  document_file_id: string;
  description?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedVideo {
  type: 'video';
  id: string;
  video_file_id: string;
  title: string;
  description?: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedVoice {
  type: 'voice';
  id: string;
  voice_file_id: string;
  title: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

export interface InlineQueryResultCachedAudio {
  type: 'audio';
  id: string;
  audio_file_id: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}

/**
 * This object represents the content of a message to be sent.
 */
export type InputMessageContent =
  | InputTextMessageContent
  | InputLocationMessageContent
  | InputVenueMessageContent
  | InputContactMessageContent
  | InputInvoiceMessageContent;

export interface InputTextMessageContent {
  message_text: string;
  parse_mode?: ParseMode;
  entities?: MessageEntity[];
  link_preview_options?: LinkPreviewOptions;
}

export interface InputLocationMessageContent {
  latitude: number;
  longitude: number;
  horizontal_accuracy?: number;
  live_period?: number;
  heading?: number;
  proximity_alert_radius?: number;
}

export interface InputVenueMessageContent {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
}

export interface InputContactMessageContent {
  phone_number: string;
  first_name: string;
  last_name?: string;
  vcard?: string;
}

export interface InputInvoiceMessageContent {
  title: string;
  description: string;
  payload: string;
  provider_token?: string;
  currency: string;
  prices: LabeledPrice[];
  max_tip_amount?: number;
  suggested_tip_amounts?: number[];
  provider_data?: string;
  photo_url?: string;
  photo_size?: number;
  photo_width?: number;
  photo_height?: number;
  need_name?: boolean;
  need_phone_number?: boolean;
  need_email?: boolean;
  need_shipping_address?: boolean;
  send_phone_number_to_provider?: boolean;
  send_email_to_provider?: boolean;
  is_flexible?: boolean;
}

// ============================================================================
// Payment Types
// ============================================================================

export interface LabeledPrice {
  label: string;
  amount: number;
}

export interface Invoice {
  title: string;
  description: string;
  start_parameter: string;
  currency: string;
  total_amount: number;
}

export interface ShippingAddress {
  country_code: string;
  state: string;
  city: string;
  street_line1: string;
  street_line2: string;
  post_code: string;
}

export interface OrderInfo {
  name?: string;
  phone_number?: string;
  email?: string;
  shipping_address?: ShippingAddress;
}

export interface ShippingOption {
  id: string;
  title: string;
  prices: LabeledPrice[];
}

export interface SuccessfulPayment {
  currency: string;
  total_amount: number;
  invoice_payload: string;
  subscription_expiration_date?: number;
  is_recurring?: boolean;
  is_first_recurring?: boolean;
  shipping_option_id?: string;
  order_info?: OrderInfo;
  telegram_payment_charge_id: string;
  provider_payment_charge_id: string;
}

export interface RefundedPayment {
  currency: string;
  total_amount: number;
  invoice_payload: string;
  telegram_payment_charge_id: string;
  provider_payment_charge_id?: string;
}

export interface ShippingQuery {
  id: string;
  from: User;
  invoice_payload: string;
  shipping_address: ShippingAddress;
}

export interface PreCheckoutQuery {
  id: string;
  from: User;
  currency: string;
  total_amount: number;
  invoice_payload: string;
  shipping_option_id?: string;
  order_info?: OrderInfo;
}

export interface PaidMediaPurchased {
  from: User;
  paid_media_payload: string;
}

export interface RevenueWithdrawalState {
  type: 'pending' | 'succeeded' | 'failed';
}

export interface RevenueWithdrawalStatePending {
  type: 'pending';
}

export interface RevenueWithdrawalStateSucceeded {
  type: 'succeeded';
  date: number;
  url: string;
}

export interface RevenueWithdrawalStateFailed {
  type: 'failed';
}

export interface StarTransaction {
  id: string;
  amount: number;
  date: number;
  source?: TransactionPartner;
  receiver?: TransactionPartner;
}

export interface StarTransactions {
  transactions: StarTransaction[];
}

export type TransactionPartner =
  | TransactionPartnerUser
  | TransactionPartnerFragment
  | TransactionPartnerTelegramAds
  | TransactionPartnerTelegramApi
  | TransactionPartnerOther;

export interface TransactionPartnerUser {
  type: 'user';
  user: User;
  invoice_payload?: string;
  subscription_period?: number;
  paid_media?: PaidMedia[];
  paid_media_payload?: string;
  gift?: Gift;
}

export interface TransactionPartnerFragment {
  type: 'fragment';
  withdrawal_state?: RevenueWithdrawalState;
}

export interface TransactionPartnerTelegramAds {
  type: 'telegram_ads';
}

export interface TransactionPartnerTelegramApi {
  type: 'telegram_api';
  request_count: number;
}

export interface TransactionPartnerOther {
  type: 'other';
}

// ============================================================================
// Gift Types
// ============================================================================

export interface Gift {
  id: string;
  sticker: Sticker;
  star_count: number;
  total_count?: number;
  remaining_count?: number;
}

export interface Gifts {
  gifts: Gift[];
}

// ============================================================================
// Chat Member Types
// ============================================================================

export type ChatMember =
  | ChatMemberOwner
  | ChatMemberAdministrator
  | ChatMemberMember
  | ChatMemberRestricted
  | ChatMemberLeft
  | ChatMemberBanned;

export interface ChatMemberOwner {
  status: 'creator';
  user: User;
  is_anonymous: boolean;
  custom_title?: string;
}

export interface ChatMemberAdministrator {
  status: 'administrator';
  user: User;
  can_be_edited: boolean;
  is_anonymous: boolean;
  can_manage_chat: boolean;
  can_delete_messages: boolean;
  can_manage_video_chats: boolean;
  can_restrict_members: boolean;
  can_promote_members: boolean;
  can_change_info: boolean;
  can_invite_users: boolean;
  can_post_stories: boolean;
  can_edit_stories: boolean;
  can_delete_stories: boolean;
  can_post_messages?: boolean;
  can_edit_messages?: boolean;
  can_pin_messages?: boolean;
  can_manage_topics?: boolean;
  custom_title?: string;
}

export interface ChatMemberMember {
  status: 'member';
  user: User;
  until_date?: number;
}

export interface ChatMemberRestricted {
  status: 'restricted';
  user: User;
  is_member: boolean;
  can_send_messages: boolean;
  can_send_audios: boolean;
  can_send_documents: boolean;
  can_send_photos: boolean;
  can_send_videos: boolean;
  can_send_video_notes: boolean;
  can_send_voice_notes: boolean;
  can_send_polls: boolean;
  can_send_other_messages: boolean;
  can_add_web_page_previews: boolean;
  can_change_info: boolean;
  can_invite_users: boolean;
  can_pin_messages: boolean;
  can_manage_topics: boolean;
  until_date: number;
}

export interface ChatMemberLeft {
  status: 'left';
  user: User;
}

export interface ChatMemberBanned {
  status: 'kicked';
  user: User;
  until_date: number;
}

export interface ChatMemberUpdated {
  chat: Chat;
  from: User;
  date: number;
  old_chat_member: ChatMember;
  new_chat_member: ChatMember;
  invite_link?: ChatInviteLink;
  via_join_request?: boolean;
  via_chat_folder_invite_link?: boolean;
}

export interface ChatJoinRequest {
  chat: Chat;
  from: User;
  user_chat_id: number;
  date: number;
  bio?: string;
  invite_link?: ChatInviteLink;
}

export interface ChatAdministratorRights {
  is_anonymous: boolean;
  can_manage_chat: boolean;
  can_delete_messages: boolean;
  can_manage_video_chats: boolean;
  can_restrict_members: boolean;
  can_promote_members: boolean;
  can_change_info: boolean;
  can_invite_users: boolean;
  can_post_stories: boolean;
  can_edit_stories: boolean;
  can_delete_stories: boolean;
  can_post_messages?: boolean;
  can_edit_messages?: boolean;
  can_pin_messages?: boolean;
  can_manage_topics?: boolean;
}

// ============================================================================
// Chat Invite Link Types
// ============================================================================

export interface ChatInviteLink {
  invite_link: string;
  creator: User;
  creates_join_request: boolean;
  is_primary: boolean;
  is_revoked: boolean;
  name?: string;
  expire_date?: number;
  member_limit?: number;
  pending_join_request_count?: number;
  subscription_period?: number;
  subscription_price?: number;
}

// ============================================================================
// Chat Boost Types
// ============================================================================

export interface ChatBoost {
  boost_id: string;
  add_date: number;
  expiration_date: number;
  source: ChatBoostSource;
}

export type ChatBoostSource =
  | ChatBoostSourcePremium
  | ChatBoostSourceGiftCode
  | ChatBoostSourceGiveaway;

export interface ChatBoostSourcePremium {
  source: 'premium';
  user: User;
}

export interface ChatBoostSourceGiftCode {
  source: 'gift_code';
  user: User;
}

export interface ChatBoostSourceGiveaway {
  source: 'giveaway';
  giveaway_message_id: number;
  user?: User;
  prize_star_count?: number;
  is_unclaimed?: boolean;
}

export interface ChatBoostUpdated {
  chat: Chat;
  boost: ChatBoost;
}

export interface ChatBoostRemoved {
  chat: Chat;
  boost_id: string;
  remove_date: number;
  source: ChatBoostSource;
}

export interface UserChatBoosts {
  boosts: ChatBoost[];
}

// ============================================================================
// Business Connection Types
// ============================================================================

export interface BusinessConnection {
  id: string;
  user: User;
  user_chat_id: number;
  date: number;
  can_reply: boolean;
  is_enabled: boolean;
}

export interface BusinessMessagesDeleted {
  business_connection_id: string;
  chat: Chat;
  message_ids: number[];
}

// ============================================================================
// Reaction Types
// ============================================================================

export type ReactionType = ReactionTypeEmoji | ReactionTypeCustomEmoji | ReactionTypePaid;

export interface ReactionTypeEmoji {
  type: 'emoji';
  emoji: string;
}

export interface ReactionTypeCustomEmoji {
  type: 'custom_emoji';
  custom_emoji_id: string;
}

export interface ReactionTypePaid {
  type: 'paid';
}

export interface ReactionCount {
  type: ReactionType;
  total_count: number;
}

export interface MessageReactionUpdated {
  chat: Chat;
  message_id: number;
  user?: User;
  actor_chat?: Chat;
  date: number;
  old_reaction: ReactionType[];
  new_reaction: ReactionType[];
}

export interface MessageReactionCountUpdated {
  chat: Chat;
  message_id: number;
  date: number;
  reactions: ReactionCount[];
}

// ============================================================================
// Sticker Set Types
// ============================================================================

export interface StickerSet {
  name: string;
  title: string;
  sticker_type: 'regular' | 'mask' | 'custom_emoji';
  stickers: Sticker[];
  thumbnail?: PhotoSize;
}

export interface InputSticker {
  sticker: InputFile;
  format: 'static' | 'animated' | 'video';
  emoji_list: string[];
  mask_position?: MaskPosition;
  keywords?: string[];
}

// ============================================================================
// Passport Types
// ============================================================================

export interface PassportData {
  data: EncryptedPassportElement[];
  credentials: EncryptedCredentials;
}

export interface PassportFile {
  file_id: string;
  file_unique_id: string;
  file_size: number;
  file_date: number;
}

export interface EncryptedPassportElement {
  type: string;
  data?: string;
  phone_number?: string;
  email?: string;
  files?: PassportFile[];
  front_side?: PassportFile;
  reverse_side?: PassportFile;
  selfie?: PassportFile;
  translation?: PassportFile[];
  hash: string;
}

export interface EncryptedCredentials {
  data: string;
  hash: string;
  secret: string;
}

export interface PassportElementError {
  source: string;
  type: string;
  message: string;
}

// ============================================================================
// Bot Command Types
// ============================================================================

export interface BotCommand {
  command: string;
  description: string;
}

export type BotCommandScope =
  | BotCommandScopeDefault
  | BotCommandScopeAllPrivateChats
  | BotCommandScopeAllGroupChats
  | BotCommandScopeAllChatAdministrators
  | BotCommandScopeChat
  | BotCommandScopeChatAdministrators
  | BotCommandScopeChatMember;

export interface BotCommandScopeDefault {
  type: 'default';
}

export interface BotCommandScopeAllPrivateChats {
  type: 'all_private_chats';
}

export interface BotCommandScopeAllGroupChats {
  type: 'all_group_chats';
}

export interface BotCommandScopeAllChatAdministrators {
  type: 'all_chat_administrators';
}

export interface BotCommandScopeChat {
  type: 'chat';
  chat_id: ChatId;
}

export interface BotCommandScopeChatAdministrators {
  type: 'chat_administrators';
  chat_id: ChatId;
}

export interface BotCommandScopeChatMember {
  type: 'chat_member';
  chat_id: ChatId;
  user_id: number;
}

// ============================================================================
// Bot Description Types
// ============================================================================

export interface BotName {
  name: string;
}

export interface BotDescription {
  description: string;
}

export interface BotShortDescription {
  short_description: string;
}

// ============================================================================
// Update Type
// ============================================================================

/**
 * This object represents an incoming update.
 */
export interface Update {
  /** The update's unique identifier */
  update_id: number;
  /** New incoming message of any kind - text, photo, sticker, etc. */
  message?: Message;
  /** New version of a message that is known to the bot and was edited */
  edited_message?: Message;
  /** New incoming channel post of any kind - text, photo, sticker, etc. */
  channel_post?: Message;
  /** New version of a channel post that is known to the bot and was edited */
  edited_channel_post?: Message;
  /** The bot was connected to or disconnected from a business account */
  business_connection?: BusinessConnection;
  /** New message from a connected business account */
  business_message?: Message;
  /** New version of a message from a connected business account */
  edited_business_message?: Message;
  /** Messages were deleted from a connected business account */
  deleted_business_messages?: BusinessMessagesDeleted;
  /** A reaction to a message was changed by a user */
  message_reaction?: MessageReactionUpdated;
  /** Reactions to a message with anonymous reactions were changed */
  message_reaction_count?: MessageReactionCountUpdated;
  /** New incoming inline query */
  inline_query?: InlineQuery;
  /** The result of an inline query that was chosen by a user and sent to their chat partner */
  chosen_inline_result?: ChosenInlineResult;
  /** New incoming callback query */
  callback_query?: CallbackQuery;
  /** New incoming shipping query */
  shipping_query?: ShippingQuery;
  /** New incoming pre-checkout query */
  pre_checkout_query?: PreCheckoutQuery;
  /** A user purchased paid media with a non-empty payload sent by the bot in a non-channel chat */
  purchased_paid_media?: PaidMediaPurchased;
  /** New poll state */
  poll?: Poll;
  /** A user changed their answer in a non-anonymous poll */
  poll_answer?: PollAnswer;
  /** The bot's chat member status was updated in a chat */
  my_chat_member?: ChatMemberUpdated;
  /** A chat member's status was updated in a chat */
  chat_member?: ChatMemberUpdated;
  /** A request to join the chat has been sent */
  chat_join_request?: ChatJoinRequest;
  /** A chat boost was added or changed */
  chat_boost?: ChatBoostUpdated;
  /** A boost was removed from a chat */
  removed_chat_boost?: ChatBoostRemoved;
}

// ============================================================================
// WebHook Types
// ============================================================================

export interface WebhookInfo {
  url: string;
  has_custom_certificate: boolean;
  pending_update_count: number;
  ip_address?: string;
  last_error_date?: number;
  last_error_message?: string;
  last_synchronization_error_date?: number;
  max_connections?: number;
  allowed_updates?: string[];
}

// ============================================================================
// Input Media Types
// ============================================================================

export type InputMedia =
  | InputMediaPhoto
  | InputMediaVideo
  | InputMediaAnimation
  | InputMediaAudio
  | InputMediaDocument;

export interface InputMediaPhoto {
  type: 'photo';
  media: string;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  has_spoiler?: boolean;
}

export interface InputMediaVideo {
  type: 'video';
  media: string;
  thumbnail?: InputFile;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  width?: number;
  height?: number;
  duration?: number;
  supports_streaming?: boolean;
  has_spoiler?: boolean;
}

export interface InputMediaAnimation {
  type: 'animation';
  media: string;
  thumbnail?: InputFile;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  show_caption_above_media?: boolean;
  width?: number;
  height?: number;
  duration?: number;
  has_spoiler?: boolean;
}

export interface InputMediaAudio {
  type: 'audio';
  media: string;
  thumbnail?: InputFile;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  duration?: number;
  performer?: string;
  title?: string;
}

export interface InputMediaDocument {
  type: 'document';
  media: string;
  thumbnail?: InputFile;
  caption?: string;
  parse_mode?: ParseMode;
  caption_entities?: MessageEntity[];
  disable_content_type_detection?: boolean;
}

export interface InputPaidMedia {
  type: 'photo' | 'video';
  media: string;
  thumbnail?: InputFile;
  width?: number;
  height?: number;
  duration?: number;
  supports_streaming?: boolean;
}

// ============================================================================
// Response Types
// ============================================================================

/**
 * Generic API response from Telegram
 */
export interface ApiResponse<T> {
  ok: boolean;
  result?: T;
  error_code?: number;
  description?: string;
  parameters?: ResponseParameters;
}

/**
 * Describes why a request was unsuccessful.
 */
export interface ResponseParameters {
  migrate_to_chat_id?: number;
  retry_after?: number;
}

// ============================================================================
// Message ID Types
// ============================================================================

export interface MessageIdResult {
  message_id: number;
}

// ============================================================================
// Prepared Inline Message
// ============================================================================

export interface PreparedInlineMessage {
  id: string;
  expiration_date: number;
}

// ============================================================================
// Copy Messages Result
// ============================================================================

export type CopyMessagesResult = MessageIdResult[];
