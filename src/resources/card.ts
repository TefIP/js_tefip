import type { RequestOptions } from '../core/abort';
import { toDate } from '../core/decoders';
import type { TefIPRequester } from '../core/requester';
import { encodedPathSegment } from '../core/validation';
import type { Card } from '../models/card';
import type { CardRequest } from '../models/card_request';
import type { HttpMethod } from '../transport/transport';

export class CardResource {
  constructor(private readonly requester: TefIPRequester) {}

  /** Idempotent by `referenceId`: resending the same order does not duplicate it. */
  post(request: CardRequest, options?: RequestOptions): Promise<Card> {
    return this.requester.json({ method: 'POST', path: '/card', json: request }, options, toCard);
  }

  get(referenceId: string, options?: RequestOptions): Promise<Card> {
    return this.byReferenceId('GET', referenceId, '', options);
  }

  /** Cancels the order. */
  delete(referenceId: string, options?: RequestOptions): Promise<Card> {
    return this.byReferenceId('DELETE', referenceId, '', options);
  }

  /** Marks the order as resolved outside the terminal. */
  complete(referenceId: string, options?: RequestOptions): Promise<Card> {
    return this.byReferenceId('POST', referenceId, '/complete', options);
  }

  private async byReferenceId(
    method: HttpMethod,
    referenceId: string,
    suffix: string,
    options?: RequestOptions,
  ): Promise<Card> {
    const path = `/card/${encodedPathSegment(referenceId, 'referenceId')}${suffix}`;
    return this.requester.json({ method, path }, options, toCard);
  }
}

function toCard(payload: unknown): Card {
  const card = payload as Record<string, unknown>;
  const attempt = card.lastAttempt as Record<string, unknown> | null | undefined;
  return {
    ...(card as unknown as Card),
    createdAt: toDate(card.createdAt),
    updatedAt: toDate(card.updatedAt),
    lastAttempt: attempt
      ? { ...(attempt as unknown as NonNullable<Card['lastAttempt']>), finishedAt: toDate(attempt.finishedAt) }
      : null,
  };
}
