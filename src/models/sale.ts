import type { TefIPSalePaymentType } from './enums';

/** Amounts of the sale are BRL numbers and are only shown on the screen; they charge nothing. */
export interface SaleData {
  customerDocument?: string;
  customerName?: string;
  sellerName?: string;
  additionalInfo?: string;
  total?: number;
}

export interface SaleItem {
  id: string;
  code: string;
  description: string;
  canceled?: boolean;
  quantity: number;
  unitPrice: number;
  discount?: number;
  addition?: number;
  total: number;
  additionalInfo?: string;
}

export interface SalePayment {
  id: string;
  tPag?: TefIPSalePaymentType;
  description?: string;
  value: number;
  additionalInfo?: string;
}

/** A discount or an addition applied to the whole sale. */
export interface SaleEntry {
  id: string;
  description?: string;
  value: number;
  additionalInfo?: string;
}

export interface SaleSummary {
  subtotal: number;
  surcharge: number;
  discount: number;
  itemDiscount: number;
  itemAddition: number;
  total: number;
}

export interface SaleCoupon {
  sale: SaleData;
  items: SaleItem[];
  payments: SalePayment[];
  discounts: SaleEntry[];
  additions: SaleEntry[];
  summary: SaleSummary;
}

/** Options of the screen shown when a sale is finished or cancelled. */
export interface SaleResultOptions {
  message?: string;
  showMessage?: boolean;
  showCloseButton?: boolean;
  showResultScreen?: boolean;
  buttonCloseText?: string;
  messageInterval?: number;
}
