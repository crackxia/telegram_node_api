/**
 * Bot information API methods
 */

import type { TelegramBot } from '../TelegramBot.js';
import type {
  ChatId,
  BotCommand,
  BotCommandScope,
  BotName,
  BotDescription,
  BotShortDescription,
  ChatAdministratorRights,
  MenuButton,
} from '../types/telegram-api.js';
import type {
  SetMyCommandsOptions,
  GetMyCommandsOptions,
  DeleteMyCommandsOptions,
  SetMyNameOptions,
  GetMyNameOptions,
  SetMyDescriptionOptions,
  GetMyDescriptionOptions,
  SetMyShortDescriptionOptions,
  GetMyShortDescriptionOptions,
  SetChatMenuButtonOptions,
  GetChatMenuButtonOptions,
  SetMyDefaultAdministratorRightsOptions,
  GetMyDefaultAdministratorRightsOptions,
} from '../types/options.js';

/**
 * Extend TelegramBot with bot info methods
 */
declare module '../TelegramBot.js' {
  interface TelegramBot {
    setMyCommands(commands: BotCommand[], options?: SetMyCommandsOptions): Promise<boolean>;
    getMyCommands(options?: GetMyCommandsOptions): Promise<BotCommand[]>;
    deleteMyCommands(options?: DeleteMyCommandsOptions): Promise<boolean>;
    setMyName(name?: string, options?: SetMyNameOptions): Promise<boolean>;
    getMyName(options?: GetMyNameOptions): Promise<BotName>;
    setMyDescription(options?: SetMyDescriptionOptions): Promise<boolean>;
    getMyDescription(options?: GetMyDescriptionOptions): Promise<BotDescription>;
    setMyShortDescription(options?: SetMyShortDescriptionOptions): Promise<boolean>;
    getMyShortDescription(options?: GetMyShortDescriptionOptions): Promise<BotShortDescription>;
    setChatMenuButton(menuButton?: MenuButton, options?: SetChatMenuButtonOptions): Promise<boolean>;
    getChatMenuButton(options?: GetChatMenuButtonOptions): Promise<MenuButton>;
    setMyDefaultAdministratorRights(options?: SetMyDefaultAdministratorRightsOptions): Promise<boolean>;
    getMyDefaultAdministratorRights(options?: GetMyDefaultAdministratorRightsOptions): Promise<ChatAdministratorRights>;
  }
}

/**
 * Install bot info methods on TelegramBot prototype
 */
export function installBotInfoMethods(TelegramBotClass: typeof TelegramBot): void {
  const proto = TelegramBotClass.prototype;

  proto.setMyCommands = async function (
    commands: BotCommand[],
    options: SetMyCommandsOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('setMyCommands', { commands, ...options });
  };

  proto.getMyCommands = async function (options: GetMyCommandsOptions = {}): Promise<BotCommand[]> {
    return this._request<BotCommand[]>('getMyCommands', options);
  };

  proto.deleteMyCommands = async function (options: DeleteMyCommandsOptions = {}): Promise<boolean> {
    return this._request<boolean>('deleteMyCommands', options);
  };

  proto.setMyName = async function (
    name?: string,
    options: SetMyNameOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('setMyName', { name, ...options });
  };

  proto.getMyName = async function (options: GetMyNameOptions = {}): Promise<BotName> {
    return this._request<BotName>('getMyName', options);
  };

  proto.setMyDescription = async function (options: SetMyDescriptionOptions = {}): Promise<boolean> {
    return this._request<boolean>('setMyDescription', options);
  };

  proto.getMyDescription = async function (options: GetMyDescriptionOptions = {}): Promise<BotDescription> {
    return this._request<BotDescription>('getMyDescription', options);
  };

  proto.setMyShortDescription = async function (options: SetMyShortDescriptionOptions = {}): Promise<boolean> {
    return this._request<boolean>('setMyShortDescription', options);
  };

  proto.getMyShortDescription = async function (options: GetMyShortDescriptionOptions = {}): Promise<BotShortDescription> {
    return this._request<BotShortDescription>('getMyShortDescription', options);
  };

  proto.setChatMenuButton = async function (
    menuButton?: MenuButton,
    options: SetChatMenuButtonOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('setChatMenuButton', {
      menu_button: menuButton,
      ...options,
    });
  };

  proto.getChatMenuButton = async function (options: GetChatMenuButtonOptions = {}): Promise<MenuButton> {
    return this._request<MenuButton>('getChatMenuButton', options);
  };

  proto.setMyDefaultAdministratorRights = async function (
    options: SetMyDefaultAdministratorRightsOptions = {}
  ): Promise<boolean> {
    return this._request<boolean>('setMyDefaultAdministratorRights', options);
  };

  proto.getMyDefaultAdministratorRights = async function (
    options: GetMyDefaultAdministratorRightsOptions = {}
  ): Promise<ChatAdministratorRights> {
    return this._request<ChatAdministratorRights>('getMyDefaultAdministratorRights', options);
  };
}
