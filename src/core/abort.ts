import { requireTimeLimit } from './validation';

export interface RequestOptions {
  /** Gives up after this many milliseconds. Without it the SDK waits as long as the terminal does. */
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface AbortScope {
  signal?: AbortSignal;
  timedOut(): boolean;
  /** Stops the timer once the response started; the caller signal keeps working. */
  disarm(): void;
  close(): void;
}

export function openAbortScope({ timeoutMs, signal }: RequestOptions): AbortScope {
  if (timeoutMs === undefined) return { signal, timedOut: () => false, disarm: () => {}, close: () => {} };
  requireTimeLimit(timeoutMs);

  const controller = new AbortController();
  const forward = () => controller.abort();
  let expired = false;
  const timer = setTimeout(() => {
    expired = true;
    controller.abort();
  }, timeoutMs);
  if (signal?.aborted) forward();
  signal?.addEventListener('abort', forward);

  return {
    signal: controller.signal,
    timedOut: () => expired,
    disarm: () => clearTimeout(timer),
    close: () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', forward);
    },
  };
}
