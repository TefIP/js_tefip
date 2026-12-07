import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { TefIP, nodeTransport, roundAbnt } from '@tefip/sdk';

const server = createServer((_, response) => response.end('{"status":"running"}'));
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

const tefip = new TefIP({ baseUrl: `http://127.0.0.1:${server.address().port}` });
assert.equal((await tefip.status.get()).status, 'running');
assert.equal(typeof nodeTransport, 'function');
assert.equal(roundAbnt(2.665), 2.66);

server.close();
console.log('ESM package ok');
