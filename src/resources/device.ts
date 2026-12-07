import type { RequestOptions } from '../core/abort';
import type { TefIPRequester } from '../core/requester';
import type { Info, Status } from '../models/device';

export class StatusResource {
  constructor(private readonly requester: TefIPRequester) {}

  get(options?: RequestOptions): Promise<Status> {
    return this.requester.json({ method: 'GET', path: '/status' }, options);
  }
}

export class InfoResource {
  constructor(private readonly requester: TefIPRequester) {}

  get(options?: RequestOptions): Promise<Info> {
    return this.requester.json({ method: 'GET', path: '/info' }, options);
  }
}

export class RestartResource {
  constructor(private readonly requester: TefIPRequester) {}

  post(options?: RequestOptions): Promise<Status> {
    return this.requester.json({ method: 'POST', path: '/restart' }, options);
  }
}
