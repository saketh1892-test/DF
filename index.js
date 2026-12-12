// Precious Pick Group Agent — Chicha
// Linked-device login via Baileys on the spare bot number only:
//   +1 (470) 269-4520 — never Shashi's personal number, never the business number.
// Chat mode, no @ needed for admins. Group members can chat when they say chicha;
// DM, order saving and sales numbers are Saketh + Shashi (admins) only.
// Never invent sales / customers / payments.
// Run:  node index.js            (connects, prints QR to scan from WhatsApp Business)
//       node index.js --check    (no WhatsApp connection — validates config only)
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const AGENT_PROMPT = fs.readFileSync(path.join(__dirname, 'agent-prompt.md'), 'utf8');
const AUTH_DIR = path.join(__dirname, 'auth_info_baileys');
// Orders + the report group live in the Railway Volume (auth_info_baileys)
// when it exists, so they survive redeploys like the login does.
// Locally they fall back to this folder.
const DATA_DIR = process.env.DATA_DIR || (fs.existsSync(AUTH_DIR) ? AUTH_DIR : __dirname);
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const GROUP_FILE = path.join(DATA_DIR, 'group.json');
const MEMORY_FILE = path.join(DATA_DIR, 'memory.json'); // chat memory, in Volume
const BOT_NUMBER = (process.env.BOT_NUMBER || '+14702694520').replace(/\D/g, '');
const TEST_GROUP_JID = process.env.TEST_GROUP_JID || '';

function normNum(v) {
  const d = String(v || '').replace(/\D/g, '');
  // Ignore incomplete entries such as a bare country code ("91") — a real
  // admin number must be at least 10 digits. Saketh's own number is not
  // recorded yet; add it to .env as ADMIN_SAKETH once known.
  return d.length >= 10 ? d : '';
}
const ADMIN_NUMBERS = [process.env.ADMIN_SAKETH, process.env.ADMIN_SHASHI]
  .map(normNum).filter(Boolean);
const ADMIN_JIDS = new Set(ADMIN_NUMBERS.map((n) => `${n}@s.whatsapp.net`));

// ---- orders / sales data (saved orders only — never invented) ----
function loadOrders() {
  try {
    const raw = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8'));
    return Array.isArray(raw.orders) ? raw.orders : Array.isArray(raw) ? raw : [];
  } catch { return []; }
}
function saveOrders(orders) {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(ORDERS_FILE, JSON.stringify({ orders }, null, 2)); return true; }
  catch { return false; }
}
function nowISTTime(d = new Date()) {
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
}
// "order: Ramesh, 4 idly, 1 pulao" / "order: 9876543210, 2 pulao"
// Returns { name, mobile, idly, pulao, amount } or null when it is not an order.
function parseOrder(text) {
  const m = String(text || '').trim().match(/^order\s*:?\s*(.+)$/i);
  if (!m) return null;
  const body = m[1];
  const idly = parseInt((body.match(/(\d+)\s*(?:idly|idli)/i) || [])[1] || '0', 10);
  const pulao = parseInt((body.match(/(\d+)\s*(?:pulao|pulav)/i) || [])[1] || '0', 10);
  if (!idly && !pulao) return null;
  const mobile = (body.match(/\b(\d{10})\b/) || [])[1] || '';
  const name = body
    .replace(/\b\d{10}\b/g, '')
    .replace(/\d+\s*(?:idly|idli|pulao|pulav)/gi, '')
    .replace(/[,;]+/g, ' ').trim() || 'Customer';
  return { name, mobile, idly, pulao, amount: idly * 15 + pulao * 40 };
}
// The group Chicha reports in: the env value wins, otherwise the first
// group an admin talks in, saved so it survives restarts.
function reportGroup() {
  if (TEST_GROUP_JID) return TEST_GROUP_JID;
  try { return JSON.parse(fs.readFileSync(GROUP_FILE, 'utf8')).groupJid || ''; }
  catch { return ''; }
}
function saveReportGroup(jid) {
  if (TEST_GROUP_JID || !jid) return;
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(GROUP_FILE, JSON.stringify({ groupJid: jid })); }
  catch {}
}
function todayStrIST(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
function salesSummary(orders) {
  const today = todayStrIST();
  const todays = orders.filter((o) => (o.date || '').startsWith(today));
  const idly = todays.reduce((s, o) => s + (o.idly || 0), 0);
  const pulao = todays.reduce((s, o) => s + (o.pulao || 0), 0);
  const revenue = idly * 15 + pulao * 40;
  const mobiles = todays.map((o) => String(o.mobile || '')).filter(Boolean);
  const totalCustomers = new Set(mobiles).size;
  const seenBefore = new Set(
    orders.filter((o) => !(o.date || '').startsWith(today)).map((o) => String(o.mobile || '')),
  );
  const returning = new Set(mobiles.filter((m) => seenBefore.has(m))).size;
  const repeatRate = totalCustomers ? Math.round((returning / totalCustomers) * 100) : 0;
  const bestSeller = todays.length === 0 ? 'none yet' : (idly >= pulao ? 'Idly' : 'Veg Pulao');
  return { today, orders: todays.length, idly, pulao, revenue, totalCustomers, returning, repeatRate, bestSeller };
}
function salesContext() {
  const orders = loadOrders();
  const s = salesSummary(orders);
  return [
    `Today (${s.today}, Noida): ${s.orders} orders, ${s.idly} idly, ${s.pulao} pulao, revenue Rs ${s.revenue}.`,
    `Customers today: ${s.totalCustomers} total, ${s.returning} returning, repeat rate ${s.repeatRate}%. Best seller: ${s.bestSeller}.`,
    'Prices, confirmed only: Idly Rs 15 per piece, Vegetable Pulao Rs 40 per plate. If there are no orders, say 0 — never invent any.',
  ].join('\n');
}

// ---- chat memory (2026-12-12, Saketh: keep Haiku, add memory) ----
// Last 12 exchanges per chat, saved in the Railway Volume so Chicha
// remembers the conversation across redeploys, like ChatGPT does.
function loadMemory() {
  try { const r = JSON.parse(fs.readFileSync(MEMORY_FILE, 'utf8')); return (r && typeof r === 'object') ? r : {}; }
  catch { return {}; }
}
function chatHistory(chatJid) {
  if (!chatJid) return [];
  const h = loadMemory()[chatJid];
  return Array.isArray(h) ? h.slice(-24) : [];
}
function remember(chatJid, question, answer) {
  if (!chatJid || !question || !answer) return;
  try {
    const mem = loadMemory();
    const h = Array.isArray(mem[chatJid]) ? mem[chatJid] : [];
    h.push({ role: 'user', content: String(question).slice(0, 1000) });
    h.push({ role: 'assistant', content: String(answer).slice(0, 1500) });
    mem[chatJid] = h.slice(-24);
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(MEMORY_FILE, JSON.stringify(mem));
  } catch {}
}

// ---- AI answer (Claude Haiku first, OpenAI fallback) ----
// opts: { chatJid, isAdmin } — non-admins in the group can chat, but
// sales / PhonePe numbers are admin-only, so live data is hidden then.
async function askAI(question, extraContext, opts = {}) {
  const provider = (process.env.AI_PROVIDER || 'claude').toLowerCase();
  const isAdmin = opts.isAdmin !== false;
  const live = isAdmin
    ? `Live data (only source of truth for numbers):\n${salesContext()}\n${extraContext || ''}`
    : 'Sales, revenue, customer and PhonePe numbers are admin-only (Saketh and Shashi). If asked, say politely that only the admins can see those numbers. You can still chat generally about Precious Pick, the menu (Idly Rs 15, Veg Pulao Rs 40), and food.';
  const system = `${AGENT_PROMPT}\n\nThink carefully before answering, use the conversation memory, then reply concisely but completely — a short answer with the reason and one clear next step, not a one-line counter reply. Do not repeat what you already said.\n\n${live}`;
  const history = chatHistory(opts.chatJid);
  let answer = '';
  if (provider === 'claude') {
    if (!process.env.ANTHROPIC_API_KEY) return 'Claude API key is not set yet. Saketh, please send it through the secure link — never in chat — and I will answer after that.';
    const Anthropic = require('@anthropic-ai/sdk').default || require('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const res = await client.messages.create({
      model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5',
      max_tokens: 450,
      system,
      messages: [...history, { role: 'user', content: question }],
    });
    answer = res.content.map((b) => b.text || '').join('').trim();
  } else {
    if (!process.env.OPENAI_API_KEY) return 'OpenAI API key is not set yet. Please send it through the secure link — never in chat.';
    const OpenAI = require('openai').default || require('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const res = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      max_tokens: 450,
      messages: [{ role: 'system', content: system }, ...history, { role: 'user', content: question }],
    });
    answer = (res.choices[0]?.message?.content || '').trim();
  }
  remember(opts.chatJid, question, answer);
  return answer;
}

// ---- WhatsApp helpers ----
function messageText(msg) {
  const m = msg.message || {};
  return m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || '';
}
function senderNumber(msg) {
  const raw = msg.key.participant || msg.key.remoteJid || '';
  return String(raw).split('@')[0].replace(/\D/g, '');
}
// WhatsApp now sends group senders as a LID (e.g. 123456@lid), not their
// phone number. Baileys also carries the real phone number in
// key.participantPn / key.participantAlt. Check all of them, otherwise
// the admin check silently drops every message from Saketh/Shashi.
function senderCandidates(msg) {
  const k = msg.key || {};
  const out = [];
  for (const raw of [k.participantPn, k.participantAlt, k.participant, k.remoteJid]) {
    const n = String(raw || '').split('@')[0].replace(/\D/g, '');
    if (n.length >= 10 && !out.includes(n)) out.push(n);
  }
  return out;
}
function isAdminSender(msg) {
  return senderCandidates(msg).some((n) => ADMIN_JIDS.has(`${n}@s.whatsapp.net`));
}
const AGENT_TAG = (process.env.AGENT_TAG || 'chicha').replace(/^@/, '');
const LINK_METHOD = (process.env.LINK_METHOD || 'qr').toLowerCase(); // qr | code
function isTagged(msg, text) {
  // Match @chicha, @My Chicha (contact name), or a plain "chicha" mention.
  // The old check only matched exactly "@chicha", so "@My Chicha" was ignored.
  if (/chicha/i.test(text) || /@agent/i.test(text)) return true;
  const ctx = msg.message?.extendedTextMessage?.contextInfo;
  const mentioned = (ctx?.mentionedJid || []).map((j) => String(j).split('@')[0]);
  return mentioned.includes(BOT_NUMBER) || mentioned.includes(`91${BOT_NUMBER}`) || false;
}
function istParts(d = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d);
  const get = (t) => p.find((x) => x.type === t).value;
  return { date: `${get('year')}-${get('month')}-${get('day')}`, hm: `${get('hour')}:${get('minute')}` };
}

let connectAttempts = 0;

// ---- Auth state: loaded ONCE, shared across reconnects ----
// Also see the creds.update fix below: saveCreds was missing entirely,
// so pairing success was never written to disk.
let sharedAuth = null;
async function getAuth() {
  if (sharedAuth) return sharedAuth;
  const { useMultiFileAuthState } = require('@whiskeysockets/baileys');
  sharedAuth = await useMultiFileAuthState(AUTH_DIR);
  return sharedAuth;
}

// ---- QR web page: a clean, scannable QR image at /qr ----
// Created ONCE at module level, never inside start().
// BUG fixed 2026-12-11: start() runs again on every WhatsApp reconnect,
// and creating a new HTTP server each time crashed with
// EADDRINUSE :::8080 (port already in use by the first server).
// The server now lives once, and start() only updates currentQR / isConnected.
const http = require('http');
const QRCode = require('qrcode');
let currentQR = null;
let isConnected = false;
let isRegistered = false;
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DOMAIN = process.env.RAILWAY_PUBLIC_DOMAIN || process.env.RAILWAY_STATIC_URL || '';
const qrServer = http.createServer(async (req, res) => {
  if (req.url === '/qr' || req.url === '/') {
    if (isConnected || isRegistered) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h1>Chicha is connected to WhatsApp</h1><p>No QR needed. Add +1 (470) 269-4520 to the DOMINANT - Admins group and test it with a plain message: how many orders today?</p>');
      return;
    }
    if (!currentQR) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<h1>Chicha — waiting for QR…</h1><p>Refresh this page in a few seconds.</p><script>setTimeout(()=>location.reload(),5000)</script>');
      return;
    }
    try {
      const dataUrl = await QRCode.toDataURL(currentQR, { width: 400, margin: 2 });
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Chicha — Scan QR</title></head><body style="font-family:sans-serif;text-align:center;padding:20px"><h1>Chicha — Scan this QR</h1><p>WhatsApp Business &gt; Settings &gt; Linked Devices &gt; Link a Device<br>Bot number: +1 (470) 269-4520</p><img src="${dataUrl}" style="width:320px;height:320px"><p>QR refreshes every 20 seconds — this page auto-refreshes.</p><script>setTimeout(()=>location.reload(),15000)</script></body></html>`);
    } catch (e) {
      res.writeHead(500); res.end('QR error: ' + e.message);
    }
    return;
  }
  res.writeHead(404); res.end('Not found — open /qr');
});
qrServer.on('error', (e) => console.log('QR page server error (bot keeps running):', e.message));
if (!process.argv.includes('--check')) {
  qrServer.listen(PORT, () => {
    console.log(`QR page running on port ${PORT}` + (PUBLIC_DOMAIN ? ` — open https://${PUBLIC_DOMAIN}/qr` : ' — generate a public domain in Railway Settings > Networking, then open https://<domain>/qr'));
  });
}

async function start() {
  connectAttempts++;
  if (connectAttempts > 10) { console.log('Stopped after 10 failed connects — Railway/PM2 will restart the bot. If this keeps happening, check the server network (WhatsApp WebSocket must not be blocked).'); process.exit(1); }
  const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require('@whiskeysockets/baileys');
  const qrcode = require('qrcode-terminal');
  const { last30Mins } = require('./phonepe');

  const { state, saveCreds } = await getAuth();
  isRegistered = Boolean(state.creds.registered);
  console.log('Auth state at start: registered =', isRegistered, '| auth files in', AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();
  console.log('Precious Pick Agent starting...');
  console.log('Bot number:', `+${BOT_NUMBER}`);
  console.log('Admins allowed:', ADMIN_NUMBERS.join(', ') || '(none set — add ADMIN_SHASHI / ADMIN_SAKETH in .env)');
  if (!process.env.ANTHROPIC_API_KEY && (process.env.AI_PROVIDER || 'claude') === 'claude') {
    console.log('WARNING: ANTHROPIC_API_KEY is not set. The bot will connect, but will tell the group the key is missing instead of answering.');
  }
  console.log('Agent prompt loaded,', AGENT_PROMPT.length, 'chars');

  const sock = makeWASocket({
    version,
    auth: state,
    browser: ['Chicha', 'Chrome', '1.0'],
    syncFullHistory: false,
  });
  // CRITICAL: save auth creds to disk on every update. Without this line
  // a successful QR scan is lost on restart and the bot asks for a new QR.
  sock.ev.on('creds.update', () => { isRegistered = Boolean(state.creds.registered); console.log('Creds updated — registered =', isRegistered); saveCreds(); });

  // Pairing-code login — no QR scanning needed.
  // Set LINK_METHOD=code in Railway, then enter the 8-digit code in
  // WhatsApp Business > Settings > Linked Devices > Link a Device >
  // "Link with phone number instead".
  // IMPORTANT: requestPairingCode must run AFTER the socket is connected
  // to WhatsApp (first QR event). Asking for it right after makeWASocket
  // fails with "Connection Closed" — that was the bug in the first version.
  // NOTE 2026-12-11: WhatsApp returned "bad-request" for the pairing code
  // on this number, twice. So after 2 failed tries we stop asking and
  // fall back to the clean QR image at /qr — do not retry forever.
  let pairingAttempts = 0;
  async function requestPairingCodeOnce() {
    if (pairingAttempts >= 2 || state.creds.registered) return;
    pairingAttempts++;
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const code = await sock.requestPairingCode(BOT_NUMBER);
      console.log('\n=== CHICHA PAIRING CODE (enter in WhatsApp Business, Link with phone number) ===');
      console.log(`Pairing code for +${BOT_NUMBER}: ${code}`);
      console.log('================================================================================\n');
    } catch (e) {
      console.log(`Pairing code request failed (${pairingAttempts}/2):`, e.message);
      if (pairingAttempts < 2) {
        setTimeout(requestPairingCodeOnce, 5000);
      } else {
        console.log('Pairing code did not work for this number (bad-request). Use the clean QR image instead — open the /qr page above and scan it with WhatsApp Business.');
      }
    }
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      currentQR = qr;
      if (LINK_METHOD === 'code' && !state.creds.registered) {
        console.log('\nLink method is code — requesting 8-digit pairing code instead of QR...\n');
        requestPairingCodeOnce();
      } else {
        console.log(`\nClean QR is on the web page — open https://${PUBLIC_DOMAIN || '<your-railway-domain>'}/qr and scan it with WhatsApp Business (bot +1 470 269 4520).\n`);
      }
    }
    if (connection === 'open') { connectAttempts = 0; isConnected = true; currentQR = null; console.log('Connected to WhatsApp as Chicha (bot number). Waiting for Saketh and Shashi to chat - no @ needed.'); }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = code === DisconnectReason.loggedOut;
      console.log('Connection closed.', loggedOut ? 'Logged out — delete auth_info_baileys and scan again.' : `Reconnecting (code ${code})...`);
      if (loggedOut) { process.exit(1); return; }
      isConnected = false;
      try { sock.end(); } catch {}
      setTimeout(start, 5000);
    }
  });

  // CHAT MODE (2026-12-11, Saketh's choice): Chicha acts like a chat, not
  // a tag-only command box. No @chicha needed.
  // - 1:1 DM with Saketh/Shashi: reply like a chat.
  // - Group with Saketh/Shashi: reply to their messages, tagged or not.
  // - Everyone else: ignored, in DMs and in groups.
  // - If TEST_GROUP_JID is set, only that group gets group replies.
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const msg of messages || []) {
      try {
        if (!msg.message || msg.key.fromMe) continue;
        const remoteJid = msg.key.remoteJid || '';
        const isGroup = remoteJid.endsWith('@g.us');
        if (!isGroup && !remoteJid.endsWith('@s.whatsapp.net') && !remoteJid.endsWith('@lid')) continue;
        if (isGroup && TEST_GROUP_JID && remoteJid !== TEST_GROUP_JID) continue;
        const from = isGroup ? senderNumber(msg) : String(remoteJid).split('@')[0].replace(/\D/g, '');
        const text = messageText(msg);
        // Debug: log EVERY message, so a silent drop is visible in Railway logs.
        console.log(`Msg in ${remoteJid} from ${from} (candidates: ${senderCandidates(msg).join(',')}) admin=${isAdminSender(msg) || ADMIN_JIDS.has(`${from}@s.whatsapp.net`)} text="${(text || '').slice(0, 80)}"`);
        const isAdmin = isAdminSender(msg) || ADMIN_JIDS.has(`${from}@s.whatsapp.net`);
        if (!text) continue;
        // 2026-12-12, Saketh: Chicha can talk to anyone in the group,
        // Saketh + Shashi are the admins. To avoid token burn / ban risk:
        // - DM: admins only (a stranger with the bot number gets nothing)
        // - Group non-admin: reply only when they say/tag chicha
        // - Order saving + sales/PhonePe numbers: admins only (below)
        if (!isGroup && !isAdmin) continue;
        if (isGroup && !isAdmin && !isTagged(msg, text)) continue;
        // Remember this group, so the morning / 2-hour / evening reports
        // know where to go without anyone setting TEST_GROUP_JID by hand.
        if (isGroup && isAdmin) saveReportGroup(remoteJid);
        // "order: Ramesh, 4 idly, 1 pulao" — SAVE it. Before this fix
        // Chicha only chatted about orders and forgot them, so every
        // count, report and repeating-customer answer stayed at 0.
        const order = parseOrder(text);
        if (order && !isAdmin) {
          await sock.sendMessage(remoteJid, { text: 'Only Saketh and Shashi (admins) can save orders. Please ask them to record it.' }, { quoted: msg });
          continue;
        }
        if (order) {
          const orders = loadOrders();
          const s = salesSummary(orders);
          // "order: Test, ..." is a dry run — it proves saving works
          // without polluting today's real sales.
          if (order.name.toLowerCase() === 'test') {
            await sock.sendMessage(remoteJid, {
              text: `Test OK ✅ ${order.idly} idly, ${order.pulao} pulao would be ₹${order.amount}. Not saved — today's real count is unchanged: ${s.orders} orders, ₹${s.revenue}.`,
            }, { quoted: msg });
            continue;
          }
          orders.push({ ...order, date: `${todayStrIST()} ${nowISTTime()}`, paid: false });
          saveOrders(orders);
          const s2 = salesSummary(orders);
          await sock.sendMessage(remoteJid, {
            text: `Saved ✅ ${order.name} — ${order.idly} idly, ${order.pulao} pulao, ₹${order.amount}.\nToday so far: ${s2.orders} orders, ${s2.idly} idly, ${s2.pulao} pulao, ₹${s2.revenue}.`,
          }, { quoted: msg });
          continue;
        }
        const question = text.replace(new RegExp(`@${AGENT_TAG}`, 'gi'), '').replace(/@agent/gi, '').replace(/@My Chicha/gi, '').trim() || 'How many orders today?';
        console.log(`Chicha chat from +${from} in ${remoteJid}: ${question}`);

        let extra = '';
        if (isAdmin && /last 30|30 min/i.test(question)) {
          const p = await last30Mins();
          extra = p.note
            ? `PhonePe live: ${p.note}`
            : `PhonePe live, last 30 mins: ${p.count} payments, total Rs ${p.totalRs}. ` +
              p.transactions.map((t) => `${t.time} — Rs ${t.amountRs} — ${t.status}`).join('; ');
        }
        const answer = await askAI(question, extra, { chatJid: remoteJid, isAdmin });
        await sock.sendMessage(remoteJid, { text: answer }, { quoted: msg });
      } catch (e) {
        console.error('Failed to answer a group question:', e.message);
      }
    }
  });

  // Scheduled group messages, IST — morning goal 7:00, 2-hour reports
  // 9/11/13/15/17/19/21, evening close 20:30. Each slot fires once.
  // Before this fix the 2-hour report never fired at all: it required
  // TEST_GROUP_JID, which was blank, and the morning/evening messages
  // promised in agent-prompt.md had no code behind them.
  const firedSlots = new Set();
  setInterval(async () => {
    const group = reportGroup();
    if (!group) return;
    const { date, hm } = istParts();
    const slot = `${date} ${hm}`;
    if (firedSlots.has(slot)) return;
    try {
      if (hm === '07:00') {
        firedSlots.add(slot);
        await sock.sendMessage(group, { text: 'Good morning! What is the goal today — how many idly and pulao do we want to sell? Tell me the goal and I will track it.' });
      } else if (['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00'].includes(hm)) {
        firedSlots.add(slot);
        const s = salesSummary(loadOrders());
        const p = await last30Mins();
        const text =
          `Precious Pick — 2-hour report (Noida)\n` +
          `Today so far: ${s.idly} idly, ${s.pulao} pulao, ${s.orders} orders, Rs ${s.revenue}\n` +
          `Repeating customers today: ${s.returning} returning out of ${s.totalCustomers} total, repeat rate ${s.repeatRate}%\n` +
          (p.note ? `PhonePe today: ${p.note}` : `PhonePe last 30 mins: ${p.count} payments, Rs ${p.totalRs}`);
        await sock.sendMessage(group, { text });
      } else if (hm === '20:30') {
        firedSlots.add(slot);
        const close = await askAI('Give today\'s day close in simple English: total orders, idly, pulao, revenue, best seller, repeating customers, and 3 simple tips for tomorrow. Cost is not known yet — say so plainly, do not guess it.', '');
        await sock.sendMessage(group, { text: close });
      }
    } catch (e) { console.error('Scheduled group message failed:', e.message); }
  }, 60 * 1000);
}

// --check: validate config without connecting to WhatsApp
async function checkOnly() {
  console.log('Precious Pick Agent — config check (no WhatsApp connection)');
  console.log('Bot number:', `+${BOT_NUMBER}`);
  console.log('Admins:', ADMIN_NUMBERS.join(', ') || '(none in .env yet — copy .env.example to .env and fill ADMIN_SAKETH with your full number; ADMIN_SHASHI is +916303042625)');
  console.log('AI provider:', process.env.AI_PROVIDER || 'claude', '| model:', process.env.CLAUDE_MODEL || 'claude-haiku-5-5');
  console.log('Claude key set:', Boolean(process.env.ANTHROPIC_API_KEY), '| OpenAI key set:', Boolean(process.env.OPENAI_API_KEY));
  console.log('Test group JID:', TEST_GROUP_JID || '(not set yet — fill after bot joins the group)');
  console.log('Agent prompt:', AGENT_PROMPT.length, 'chars');
  console.log('Sales now:', salesContext().replace(/\n/g, ' '));
  const { last30Mins } = require('./phonepe');
  const p = await last30Mins();
  console.log('PhonePe last 30 mins:', p.note || `${p.count} payments, Rs ${p.totalRs}`);
  console.log('Check OK — code loads. To connect, run: node index.js');
}

if (require.main === module) {
  if (process.argv.includes('--check')) checkOnly().catch((e) => { console.error(e); process.exit(1); });
  else start().catch((e) => { console.error('Bot failed to start:', e); process.exit(1); });
}
module.exports = { salesSummary, salesContext, loadOrders, saveOrders, parseOrder, reportGroup, saveReportGroup };
