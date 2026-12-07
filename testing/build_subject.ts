import { TefIPClient, type TefIPConfig } from '../src/client';
import { FakeTransport } from './mocks/fake_transport';

export const kBaseUrl = 'http://terminal:9050';

export type Call = (tefip: TefIPClient) => Promise<unknown>;

export function buildSubject(config: TefIPConfig = {}) {
  const transport = new FakeTransport();
  const tefip = new TefIPClient({ baseUrl: kBaseUrl, ...config }, transport);
  return { tefip, transport };
}
