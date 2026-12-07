import { request as httpRequest, type RequestOptions } from 'node:http';
import { request as httpsRequest, type RequestOptions as HttpsRequestOptions } from 'node:https';
import type { TefIPTransport, TransportRequest, TransportResponse } from './transport';

export type NodeTransportOptions = Pick<HttpsRequestOptions, 'ca' | 'rejectUnauthorized'>;

/**
 * Transport over `node:http`. Node's `fetch` gives up after 300 seconds, which a payment
 * waiting for the customer can exceed; `node:http` waits as long as the terminal does.
 * Each request opens its own connection, so a stale socket never makes a charge ambiguous.
 */
export function nodeTransport(options: NodeTransportOptions = {}): TefIPTransport {
  return { send: (request) => sendOnce(request, options) };
}

function sendOnce(request: TransportRequest, tls: NodeTransportOptions): Promise<TransportResponse> {
  return new Promise((resolve, reject) => {
    const url = new URL(request.url);
    const open = url.protocol === 'https:' ? httpsRequest : httpRequest;
    const settings: RequestOptions & NodeTransportOptions = {
      ...tls,
      method: request.method,
      headers: withContentLength(request),
      signal: request.signal,
      agent: false,
    };
    const outgoing = open(url, settings, (response) => {
      resolve({ status: response.statusCode ?? 0, body: response });
    });
    outgoing.on('error', reject);
    outgoing.end(request.body);
  });
}

function withContentLength({ method, headers, body }: TransportRequest): Record<string, string> {
  if (method === 'GET') return headers;
  const length = typeof body === 'string' ? Buffer.byteLength(body) : (body?.byteLength ?? 0);
  return { ...headers, 'Content-Length': String(length) };
}
