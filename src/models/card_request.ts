import { TefIPValidationError } from '../core/errors';
import { toChargeAmount } from '../core/money';
import type { AskFormRequest, AskRequest } from './ask';
import type { CardPaymentPayload } from './card';
import type { ContentBlock, DisplayImageRequest, DisplayTextRequest, NotificationRequest } from './display';
import type { TefIPCardType } from './enums';

/** An order of the queue. Build it with the `CardRequest` factories. */
export interface CardRequest {
  readonly referenceId: string;
  readonly type: TefIPCardType;
  readonly description?: string;
  readonly payload: Readonly<Record<string, unknown>>;
}

interface Header {
  referenceId: string;
  description?: string;
}

function build(type: TefIPCardType, { referenceId, description }: Header, payload: object): CardRequest {
  const copy = JSON.parse(JSON.stringify(payload)) as Record<string, unknown>;
  return { referenceId, type, ...(description === undefined ? {} : { description }), payload: copy };
}

function buildPayment({ payload, ...header }: Header & { payload: CardPaymentPayload }): CardRequest {
  const installmentType = payload.installmentType ?? 'single';
  if (installmentType !== 'single' && payload.tPag === undefined) {
    throw new TefIPValidationError(`payload.tPag is required when installmentType is ${installmentType}`);
  }
  return build('payment', header, {
    ...payload,
    amount: toChargeAmount(payload.amount, 'payload.amount'),
    installments: payload.installments ?? 1,
    installmentType,
  });
}

export const CardRequest = {
  payment: buildPayment,
  reversalByCard: ({ cardReferenceId, ...header }: Header & { cardReferenceId: string }) =>
    build('reversal', header, { cardReferenceId }),
  reversalByTransaction: ({ transactionReferenceId, ...header }: Header & { transactionReferenceId: string }) =>
    build('reversal', header, { transactionReferenceId }),
  printText: ({ content, ...header }: Header & { content: ContentBlock[] }) =>
    build('print_text', header, { content }),
  printImage: ({ image, ...header }: Header & { image: string }) => build('print_image', header, { image }),
  printXml: ({ xml, ...header }: Header & { xml: string }) => build('print_xml', header, { xml }),
  printAcbr: ({ content, ...header }: Header & { content: string }) => build('print_acbr', header, { content }),
  ask: ({ payload, ...header }: Header & { payload: AskRequest }) => build('ask', header, payload),
  askForm: ({ payload, ...header }: Header & { payload: AskFormRequest }) => build('ask_form', header, payload),
  notification: ({ payload, ...header }: Header & { payload: NotificationRequest }) =>
    build('notification', header, payload),
  displayText: ({ payload, ...header }: Header & { payload: DisplayTextRequest }) =>
    build('display_text', header, payload),
  displayImage: ({ payload, ...header }: Header & { payload: DisplayImageRequest }) =>
    build('display_image', header, payload),
} as const;
