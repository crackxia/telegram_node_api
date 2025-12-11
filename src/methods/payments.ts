/**
 * Payment-related API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  ChatId,
  Message,
  LabeledPrice,
  ShippingOption,
  StarTransactions,
} from '../types/telegram-api.js';
import type { SendInvoiceOptions } from '../types/options.js';

/**
 * Extend TelegramBot with payment methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    sendInvoice(
      chatId: ChatId,
      title: string,
      description: string,
      payload: string,
      currency: string,
      prices: LabeledPrice[],
      options?: SendInvoiceOptions
    ): Promise<Message>;
    createInvoiceLink(
      title: string,
      description: string,
      payload: string,
      currency: string,
      prices: LabeledPrice[],
      options?: Record<string, unknown>
    ): Promise<string>;
    answerShippingQuery(shippingQueryId: string, ok: boolean, options?: { shipping_options?: ShippingOption[]; error_message?: string }): Promise<boolean>;
    answerPreCheckoutQuery(preCheckoutQueryId: string, ok: boolean, options?: { error_message?: string }): Promise<boolean>;
    getStarTransactions(offset?: number, limit?: number): Promise<StarTransactions>;
    refundStarPayment(userId: number, telegramPaymentChargeId: string): Promise<boolean>;
  }
}

/**
 * Install payment methods on TelegramBot prototype
 */
export function installPaymentMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.sendInvoice = async function (
    chatId: ChatId,
    title: string,
    description: string,
    payload: string,
    currency: string,
    prices: LabeledPrice[],
    options: SendInvoiceOptions = {}
  ): Promise<Message> {
    return this._request<Message>('sendInvoice', {
      chat_id: chatId,
      title,
      description,
      payload,
      currency,
      prices,
      ...options,
    });
  };

  proto.createInvoiceLink = async function (
    title: string,
    description: string,
    payload: string,
    currency: string,
    prices: LabeledPrice[],
    options: Record<string, unknown> = {}
  ): Promise<string> {
    return this._request<string>('createInvoiceLink', {
      title,
      description,
      payload,
      currency,
      prices,
      ...options,
    });
  };

  proto.answerShippingQuery = async function (
    shippingQueryId: string,
    ok: boolean,
    options: { shipping_options?: ShippingOption[]; error_message?: string } = {}
  ): Promise<boolean> {
    return this._request<boolean>('answerShippingQuery', {
      shipping_query_id: shippingQueryId,
      ok,
      ...options,
    });
  };

  proto.answerPreCheckoutQuery = async function (
    preCheckoutQueryId: string,
    ok: boolean,
    options: { error_message?: string } = {}
  ): Promise<boolean> {
    return this._request<boolean>('answerPreCheckoutQuery', {
      pre_checkout_query_id: preCheckoutQueryId,
      ok,
      ...options,
    });
  };

  proto.getStarTransactions = async function (offset?: number, limit?: number): Promise<StarTransactions> {
    return this._request<StarTransactions>('getStarTransactions', { offset, limit });
  };

  proto.refundStarPayment = async function (
    userId: number,
    telegramPaymentChargeId: string
  ): Promise<boolean> {
    return this._request<boolean>('refundStarPayment', {
      user_id: userId,
      telegram_payment_charge_id: telegramPaymentChargeId,
    });
  };
}
