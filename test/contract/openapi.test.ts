import { describe, expect, it } from 'vitest';
import { buildSubject, kBaseUrl } from '../../testing/build_subject';
import { kContractCalls } from '../../testing/mocks/contract_calls';
import { kCardResponse } from '../../testing/mocks/card';
import { kStatus } from '../../testing/mocks/device';
import { kTransactionResponse, kTransactionRow } from '../../testing/mocks/transaction';
import { schemaErrors, specOperationOf, specOperations } from '../../testing/openapi_spec';

async function sentBy(call: (typeof kContractCalls)[number]) {
  const { tefip, transport } = buildSubject();
  transport.replyJson([]);
  await call(tefip).catch(() => undefined);
  return transport.last;
}

describe('OpenAPI contract', () => {
  it('covers every operation of the server spec and calls no other', async () => {
    const called = new Set<string>();
    for (const call of kContractCalls) {
      const { method, url } = await sentBy(call);
      called.add(specOperationOf(method, url.slice(kBaseUrl.length)));
    }
    expect([...called].sort()).toEqual([...specOperations].sort());
  });

  it('sends JSON bodies that match the request schemas', async () => {
    const errors: string[] = [];
    for (const call of kContractCalls) {
      const { method, url, headers, body } = await sentBy(call);
      if (typeof body !== 'string' || headers['Content-Type'] !== 'application/json') continue;
      const operation = specOperationOf(method, url.slice(kBaseUrl.length));
      errors.push(...schemaErrors(operation, 'requestBody', JSON.parse(body)));
    }
    expect(errors).toEqual([]);
  });

  it.each([
    ['POST /transaction', '200', kTransactionResponse],
    ['GET /transaction/{referenceId}', '200', kTransactionRow],
    ['POST /card', '201', kCardResponse],
    ['GET /status', '200', kStatus],
  ])('uses a %s %s fixture that matches the response schema', (operation, status, fixture) => {
    expect(schemaErrors(operation, status, fixture)).toEqual([]);
  });
});
