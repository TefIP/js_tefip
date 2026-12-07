# js_tefip — `@tefip/sdk`

JavaScript/TypeScript SDK for [TEF IP](https://www.tefip.com.br) payment terminals: charges and reversals,
order queue, sale screen, printing, display, operator questions, logs and notifications.

- Node.js 18+ and browsers, ESM and CommonJS, TypeScript types included
- No runtime dependencies
- Never retries a request on its own

## Install

```bash
npm install @tefip/sdk
```

## Quick start

```ts
import { TefIP, TefIPTransactionType, TefIPRequestError } from '@tefip/sdk';

const tefip = new TefIP({ baseUrl: 'http://127.0.0.1:9050', username: 'user', password: 'secret' });

try {
  const payment = await tefip.transaction.post(
    { referenceId: 'ORDER-1001', tPag: TefIPTransactionType.pix, amount: 10.5 },
    { callerName: 'Checkout 1' },
  );
  console.log(payment.nsu, payment.txid);
} catch (error) {
  if (error instanceof TefIPRequestError && error.outcomeUnknown) {
    // The customer may have been charged. Do NOT charge again: check the terminal or the acquirer.
  }
  throw error;
}
```

| Option      | Default                 | Description                                  |
| ----------- | ----------------------- | -------------------------------------------- |
| `baseUrl`   | `http://localhost:9050` | Terminal address                             |
| `username`  | —                       | Basic Auth user (sent only with a password)  |
| `password`  | —                       | Basic Auth password                          |
| `headers`   | —                       | Headers added to every request               |
| `timeoutMs` | none                    | Default time limit (not for money or `ask`)  |
| `transport` | platform default        | How requests are sent (`TefIPTransport`)     |

Every method accepts `{ timeoutMs, signal }` as its last argument. Charges, reversals, `ask` and `askForm` wait for
a person: they ignore the configured `timeoutMs` and obey only one passed in the call.

## Money safety — read before charging

1. **Never resend a charge or reversal automatically.** The SDK does not, and your code must not.
2. When an error has `outcomeUnknown === true` (connection lost, timeout, abort, HTTP 408 or 5xx,
   unreadable response; the only exception is the terminal's own "busy" 503) the operation **may have happened**. Check the terminal screen or the acquirer.
   `transaction.get` returning nothing is **not** proof that no charge happened: an approval that could not be
   saved on the terminal answers 500 and leaves no record.
3. Do not pass `timeoutMs` to charges and reversals. They wait for the customer, and giving up on your side does
   not cancel anything on the terminal.
4. Charge amounts are BRL numbers with at most 2 decimals; anything else throws `TefIPValidationError` before a
   request is sent. Round values you calculate with `roundAbnt` (ABNT NBR 5891, the rule the terminal uses):

```ts
import { roundAbnt } from '@tefip/sdk';

const amount = roundAbnt(3 * 0.885); // round once, after calculating
```

## Errors

All errors extend `TefIPError`.

| Class                  | When                                               | Useful fields                               |
| ---------------------- | -------------------------------------------------- | ------------------------------------------- |
| `TefIPValidationError` | Refused by the SDK, nothing was sent               | `message`                                   |
| `TefIPRequestError`    | Error status, or terminal unreachable (`-1`)       | `statusCode`, `rawBody`, `outcomeUnknown`   |
| `TefIPUnexpectedError` | Success status with a response that is not usable  | `cause`, `outcomeUnknown`                   |

Common statuses: `400` invalid request · `401` wrong credentials · `403` payment error reported by the acquirer ·
`404` not found (also: no active sale) · `409` conflict · `503` terminal busy or app in background.

## Transactions and reversals

```ts
await tefip.transaction.post({
  referenceId: 'ORDER-1002',
  tPag: TefIPTransactionType.credit,
  amount: 300,
  installments: 3,
  installmentType: 'seller', // 'single' | 'seller' | 'buyer'
});

await tefip.transaction.get('ORDER-1002');
await tefip.transaction.getAll();
await tefip.reversal.post('ORDER-1002', { callerName: 'Checkout 1' });
```

- `referenceId` of a charge cannot contain spaces, accents, `/`, `?`, `#` or `%`: the terminal compares the URL as
  sent, so `/transaction/{referenceId}` could not query or reverse it. The SDK refuses it before charging.
- `callerName`: 1 to 64 characters of `A-Z a-z 0-9 space . _ -`.

## Order queue (`card`)

Orders appear on the terminal home screen and the operator runs them. Creating is idempotent by `referenceId`,
so resending the same order after a network failure is safe. Build requests only with the factories.

```ts
import { CardRequest, TefIPCardPaymentType } from '@tefip/sdk';

await tefip.card.post(
  CardRequest.payment({
    referenceId: 'Table 12',
    description: 'Dinner',
    payload: { amount: 150, tPag: TefIPCardPaymentType.pix }, // omit tPag to let the operator choose
  }),
);

const card = await tefip.card.get('Table 12'); // status: pending | executing | completed | reversed | cancelled
await tefip.card.delete('Table 12'); // cancel the order
await tefip.card.complete('Table 12'); // resolved outside the terminal
```

Factories: `payment`, `reversalByCard`, `reversalByTransaction`, `printText`, `printImage`, `printXml`,
`printAcbr`, `ask`, `askForm`, `notification`, `displayText`, `displayImage`.

## Sale screen

Shows the coupon to the customer. **It does not charge anything**; use `transaction.post` for that.

```ts
await tefip.sale.post({ customerName: 'Maria' });
await tefip.saleItem.post({ id: '1', code: '789', description: 'Coffee', quantity: 2, unitPrice: 7.5, total: 15 });
await tefip.saleDiscount.post({ id: 'd1', value: 1 });
await tefip.saleAddition.post({ id: 'a1', value: 2 });
await tefip.salePayment.post({ id: 'p1', tPag: '17', value: 16 });

const coupon = await tefip.sale.get();
await tefip.saleFinalize.post({ message: 'Thank you' }); // or tefip.saleCancel.post()
```

| Resource                                     | Methods                                      |
| -------------------------------------------- | -------------------------------------------- |
| `sale`                                       | `get`, `post`, `patch`, `clear`              |
| `saleItem`                                   | `post`, `patch`, `delete`, `cancel`, `clear` |
| `salePayment`, `saleDiscount`, `saleAddition`| `post`, `patch`, `delete`, `clear`           |
| `saleFinalize`, `saleCancel`                 | `post`                                       |

The terminal does not reject a repeated `id` with different content: keep your ids unique. Always send `value`
for discounts and additions.

## Printing and display

```ts
const content = [{ line: { content: 'TEF IP', customization: { font_size: 18, alignment: 1 } } }];

await tefip.printText.post(content);
await tefip.printImage.post(bytes); // Uint8Array
await tefip.printXml.post(danfeXml);
await tefip.printAcbr.post(acbrText);

await tefip.displayText.post({ content, backgroundColor: 'white' });
await tefip.displayImage.post(bytes, { showCloseButton: false });
await tefip.displayImage.postSource({ image: 'https://example.com/promo.png' });
await tefip.displayCarousel.post({ images: ['https://example.com/a.png'], intervalMs: 3000, transition: 'slide' });
await tefip.displayPop.post();
await tefip.displayClear.post();
```

`displayClear`, `displayPop` and `askCancel` have no body: call `post()`.

## Questions to the operator

```ts
const answer = await tefip.ask.post({ parameters: {}, question: { id: 1, type: 'CPF', question: 'CPF' } });
const answers = await tefip.askForm.post({ parameters: {}, questions: [{ id: 1, type: 'TEXT' }] });
await tefip.askCancel.post();
```

## Terminal, logs and notifications

```ts
await tefip.status.get();
await tefip.info.get();
await tefip.restart.post();
await tefip.notification.post({ title: 'Order', message: 'New order' });

await tefip.log.getAll({ level: 'error', limit: 50 });
const zip = await tefip.log.downloadZip();

const controller = new AbortController();
for await (const entry of tefip.log.stream({ signal: controller.signal })) console.log(entry.message);
```

## Platforms

### Node.js

Uses `node:http`, which has no built-in response time limit (Node's `fetch` stops after 300 s). For HTTPS with the
terminal certificate, pass the CA:

```ts
import { TefIP, nodeTransport } from '@tefip/sdk';

const tefip = new TefIP({ baseUrl: 'https://127.0.0.1:9050', transport: nodeTransport({ ca }) });
```

`nodeTransport` exists only in the Node build.

### Browsers

Uses `fetch`. Know these limits before choosing to call a terminal from a web page:

- **HTTPS page → HTTP terminal** is blocked as mixed content. Use HTTPS on the terminal or the local TEF IP agent.
- **Basic Auth across origins:** the terminal currently answers the CORS preflight (which carries no credentials)
  with 401 when a password is configured, so the browser blocks the call. Go through the agent or your server.
- The browser may end a request after a few minutes; the error will have `outcomeUnknown === true` for charges.
- A credential in front-end code is visible to anyone using the page.

## Development

```bash
npm install
npm run check      # lint, types, tests, build, package checks
npm run spec:sync  # refresh the API spec from the sibling ../tefip repository
```

## License

MIT © DJSYSTEM. Maintained by [DJSYSTEM](https://www.djsystem.com.br).
