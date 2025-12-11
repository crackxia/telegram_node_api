/**
 * HTTP client utilities using native fetch API
 */

import { Readable } from 'node:stream';
import { FatalError, ParseError, TelegramError } from '../errors/index.js';
import type { ApiResponse } from '../types/telegram-api.js';

/**
 * Request options for HTTP calls
 */
export interface HttpRequestOptions {
  /** Request method */
  method?: 'GET' | 'POST';

  /** Request headers */
  headers?: Record<string, string>;

  /** Request body */
  body?: BodyInit;

  /** Request timeout in milliseconds */
  timeout?: number;

  /** Abort signal */
  signal?: AbortSignal;
}

/**
 * Default request timeout in milliseconds
 */
const DEFAULT_TIMEOUT = 60000;

/**
 * Makes an HTTP request to the Telegram API
 * @param url - The URL to request
 * @param options - Request options
 * @returns The API response result
 * @throws {ParseError} When the response cannot be parsed
 * @throws {TelegramError} When the API returns an error
 * @throws {FatalError} When a network error occurs
 */
export async function request<T>(
  url: string,
  options: HttpRequestOptions = {}
): Promise<T> {
  const timeout = options.timeout ?? DEFAULT_TIMEOUT;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      method: options.method ?? 'POST',
      headers: options.headers,
      body: options.body,
      signal: options.signal ?? controller.signal,
    });

    let data: ApiResponse<T>;

    try {
      data = await response.json() as ApiResponse<T>;
    } catch (parseError) {
      const text = await response.text().catch(() => 'Unable to read response body');
      throw new ParseError(`Error parsing Telegram response: ${text}`, response);
    }

    if (!data.ok) {
      throw new TelegramError(
        `${data.error_code ?? 'Unknown'} ${data.description ?? 'Unknown error'}`,
        response
      );
    }

    return data.result as T;
  } catch (error) {
    // Re-throw our custom errors
    if (error instanceof ParseError || error instanceof TelegramError) {
      throw error;
    }

    // Handle abort errors (timeout)
    if (error instanceof Error && error.name === 'AbortError') {
      throw new FatalError(`Request timeout after ${timeout}ms`);
    }

    // Wrap all other errors
    throw new FatalError(error instanceof Error ? error : new Error(String(error)));
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Makes an HTTP request and returns the response as a readable stream
 * @param url - The URL to request
 * @param options - Request options
 * @returns A readable stream of the response body
 * @throws {FatalError} When the request fails
 */
export async function requestStream(
  url: string,
  options: HttpRequestOptions = {}
): Promise<Readable> {
  const timeout = options.timeout ?? DEFAULT_TIMEOUT;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      method: options.method ?? 'GET',
      headers: options.headers,
      signal: options.signal ?? controller.signal,
    });

    if (!response.ok) {
      throw new FatalError(`HTTP ${response.status}: ${response.statusText}`);
    }

    if (!response.body) {
      throw new FatalError('Response body is empty');
    }

    // Convert Web ReadableStream to Node.js Readable
    // Note: This works in Node.js 18+
    return Readable.fromWeb(response.body as import('stream/web').ReadableStream);
  } catch (error) {
    if (error instanceof FatalError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new FatalError(`Request timeout after ${timeout}ms`);
    }

    throw new FatalError(error instanceof Error ? error : new Error(String(error)));
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Builds a URL with query parameters
 * @param baseUrl - The base URL
 * @param params - Query parameters
 * @returns The URL with query parameters
 */
export function buildUrl(baseUrl: string, params?: Record<string, unknown>): string {
  if (!params) {
    return baseUrl;
  }

  const url = new URL(baseUrl);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, String(value));
    }
  }

  return url.toString();
}

/**
 * Creates FormData from an object
 * @param data - Object to convert to FormData
 * @returns FormData instance
 */
export function createFormData(
  data: Record<string, unknown>
): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) {
      continue;
    }

    if (value instanceof Blob) {
      formData.append(key, value);
    } else if (typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  }

  return formData;
}

/**
 * JSON-serializes data. If the provided data is already a string, returns it as is.
 * @param data - Data to stringify
 * @returns JSON string
 */
export function stringify(data: unknown): string {
  if (typeof data === 'string') {
    return data;
  }
  return JSON.stringify(data);
}
