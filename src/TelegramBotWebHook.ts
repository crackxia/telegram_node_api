/**
 * WebHook handler for TelegramBot
 */

import { createServer as createHttpServer, type Server as HttpServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createServer as createHttpsServer, type Server as HttpsServer } from 'node:https';
import { readFileSync } from 'node:fs';
import createDebug from 'debug';
import { FatalError, ParseError } from './errors/index.js';
import type { Update } from './types/telegram-api.js';
import type { WebHookOptions, HttpsServerOptions } from './types/options.js';
import type { TelegramBot } from './TelegramBot.js';

const debug = createDebug('node-telegram-bot-api');

/**
 * Internal webhook options
 */
interface InternalWebHookOptions {
  host: string;
  port: number;
  https: HttpsServerOptions;
  healthEndpoint: string;
  key?: string;
  cert?: string;
  pfx?: string;
}

/**
 * Sets up a webhook to receive updates from Telegram
 */
export class TelegramBotWebHook {
  private bot: TelegramBot;
  private options: InternalWebHookOptions;
  private _healthRegex: RegExp;
  private _webServer: HttpServer | HttpsServer;
  private _open: boolean = false;

  /**
   * Creates a new webhook handler
   * @param bot - The TelegramBot instance
   */
  constructor(bot: TelegramBot) {
    this.bot = bot;

    const webHookOpts = typeof bot.options.webHook === 'boolean' ? {} : (bot.options.webHook ?? {});

    this.options = {
      host: webHookOpts.host ?? '0.0.0.0',
      port: webHookOpts.port ?? 8443,
      https: webHookOpts.https ?? {},
      healthEndpoint: webHookOpts.healthEndpoint ?? '/healthz',
      key: webHookOpts.key,
      cert: webHookOpts.cert,
      pfx: webHookOpts.pfx,
    };

    this._healthRegex = new RegExp(this.options.healthEndpoint);

    // Bind methods
    this._requestListener = this._requestListener.bind(this);

    // Create server based on options
    if (this.options.key && this.options.cert) {
      debug('HTTPS WebHook enabled (by key/cert)');
      const httpsOptions: HttpsServerOptions = {
        ...this.options.https,
        key: readFileSync(this.options.key),
        cert: readFileSync(this.options.cert),
      };
      this._webServer = createHttpsServer(httpsOptions, this._requestListener);
    } else if (this.options.pfx) {
      debug('HTTPS WebHook enabled (by pfx)');
      const httpsOptions: HttpsServerOptions = {
        ...this.options.https,
        pfx: readFileSync(this.options.pfx),
      };
      this._webServer = createHttpsServer(httpsOptions, this._requestListener);
    } else if (Object.keys(this.options.https).length > 0) {
      debug('HTTPS WebHook enabled (by https options)');
      this._webServer = createHttpsServer(this.options.https, this._requestListener);
    } else {
      debug('HTTP WebHook enabled');
      this._webServer = createHttpServer(this._requestListener);
    }
  }

  /**
   * Open WebHook by listening on the port
   * @returns Promise that resolves when the server is listening
   */
  open(): Promise<void> {
    if (this.isOpen()) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      this._webServer.listen(this.options.port, this.options.host, () => {
        debug('WebHook listening on port %s', this.options.port);
        this._open = true;
        resolve();
      });

      this._webServer.once('error', (err: Error) => {
        reject(err);
      });
    });
  }

  /**
   * Close the webHook
   * @returns Promise that resolves when the server is closed
   */
  close(): Promise<void> {
    if (!this.isOpen()) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      this._webServer.close((error?: Error) => {
        if (error) {
          reject(error);
          return;
        }
        this._open = false;
        resolve();
      });
    });
  }

  /**
   * Check if the webhook server is listening
   * @returns True if server is listening
   */
  isOpen(): boolean {
    return this._open;
  }

  /**
   * Handle error thrown during processing of webhook request
   * @param error - The error to handle
   */
  private _error(error: Error): void {
    if (!this.bot.listeners('webhook_error').length) {
      console.error('error: [webhook_error]', error);
      return;
    }
    this.bot.emit('webhook_error', error);
  }

  /**
   * Parse request body and process update
   * @param body - Request body buffer
   */
  private _parseBody(body: Buffer): void {
    let data: Update;

    try {
      data = JSON.parse(body.toString()) as Update;
    } catch (parseError) {
      this._error(new ParseError((parseError as Error).message));
      return;
    }

    this.bot.processUpdate(data);
  }

  /**
   * Collect request body chunks
   * @param req - Incoming request
   * @returns Promise that resolves with the complete body
   */
  private async _collectBody(req: IncomingMessage): Promise<Buffer> {
    const chunks: Buffer[] = [];

    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
    }

    return Buffer.concat(chunks);
  }

  /**
   * Listener for 'request' event on server
   * @param req - Incoming request
   * @param res - Server response
   */
  private _requestListener(req: IncomingMessage, res: ServerResponse): void {
    debug('WebHook request URL: %s', req.url);
    debug('WebHook request headers: %j', req.headers);

    const url = req.url ?? '';

    // Check if request contains the bot token
    if (url.includes(this.bot.token)) {
      if (req.method !== 'POST') {
        debug("WebHook request isn't a POST");
        res.statusCode = 418; // I'm a teabot!
        res.end();
        return;
      }

      // Collect body and process
      this._collectBody(req)
        .then((body) => {
          this._parseBody(body);
          res.statusCode = 200;
          res.end('OK');
        })
        .catch((error: Error) => {
          this._error(new FatalError(error));
          res.statusCode = 500;
          res.end();
        });
    } else if (this._healthRegex.test(url)) {
      // Health check endpoint
      debug('WebHook health check passed');
      res.statusCode = 200;
      res.end('OK');
    } else {
      // Unauthorized request
      debug('WebHook request unauthorized');
      res.statusCode = 401;
      res.end();
    }
  }
}

export default TelegramBotWebHook;
