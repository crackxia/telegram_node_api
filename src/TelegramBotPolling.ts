/**
 * Polling handler for TelegramBot
 */

import createDebug from 'debug';
import { FatalError } from './errors/index.js';
import { deprecate } from './utils/deprecate.js';
import type { Update } from './types/telegram-api.js';
import type { PollingOptions, GetUpdatesOptions, StartPollingOptions, StopPollingOptions } from './types/options.js';
import type { TelegramBot } from './TelegramBot.js';

const debug = createDebug('node-telegram-bot-api');

/** HTTP status code for webhook conflict */
const ANOTHER_WEB_HOOK_USED = 409;

/**
 * Cancellable promise wrapper
 */
interface CancellablePromise<T> extends Promise<T> {
  cancel: (reason?: string) => void;
}

/**
 * Internal polling options
 */
interface InternalPollingOptions {
  interval: number;
  params: GetUpdatesOptions;
  timeout?: number;
}

/**
 * Handles polling against the Telegram servers
 */
export class TelegramBotPolling {
  private bot: TelegramBot;
  private options: InternalPollingOptions;
  private _lastUpdate: number = 0;
  private _lastRequest: CancellablePromise<void> | null = null;
  private _abort: boolean = false;
  private _pollingTimeout: ReturnType<typeof setTimeout> | null = null;
  private _abortController: AbortController | null = null;

  /**
   * Creates a new polling handler
   * @param bot - The TelegramBot instance
   */
  constructor(bot: TelegramBot) {
    this.bot = bot;

    const pollingOpts = typeof bot.options.polling === 'boolean' ? {} : (bot.options.polling ?? {});

    this.options = {
      interval: typeof pollingOpts.interval === 'number' ? pollingOpts.interval : 300,
      params: typeof pollingOpts.params === 'object' ? { ...pollingOpts.params } : {},
    };

    // Set default offset
    if (typeof this.options.params.offset !== 'number') {
      this.options.params.offset = 0;
    }

    // Set default timeout
    if (typeof this.options.params.timeout !== 'number') {
      this.options.params.timeout = 10;
    }

    // Handle deprecated timeout option
    if (typeof pollingOpts.timeout === 'number') {
      deprecate('`options.polling.timeout` is deprecated. Use `options.polling.params` instead.');
      this.options.params.timeout = pollingOpts.timeout;
    }
  }

  /**
   * Start polling
   * @param options - Start options
   * @returns Promise that resolves when polling starts
   */
  start(options: StartPollingOptions = {}): Promise<void> {
    if (this._lastRequest) {
      if (!options.restart) {
        return Promise.resolve();
      }
      return this.stop({
        cancel: true,
        reason: 'Polling restart',
      }).then(() => {
        return this._polling();
      });
    }
    return this._polling();
  }

  /**
   * Stop polling
   * @param options - Stop options
   * @returns Promise that resolves when polling stops
   */
  stop(options: StopPollingOptions = {}): Promise<void> {
    if (!this._lastRequest) {
      return Promise.resolve();
    }

    const lastRequest = this._lastRequest;
    this._lastRequest = null;

    if (this._pollingTimeout) {
      clearTimeout(this._pollingTimeout);
      this._pollingTimeout = null;
    }

    if (options.cancel) {
      const reason = options.reason ?? 'Polling stop';
      lastRequest.cancel(reason);
      return Promise.resolve();
    }

    this._abort = true;
    return lastRequest.finally(() => {
      this._abort = false;
    });
  }

  /**
   * Check if polling is active
   * @returns True if polling is active
   */
  isPolling(): boolean {
    return this._lastRequest !== null;
  }

  /**
   * Handle error thrown during polling
   * @param error - The error to handle
   */
  private _error(error: Error): void {
    if (!this.bot.listeners('polling_error').length) {
      console.error('error: [polling_error]', error);
      return;
    }
    this.bot.emit('polling_error', error);
  }

  /**
   * Create a cancellable promise
   * @param executor - Promise executor
   * @returns Cancellable promise
   */
  private _createCancellablePromise<T>(
    executor: (
      resolve: (value: T) => void,
      reject: (reason?: unknown) => void,
      signal: AbortSignal
    ) => void
  ): CancellablePromise<T> {
    this._abortController = new AbortController();
    const signal = this._abortController.signal;

    const promise = new Promise<T>((resolve, reject) => {
      signal.addEventListener('abort', () => {
        reject(new Error(signal.reason as string ?? 'Aborted'));
      });
      executor(resolve, reject, signal);
    }) as CancellablePromise<T>;

    promise.cancel = (reason?: string) => {
      this._abortController?.abort(reason);
    };

    return promise;
  }

  /**
   * Invokes polling (with recursion)
   * @returns Promise of the current request
   */
  private _polling(): Promise<void> {
    const pollingPromise = this._createCancellablePromise<void>(
      (resolve, reject, _signal) => {
        this._getUpdates()
          .then((updates) => {
            this._lastUpdate = Date.now();
            debug('polling data %j', updates);

            for (const update of updates) {
              this.options.params.offset = update.update_id + 1;
              debug('updated offset: %s', this.options.params.offset);
              try {
                this.bot.processUpdate(update);
              } catch (err) {
                const error = err as Error & { _processing?: boolean };
                error._processing = true;
                throw error;
              }
            }
            resolve();
          })
          .catch((err: Error & { _processing?: boolean; response?: Response }) => {
            debug('polling error: %s', err.message);

            if (!err._processing) {
              this._error(err);
              resolve();
              return;
            }

            delete err._processing;

            /*
             * An error occurred while processing the items,
             * i.e. in `this.bot.processUpdate()` above.
             * We need to mark the already-processed items
             * to avoid fetching them again once the application
             * is restarted, or moves to next polling interval.
             */
            if (!this.bot.options.badRejection) {
              this._error(err);
              resolve();
              return;
            }

            const opts: GetUpdatesOptions = {
              offset: this.options.params.offset,
              limit: 1,
              timeout: 0,
            };

            this.bot.getUpdates(opts)
              .then(() => {
                this._error(err);
                resolve();
              })
              .catch((requestErr: Error) => {
                /*
                 * We have been unable to handle this error.
                 * We have to log this to stderr to ensure devops
                 * understands that they may receive already-processed items
                 * on app restart.
                 */
                const bugUrl = 'https://github.com/yagop/node-telegram-bot-api/issues/36#issuecomment-268532067';
                console.error('error: Internal handling of The Offset Infinite Loop failed');
                console.error(`error: Due to error '${requestErr.message}'`);
                console.error('error: You may receive already-processed updates on app restart');
                console.error(`error: Please see ${bugUrl} for more information`);
                this.bot.emit('error', new FatalError(err));
                resolve();
              });
          })
          .finally(() => {
            if (this._abort) {
              debug('Polling is aborted!');
            } else {
              debug('setTimeout for %s milliseconds', this.options.interval);
              this._pollingTimeout = setTimeout(() => {
                void this._polling();
              }, this.options.interval);
            }
          });
      }
    );

    this._lastRequest = pollingPromise;
    return pollingPromise;
  }

  /**
   * Unset current webhook
   * Used when we detect that a webhook has been set and we are trying to poll.
   * Polling and WebHook are mutually exclusive.
   */
  private _unsetWebHook(): Promise<boolean> {
    debug('unsetting webhook');
    return this.bot._request<boolean>('setWebHook');
  }

  /**
   * Retrieve updates from Telegram
   * @returns Promise with array of updates
   */
  private _getUpdates(): Promise<Update[]> {
    debug('polling with options: %j', this.options.params);

    return this.bot.getUpdates(this.options.params)
      .catch((err: Error & { response?: Response }) => {
        // Check if error is due to webhook conflict
        if (err.response && 'status' in err.response && err.response.status === ANOTHER_WEB_HOOK_USED) {
          return this._unsetWebHook().then(() => {
            return this.bot.getUpdates(this.options.params);
          });
        }
        throw err;
      });
  }
}

export default TelegramBotPolling;
