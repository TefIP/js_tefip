import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { TefIP, nodeTransport, toChargeAmount } from '@tefip/sdk';

const server = createServer((_, response) => response.end('{"status":"running"}'));
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

const tefip = new TefIP({ baseUrl: `http://127.0.0.1:${server.address().port}` });
assert.equal((await tefip.status.get()).status, 'running');
assert.equal(typeof nodeTransport, 'function');
assert.equal(toChargeAmount(0.1 + 0.2, 'amount'), 0.3);

server.close();
console.log('ESM package ok');
