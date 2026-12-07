import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { fetchTransport } from '../src/transport/fetch_transport';
import { nodeTransport } from '../src/transport/node_transport';
import type { TefIPTransport, TransportResponse } from '../src/transport/transport';

let server: Server;
let url: string;
let redirected = 0;

beforeAll(async () => {
  server = createServer((request, response) => {
    if (request.url === '/hang') return;
    if (request.url === '/redirect') return void response.writeHead(307, { location: '/target' }).end();
    if (request.url === '/target') redirected += 1;
    const chunks: Buffer[] = [];
    request.on('data', (chunk: Buffer) => chunks.push(chunk));
    request.on('end', () => {
      response.writeHead(201);
      response.end(`${request.method} ${request.headers['x-a']} ${Buffer.concat(chunks).toString()}`);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => {
  server.closeAllConnections();
  server.close();
});

async function read(response: TransportResponse): Promise<string> {
  let text = '';
  for await (const chunk of response.body) text += new TextDecoder().decode(chunk);
  return text;
}

describe.each<[string, TefIPTransport]>([
  ['nodeTransport', nodeTransport()],
  ['fetchTransport', fetchTransport()],
])('%s', (_, transport) => {
  it('sends method, headers and body and returns status and body', async () => {
    const response = await transport.send({ method: 'PATCH', url: `${url}/x`, headers: { 'x-a': '1' }, body: 'ção' });
    expect(response.status).toBe(201);
    expect(await read(response)).toBe('PATCH 1 ção');
  });

  it('never resends a request to a redirect target', async () => {
    const outcome = await transport
      .send({ method: 'POST', url: `${url}/redirect`, headers: {}, body: 'x' })
      .then((response) => response.status)
      .catch(() => 'rejected');
    expect([307, 'rejected']).toContain(outcome);
    expect(redirected).toBe(0);
  });

  it('rejects when the signal aborts', async () => {
    const controller = new AbortController();
    const pending = transport.send({ method: 'GET', url: `${url}/hang`, headers: {}, signal: controller.signal });
    setTimeout(() => controller.abort(), 10);
    await expect(pending).rejects.toThrow();
  });

  it('rejects when the server cannot be reached', async () => {
    await expect(transport.send({ method: 'GET', url: 'http://127.0.0.1:1/', headers: {} })).rejects.toThrow();
  });
});
