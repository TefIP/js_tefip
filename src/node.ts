import { TefIPClient, type TefIPConfig } from './client';
import { nodeTransport } from './transport/node_transport';
import type { TefIPTransport } from './transport/transport';

export * from './exports';
export { nodeTransport, type NodeTransportOptions } from './transport/node_transport';

/** Entry point for Node.js. */
export class TefIP extends TefIPClient {
  constructor(config: TefIPConfig & { transport?: TefIPTransport } = {}) {
    super(config, config.transport ?? nodeTransport());
  }
}
