import { describe, expect, it } from 'vitest';
import { TefIPRequestError, TefIPUnexpectedError } from '../src/core/errors';
import { buildSubject, kBaseUrl } from '../testing/build_subject';
import { kLogRow, kMalformedSseChunks, kSseChunks } from '../testing/mocks/device';

describe('log resource', () => {
  it('sends the filters as query parameters', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson([kLogRow]);
    const logs = await tefip.log.getAll({
      level: 'error',
      limit: 5,
      search: 'a b',
      includeDetails: false,
      dateFrom: new Date('2026-01-01T00:00:00Z'),
    });
    expect(transport.last.url).toBe(
      `${kBaseUrl}/logs?level=error&limit=5&search=a+b&includeDetails=false&dateFrom=2026-01-01T00%3A00%3A00.000Z`,
    );
    expect(logs[0]?.createdAt).toEqual(new Date(1704067200000));
  });

  it('downloads the ZIP as bytes', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyChunks(['PK', 'zip']);
    const bytes = await tefip.log.downloadZip();
    expect(new TextDecoder().decode(bytes)).toBe('PKzip');
    expect(transport.last.url).toBe(`${kBaseUrl}/logs/zip/download`);
  });

  it('streams events split across chunks and skips comments', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyChunks(kSseChunks);
    const ids: number[] = [];
    for await (const log of tefip.log.stream()) ids.push(log.id);
    expect(ids).toEqual([1, 1]);
  });

  it('throws TefIPRequestError when the stream is refused', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyText('Unauthorized', 401);
    await expect(tefip.log.stream().next()).rejects.toBeInstanceOf(TefIPRequestError);
  });

  it('throws TefIPUnexpectedError on a malformed event', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyChunks(kMalformedSseChunks);
    await expect(tefip.log.stream().next()).rejects.toBeInstanceOf(TefIPUnexpectedError);
  });
});
