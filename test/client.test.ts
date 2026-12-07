import { describe, expect, it } from 'vitest';
import { TefIPRequestError, TefIPUnexpectedError } from '../src/core/errors';
import { buildSubject, kBaseUrl } from '../testing/build_subject';
import { kConflictError, kStatus } from '../testing/mocks/device';

describe('TefIPClient connection', () => {
  it('uses http://localhost:9050 when no baseUrl is given', async () => {
    const { tefip, transport } = buildSubject({ baseUrl: undefined });
    transport.replyJson(kStatus);
    await tefip.status.get();
    expect(transport.last.url).toBe('http://localhost:9050/status');
  });

  it('ignores a trailing slash in baseUrl', async () => {
    const { tefip, transport } = buildSubject({ baseUrl: `${kBaseUrl}/` });
    transport.replyJson(kStatus);
    await tefip.status.get();
    expect(transport.last.url).toBe(`${kBaseUrl}/status`);
  });

  it('sends Basic Auth encoded as UTF-8', async () => {
    const { tefip, transport } = buildSubject({ username: 'admin', password: 'çã' });
    transport.replyJson(kStatus);
    await tefip.status.get();
    const expected = `Basic ${Buffer.from('admin:çã', 'utf8').toString('base64')}`;
    expect(transport.last.headers.Authorization).toBe(expected);
  });

  it('sends no Authorization when a credential is empty', async () => {
    const { tefip, transport } = buildSubject({ username: 'admin' });
    transport.replyJson(kStatus);
    await tefip.status.get();
    expect(transport.last.headers.Authorization).toBeUndefined();
  });

  it('includes custom headers', async () => {
    const { tefip, transport } = buildSubject({ headers: { 'X-Store': '1' } });
    transport.replyJson(kStatus);
    await tefip.status.get();
    expect(transport.last.headers['X-Store']).toBe('1');
  });
});

describe('TefIPClient errors', () => {
  it('exposes status, server message and raw body', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kConflictError, 409);
    await expect(tefip.status.get()).rejects.toMatchObject({
      statusCode: 409,
      message: kConflictError.message,
      rawBody: expect.stringContaining('409'),
      outcomeUnknown: false,
    });
  });

  it('keeps the status of a plain text 401', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyText('Unauthorized', 401);
    await expect(tefip.status.get()).rejects.toMatchObject({ statusCode: 401, rawBody: 'Unauthorized' });
  });

  it('describes an error response with an empty body', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyText('', 404);
    await expect(tefip.status.get()).rejects.toMatchObject({ statusCode: 404, message: 'HTTP 404' });
  });

  it('uses status -1 when the terminal cannot be reached', async () => {
    const { tefip, transport } = buildSubject();
    transport.fail(new Error('ECONNREFUSED'));
    await expect(tefip.status.get()).rejects.toMatchObject({
      statusCode: -1,
      message: expect.stringContaining('ECONNREFUSED'),
    });
  });

  it('throws TefIPUnexpectedError when a success body is not JSON', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyText('<html>');
    await expect(tefip.status.get()).rejects.toBeInstanceOf(TefIPUnexpectedError);
  });

  it('never sends a second request after a failure', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyText('boom', 500);
    await expect(tefip.status.get()).rejects.toBeInstanceOf(TefIPRequestError);
    expect(transport.requests).toHaveLength(1);
  });
});

describe('TefIPClient timeout', () => {
  it('waits without a time limit by default', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kStatus);
    await tefip.status.get();
    expect(transport.last.signal).toBeUndefined();
  });

  it('aborts with status -1 after the per call timeoutMs', async () => {
    const { tefip, transport } = buildSubject();
    transport.hang();
    await expect(tefip.status.get({ timeoutMs: 5 })).rejects.toMatchObject({
      statusCode: -1,
      message: expect.stringContaining('5 ms'),
    });
  });

  it('applies the configured timeoutMs', async () => {
    const { tefip, transport } = buildSubject({ timeoutMs: 5 });
    transport.hang();
    await expect(tefip.status.get()).rejects.toMatchObject({ statusCode: -1 });
  });

  it.each([true, false])('aborts when the caller signal aborts (already aborted: %s)', async (early) => {
    const { tefip, transport } = buildSubject();
    transport.hang();
    const controller = new AbortController();
    if (early) controller.abort();
    const pending = tefip.status.get({ signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ statusCode: -1 });
  });
});
