import { describe, expect, it } from 'vitest';
import { buildSubject, kBaseUrl, type Call } from '../testing/build_subject';
import {
  kAnswerWithDisplayValue,
  kAnswerWithoutDisplayValue,
  kAskFormRequest,
  kAskRequest,
  kImageBytes,
  kNotification,
  kSuccess,
  kTextContent,
} from '../testing/mocks/device';

const jsonRoutes: Array<[string, string, Call]> = [
  ['GET', '/status', (t) => t.status.get()],
  ['GET', '/info', (t) => t.info.get()],
  ['POST', '/restart', (t) => t.restart.post()],
  ['POST', '/ask', (t) => t.ask.post(kAskRequest)],
  ['POST', '/ask/cancel', (t) => t.askCancel.post()],
  ['POST', '/display/text', (t) => t.displayText.post({ content: [], backgroundColor: 'white' })],
  ['POST', '/display/carousel', (t) => t.displayCarousel.post({ images: ['u'] })],
  ['POST', '/display/clear', (t) => t.displayClear.post()],
  ['POST', '/display/pop', (t) => t.displayPop.post()],
  ['POST', '/display/image', (t) => t.displayImage.postSource({ image: 'u' })],
  ['POST', '/print/text', (t) => t.printText.post(kTextContent)],
  ['POST', '/notification', (t) => t.notification.post(kNotification)],
];

const rawRoutes: Array<[string, string, unknown, Call]> = [
  ['/display/image', 'application/octet-stream', kImageBytes, (t) => t.displayImage.post(kImageBytes)],
  ['/print/image', 'application/octet-stream', kImageBytes, (t) => t.printImage.post(kImageBytes)],
  ['/print/xml', 'application/text', '<a/>', (t) => t.printXml.post('<a/>')],
  ['/print/acbr', 'text/plain', '<n>a</n>', (t) => t.printAcbr.post('<n>a</n>')],
];

describe('device resources', () => {
  it.each(jsonRoutes)('sends %s %s', async (method, path, call) => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kSuccess);
    await call(tefip);
    expect(transport.last).toMatchObject({ method, url: `${kBaseUrl}${path}` });
  });

  it.each(rawRoutes)('sends the raw body to %s', async (path, contentType, body, call) => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kSuccess);
    await call(tefip);
    expect(transport.last.url).toBe(`${kBaseUrl}${path}`);
    expect(transport.last.headers['Content-Type']).toBe(contentType);
    expect(transport.last.body).toBe(body);
  });

  it('hides the close button of a binary image through the query', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kSuccess);
    await tefip.displayImage.post(kImageBytes, { showCloseButton: false });
    expect(transport.last.url).toBe(`${kBaseUrl}/display/image?showCloseButton=false`);
  });

  it('fills the displayValue of each answer from value', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson([kAnswerWithoutDisplayValue]);
    await expect(tefip.askForm.post(kAskFormRequest)).resolves.toEqual([
      { ...kAnswerWithoutDisplayValue, displayValue: kAnswerWithoutDisplayValue.value },
    ]);
    expect(transport.last.url).toBe(`${kBaseUrl}/ask/form`);
  });

  it('keeps the displayValue sent by the terminal', async () => {
    const { tefip, transport } = buildSubject();
    transport.replyJson(kAnswerWithDisplayValue);
    await expect(tefip.ask.post(kAskRequest)).resolves.toEqual(kAnswerWithDisplayValue);
  });
});

describe('routes without a body', () => {
  it.each<[string, Call]>([
    ['askCancel', (t) => t.askCancel.post({ timeoutMs: 5 })],
    ['displayClear', (t) => t.displayClear.post({ timeoutMs: 5 })],
    ['displayPop', (t) => t.displayPop.post({ timeoutMs: 5 })],
  ])('%s takes the request options as its only argument', async (_, call) => {
    const { tefip, transport } = buildSubject();
    transport.hang();
    await expect(call(tefip)).rejects.toMatchObject({ statusCode: -1 });
    expect(transport.last.body).toBeUndefined();
  });
});

describe('calls that wait for the operator', () => {
  it.each<[string, Call]>([
    ['ask', (t) => t.ask.post(kAskRequest)],
    ['askForm', (t) => t.askForm.post(kAskFormRequest)],
  ])('%s ignores the configured timeoutMs', async (_, call) => {
    const { tefip, transport } = buildSubject({ timeoutMs: 5 });
    transport.replyJson([]);
    await call(tefip);
    expect(transport.last.signal).toBeUndefined();
  });
});
