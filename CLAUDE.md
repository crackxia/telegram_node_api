# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run build          # Compile TypeScript (src/ → dist/)
npm run dev            # Watch mode compilation
npm run typecheck      # Type check without emitting
npm run lint           # ESLint check
npm run lint:fix       # ESLint with auto-fix
```

## Testing

```bash
npm test               # Run all tests
npm run test:watch     # Watch mode
npm run test:coverage  # With coverage report

# Run single test file
npx vitest run test/format-send-data.test.ts

# Run tests matching pattern
npx vitest run -t "sendMessage"
```

**Integration tests require environment variables:**
- `TEST_TELEGRAM_TOKEN` - Bot token from @BotFather (required)
- `TEST_USER_ID` - Your Telegram user ID (required)
- `TEST_GROUP_ID` - Group chat ID (optional, skips group tests if missing)
- `TEST_GAME_SHORT_NAME` - Game short name (optional, skips game tests if missing)

## Architecture

This is a TypeScript library for the Telegram Bot API. ESM-only, requires Node.js 18+.

### Core Structure

```
src/
├── index.ts              # Entry point - installs all methods on TelegramBot prototype
├── TelegramBot.ts        # Main class (EventEmitter-based)
├── TelegramBotPolling.ts # Long-polling implementation
├── TelegramBotWebHook.ts # WebHook server (HTTP/HTTPS)
├── types/                # Complete Telegram API type definitions
├── methods/              # API methods split by domain
├── errors/               # Error classes (TelegramError, ParseError, etc.)
└── utils/                # HTTP client, file handling utilities
```

### Method Mixin Pattern

API methods (150+) are split across `src/methods/*.ts` files and installed on TelegramBot at runtime. Each method module uses TypeScript declaration merging:

```typescript
// In src/methods/messages.ts
declare module '../TelegramBot.js' {
  interface TelegramBot {
    sendMessage(chatId: ChatId, text: string, options?: SendMessageOptions): Promise<Message>;
  }
}

export function installMessageMethods(BotClass: typeof TelegramBot): void {
  BotClass.prototype.sendMessage = async function(...) { ... };
}
```

The entry point (`src/index.ts`) calls all `installXxxMethods()` functions.

### Type System

- `types/telegram-api.ts` - All Telegram Bot API types (User, Chat, Message, Update, etc.)
- `types/options.ts` - Method options (SendMessageOptions, SendPhotoOptions, etc.)
- `types/events.ts` - Event types and listener signatures

Types are re-exported from the package entry point for consumers.

### HTTP & File Handling

- Uses native `fetch` API (no external HTTP libraries)
- `utils/http.ts` - `request()`, `requestStream()`, `createFormData()`
- `utils/file.ts` - `prepareFileData()`, `detectMimeType()`, `isFilePath()`
- Files can be: local paths, URLs, file IDs, Buffers, or Readable streams

### Event System

Extends `eventemitter3` with typed events. Supports 32+ message types and 20+ update events. Key patterns:

- `bot.on('message', callback)` - All messages
- `bot.on('text', callback)` - Text messages only
- `bot.onText(/pattern/, callback)` - Regex matching
- `bot.onReplyToMessage(chatId, msgId, callback)` - Reply listeners
