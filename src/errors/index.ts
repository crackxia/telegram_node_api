/**
 * Error classes for node-telegram-bot-api
 */


/**
 * Base error class for all TelegramBot errors
 */
export class BaseError extends Error {
  /** Error code */
  public readonly code: string;

  /**
   * Creates a new BaseError
   * @param code - Error code
   * @param message - Error message
   */
  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.code = code;
    this.name = 'BaseError';

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (typeof Error.captureStackTrace === 'function') {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Returns a JSON representation of the error
   */
  toJSON(): { code: string; message: string } {
    return {
      code: this.code,
      message: this.message,
    };
  }
}

/**
 * Fatal error. Error code is "EFATAL".
 * Thrown when a fatal error occurs that prevents the bot from operating.
 */
export class FatalError extends BaseError {
  /** The original error that caused this fatal error */
  public readonly cause?: Error;

  /**
   * Creates a new FatalError
   * @param data - Error message string or Error object
   */
  constructor(data: string | Error) {
    const error = typeof data === 'string' ? undefined : data;
    const message = error ? error.message : data as string;

    super('EFATAL', message);
    this.name = 'FatalError';

    if (error) {
      this.stack = error.stack;
      this.cause = error;
    }
  }
}

/**
 * Parse error. Error code is "EPARSE".
 * Thrown when the API response cannot be parsed.
 */
export class ParseError extends BaseError {
  /** The HTTP response that could not be parsed */
  public readonly response?: Response;

  /**
   * Creates a new ParseError
   * @param message - Error message
   * @param response - The HTTP response object
   */
  constructor(message: string, response?: Response) {
    super('EPARSE', message);
    this.name = 'ParseError';
    this.response = response;
  }
}

/**
 * Telegram API error. Error code is "ETELEGRAM".
 * Thrown when the Telegram API returns an error.
 */
export class TelegramError extends BaseError {
  /** The HTTP response from Telegram */
  public readonly response?: Response;

  /**
   * Creates a new TelegramError
   * @param message - Error message from Telegram
   * @param response - The HTTP response object
   */
  constructor(message: string, response?: Response) {
    super('ETELEGRAM', message);
    this.name = 'TelegramError';
    this.response = response;
  }
}

/**
 * All error types
 */
export const errors = {
  BaseError,
  FatalError,
  ParseError,
  TelegramError,
};

export default errors;
