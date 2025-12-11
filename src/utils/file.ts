/**
 * File handling utilities
 */

import { createReadStream, existsSync, statSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { Readable } from 'node:stream';
import { fileTypeFromBuffer, fileTypeFromStream } from 'file-type';
import mime from 'mime';

import type { InputFile } from '../types/telegram-api.js';
import type { FileOptions } from '../types/options.js';

/**
 * Result of formatting send data
 */
export interface FormattedSendData {
  /** Form data or JSON body */
  body: FormData | string;

  /** Whether the body is multipart form data */
  isMultipart: boolean;
}

/**
 * File data with metadata
 */
export interface FileData {
  /** File content */
  content: Blob | Buffer | Readable;

  /** File name */
  filename: string;

  /** MIME type */
  contentType: string;
}

/**
 * Checks if the input is a file path
 * @param input - Input to check
 * @returns True if the input looks like a file path
 */
export function isFilePath(input: unknown): input is string {
  if (typeof input !== 'string') {
    return false;
  }

  // Check if it's a URL
  if (input.startsWith('http://') || input.startsWith('https://')) {
    return false;
  }

  // Check if it's a file_id (typically alphanumeric with underscores and dashes)
  if (/^[A-Za-z0-9_-]+$/.test(input) && input.length > 20) {
    return false;
  }

  return true;
}

/**
 * Checks if a file exists at the given path
 * @param filepath - Path to check
 * @returns True if the file exists
 */
export function fileExists(filepath: string): boolean {
  try {
    return existsSync(filepath) && statSync(filepath).isFile();
  } catch {
    return false;
  }
}

/**
 * Gets the MIME type from a file extension
 * @param filepath - File path or name
 * @returns MIME type or default
 */
export function getMimeType(filepath: string): string {
  const ext = extname(filepath).toLowerCase();
  return mime.getType(ext) ?? 'application/octet-stream';
}

/**
 * Gets the filename from a path
 * @param filepath - File path
 * @returns File name
 */
export function getFilename(filepath: string): string {
  return basename(filepath);
}

/**
 * Detects the MIME type from a buffer
 * @param buffer - Buffer to analyze
 * @returns MIME type or undefined
 */
export async function detectMimeType(buffer: Buffer): Promise<string | undefined> {
  const result = await fileTypeFromBuffer(buffer);
  return result?.mime;
}

/**
 * Detects the MIME type from a stream
 * @param stream - Stream to analyze
 * @returns Object with MIME type
 */
export async function detectMimeTypeFromStream(
  stream: Readable
): Promise<{ mime: string | undefined }> {
  const result = await fileTypeFromStream(stream);
  return {
    mime: result?.mime,
  };
}

/**
 * Checks if the input is a Buffer
 * @param input - Input to check
 * @returns True if the input is a Buffer
 */
export function isBuffer(input: unknown): input is Buffer {
  return Buffer.isBuffer(input);
}

/**
 * Checks if the input is a Readable stream
 * @param input - Input to check
 * @returns True if the input is a Readable stream
 */
export function isReadableStream(input: unknown): input is Readable {
  return input instanceof Readable;
}

/**
 * Checks if the input is a string (URL or file_id)
 * @param input - Input to check
 * @returns True if the input is a string
 */
export function isString(input: unknown): input is string {
  return typeof input === 'string';
}

/**
 * Prepares file data for upload
 * @param file - Input file (path, URL, file_id, Buffer, or Stream)
 * @param options - File options
 * @param allowFilePath - Whether to allow file paths
 * @returns File data ready for upload, or the string directly if it's a URL/file_id
 */
export async function prepareFileData(
  file: InputFile,
  options: FileOptions = {},
  allowFilePath = true
): Promise<FileData | string> {
  // String: URL or file_id
  if (typeof file === 'string') {
    // URL or file_id - pass through
    if (file.startsWith('http://') || file.startsWith('https://')) {
      return file;
    }

    // Check if it's a file path
    if (allowFilePath && isFilePath(file) && fileExists(file)) {
      const stream = createReadStream(file);
      const filename = options.filename ?? getFilename(file);
      const contentType = options.contentType ?? getMimeType(file);

      return {
        content: stream,
        filename,
        contentType,
      };
    }

    // Assume it's a file_id
    return file;
  }

  // Buffer
  if (Buffer.isBuffer(file)) {
    const detectedMime = await detectMimeType(file);
    const contentType = options.contentType ?? detectedMime ?? 'application/octet-stream';
    const filename = options.filename ?? `file.${getExtensionFromMime(contentType)}`;

    return {
      content: new Blob([file], { type: contentType }),
      filename,
      contentType,
    };
  }

  // Readable stream
  if (file instanceof Readable) {
    // Collect stream into buffer first
    const chunks: Buffer[] = [];
    for await (const chunk of file) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array));
    }
    const buffer = Buffer.concat(chunks);

    // Detect MIME type from buffer
    const detectedMime = await detectMimeType(buffer);
    const contentType = options.contentType ?? detectedMime ?? 'application/octet-stream';
    const filename = options.filename ?? `file.${getExtensionFromMime(contentType)}`;

    return {
      content: new Blob([buffer], { type: contentType }),
      filename,
      contentType,
    };
  }

  throw new Error(`Unsupported file type: ${typeof file}`);
}

/**
 * Gets file extension from MIME type
 * @param mimeType - MIME type
 * @returns File extension without dot
 */
function getExtensionFromMime(mimeType: string): string {
  const ext = mime.getExtension(mimeType);
  return ext ?? 'bin';
}

/**
 * Checks if data needs multipart form encoding
 * @param data - Data to check
 * @returns True if any value is a file
 */
export function needsMultipart(data: Record<string, unknown>): boolean {
  for (const value of Object.values(data)) {
    if (value instanceof Blob || value instanceof Readable || Buffer.isBuffer(value)) {
      return true;
    }
    if (typeof value === 'object' && value !== null && 'content' in value) {
      return true;
    }
  }
  return false;
}

/**
 * Adds file to FormData
 * @param formData - FormData to add to
 * @param key - Form field name
 * @param fileData - File data
 */
export function addFileToFormData(
  formData: FormData,
  key: string,
  fileData: FileData
): void {
  if (fileData.content instanceof Blob) {
    formData.append(key, fileData.content, fileData.filename);
  } else if (Buffer.isBuffer(fileData.content)) {
    const blob = new Blob([fileData.content], { type: fileData.contentType });
    formData.append(key, blob, fileData.filename);
  }
  // Note: Readable streams should be converted to Buffer/Blob before calling this
}
