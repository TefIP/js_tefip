/** Base class of every error thrown by this SDK. */
export class TefIPError extends Error {
  override name = 'TefIPError';
}

/** The input was refused before anything was sent to the terminal. */
export class TefIPValidationError extends TefIPError {
  override name = 'TefIPValidationError';
}

/** The terminal answered with an error status, or could not be reached (`statusCode` -1). */
export class TefIPRequestError extends TefIPError {
  override name = 'TefIPRequestError';
  readonly statusCode: number;
  readonly rawBody?: string;
  /** `true` when a charge or reversal may have happened. Never resend it; check the terminal. */
  readonly outcomeUnknown: boolean;

  constructor(message: string, details: { statusCode: number; rawBody?: string; outcomeUnknown?: boolean }) {
    super(message);
    this.statusCode = details.statusCode;
    this.rawBody = details.rawBody;
    this.outcomeUnknown = details.outcomeUnknown ?? false;
  }
}

/** The terminal answered with success but the response could not be understood. */
export class TefIPUnexpectedError extends TefIPError {
  override name = 'TefIPUnexpectedError';
  readonly outcomeUnknown: boolean;

  constructor(cause: unknown, outcomeUnknown = false) {
    super(`Unexpected response from the terminal: ${String(cause)}`, { cause });
    this.outcomeUnknown = outcomeUnknown;
  }
}
