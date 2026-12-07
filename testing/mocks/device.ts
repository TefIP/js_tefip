import type { AskFormRequest, AskRequest } from '../../src/models/ask';

export const kStatus = { status: 'running', uptimeSeconds: 1, startedAt: '2026-01-01T00:00:00Z' };

export const kImageBytes = new Uint8Array([1, 2, 3]);

export const kAskRequest: AskRequest = { parameters: {}, question: { type: 'CPF' } };

export const kAskFormRequest: AskFormRequest = { parameters: {}, questions: [{ id: 1, type: 'TEXT' }] };

export const kLogRow = {
  id: 1,
  level: 'error',
  source: 'http',
  message: 'm',
  createdAt: 1704067200,
};

export const kAnswerWithoutDisplayValue = { id: 1, value: 'a' };

export const kAnswerWithDisplayValue = { id: 1, value: '1', displayValue: 'Um' };

export const kConflictError = { code: 409, message: 'Já existe uma venda ativa!' };

export const kRefusedError = { message: 'recusado' };

export const kBusyError = { code: 503, message: 'Aplicativo ocupado realizando outra operação, tente mais tarde!' };

export const kSuccess = { message: 'ok' };

export const kNotification = { title: 't', message: 'm' };

export const kTextContent = [{ line: { content: 'a' } }];

export const kSseLine = `data: ${JSON.stringify(kLogRow)}`;

export const kSseChunks = [
  ':     \n',
  kSseLine.slice(0, 10),
  `${kSseLine.slice(10)}\r\n\n: heartbeat\n\n`,
  `${kSseLine}\n`,
];

export const kMalformedSseChunks = ['data: {\n'];
