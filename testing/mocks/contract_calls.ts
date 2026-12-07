import { CardRequest } from '../../src/models/card_request';
import type { Call } from '../build_subject';
import { kPaymentCardRequest } from './card';
import { kAskFormRequest, kAskRequest, kImageBytes, kNotification, kTextContent } from './device';
import { kSaleEntry, kSaleItem, kSalePayment } from './sale';
import { kTransactionRequest } from './transaction';

const kSaleEntryCalls: Call[] = [
  (t) => t.salePayment.post(kSalePayment),
  (t) => t.salePayment.patch('X', kSalePayment),
  (t) => t.salePayment.delete('X'),
  (t) => t.salePayment.clear(),
  (t) => t.saleDiscount.post(kSaleEntry),
  (t) => t.saleDiscount.patch('X', kSaleEntry),
  (t) => t.saleDiscount.delete('X'),
  (t) => t.saleDiscount.clear(),
  (t) => t.saleAddition.post(kSaleEntry),
  (t) => t.saleAddition.patch('X', kSaleEntry),
  (t) => t.saleAddition.delete('X'),
  (t) => t.saleAddition.clear(),
];

const kCardCalls: Call[] = [
  (t) => t.card.post(kPaymentCardRequest),
  (t) => t.card.post(CardRequest.reversalByCard({ referenceId: 'r', cardReferenceId: 'x' })),
  (t) => t.card.post(CardRequest.printText({ referenceId: 'r', content: kTextContent })),
  (t) => t.card.post(CardRequest.printXml({ referenceId: 'r', xml: '<a/>' })),
  (t) => t.card.post(CardRequest.ask({ referenceId: 'r', payload: kAskRequest })),
  (t) => t.card.post(CardRequest.askForm({ referenceId: 'r', payload: kAskFormRequest })),
  (t) => t.card.post(CardRequest.notification({ referenceId: 'r', payload: kNotification })),
  (t) => t.card.post(CardRequest.reversalByTransaction({ referenceId: 'r', transactionReferenceId: 'x' })),
  (t) => t.card.post(CardRequest.printImage({ referenceId: 'r', image: 'aGk=' })),
  (t) => t.card.post(CardRequest.printAcbr({ referenceId: 'r', content: 'a' })),
  (t) => t.card.post(CardRequest.displayText({ referenceId: 'r', payload: { content: kTextContent } })),
  (t) => t.card.post(CardRequest.displayImage({ referenceId: 'r', payload: { image: 'https://example.com/a.png' } })),
  (t) => t.card.get('X'),
  (t) => t.card.delete('X'),
  (t) => t.card.complete('X'),
];

/** At least one call for every operation of the terminal API. */
export const kContractCalls: Call[] = [
  (t) => t.status.get(),
  (t) => t.info.get(),
  (t) => t.restart.post(),
  (t) => t.transaction.getAll(),
  (t) => t.transaction.post(kTransactionRequest),
  (t) => t.transaction.get('X'),
  (t) => t.reversal.post('X'),
  ...kCardCalls,
  (t) => t.sale.get(),
  (t) => t.sale.post({ customerName: 'a', total: 10 }),
  (t) => t.sale.patch({ total: 10 }),
  (t) => t.sale.clear(),
  (t) => t.saleItem.post(kSaleItem),
  (t) => t.saleItem.patch('X', kSaleItem),
  (t) => t.saleItem.delete('X'),
  (t) => t.saleItem.cancel('X'),
  (t) => t.saleItem.clear(),
  ...kSaleEntryCalls,
  (t) => t.saleFinalize.post({ message: 'a', showResultScreen: false }),
  (t) => t.saleCancel.post(),
  (t) => t.ask.post(kAskRequest),
  (t) => t.askForm.post(kAskFormRequest),
  (t) => t.askCancel.post(),
  (t) => t.displayImage.post(kImageBytes),
  (t) => t.displayImage.postSource({ image: 'https://example.com/a.png' }),
  (t) => t.displayText.post({ content: kTextContent, backgroundColor: 'white' }),
  (t) => t.displayCarousel.post({ images: ['https://example.com/a.png'], transition: 'slide' }),
  (t) => t.displayClear.post(),
  (t) => t.displayPop.post(),
  (t) => t.printImage.post(kImageBytes),
  (t) => t.printText.post(kTextContent),
  (t) => t.printXml.post('<a/>'),
  (t) => t.printAcbr.post('a'),
  (t) => t.log.getAll(),
  (t) => t.log.downloadZip(),
  (t) => t.log.stream().next(),
  (t) => t.notification.post(kNotification),
];
