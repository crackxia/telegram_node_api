/**
 * Deprecation warning utility
 */

import { deprecate as nodeDeprecate } from 'node:util';

/**
 * Emits a deprecation warning
 * @param message - The deprecation message
 */
export function deprecate(message: string): void {
  const fn = nodeDeprecate(() => {}, message, 'node-telegram-bot-api');
  fn();
}
