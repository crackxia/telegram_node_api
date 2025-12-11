/**
 * node-telegram-bot-api
 * A Telegram Bot API library for Node.js
 *
 * @module node-telegram-bot-api
 */

// Import TelegramBot class
import { TelegramBot } from './TelegramBot.js';

// Import and install methods
import { installMessageMethods } from './methods/messages.js';
import { installMediaMethods } from './methods/media.js';
import { installChatMethods } from './methods/chats.js';
import { installMemberMethods } from './methods/members.js';
import { installInlineMethods } from './methods/inline.js';
import { installStickerMethods } from './methods/stickers.js';
import { installPaymentMethods } from './methods/payments.js';
import { installGameMethods } from './methods/games.js';
import { installUpdateMethods } from './methods/updates.js';
import { installForumMethods } from './methods/forum.js';
import { installBotInfoMethods } from './methods/bot-info.js';

// Install all methods on TelegramBot prototype
installMessageMethods(TelegramBot);
installMediaMethods(TelegramBot);
installChatMethods(TelegramBot);
installMemberMethods(TelegramBot);
installInlineMethods(TelegramBot);
installStickerMethods(TelegramBot);
installPaymentMethods(TelegramBot);
installGameMethods(TelegramBot);
installUpdateMethods(TelegramBot);
installForumMethods(TelegramBot);
installBotInfoMethods(TelegramBot);

// Re-export TelegramBot as default and named export
export { TelegramBot };
export default TelegramBot;

// Re-export error classes
export { errors, BaseError, FatalError, ParseError, TelegramError } from './errors/index.js';

// Re-export all types
export type * from './types/index.js';

// Re-export utilities (for advanced users)
export { deprecate } from './utils/deprecate.js';
