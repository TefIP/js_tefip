import type { TefIPTransport, TransportRequest, TransportResponse } from '../../src/transport/transport';

export class FakeTransport implements TefIPTransport {
  readonly requests: TransportRequest[] = [];
  private replies: Array<(request: TransportRequest) => Promise<TransportResponse>> = [];

  replyJson(payload: unknown, status = 200): this {
    return this.replyChunks([JSON.stringify(payload)], status);
  }

  replyText(text: string, status = 200): this {
    return this.replyChunks([text], status);
  }

  replyChunks(chunks: string[], status = 200): this {
    this.replies.push(async () => ({ status, body: toBody(chunks) }));
    return this;
  }

  fail(error: Error): this {
    this.replies.push(() => Promise.reject(error));
    return this;
  }

  hang(): this {
    this.replies.push((request) => rejectOnAbort(request.signal));
    return this;
  }

  send(request: TransportRequest): Promise<TransportResponse> {
    this.requests.push(request);
    const reply = this.replies.shift();
    if (!reply) throw new Error(`FakeTransport has no reply for ${request.method} ${request.url}`);
    return reply(request);
  }

  get last(): TransportRequest {
    const request = this.requests.at(-1);
    if (!request) throw new Error('FakeTransport received no request');
    return request;
  }

  get lastJson(): unknown {
    return JSON.parse(this.last.body as string);
  }
}

async function* toBody(chunks: string[]): AsyncIterable<Uint8Array> {
  for (const chunk of chunks) yield new TextEncoder().encode(chunk);
}

function rejectOnAbort(signal?: AbortSignal): Promise<TransportResponse> {
  return new Promise((_, reject) => {
    if (signal?.aborted) reject(new Error('aborted'));
    signal?.addEventListener('abort', () => reject(new Error('aborted')));
  });
}
