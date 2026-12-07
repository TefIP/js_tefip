import { CardRequest } from '../../src/models/card_request';

export const kCardResponse = {
  id: 'c1',
  referenceId: 'Mesa 12/A',
  type: 'payment',
  status: 'completed',
  amount: 150,
  createdAt: 1704067200,
  updatedAt: 1704067201,
  lastAttempt: { attemptId: 'a1', outcome: 'succeeded', finishedAt: 1704067201 },
};

export const kPaymentCardRequest = CardRequest.payment({ referenceId: 'P1', payload: { amount: 150 } });

export const kCardRequestCases = [
  [CardRequest.reversalByCard({ referenceId: 'r', cardReferenceId: 'x' }), 'reversal', { cardReferenceId: 'x' }],
  [
    CardRequest.reversalByTransaction({ referenceId: 'r', transactionReferenceId: 'y' }),
    'reversal',
    { transactionReferenceId: 'y' },
  ],
  [CardRequest.printImage({ referenceId: 'r', image: 'b64' }), 'print_image', { image: 'b64' }],
  [CardRequest.printXml({ referenceId: 'r', xml: '<a/>' }), 'print_xml', { xml: '<a/>' }],
  [CardRequest.printAcbr({ referenceId: 'r', content: 'c' }), 'print_acbr', { content: 'c' }],
  [
    CardRequest.ask({ referenceId: 'r', payload: { parameters: {}, question: {} } }),
    'ask',
    { parameters: {}, question: {} },
  ],
  [
    CardRequest.askForm({ referenceId: 'r', payload: { parameters: {}, questions: [] } }),
    'ask_form',
    { parameters: {}, questions: [] },
  ],
  [
    CardRequest.notification({ referenceId: 'r', payload: { title: 't', message: 'm' } }),
    'notification',
    { title: 't', message: 'm' },
  ],
  [
    CardRequest.displayText({ referenceId: 'r', payload: { content: [], backgroundColor: 'white' } }),
    'display_text',
    { content: [], backgroundColor: 'white' },
  ],
  [CardRequest.displayImage({ referenceId: 'r', payload: { image: 'u' } }), 'display_image', { image: 'u' }],
] as const;
