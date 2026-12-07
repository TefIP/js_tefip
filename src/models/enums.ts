type ValueOf<T> = T[keyof T];

/** Payment types of a charge (`tPag` of the NF-e). */
export const TefIPTransactionType = {
  money: '01',
  credit: '03',
  debit: '04',
  voucherFood: '10',
  voucherMeal: '11',
  voucherFuel: '13',
  pix: '17',
  unknown: '99',
} as const;
export type TefIPTransactionType = ValueOf<typeof TefIPTransactionType>;

/** `tPag` values accepted by a payment card of the order queue. */
export const TefIPCardPaymentType = {
  credit: '03',
  debit: '04',
  voucherFood: '10',
  voucherMeal: '11',
  voucherFuel: '13',
  pix: '17',
} as const;
export type TefIPCardPaymentType = ValueOf<typeof TefIPCardPaymentType>;

/** `tPag` values of a payment shown on the sale screen. */
export const TefIPSalePaymentType = { ...TefIPTransactionType, gift: '05' } as const;
export type TefIPSalePaymentType = ValueOf<typeof TefIPSalePaymentType>;

export type TefIPInstallmentType = 'single' | 'seller' | 'buyer';
export type TefIPTransactionStatus = 'pending' | 'paid' | 'cancelled' | 'unknown';
export type TefIPTransactionOrigin = 'api' | 'terminal';
export type TefIPCarouselTransition = 'fade' | 'slide' | 'none';
export type TefIPLogLevel = 'fatal' | 'error' | 'warning' | 'info' | 'trace' | 'path' | 'debug';
export type TefIPLogSource = 'app' | 'router' | 'http' | 'relay';
export type TefIPCardStatus = 'pending' | 'executing' | 'completed' | 'reversed' | 'cancelled';
export type TefIPCardAttemptOutcome = 'inFlight' | 'succeeded' | 'failed' | 'interrupted';

export type TefIPCardType =
  | 'payment'
  | 'reversal'
  | 'print_text'
  | 'print_image'
  | 'print_xml'
  | 'print_acbr'
  | 'ask'
  | 'ask_form'
  | 'notification'
  | 'display_text'
  | 'display_image';

export type TefIPQuestionType =
  | 'LIST'
  | 'BUTTON'
  | 'TEXT'
  | 'PHONE'
  | 'NUMBER'
  | 'CPF'
  | 'CNPJ'
  | 'CPFORCNPJ'
  | 'EMAIL'
  | 'CEP'
  | 'DATE'
  | 'TIME'
  | 'MONEY'
  | 'REGEX';
