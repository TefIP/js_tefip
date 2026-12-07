import type { RequestOptions } from '../core/abort';
import type { Call, TefIPRequester } from '../core/requester';
import type { Answer, AskFormRequest, AskRequest } from '../models/ask';
import type { SuccessResponse } from '../models/device';
import type { DisplayImageRequest } from '../models/display';

/** A route without a body. */
export class TriggerResource {
  constructor(
    private readonly requester: TefIPRequester,
    private readonly path: string,
  ) {}

  post(options?: RequestOptions): Promise<SuccessResponse> {
    return this.requester.json({ method: 'POST', path: this.path }, options);
  }
}

/** A route that receives one JSON body and answers a message. */
export class ActionResource<T> {
  constructor(
    private readonly requester: TefIPRequester,
    private readonly path: string,
  ) {}

  post(body: T, options?: RequestOptions): Promise<SuccessResponse> {
    return this.requester.json({ method: 'POST', path: this.path, json: body }, options);
  }
}

/** A route that receives the content itself instead of JSON. */
export class RawResource<T extends string | Uint8Array> {
  constructor(
    private readonly requester: TefIPRequester,
    private readonly path: string,
    private readonly contentType: string,
  ) {}

  post(body: T, options?: RequestOptions): Promise<SuccessResponse> {
    const call: Call = { method: 'POST', path: this.path, raw: { contentType: this.contentType, body } };
    return this.requester.json(call, options);
  }
}

export class DisplayImageResource {
  constructor(private readonly requester: TefIPRequester) {}

  /** Sends the image bytes. */
  post(
    image: Uint8Array,
    { showCloseButton = true, ...options }: RequestOptions & { showCloseButton?: boolean } = {},
  ): Promise<SuccessResponse> {
    return this.requester.json(
      {
        method: 'POST',
        path: '/display/image',
        query: showCloseButton ? undefined : { showCloseButton: false },
        raw: { contentType: 'application/octet-stream', body: image },
      },
      options,
    );
  }

  /** Sends a URL or base64 image; the terminal answers 502 when it cannot download it. */
  postSource(request: DisplayImageRequest, options?: RequestOptions): Promise<SuccessResponse> {
    return this.requester.json({ method: 'POST', path: '/display/image', json: request }, options);
  }
}

export class AskResource {
  constructor(private readonly requester: TefIPRequester) {}

  /** Waits until the operator answers. */
  post(request: AskRequest, options?: RequestOptions): Promise<Answer> {
    const call: Call = { method: 'POST', path: '/ask', json: request, waitsForPerson: true };
    return this.requester.json(call, options, toAnswer);
  }
}

export class AskFormResource {
  constructor(private readonly requester: TefIPRequester) {}

  post(form: AskFormRequest, options?: RequestOptions): Promise<Answer[]> {
    const call: Call = { method: 'POST', path: '/ask/form', json: form, waitsForPerson: true };
    return this.requester.json(call, options, (payload) => (payload as unknown[]).map(toAnswer));
  }
}

function toAnswer(payload: unknown): Answer {
  const answer = payload as Answer;
  return { ...answer, displayValue: answer.displayValue ?? answer.value };
}
