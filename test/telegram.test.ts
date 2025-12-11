import { describe, it, beforeAll, afterAll, afterEach, expect } from 'vitest';
import * as assert from 'node:assert';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

import TelegramBot from '../src/index.js';
import * as utils from './utils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Allows self-signed certificates to be used in our tests
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const TOKEN = process.env.TEST_TELEGRAM_TOKEN || 'dummy-token-for-local-tests';
const HAS_TOKEN = !!process.env.TEST_TELEGRAM_TOKEN;

const isCI = process.env.CI === 'true';
const PROVIDER_TOKEN = process.env.TEST_PROVIDER_TOKEN || '';

// Test configuration from environment
const USERID = process.env.TEST_USER_ID ? Number(process.env.TEST_USER_ID) : 777000;
const GROUPID = process.env.TEST_GROUP_ID ? Number(process.env.TEST_GROUP_ID) : 0;
const HAS_GROUP = !!process.env.TEST_GROUP_ID;
const GAME_SHORT_NAME = process.env.TEST_GAME_SHORT_NAME || '';
const STICKER_SET_NAME = process.env.TEST_STICKER_SET_NAME || 'pusheen';
const CURRENT_TIMESTAMP = Date.now();

let portindex = 8091;
const staticPort = portindex++;
const pollingPort = portindex++;
const webHookPort = portindex++;
const pollingPort2 = portindex++;
const webHookPort2 = portindex++;
const badTgServerPort = portindex++;
const staticUrl = `http://127.0.0.1:${staticPort}`;
const key = path.join(__dirname, '../examples/ssl/key.pem');
const cert = path.join(__dirname, '../examples/ssl/crt.pem');
const ip = '216.58.210.174'; // Google IP
const lat = 47.5351072;
const long = -52.7508537;
const FILE_PATH = path.join(__dirname, 'data/photo.png');

let FILE_ID: string;
let GAME_CHAT_ID: number;
let GAME_MSG_ID: number;
let BOT_USERNAME: string;
let CHAT_INFO: { can_set_sticker_set?: boolean };
let STICKER_FILE_ID_FROM_SET: string;
let STICKERS_FROM_BOT_SET: Array<{ file_id: string; type: string }>;

beforeAll(async () => {
  utils.startStaticServer(staticPort);
  await utils.startMockServer(pollingPort);
  await utils.startMockServer(pollingPort2);
  await utils.startMockServer(badTgServerPort, { bad: true });
});

// Skip integration tests if no token provided
describe.skipIf(!HAS_TOKEN)('TelegramBot', () => {
  let bot: TelegramBot;
  let testbot: TelegramBot;
  let botPolling: TelegramBot;
  let botWebHook: TelegramBot;

  beforeAll(async () => {
    bot = new TelegramBot(TOKEN);
    testbot = new TelegramBot(TOKEN, {
      baseApiUrl: `http://127.0.0.1:${pollingPort}`,
      polling: {
        autoStart: false,
      },
      webHook: {
        autoOpen: false,
        port: webHookPort,
      },
    });
    botPolling = new TelegramBot(TOKEN, {
      baseApiUrl: `http://127.0.0.1:${pollingPort2}`,
      polling: true,
    });
    botWebHook = new TelegramBot(TOKEN, {
      webHook: {
        port: webHookPort2,
      },
    });

    // Setup: send initial messages to get file IDs
    const photoResp = await bot.sendPhoto(USERID, FILE_PATH);
    FILE_ID = photoResp.photo![0].file_id;

    const msgResp = await bot.sendMessage(USERID, 'chat');
    GAME_CHAT_ID = msgResp.chat.id;

    // Game setup - only if TEST_GAME_SHORT_NAME is provided
    if (process.env.TEST_GAME_SHORT_NAME) {
      try {
        const gameResp = await bot.sendGame(USERID, GAME_SHORT_NAME);
        GAME_MSG_ID = gameResp.message_id;
      } catch (e) {
        console.warn('Game setup failed, game tests will be skipped:', (e as Error).message);
      }
    }

    const meResp = await bot.getMe();
    BOT_USERNAME = meResp.username!;

    // Group setup - only if TEST_GROUP_ID is provided
    if (HAS_GROUP) {
      try {
        const chatResp = await bot.getChat(GROUPID);
        CHAT_INFO = chatResp as { can_set_sticker_set?: boolean };
      } catch (e) {
        console.warn('Group setup failed, group tests will be skipped:', (e as Error).message);
      }
    }
  });

  it('automatically starts polling', async () => {
    assert.strictEqual(botPolling.isPolling(), true);
    await utils.isPollingMockServer(pollingPort2);
  });

  it('automatically opens webhook', async () => {
    assert.strictEqual(botWebHook.hasOpenWebHook(), true);
    await utils.hasOpenWebHook(webHookPort2);
  });

  it('does not automatically poll if "autoStart" is false', async () => {
    assert.strictEqual(testbot.isPolling(), false);
    await utils.isPollingMockServer(pollingPort, true);
  });

  it('does not automatically open webhook if "autoOpen" is false', async () => {
    assert.strictEqual(testbot.hasOpenWebHook(), false);
    await utils.hasOpenWebHook(webHookPort, true);
  });

  describe('Events', () => {
    it('(polling) emits "message" on receiving message', async () => {
      return new Promise<void>((resolve) => {
        botPolling.once('message', () => {
          resolve();
        });
      });
    });

    it('(polling) emits "polling_error" if error occurs during polling', async () => {
      const myBot = new TelegramBot('12345', { polling: true });
      return new Promise<void>((resolve, reject) => {
        myBot.once('polling_error', async (error) => {
          try {
            assert.ok(error);
            assert.strictEqual(error.code, 'ETELEGRAM');
            await myBot.stopPolling();
            resolve();
          } catch (e) {
            reject(e);
          }
        });
      });
    });

    it('(webhook) emits "message" on receiving message', async () => {
      return new Promise<void>((resolve) => {
        botWebHook.once('message', () => {
          resolve();
        });
        utils.sendWebHookMessage(webHookPort2, TOKEN);
      });
    });

    it('(webhook) emits "webhook_error" if could not parse webhook request body', async () => {
      return new Promise<void>((resolve) => {
        botWebHook.once('webhook_error', (error) => {
          assert.ok(error);
          assert.strictEqual(error.code, 'EPARSE');
          resolve();
        });
        utils.sendWebHookMessage(webHookPort2, TOKEN, { update: 'unparseable!' as unknown as object, json: false });
      });
    });
  });

  describe('WebHook', () => {
    it('returns 200 OK for health endpoint', async () => {
      const resp = await utils.sendWebHookRequest(webHookPort2, '/healthz');
      assert.strictEqual(resp, 'OK');
    });

    it('returns 401 error if token is wrong', async () => {
      try {
        await utils.sendWebHookMessage(webHookPort2, 'wrong-token');
        assert.fail('Should have thrown');
      } catch (err) {
        assert.strictEqual((err as { statusCode: number }).statusCode, 401);
      }
    });
  });

  describe('WebHook HTTPS', () => {
    const port = portindex++;
    let httpsbot: TelegramBot;

    afterEach(async () => {
      if (httpsbot) {
        await httpsbot.closeWebHook();
      }
    });

    it('is enabled, through options.key and options.cert', async () => {
      httpsbot = new TelegramBot(TOKEN, { webHook: { port, key, cert } });
      await utils.sendWebHookMessage(port, TOKEN, { https: true });
    });

    it('is enabled, through options.https', async () => {
      httpsbot = new TelegramBot(TOKEN, {
        webHook: {
          port,
          https: {
            key: fs.readFileSync(key),
            cert: fs.readFileSync(cert),
          },
        },
      });
      await utils.sendWebHookMessage(port, TOKEN, { https: true });
    });
  });

  describe('errors', () => {
    const botParse = new TelegramBot('useless-token', {
      baseApiUrl: `http://localhost:${badTgServerPort}`,
    });

    it('FatalError is thrown if token is missing', async () => {
      const myBot = new TelegramBot(null as unknown as string);
      try {
        await myBot.sendMessage(USERID, 'text');
        assert.fail('Should have thrown');
      } catch (error) {
        assert.strictEqual((error as { code: string }).code, 'EFATAL');
        assert.ok((error as Error).message.indexOf('not provided') > -1);
      }
    });

    it('FatalError is thrown if file-type of Buffer could not be determined', async () => {
      const buffer = Buffer.from('12345');
      try {
        await bot.sendPhoto(USERID, buffer);
        assert.fail('Should have thrown');
      } catch (error) {
        assert.strictEqual((error as { code: string }).code, 'EFATAL');
        assert.ok((error as Error).message.indexOf('Unsupported') > -1);
      }
    });

    it('FatalError is thrown on network error', async () => {
      const myBot = new TelegramBot('useless-token', {
        baseApiUrl: 'http://localhost:23',
      });
      try {
        await myBot.getMe();
        assert.fail('Should have thrown');
      } catch (error) {
        assert.strictEqual((error as { code: string }).code, 'EFATAL');
      }
    });

    it('TelegramError is thrown if error is from Telegram', async () => {
      try {
        await bot.sendMessage('404', 'text');
        assert.fail('Should have thrown');
      } catch (error) {
        assert.strictEqual((error as { code: string }).code, 'ETELEGRAM');
        assert.ok(typeof (error as { response: object }).response === 'object');
      }
    });
  });

  describe('#startPolling', () => {
    it('initiates polling', async () => {
      await testbot.startPolling();
      await utils.isPollingMockServer(pollingPort);
    });

    it('returns error if using webhook', async () => {
      try {
        await botWebHook.startPolling();
        assert.fail('Should have thrown');
      } catch (err) {
        assert.strictEqual((err as { code: string }).code, 'EFATAL');
        assert.ok((err as Error).message.indexOf('mutually exclusive') !== -1);
      }
    });
  });

  describe('#isPolling', () => {
    it('returns true if bot is polling', async () => {
      assert.strictEqual(testbot.isPolling(), true);
      await utils.isPollingMockServer(pollingPort);
    });

    it('returns false if bot is not polling', async () => {
      await testbot.stopPolling();
      assert.strictEqual(testbot.isPolling(), false);
      utils.clearPollingCheck(pollingPort);
      await utils.isPollingMockServer(pollingPort, true);
    });

    afterAll(async () => {
      await testbot.startPolling();
    });
  });

  describe('#stopPolling', () => {
    it('stops polling by bot', async () => {
      await testbot.stopPolling();
      utils.clearPollingCheck(pollingPort);
      await utils.isPollingMockServer(pollingPort, true);
    });
  });

  describe('#openWebHook', () => {
    it('opens webhook', async () => {
      await testbot.openWebHook();
      await utils.hasOpenWebHook(webHookPort);
    });

    it('returns error if using polling', async () => {
      try {
        await botPolling.openWebHook();
        assert.fail('Should have thrown');
      } catch (err) {
        assert.strictEqual((err as { code: string }).code, 'EFATAL');
        assert.ok((err as Error).message.indexOf('mutually exclusive') !== -1);
      }
    });
  });

  describe('#hasOpenWebHook', () => {
    it('returns true if webhook is opened', async () => {
      assert.strictEqual(testbot.hasOpenWebHook(), true);
      await utils.hasOpenWebHook(webHookPort);
    });

    it('returns false if webhook is closed', async () => {
      await testbot.closeWebHook();
      assert.strictEqual(testbot.hasOpenWebHook(), false);
      await utils.hasOpenWebHook(webHookPort, true);
    });

    afterAll(async () => {
      await testbot.openWebHook();
    });
  });

  describe('#closeWebHook', () => {
    it('closes webhook', async () => {
      await testbot.closeWebHook();
      await utils.hasOpenWebHook(webHookPort, true);
    });
  });

  describe('#setWebHook', () => {
    it('should set a webHook', async () => {
      const resp = await bot.setWebHook(ip, {});
      assert.strictEqual(resp, true);
    });

    it('should set a webHook with certificate', async () => {
      const resp = await bot.setWebHook(ip, { certificate: cert });
      assert.strictEqual(resp, true);
    });

    it('should delete the webHook', async () => {
      const resp = await bot.setWebHook('', {});
      assert.strictEqual(resp, true);
    });
  });

  describe('#getWebHookInfo', () => {
    it('should return WebhookInfo', async () => {
      const resp = await bot.getWebHookInfo();
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isBoolean(resp.has_custom_certificate));
      assert.ok(utils.isNumber(resp.pending_update_count));
    });
  });

  describe('#deleteWebHook', () => {
    it('should delete webhook', async () => {
      const resp = await bot.deleteWebHook();
      assert.strictEqual(resp, true);
    });
  });

  describe('#getUpdates', () => {
    const opts = { timeout: 0, limit: 10 };

    beforeAll(async () => {
      await bot.deleteWebHook();
    });

    it('should return an Array', async () => {
      const resp = await bot.getUpdates(opts);
      assert.strictEqual(Array.isArray(resp), true);
    });
  });

  describe('#getMe', () => {
    it('should return an User object', async () => {
      const resp = await bot.getMe();
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isNumber(resp.id));
      assert.ok(utils.isString(resp.first_name));
    });
  });

  describe('#getFileLink', () => {
    it('should get a file link', async () => {
      const fileURI = await bot.getFileLink(FILE_ID);
      assert.ok(utils.isString(fileURI));
      assert.ok(utils.isTelegramFileURI(fileURI));
    });
  });

  describe('#getFileStream', () => {
    it('should get a file stream', async () => {
      return new Promise<void>((resolve, reject) => {
        const fileStream = bot.getFileStream(FILE_ID);
        assert.ok(fileStream instanceof Readable);

        const chunks: Buffer[] = [];
        fileStream.on('data', (chunk: Buffer) => chunks.push(chunk));
        fileStream.on('error', reject);
        fileStream.on('end', () => {
          const buffer = Buffer.concat(chunks);
          assert.ok(buffer.length > 0);
          resolve();
        });
      });
    });
  });

  describe('#downloadFile', () => {
    const downloadPath = os.tmpdir();

    it('should download a file', async () => {
      const filePath = await bot.downloadFile(FILE_ID, downloadPath);
      assert.ok(utils.isString(filePath));
      assert.strictEqual(path.dirname(filePath), downloadPath);
      assert.ok(fs.existsSync(filePath));
      fs.unlinkSync(filePath);
    });
  });

  describe('#onText', () => {
    it('should call `onText` callback on match', async () => {
      return new Promise<void>((resolve) => {
        const regexp = /\/onText (.+)/;
        botWebHook.onText(regexp, (msg, match) => {
          assert.strictEqual(match![1], 'ECHO ALOHA');
          assert.ok(botWebHook.removeTextListener(regexp));
          resolve();
        });
        utils.sendWebHookMessage(webHookPort2, TOKEN, {
          message: { text: '/onText ECHO ALOHA' },
        });
      });
    });

    it('should reset the global regex state with each message', async () => {
      return new Promise<void>((resolve) => {
        const regexp = /\/onText (.+)/g;
        botWebHook.onText(regexp, () => {
          assert.strictEqual(regexp.lastIndex, 0);
          assert.ok(botWebHook.removeTextListener(regexp));
          resolve();
        });
        utils.sendWebHookMessage(webHookPort2, TOKEN, {
          message: { text: '/onText ECHO ALOHA' },
        });
      });
    });
  });

  describe('#removeTextListener', () => {
    const regexp = /\/onText/;
    const regexp2 = /\/onText/;
    const callback = () => {};

    afterAll(() => {
      bot.removeTextListener(regexp);
      bot.removeTextListener(regexp2);
    });

    it('removes the right text-listener', () => {
      bot.onText(regexp, callback);
      bot.onText(regexp2, callback);
      const textListener = bot.removeTextListener(regexp);
      assert.strictEqual(regexp, textListener?.regexp);
    });

    it('returns `null` if missing', () => {
      assert.strictEqual(null, bot.removeTextListener(/404/));
    });
  });

  describe('#removeReplyListener', () => {
    const chatId = -1234;
    const messageId = 1;
    const callback = () => {};

    it('returns the right reply-listener', () => {
      const id = bot.onReplyToMessage(chatId, messageId, callback);
      const replyListener = bot.removeReplyListener(id);
      assert.strictEqual(id, replyListener?.id);
      assert.strictEqual(chatId, replyListener?.chatId);
      assert.strictEqual(messageId, replyListener?.messageId);
      assert.strictEqual(callback, replyListener?.callback);
    });

    it('returns `null` if missing', () => {
      assert.strictEqual(null, bot.removeReplyListener(0));
    });
  });

  // Telegram Bot API Methods

  describe('#sendMessage', () => {
    it('should send a message', async () => {
      const resp = await bot.sendMessage(USERID, 'test');
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isNumber(resp.message_id));
    });
  });

  describe('#forwardMessage', () => {
    it('should forward a message', async () => {
      const resp = await bot.sendMessage(USERID, 'test');
      const messageId = resp.message_id;
      const forwarded = await bot.forwardMessage(USERID, USERID, messageId);
      assert.ok(utils.isObject(forwarded));
      assert.ok(utils.isNumber(forwarded.message_id));
    });
  });

  describe('#copyMessage', () => {
    it('should send copy of a message', async () => {
      const resp = await bot.sendMessage(USERID, 'test');
      const messageId = resp.message_id;
      const copy = await bot.copyMessage(USERID, USERID, messageId);
      assert.ok(utils.isObject(copy));
      assert.ok(utils.isNumber(copy.message_id));
    });
  });

  describe('#sendPhoto', () => {
    let photoId: string;

    it('should send a photo from file', async () => {
      const photo = path.join(__dirname, 'data/photo.png');
      const resp = await bot.sendPhoto(USERID, photo);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isArray(resp.photo));
      photoId = resp.photo![0].file_id;
    });

    it('should send a photo from id', async () => {
      const resp = await bot.sendPhoto(USERID, photoId);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isArray(resp.photo));
    });

    it('should send a photo from fs.readStream', async () => {
      const photo = fs.createReadStream(path.join(__dirname, 'data/photo.png'));
      const resp = await bot.sendPhoto(USERID, photo);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isArray(resp.photo));
    });

    it('should send a photo from a Buffer', async () => {
      const photo = fs.readFileSync(path.join(__dirname, 'data/photo.png'));
      const resp = await bot.sendPhoto(USERID, photo);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isArray(resp.photo));
    });
  });

  describe('#sendAudio', () => {
    let audioId: string;

    it('should send an MP3 audio', async () => {
      const audio = path.join(__dirname, 'data/audio.mp3');
      const resp = await bot.sendAudio(USERID, audio);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.audio));
      audioId = resp.audio!.file_id;
    });

    it('should send an audio from id', async () => {
      const resp = await bot.sendAudio(USERID, audioId);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.audio));
    });

    it('should send an audio from fs.readStream', async () => {
      const audio = fs.createReadStream(path.join(__dirname, 'data/audio.mp3'));
      const resp = await bot.sendAudio(USERID, audio);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.audio));
    });

    it('should send an audio from a Buffer', async () => {
      const audio = fs.readFileSync(path.join(__dirname, 'data/audio.mp3'));
      const resp = await bot.sendAudio(USERID, audio);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.audio));
    });
  });

  describe('#sendDocument', () => {
    let documentId: string;

    it('should send a document from file', async () => {
      const document = path.join(__dirname, 'data/photo.gif');
      const resp = await bot.sendDocument(USERID, document);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.document));
      documentId = resp.document!.file_id;
    });

    it('should send a document from id', async () => {
      const resp = await bot.sendDocument(USERID, documentId);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.document));
    });
  });

  describe('#sendVideo', () => {
    let videoId: string;

    it('should send a video from file', async () => {
      const video = path.join(__dirname, 'data/video.mp4');
      const resp = await bot.sendVideo(USERID, video);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.video));
      videoId = resp.video!.file_id;
    });

    it('should send a video from id', async () => {
      const resp = await bot.sendVideo(USERID, videoId);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.video));
    });
  });

  describe('#sendVoice', () => {
    let voiceId: string;

    it('should send a voice from file', async () => {
      const voice = path.join(__dirname, 'data/voice.ogg');
      const resp = await bot.sendVoice(USERID, voice);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.voice));
      voiceId = resp.voice!.file_id;
    });

    it('should send a voice from id', async () => {
      const resp = await bot.sendVoice(USERID, voiceId);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.voice));
    });
  });

  describe('#sendLocation', () => {
    it('should send a location', async () => {
      const resp = await bot.sendLocation(USERID, lat, long);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.location));
      assert.ok(utils.isNumber(resp.location!.latitude));
      assert.ok(utils.isNumber(resp.location!.longitude));
    });
  });

  describe('#sendVenue', () => {
    it('should send a venue', async () => {
      const title = 'The Village Shopping Centre';
      const address = "430 Topsail Rd,St. John's, NL A1E 4N1, Canada";
      const resp = await bot.sendVenue(USERID, lat, long, title, address);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.venue));
      assert.ok(utils.isString(resp.venue!.title));
      assert.ok(utils.isString(resp.venue!.address));
    });
  });

  // Poll/Dice tests require group chat
  describe.skipIf(!HAS_GROUP)('#sendPoll', () => {
    it('should send a Poll', async () => {
      const question = '¿Are you okey?';
      const answers = ['Yes', 'No'];
      const opts = { is_anonymous: true };
      const resp = await bot.sendPoll(GROUPID, question, answers, opts);
      assert.ok(utils.isObject(resp));
    });

    it('should send a Quiz', async () => {
      const question = '¿Are you okey?';
      const answers = ['Yes', 'No'];
      const opts = {
        is_anonymous: true,
        type: 'quiz' as const,
        correct_option_id: 0,
      };
      const resp = await bot.sendPoll(GROUPID, question, answers, opts);
      assert.ok(utils.isObject(resp));
    });
  });

  describe.skipIf(!HAS_GROUP)('#sendDice', () => {
    it('should send a Dice', async () => {
      const resp = await bot.sendDice(GROUPID);
      assert.ok(utils.isObject(resp));
    });

    it('should send a Dart', async () => {
      const opts = { emoji: '🎯' as const };
      const resp = await bot.sendDice(GROUPID, opts);
      assert.ok(utils.isObject(resp));
    });
  });

  describe('#sendChatAction', () => {
    it('should send a chat action', async () => {
      const action = 'typing' as const;
      const resp = await bot.sendChatAction(USERID, action);
      assert.strictEqual(resp, true);
    });
  });

  describe('#getUserProfilePhotos', () => {
    const opts = { offset: 0, limit: 1 };

    it('should get user profile photos', async () => {
      const resp = await bot.getUserProfilePhotos(USERID, opts);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isNumber(resp.total_count));
      assert.ok(utils.isArray(resp.photos));
    });
  });

  describe('#getFile', () => {
    it('should get a file', async () => {
      const resp = await bot.getFile(FILE_ID);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isString(resp.file_path));
    });
  });

  describe('#getChat', () => {
    it('should return a Chat object', async () => {
      const resp = await bot.getChat(USERID);
      assert.ok(utils.isObject(resp));
    });
  });

  // Group admin tests require TEST_GROUP_ID
  describe.skipIf(!HAS_GROUP)('#getChatAdministrators', () => {
    it('should return an Array', async () => {
      const resp = await bot.getChatAdministrators(GROUPID);
      assert.ok(Array.isArray(resp));
    });
  });

  describe.skipIf(!HAS_GROUP)('#getChatMemberCount', () => {
    it('should return an Integer', async () => {
      const resp = await bot.getChatMemberCount(GROUPID);
      assert.ok(Number.isInteger(resp));
    });
  });

  describe.skipIf(!HAS_GROUP)('#getChatMember', () => {
    it('should return a ChatMember', async () => {
      const resp = await bot.getChatMember(GROUPID, USERID);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.user));
      assert.ok(utils.isString(resp.status));
    });
  });

  describe('#setMyCommands', () => {
    it('should set bot commands', async () => {
      const opts = [
        { command: 'eat', description: 'Command for eat' },
        { command: 'run', description: 'Command for run' },
      ];
      const resp = await bot.setMyCommands(opts);
      assert.ok(utils.isBoolean(resp));
    });
  });

  describe('#deleteMyCommands', () => {
    it('should delete bot commands', async () => {
      const resp = await bot.deleteMyCommands();
      assert.ok(utils.isBoolean(resp));
    });
  });

  describe('#getMyCommands', () => {
    it('should get bot commands', async () => {
      const resp = await bot.getMyCommands();
      assert.ok(utils.isArray(resp));
    });
  });

  describe('#editMessageText', () => {
    it('should edit a message sent by the bot', async () => {
      const resp = await bot.sendMessage(USERID, 'test');
      assert.strictEqual(resp.text, 'test');
      const opts = {
        chat_id: USERID,
        message_id: resp.message_id,
      };
      const msg = await bot.editMessageText('edit test', opts);
      assert.strictEqual((msg as { text: string }).text, 'edit test');
    });
  });

  describe('#editMessageCaption', () => {
    it('should edit a caption sent by the bot', async () => {
      const photo = path.join(__dirname, 'data/photo.png');
      const options = { caption: 'test caption' };
      const resp = await bot.sendPhoto(USERID, photo, options);
      assert.strictEqual(resp.caption, 'test caption');
      const opts = {
        chat_id: USERID,
        message_id: resp.message_id,
      };
      const msg = await bot.editMessageCaption('new test caption', opts);
      assert.strictEqual((msg as { caption: string }).caption, 'new test caption');
    });
  });

  describe('#deleteMessage', () => {
    it('should delete message', async () => {
      const resp = await bot.sendMessage(USERID, 'To be deleted');
      const messageId = resp.message_id;
      const result = await bot.deleteMessage(USERID, messageId);
      assert.strictEqual(result, true);
    });
  });

  describe('#sendSticker', () => {
    let stickerId: string;

    it('should send a sticker from file', async () => {
      const sticker = path.join(__dirname, 'data/sticker.webp');
      const resp = await bot.sendSticker(USERID, sticker);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.sticker));
      stickerId = resp.sticker!.file_id;
    });

    it('should send a sticker from id', async () => {
      const resp = await bot.sendSticker(USERID, stickerId);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.sticker));
    });
  });

  describe('#getStickerSet', () => {
    it('should get the sticker set given the name of the set', async () => {
      const resp = await bot.getStickerSet(STICKER_SET_NAME);
      assert.ok(utils.isObject(resp));
      assert.strictEqual(resp.name.toLowerCase(), STICKER_SET_NAME);
      assert.ok(utils.isString(resp.title));
      assert.ok(utils.isString(resp.sticker_type));
      assert.ok(utils.isArray(resp.stickers));
    });
  });

  // Game tests require TEST_GAME_SHORT_NAME environment variable
  describe.skipIf(!process.env.TEST_GAME_SHORT_NAME)('#sendGame', () => {
    it('should send a Game', async () => {
      const resp = await bot.sendGame(USERID, GAME_SHORT_NAME);
      assert.ok(utils.isObject(resp));
      assert.ok(utils.isObject(resp.game));
    });
  });

  describe.skipIf(!GAME_MSG_ID)('#setGameScore', () => {
    it('should set GameScore', async () => {
      const score = Math.floor(Math.random() * 1000);
      const opts = {
        chat_id: GAME_CHAT_ID,
        message_id: GAME_MSG_ID,
        force: true,
      };
      const resp = await bot.setGameScore(USERID, score, opts);
      assert.ok(utils.isObject(resp) || utils.isBoolean(resp));
    });
  });

  describe.skipIf(!GAME_MSG_ID)('#getGameHighScores', () => {
    it('should get GameHighScores', async () => {
      const opts = {
        chat_id: GAME_CHAT_ID,
        message_id: GAME_MSG_ID,
      };
      const resp = await bot.getGameHighScores(USERID, opts);
      assert.ok(utils.isArray(resp));
    });
  });

  // Group management tests require TEST_GROUP_ID
  describe.skipIf(!HAS_GROUP)('#exportChatInviteLink', () => {
    it('should export the group invite link', async () => {
      const resp = await bot.exportChatInviteLink(GROUPID);
      assert.ok(resp.match(/^https:\/\/t\.me\/.+$/i));
    });
  });

  describe.skipIf(!HAS_GROUP)('#createChatInviteLink', () => {
    let inviteLink: string;

    it('should create a chat invite link', async () => {
      const resp = await bot.createChatInviteLink(GROUPID);
      assert.ok(resp.invite_link.match(/^https:\/\/t\.me\/.+$/i));
      inviteLink = resp.invite_link;
    });

    it('should edit chat invite link', async () => {
      const resp = await bot.editChatInviteLink(GROUPID, inviteLink, { member_limit: 3 });
      assert.strictEqual(resp.member_limit, 3);
    });

    it('should revoke chat invite link', async () => {
      const resp = await bot.revokeChatInviteLink(GROUPID, inviteLink);
      assert.strictEqual(resp.is_revoked, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#setChatTitle', () => {
    it('should set the chat title', async () => {
      const random = Math.floor(Math.random() * 1000);
      const resp = await bot.setChatTitle(GROUPID, `ntba test group (random: ${random})`);
      assert.strictEqual(resp, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#setChatDescription', () => {
    it('should set the chat description', async () => {
      const random = Math.floor(Math.random() * 1000);
      const description = `node-telegram-bot-api test group (random: ${random})`;
      const resp = await bot.setChatDescription(GROUPID, description);
      assert.strictEqual(resp, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#pinChatMessage', () => {
    let messageId: number;

    beforeAll(async () => {
      const resp = await bot.sendMessage(GROUPID, 'To be pinned');
      messageId = resp.message_id;
    });

    it('should pin chat message', async () => {
      const resp = await bot.pinChatMessage(GROUPID, messageId);
      assert.strictEqual(resp, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#unpinChatMessage', () => {
    it('should unpin chat message', async () => {
      const resp = await bot.unpinChatMessage(GROUPID);
      assert.strictEqual(resp, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#unpinAllChatMessages', () => {
    it('should unpin all chats messages', async () => {
      const resp = await bot.unpinAllChatMessages(GROUPID);
      assert.ok(utils.isBoolean(resp));
    });
  });

  describe.skipIf(!HAS_GROUP)('#stopPoll', () => {
    let msg: { message_id: number };

    beforeAll(async () => {
      msg = await bot.sendPoll(GROUPID, '¿Poll for stop before?', ['Yes', 'No']);
    });

    it('should stop a Poll', async () => {
      const resp = await bot.stopPoll(GROUPID, msg.message_id);
      assert.ok(utils.isBoolean(resp.is_closed) && resp.is_closed === true);
    });
  });

  describe('#deleteMessages', () => {
    let messageId: number;

    beforeAll(async () => {
      const resp = await bot.sendMessage(USERID, 'To be deleted');
      messageId = resp.message_id;
    });

    it('should delete message from array', async () => {
      const resp = await bot.deleteMessages(USERID, [messageId]);
      assert.strictEqual(resp, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#copyMessages', () => {
    let messageId: number;

    beforeAll(async () => {
      const resp = await bot.sendMessage(GROUPID, 'To be copyed');
      messageId = resp.message_id;
    });

    it('should copy messages from array', async () => {
      const resp = await bot.copyMessages(USERID, GROUPID, [messageId]);
      assert.ok(utils.isArray(resp));
      assert.ok(resp && resp.length === 1);
    });
  });

  describe('#setMessageReaction', () => {
    let messageId: number;
    const Reactions = [{ type: 'emoji' as const, emoji: '👍' }];

    beforeAll(async () => {
      const resp = await bot.sendMessage(USERID, 'To be reacted');
      messageId = resp.message_id;
    });

    it('should add reactions to message', async () => {
      const resp = await bot.setMessageReaction(USERID, messageId, { reaction: Reactions, is_big: true });
      assert.strictEqual(resp, true);
    });
  });

  describe.skipIf(!HAS_GROUP)('#forwardMessages', () => {
    it('should forward multiple messages', async () => {
      const [resp1, resp2] = await Promise.all([
        bot.sendMessage(USERID, 'test 1'),
        bot.sendMessage(USERID, 'test 2'),
      ]);
      const messageIds = [resp1.message_id, resp2.message_id].sort((a, b) => a - b);
      const forwarded = await bot.forwardMessages(GROUPID, USERID, messageIds);
      assert.ok(utils.isArray(forwarded));
      assert.ok(forwarded.length === 2);
    });
  });
});
