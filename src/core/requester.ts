import type { HttpMethod, TefIPTransport, TransportRequest, TransportResponse } from '../transport/transport';
import { openAbortScope, type AbortScope, type RequestOptions } from './abort';
import { collectBytes, collectText, splitLines } from './body';
import { TefIPError, TefIPRequestError, TefIPUnexpectedError } from './errors';

export interface TefIPConfig {
  /** Address of the terminal. Default `http://localhost:9050`. */
  baseUrl?: string;
  username?: string;
  password?: string;
  /** Headers added to every request. */
  headers?: Record<string, string>;
  /** Default time limit. Charges, reversals and questions ignore it: they wait for a person. */
  timeoutMs?: number;
}

export interface Call {
  method: HttpMethod;
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  json?: unknown;
  raw?: { contentType: string; body: string | Uint8Array };
  /** Charges and reversals: a failure may leave the outcome unknown. */
  movesMoney?: boolean;
  /** Waits for the customer or the operator, so the configured time limit does not apply. */
  waitsForPerson?: boolean;
}

const DEFAULT_BASE_URL = 'http://localhost:9050';

export class TefIPRequester {
  constructor(
    private readonly config: TefIPConfig,
    private readonly transport: TefIPTransport,
  ) {}

  async json<T>(call: Call, options: RequestOptions = {}, decode?: (payload: unknown) => T): Promise<T> {
    const text = new TextDecoder().decode(await this.bytes(call, options));
    try {
      const payload: unknown = JSON.parse(text);
      return decode ? decode(payload) : (payload as T);
    } catch (error) {
      throw new TefIPUnexpectedError(error, call.movesMoney);
    }
  }

  async bytes(call: Call, options: RequestOptions = {}): Promise<Uint8Array> {
    const limit = this.timeLimit(call, options);
    const scope = openAbortScope({ timeoutMs: limit, signal: options.signal });
    try {
      const response = await this.open(call, scope);
      return await collectBytes(response.body);
    } catch (error) {
      throw toRequestError(error, call, scope, limit);
    } finally {
      scope.close();
    }
  }

  /** Lines of a long lived response. The time limit applies only until the response starts. */
  async *lines(call: Call, options: RequestOptions = {}): AsyncGenerator<string> {
    const limit = this.timeLimit(call, options);
    const scope = openAbortScope({ timeoutMs: limit, signal: options.signal });
    try {
      const response = await this.open(call, scope);
      scope.disarm();
      yield* splitLines(response.body);
    } catch (error) {
      throw toRequestError(error, call, scope, limit);
    } finally {
      scope.close();
    }
  }

  private timeLimit({ movesMoney, waitsForPerson }: Call, { timeoutMs }: RequestOptions): number | undefined {
    if (movesMoney || waitsForPerson) return timeoutMs;
    return timeoutMs ?? this.config.timeoutMs;
  }

  private async open(call: Call, scope: AbortScope): Promise<TransportResponse> {
    const response = await this.transport.send({ ...this.toTransportRequest(call), signal: scope.signal });
    if (response.status >= 200 && response.status < 300) return response;
    throw await toStatusError(response, call);
  }

  private toTransportRequest({ method, path, query, headers, json, raw }: Call): TransportRequest {
    const baseUrl = (this.config.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    return {
      method,
      url: `${baseUrl}${path}${toQueryString(query)}`,
      headers: {
        'Content-Type': raw?.contentType ?? 'application/json',
        ...this.authorization(),
        ...this.config.headers,
        ...headers,
      },
      body: raw?.body ?? (json === undefined ? undefined : JSON.stringify(json)),
    };
  }

  private authorization(): Record<string, string> {
    const { username, password } = this.config;
    if (!username || !password) return {};
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
    return { Authorization: `Basic ${btoa(binary)}` };
  }
}

function toRequestError(error: unknown, call: Call, scope: AbortScope, limit?: number): TefIPError {
  if (error instanceof TefIPError) return error;
  const reason = scope.timedOut() ? `Request timed out after ${limit} ms` : describe(error);
  return new TefIPRequestError(reason, { statusCode: -1, outcomeUnknown: call.movesMoney });
}

function toQueryString(query: Call['query']): string {
  const entries = Object.entries(query ?? {}).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return '';
  return `?${new URLSearchParams(entries.map(([key, value]) => [key, String(value)]))}`;
}

async function toStatusError(response: TransportResponse, call: Call): Promise<TefIPRequestError> {
  const rawBody = await collectText(response.body).catch(() => '');
  const { status } = response;
  const outcomeUnknown = Boolean(call.movesMoney) && mayHaveRun(status, rawBody);
  return new TefIPRequestError(serverMessage(rawBody) ?? `HTTP ${status}`, {
    statusCode: status,
    rawBody,
    outcomeUnknown,
  });
}

function mayHaveRun(status: number, rawBody: string): boolean {
  if (status === 503) return !isTerminalBusy(rawBody);
  return status === 408 || status >= 500;
}

/** Only the terminal's own 503 proves the acquirer was not called; a proxy or relay 503 does not. */
function isTerminalBusy(rawBody: string): boolean {
  try {
    const payload = JSON.parse(rawBody) as { code?: unknown; message?: unknown } | null;
    return payload?.code === 503 && typeof payload.message === 'string';
  } catch {
    return false;
  }
}

function serverMessage(rawBody: string): string | undefined {
  try {
    const payload = JSON.parse(rawBody) as { message?: unknown } | null;
    return typeof payload?.message === 'string' ? payload.message : undefined;
  } catch {
    return rawBody || undefined;
  }
}

function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  const cause = error.cause instanceof Error ? `: ${error.cause.message}` : '';
  return `${error.message}${cause}`;
}
