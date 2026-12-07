import type { RequestOptions } from '../core/abort';
import type { Call, TefIPRequester } from '../core/requester';
import { saleEntryId } from '../core/validation';
import type { SuccessResponse } from '../models/device';
import type { SaleCoupon, SaleData, SaleResultOptions } from '../models/sale';

export class SaleResource {
  constructor(private readonly requester: TefIPRequester) {}

  get(options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'GET', path: '/sale' }, options);
  }

  post(sale: SaleData, options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'POST', path: '/sale', json: sale }, options);
  }

  patch(sale: SaleData, options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'PATCH', path: '/sale', json: sale }, options);
  }

  clear(options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'DELETE', path: '/sale/clear' }, options);
  }
}

/** Items, payments, discounts and additions share the same operations. */
export class SaleEntryResource<T extends { id: string }> {
  constructor(
    protected readonly requester: TefIPRequester,
    protected readonly basePath: string,
  ) {}

  post(entry: T, options?: RequestOptions): Promise<T> {
    return this.requester.json({ method: 'POST', path: this.basePath, json: entry }, options);
  }

  async patch(id: string, entry: T, options?: RequestOptions): Promise<T> {
    return this.requester.json({ method: 'PATCH', path: this.pathOf(id), json: entry }, options);
  }

  async delete(id: string, options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'DELETE', path: this.pathOf(id) }, options);
  }

  clear(options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'DELETE', path: `${this.basePath}/clear` }, options);
  }

  protected pathOf(id: string): string {
    return `${this.basePath}/${saleEntryId(id)}`;
  }
}

export class SaleItemResource<T extends { id: string }> extends SaleEntryResource<T> {
  /** Keeps the item on the screen, marked as cancelled. */
  async cancel(id: string, options?: RequestOptions): Promise<SaleCoupon> {
    return this.requester.json({ method: 'POST', path: `${this.pathOf(id)}/cancel` }, options);
  }
}

/** `/sale/finalize` and `/sale/cancel`. */
export class SaleClosingResource {
  constructor(
    private readonly requester: TefIPRequester,
    private readonly path: '/sale/finalize' | '/sale/cancel',
  ) {}

  post(result?: SaleResultOptions, options?: RequestOptions): Promise<SuccessResponse> {
    const call: Call = { method: 'POST', path: this.path, json: result };
    return this.requester.json(call, options);
  }
}
