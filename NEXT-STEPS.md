# Precious Pick — Next Steps: Group with Both, then PhonePe

## Status now (2026-12-11)
DONE (updated 2026-12-11, after eSIM was active):
- Bot number: +1 (470) 269-4520, eSIM active
- AI: Claude Haiku 5.5, $5 credit started, Individual account
- Bot code is now REAL, not a skeleton (2026-12-11): index.js connects via Baileys, prints the QR, group-only, tag-only (@agent), Saketh + Shashi only, calls Claude Haiku with live sales data, posts a 2-hour report 7am-9pm Noida. PhonePe phonepe.js now really calls the Transaction List API (X-VERIFY signed) instead of returning an empty stub. `npm run check` passes here; `node index.js` starts and tries to connect.
- Hosting decision: NO Kubernetes, NO own laptop for live. Use Railway (managed cloud, $5/month) — railway.json + Dockerfile are ready in this folder.
- HONEST LIMIT, tested 2026-12-11: the live WhatsApp connection could NOT be tested from this Muse VM — WhatsApp's WebSocket is blocked here (TLS/EPROTO error), so no QR was produced here. The QR + first connect must happen on Railway, where the socket is not blocked. That is the next step, not a code failure.

PENDING — only 2 things from Saketh:
1. Claude API key — Saketh generated a key, has NOT sent it securely yet, and said it was "for something else" — still unclear if it is the Claude key or another key. Send via the secure link only, never in chat, and say which one it is.
2. WhatsApp Business registration of bot number (+1 470 269 4520) + test group creation (Precious Pick - Test Admins, you + Shashi).
Then Muse: Railway deploy, QR from logs, scan from WhatsApp Business, bot joins group.
- PhonePe Business credentials (later, after Phase 1 works)

## Phase 1 — Group with both (Saketh + Shashi + bot)

### Step 1 — Saketh, 10 minutes
1. On iPhone, open WhatsApp Business, register +1 (470) 269-4520, get SMS code.
2. Create WhatsApp group: `Precious Pick - Test Admins`
3. Add Shashi (+91 63030 42625) only. Do NOT add customers.
4. Send me the Claude API key via the secure link I sent. Do NOT paste it in chat or the group.

### Step 2 — Shashi, 2 minutes
1. Accept the test group invite.
2. That is all for now — he will test by asking in the group later.

### Step 3 — Muse, deploy on Railway (no VPS needed)
1. Create Railway account, New Project > Deploy from GitHub / local folder `group-agent-build`
2. Set Environment Variables from `.env.example`: AI_PROVIDER=claude, CLAUDE_MODEL=claude-haiku-5-5, ANTHROPIC_API_KEY=<from secure vault>, BOT_NUMBER=+14702694520, ADMIN_SHASHI=+916303042625
3. Add a Volume for the WhatsApp session folder, so the bot stays logged in after restart.
4. Deploy, check logs: `Precious Pick Agent starting...`
5. Get the QR from logs, scan it from WhatsApp Business > Settings > Linked Devices on the bot number phone.
6. Add bot number to the test group.

### Step 4 — Test together, 7 days
In the group, try:
- `@agent, how many orders today?`
- `@agent, total revenue today?`
- `@agent, repeating customers today?`
- `@agent, last 30 mins transactions?` (will say none yet, until PhonePe is live)
Bot replies only when tagged, only to Saketh + Shashi.
Watch every day for any WhatsApp warning. If you see one, remove bot at once and tell me.

Go-live rule: 7 clean days, correct numbers only, then move bot to the real Owners group.

## Phase 2 — PhonePe integration (after Phase 1 works)

### Step 1 — Saketh / Shashi, PhonePe Business
1. Open PhonePe Business app / dashboard, create merchant account for Precious Pick, Noida.
2. Ask for Integrated Static QR.
3. You will get: Merchant ID, Store ID, Salt Key, Salt Index.
4. Send those ONLY via secure link, never in chat/group. Salt Key is like a password.

### Step 2 — Muse, connect PhonePe live
1. Put PhonePe credentials in Railway Environment Variables.
2. Bot polls Transaction List API every 5 minutes: start = now-30min, end = now, size = 10.
3. Bot saves each payment: time, amount, transaction ID, status.
4. Bot matches payment to order by amount + time (within 5 min), using mobile from the order.
5. Every 2 hours, bot posts in the group:
   - Last 2 hours: idly, pulao, orders, ₹ total
   - Today so far: same
   - Repeating customers today: returning / total, repeat rate %
   - PhonePe today: ₹ received, orders paid, orders unpaid

### Step 3 — Test PhonePe live
1. Customer pays ₹15 / ₹40 / ₹60 on the PhonePe QR at the counter.
2. Ask in group: `@agent, last 30 mins transactions?`
3. Agent should list that payment, time, amount, total — no screenshot needed.
4. If two people pay the same amount at the same time, agent cannot tell who is who from PhonePe alone — that is why we match by order mobile + time, and later use Dynamic QR per order if needed.

### Step 4 — Later, optional
- Dynamic QR per order: each order gets its own QR with amount + order number, so payment and customer link automatically.
- Evening day-close with Sonnet: total revenue, cost, profit, 3 tips.

## What NOT to do
- Never use Shashi's personal number for the bot.
- Never send API key, PhonePe Salt Key, password, MPIN, or OTP in chat or a group.
- Never add customers to the admin/test group.
- Never use Kubernetes for this bot — $50+/month, no benefit.
- No small VPS needed — Railway replaces it, $5/month, no size to pick.

## Owners
- Saketh: bot number, test group, Claude key (secure), PhonePe Business account
- Shashi: join test group, test questions, PhonePe Business (if his account)
- Muse: build, deploy on Railway, PhonePe API connect, test, reports
