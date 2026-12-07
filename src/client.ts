import { TefIPRequester, type TefIPConfig } from './core/requester';
import type { ContentBlock, DisplayCarouselRequest, DisplayTextRequest, NotificationRequest } from './models/display';
import type { SaleEntry, SaleItem, SalePayment } from './models/sale';
import { CardResource } from './resources/card';
import { InfoResource, RestartResource, StatusResource } from './resources/device';
import { LogResource } from './resources/log';
import { SaleClosingResource, SaleEntryResource, SaleItemResource, SaleResource } from './resources/sale';
import {
  ActionResource,
  AskFormResource,
  AskResource,
  DisplayImageResource,
  RawResource,
  TriggerResource,
} from './resources/screen';
import { ReversalResource, TransactionResource } from './resources/transaction';
import type { TefIPTransport } from './transport/transport';

export type { TefIPConfig } from './core/requester';

/** A client of one terminal. Create one per terminal. */
export class TefIPClient {
  readonly transaction: TransactionResource;
  readonly reversal: ReversalResource;
  readonly card: CardResource;
  readonly status: StatusResource;
  readonly info: InfoResource;
  readonly restart: RestartResource;
  readonly sale: SaleResource;
  readonly saleItem: SaleItemResource<SaleItem>;
  readonly salePayment: SaleEntryResource<SalePayment>;
  readonly saleDiscount: SaleEntryResource<SaleEntry>;
  readonly saleAddition: SaleEntryResource<SaleEntry>;
  readonly saleFinalize: SaleClosingResource;
  readonly saleCancel: SaleClosingResource;
  readonly ask: AskResource;
  readonly askForm: AskFormResource;
  readonly askCancel: TriggerResource;
  readonly displayImage: DisplayImageResource;
  readonly displayText: ActionResource<DisplayTextRequest>;
  readonly displayCarousel: ActionResource<DisplayCarouselRequest>;
  readonly displayClear: TriggerResource;
  readonly displayPop: TriggerResource;
  readonly printImage: RawResource<Uint8Array>;
  readonly printText: ActionResource<ContentBlock[]>;
  readonly printXml: RawResource<string>;
  readonly printAcbr: RawResource<string>;
  readonly log: LogResource;
  readonly notification: ActionResource<NotificationRequest>;

  constructor(config: TefIPConfig, transport: TefIPTransport) {
    const requester = new TefIPRequester(config, transport);
    this.transaction = new TransactionResource(requester);
    this.reversal = new ReversalResource(requester);
    this.card = new CardResource(requester);
    this.status = new StatusResource(requester);
    this.info = new InfoResource(requester);
    this.restart = new RestartResource(requester);
    this.sale = new SaleResource(requester);
    this.saleItem = new SaleItemResource(requester, '/sale/item');
    this.salePayment = new SaleEntryResource(requester, '/sale/payment');
    this.saleDiscount = new SaleEntryResource(requester, '/sale/discount');
    this.saleAddition = new SaleEntryResource(requester, '/sale/addition');
    this.saleFinalize = new SaleClosingResource(requester, '/sale/finalize');
    this.saleCancel = new SaleClosingResource(requester, '/sale/cancel');
    this.ask = new AskResource(requester);
    this.askForm = new AskFormResource(requester);
    this.askCancel = new TriggerResource(requester, '/ask/cancel');
    this.displayImage = new DisplayImageResource(requester);
    this.displayText = new ActionResource(requester, '/display/text');
    this.displayCarousel = new ActionResource(requester, '/display/carousel');
    this.displayClear = new TriggerResource(requester, '/display/clear');
    this.displayPop = new TriggerResource(requester, '/display/pop');
    this.printImage = new RawResource(requester, '/print/image', 'application/octet-stream');
    this.printText = new ActionResource(requester, '/print/text');
    this.printXml = new RawResource(requester, '/print/xml', 'application/text');
    this.printAcbr = new RawResource(requester, '/print/acbr', 'text/plain');
    this.log = new LogResource(requester);
    this.notification = new ActionResource(requester, '/notification');
  }
}
