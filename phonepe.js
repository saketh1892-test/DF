// PhonePe live transactions — Transaction List API (pull)
// Docs (PhonePe Business, Integrated Static QR):
//   POST {PHONEPE_API_URL or https://mercury-t2.phonepe.com/v3/qr/transaction/list}
//   Body: merchantId, storeId, size, startTimestamp, endTimestamp (ms)
//   Auth: X-VERIFY = SHA256(base64(payload) + "/v3/qr/transaction/list" + saltKey) + "###" + saltIndex
// Returns max 10 latest successful transactions in the window.
// Window can be 1 min to 12 hours. For "last 30 mins": start = now-30min, end = now.
// Response gives: amount (paise), transactionId, providerReferenceId, paymentState, qrCodeId.
// It does NOT give payer name/mobile — match to orders by amount + time (within 5 min).
// Repeating customer = mobile from the order, ordered on an earlier day.
// Fill PHONEPE_* in .env first. Never paste salt key in chat or a group.
const crypto = require('crypto');

const API_PATH = '/v3/qr/transaction/list';
const API_URL = process.env.PHONEPE_API_URL || 'https://mercury-t2.phonepe.com/v3/qr/transaction/list';

function credsReady() {
  return Boolean(process.env.PHONEPE_MERCHANT_ID && process.env.PHONEPE_STORE_ID && process.env.PHONEPE_SALT_KEY);
}

async function listTransactions({ startMs, endMs, size = 10 }) {
  if (!credsReady()) {
    return { transactions: [], totalRs: 0, count: 0, note: 'PhonePe Business credentials are not set yet — add Merchant ID / Store ID / Salt Key securely, then no screenshots are needed.' };
  }
  const payload = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    storeId: process.env.PHONEPE_STORE_ID,
    size,
    startTimestamp: startMs,
    endTimestamp: endMs,
  };
  const base64 = Buffer.from(JSON.stringify(payload)).toString('base64');
  const saltIndex = process.env.PHONEPE_SALT_INDEX || '1';
  const hash = crypto.createHash('sha256').update(base64 + API_PATH + process.env.PHONEPE_SALT_KEY).digest('hex');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-VERIFY': `${hash}###${saltIndex}`,
      'X-MERCHANT-ID': process.env.PHONEPE_MERCHANT_ID,
    },
    body: JSON.stringify({ request: base64 }),
  });
  if (!res.ok) throw new Error(`PhonePe API returned ${res.status}`);
  const data = await res.json();
  const list = (data?.data?.transactions || data?.data || []).filter(Boolean);
  const transactions = list.map((t) => ({
    time: t.transactionDate || t.createdAt || new Date(t.timestamp || Date.now()).toISOString(),
    amountRs: Math.round(((t.amount ?? t.transactionAmount ?? 0)) / 100),
    status: t.paymentState || t.state || 'SUCCESS',
    transactionId: t.transactionId || t.providerReferenceId || '',
  }));
  const totalRs = transactions.reduce((s, t) => s + t.amountRs, 0);
  return { transactions, totalRs, count: transactions.length };
}

async function last30Mins() {
  const endMs = Date.now();
  return listTransactions({ startMs: endMs - 30 * 60 * 1000, endMs });
}
async function lastNHours(hours) {
  const endMs = Date.now();
  return listTransactions({ startMs: endMs - hours * 60 * 60 * 1000, endMs, size: 10 });
}

module.exports = { last30Mins, lastNHours, listTransactions, credsReady };
