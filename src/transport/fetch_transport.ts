import type { TefIPTransport } from './transport';

/** Transport over the platform `fetch`, used in browsers and non-Node runtimes. */
export function fetchTransport(fetchImpl: typeof fetch = (input, init) => fetch(input, init)): TefIPTransport {
  return {
    async send({ method, url, headers, body, signal }) {
      const response = await fetchImpl(url, {
        method,
        headers,
        body: body as BodyInit | undefined,
        signal,
        redirect: 'error',
      });
      return { status: response.status, body: readChunks(response.body) };
    },
  };
}

async function* readChunks(stream: ReadableStream<Uint8Array> | null): AsyncIterable<Uint8Array> {
  if (!stream) return;
  const reader = stream.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}
