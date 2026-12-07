import { TefIPClient, type TefIPConfig } from './client';
import { fetchTransport } from './transport/fetch_transport';
import type { TefIPTransport } from './transport/transport';

export * from './exports';

/** Entry point for browsers and other runtimes with `fetch`. */
export class TefIP extends TefIPClient {
  constructor(config: TefIPConfig & { transport?: TefIPTransport } = {}) {
    super(config, config.transport ?? fetchTransport());
  }
}
