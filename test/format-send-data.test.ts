import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { prepareFileData, detectMimeType, isFilePath } from '../src/utils/file.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const paths = {
  audio: path.join(__dirname, 'data/audio.mp3'),
  photo: path.join(__dirname, 'data/photo.png'),
};

// Real Telegram file IDs are longer than 20 chars
const SAMPLE_FILE_ID = 'AgACAgIAAxkBAAIBZ2R3_abc123456789XYZ';

describe('File utilities', () => {
  describe('isFilePath', () => {
    it('returns true for valid file paths', () => {
      expect(isFilePath(paths.audio)).toBe(true);
      expect(isFilePath(paths.photo)).toBe(true);
    });

    it('returns false for long file IDs (>20 chars)', () => {
      expect(isFilePath(SAMPLE_FILE_ID)).toBe(false);
    });

    it('returns false for URLs', () => {
      expect(isFilePath('https://example.com/file.png')).toBe(false);
      expect(isFilePath('http://example.com/file.png')).toBe(false);
    });

    it('returns false for non-strings', () => {
      expect(isFilePath(123)).toBe(false);
      expect(isFilePath(null)).toBe(false);
      expect(isFilePath(undefined)).toBe(false);
    });
  });

  describe('detectMimeType', () => {
    it('detects MIME type from audio buffer', async () => {
      const buffer = fs.readFileSync(paths.audio);
      const result = await detectMimeType(buffer);
      expect(result).toBe('audio/mpeg');
    });

    it('detects MIME type from PNG buffer', async () => {
      const buffer = fs.readFileSync(paths.photo);
      const result = await detectMimeType(buffer);
      expect(result).toBe('image/png');
    });

    it('returns undefined for undetectable buffer', async () => {
      const buffer = Buffer.from('hello world');
      const result = await detectMimeType(buffer);
      expect(result).toBeUndefined();
    });
  });

  describe('prepareFileData', () => {
    it('prepares file data from file path', async () => {
      const result = await prepareFileData(paths.audio);
      expect(result).toBeDefined();
      expect(result!.filename).toBe('audio.mp3');
      expect(result!.contentType).toBe('audio/mpeg');
    });

    it('prepares file data from buffer', async () => {
      const buffer = fs.readFileSync(paths.photo);
      const result = await prepareFileData(buffer);
      expect(result).toBeDefined();
      expect(result!.contentType).toBe('image/png');
    });

    it('prepares file data from read stream', async () => {
      const stream = fs.createReadStream(paths.audio);
      const result = await prepareFileData(stream);
      expect(result).toBeDefined();
      // Stream detection may result in different filename
      expect(result!.contentType).toBe('audio/mpeg');
    });

    it('returns file_id string directly for file IDs', async () => {
      const result = await prepareFileData(SAMPLE_FILE_ID);
      // For file_id strings, prepareFileData returns the string directly
      // to let Telegram API handle it
      expect(result).toBe(SAMPLE_FILE_ID);
    });

    it('uses custom filename when provided', async () => {
      const result = await prepareFileData(paths.audio, { filename: 'custom.mp3' });
      expect(result).toBeDefined();
      expect(result!.filename).toBe('custom.mp3');
    });

    it('uses custom contentType when provided', async () => {
      const result = await prepareFileData(paths.audio, { contentType: 'application/custom' });
      expect(result).toBeDefined();
      expect(result!.contentType).toBe('application/custom');
    });
  });
});
