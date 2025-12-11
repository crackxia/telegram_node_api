/**
 * Update and webhook-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type { WebhookInfo } from '../types/telegram-api.js';
import type { SetWebHookOptions, DeleteWebHookOptions } from '../types/options.js';

/**
 * Extend TelegramBot with update methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    setWebHook(url: string, options?: SetWebHookOptions): Promise<boolean>;
    deleteWebHook(options?: DeleteWebHookOptions): Promise<boolean>;
    getWebHookInfo(): Promise<WebhookInfo>;
  }
}

/**
 * Install update methods on TelegramBot prototype
 */
export function installUpdateMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.setWebHook = async function (
    url: string,
    options: SetWebHookOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('setWebHook', { url, ...options });
  };

  proto.deleteWebHook = async function (options: DeleteWebHookOptions = {}): Promise<boolean> {
    return this._request<boolean>('deleteWebHook', options);
  };

  proto.getWebHookInfo = async function (): Promise<WebhookInfo> {
    return this._request<WebhookInfo>('getWebHookInfo');
  };
}
