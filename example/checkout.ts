// Run against a terminal (the emulator flavor charges nothing):
//   npm run build && TEFIP_URL=http://127.0.0.1:9050 npx tsx example/checkout.ts
import { TefIP, TefIPTransactionType } from '@tefip/sdk';

const tefip = new TefIP({
  baseUrl: process.env.TEFIP_URL,
  username: process.env.TEFIP_USERNAME,
  password: process.env.TEFIP_PASSWORD,
});

async function checkout(): Promise<void> {
  const { status } = await tefip.status.get({ timeoutMs: 5000 });
  console.log(`Terminal: ${status}`);

  const referenceId = `EXAMPLE-${Date.now()}`;
  const payment = await tefip.transaction.post(
    { referenceId, tPag: TefIPTransactionType.pix, amount: 2.66 },
    { callerName: 'Example' },
  );
  console.log(`Approved, NSU ${payment.nsu}`);
}

checkout().catch((error: unknown) => {
  if ((error as { outcomeUnknown?: unknown } | null)?.outcomeUnknown === true) {
    console.error('Result unknown: check the terminal before charging again.');
  }
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
