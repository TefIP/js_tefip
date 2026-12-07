export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface TransportRequest {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  body?: string | Uint8Array;
  signal?: AbortSignal;
}

export interface TransportResponse {
  status: number;
  body: AsyncIterable<Uint8Array>;
}

/** Sends one request, exactly once. Implementations must not retry or follow redirects. */
export interface TefIPTransport {
  send(request: TransportRequest): Promise<TransportResponse>;
}
