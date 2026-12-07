import type { RequestOptions } from '../core/abort';
import { toDate } from '../core/decoders';
import { TefIPUnexpectedError } from '../core/errors';
import type { Call, TefIPRequester } from '../core/requester';
import type { LogEntry, LogFilters, LogQuery } from '../models/device';

const DATA_PREFIX = 'data: ';

export class LogResource {
  constructor(private readonly requester: TefIPRequester) {}

  getAll(query: LogQuery = {}, options?: RequestOptions): Promise<LogEntry[]> {
    const call: Call = { method: 'GET', path: '/logs', query: toQuery(query) };
    return this.requester.json(call, options, (payload) => (payload as unknown[]).map(toLogEntry));
  }

  downloadZip(filters: LogFilters = {}, options?: RequestOptions): Promise<Uint8Array> {
    return this.requester.bytes({ method: 'GET', path: '/logs/zip/download', query: toQuery(filters) }, options);
  }

  /** Live logs. Stop with `break` or with `options.signal`. */
  async *stream(options?: RequestOptions): AsyncGenerator<LogEntry> {
    for await (const line of this.requester.lines({ method: 'GET', path: '/logs/stream' }, options)) {
      if (line.startsWith(DATA_PREFIX)) yield parseEvent(line.slice(DATA_PREFIX.length));
    }
  }
}

function toQuery({ dateFrom, dateTo, ...query }: LogQuery): Call['query'] {
  return { ...query, dateFrom: dateFrom?.toISOString(), dateTo: dateTo?.toISOString() };
}

function parseEvent(json: string): LogEntry {
  try {
    return toLogEntry(JSON.parse(json));
  } catch (error) {
    throw new TefIPUnexpectedError(error);
  }
}

function toLogEntry(payload: unknown): LogEntry {
  const entry = payload as Record<string, unknown>;
  return { ...(entry as unknown as LogEntry), createdAt: toDate(entry.createdAt) };
}
