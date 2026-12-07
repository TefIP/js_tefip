const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { TefIP, TefIPRequestError } = require('@tefip/sdk');

const server = createServer((_, response) => response.writeHead(401).end('Unauthorized'));

server.listen(0, '127.0.0.1', async () => {
  const tefip = new TefIP({ baseUrl: `http://127.0.0.1:${server.address().port}` });
  await assert.rejects(tefip.info.get(), (error) => error instanceof TefIPRequestError && error.statusCode === 401);
  server.close();
  console.log('CommonJS package ok');
});
