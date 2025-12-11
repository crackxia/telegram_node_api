import * as assert from 'node:assert';
import * as http from 'node:http';
import * as https from 'node:https';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Server, IncomingMessage, ServerResponse } from 'node:http';
import type TelegramBot from '../src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ServerInfo {
  server: Server;
  polling: boolean;
}

interface SendWebHookOptions {
  method?: string;
  update?: object;
  message?: { text: string };
  https?: boolean;
  json?: boolean;
}

interface MockServerOptions {
  bad?: boolean;
}

const servers: Record<number, ServerInfo> = {};

/**
 * Start a mock server at the specified port.
 */
export function startMockServer(port: number, options: MockServerOptions = {}): Promise<void> {
  assert.ok(port);
  const server = http.createServer((req: IncomingMessage, res: ServerResponse) => {
    servers[port].polling = true;
    if (options.bad) {
      res.end('can not be parsed with JSON.parse()');
      return;
    }
    res.end(JSON.stringify({
      ok: true,
      result: [{
        update_id: 0,
        message: { text: 'test' },
      }],
    }));
  });
  return new Promise((resolve, reject) => {
    servers[port] = { server, polling: false };
    server.on('error', reject).listen(port, resolve);
  });
}

/**
 * Start the static server, serving files in './data'
 */
export function startStaticServer(port: number): void {
  const dataDir = path.join(__dirname, 'data');
  http.createServer((req: IncomingMessage, res: ServerResponse) => {
    const url = req.url || '/';
    const filePath = path.join(dataDir, url);

    // Security: prevent directory traversal
    if (!filePath.startsWith(dataDir)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const mimeTypes: Record<string, string> = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.gif': 'image/gif',
        '.mp3': 'audio/mpeg',
        '.mp4': 'video/mp4',
        '.ogg': 'audio/ogg',
        '.webp': 'image/webp',
        '.webm': 'video/webm',
      };

      res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
  }).listen(port);
}

/**
 * Return true if the mock server is being polled by a bot.
 * Otherwise throw an error.
 */
export function isPollingMockServer(port: number, reverse?: boolean): Promise<boolean> {
  assert.ok(port);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let polling = servers[port] && servers[port].polling;
      if (reverse) polling = !polling;
      if (polling) return resolve(true);
      return reject(new Error('polling-check failed'));
    }, 1000);
  });
}

/**
 * Clear polling check, so that 'isPollingMockServer()' returns false
 * if the bot stopped polling the mock server.
 */
export function clearPollingCheck(port: number): void {
  assert.ok(port);
  if (servers[port]) servers[port].polling = false;
}

/**
 * Return true if a webhook has been opened at the specified port.
 * Otherwise throw an error.
 */
export async function hasOpenWebHook(port: number, reverse?: boolean): Promise<void> {
  assert.ok(port);
  const error = new Error('open-webhook-check failed');
  let connected = false;

  try {
    const response = await fetch(`http://127.0.0.1:${port}`);
    connected = true;
    void response;
  } catch (e: unknown) {
    // Check if it's a connection error with a status code
    if (e && typeof e === 'object' && 'cause' in e) {
      const cause = e.cause as { code?: string };
      if (cause?.code !== 'ECONNREFUSED') {
        connected = true;
      }
    }
  }

  if (reverse) {
    if (connected) throw error;
    return;
  }
  if (!connected) throw error;
}

/**
 * Send a message to the webhook at the specified port and path.
 */
export async function sendWebHookRequest(
  port: number,
  urlPath: string,
  options: SendWebHookOptions = {}
): Promise<string> {
  assert.ok(port);
  assert.ok(urlPath);

  const protocol = options.https ? 'https' : 'http';
  const url = `${protocol}://127.0.0.1:${port}${urlPath}`;
  const method = options.method || 'POST';
  const body = options.update || {
    update_id: 1,
    message: options.message || { text: 'test' }
  };

  const fetchOptions: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
  };

  if (method !== 'GET') {
    const shouldJson = typeof options.json === 'undefined' ? true : options.json;
    fetchOptions.body = shouldJson ? JSON.stringify(body) : String(body);
  }

  // For HTTPS with self-signed certs
  if (options.https) {
    const agent = new https.Agent({ rejectUnauthorized: false });
    // @ts-expect-error Node.js fetch supports agent via dispatcher
    fetchOptions.dispatcher = agent;
  }

  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`) as Error & { statusCode: number };
    error.statusCode = response.status;
    throw error;
  }

  return response.text();
}

/**
 * Send a message to the webhook at the specified port.
 */
export function sendWebHookMessage(
  port: number,
  token: string,
  options: SendWebHookOptions = {}
): Promise<string> {
  assert.ok(port);
  assert.ok(token);
  const urlPath = `/bot${token}`;
  return sendWebHookRequest(port, urlPath, options);
}

/**
 * Redefine a bot method to allow us to ignore 429 (rate-limit) errors
 */
export function handleRatelimit<T extends TelegramBot>(
  bot: T,
  methodName: keyof T,
  suite: { timeout: (ms: number) => void }
): T {
  const backupMethodName = `__${String(methodName)}` as keyof T;
  if (!bot[backupMethodName]) {
    bot[backupMethodName] = bot[methodName];
  }

  const maxRetries = 3;
  const addSecs = 5;
  const method = bot[backupMethodName] as (...args: unknown[]) => Promise<unknown>;
  assert.equal(typeof method, 'function');

  (bot as Record<string, unknown>)[String(methodName)] = async (...args: unknown[]): Promise<unknown> => {
    let retry = 0;

    async function exec(): Promise<unknown> {
      try {
        return await method.call(bot, ...args);
      } catch (error: unknown) {
        const err = error as { response?: { statusCode: number; body: string | { parameters?: { retry_after: number } } } };
        if (!err.response || err.response.statusCode !== 429) {
          throw error;
        }
        retry++;
        if (retry > maxRetries) {
          throw error;
        }

        let body = err.response.body;
        if (typeof body === 'string') {
          body = JSON.parse(body);
        }

        const retryAfter = (body as { parameters?: { retry_after: number } })?.parameters?.retry_after || 5;
        const timeout = (1000 * retryAfter) + (1000 * addSecs);
        console.error('tests: Handling rate-limit error. Retrying after %d secs', timeout / 1000);
        suite.timeout(timeout * 2);

        return new Promise((resolve, reject) => {
          setTimeout(() => {
            exec().then(resolve).catch(reject);
          }, timeout);
        });
      }
    }

    return exec();
  };

  return bot;
}

/**
 * Return true if the string is a URI to a file on Telegram servers.
 */
export function isTelegramFileURI(uri: string): boolean {
  return /https?:\/\/.*\/file\/bot.*\/.*/.test(uri);
}

/**
 * Check if value is an object
 */
export function isObject(value: unknown): value is object {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Check if value is a string
 */
export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

/**
 * Check if value is a number
 */
export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !Number.isNaN(value);
}

/**
 * Check if value is a boolean
 */
export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

/**
 * Check if value is an array
 */
export function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

/**
 * Deep equality check
 */
export function isEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
