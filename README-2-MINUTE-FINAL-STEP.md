# Precious Pick Group Agent — Ready to Connect in 2 Minutes

Bot number (active 2026-12-11): +1 (470) 269-4520
npm install: FIXED 2026-12-11 — git ssh replaced with https, node_modules installed, `node index.js` runs clean.

Everything below is built and ready. The ONLY step left is adding the bot number.

## What is already done
- Agent rules written: tag-only, only Saketh + Shashi, never invent sales/payments, simple English.
- Report format ready: 2-hour sales, today so far, repeating customers line, PhonePe paid vs unpaid, last 30 mins list.
- PhonePe live plan ready: PhonePe Business Integrated Static QR, Transaction List API (pull) + webhook (push). No screenshots needed once Business credentials are in.
- Test group plan ready: `Precious Pick - Test Admins`, Saketh + Shashi only, bot joins last.
- Bot code skeleton ready in this folder: `index.js`, `package.json`, `.env.example`, `agent-prompt.md`.

## npm install — FIXED on 2026-12-11
The old version (Baileys 6.7.0) failed here because it tried to download one part from GitHub with a git connection, and that connection was blocked (`Connection reset by peer`).
Fixed by updating to Baileys 7.2.1, which gets that part (`libsignal`) from npm instead of GitHub — no git download needed. `npm install` was then run here and finished cleanly: 54 packages installed, and the bot code loads (`makeWASocket` works). `package-lock.json` is saved in this folder, so the server install will use the same working versions.
On the server, still run `npm install` once there, then `npm start`.

## The 2-minute final step (once eSIM is active)
1. Open WhatsApp Business on your phone, register with the bot number, get the SMS code.
2. On the server, run: `npm install` then `npm start`
3. A QR appears in the terminal. Scan it from WhatsApp Business > Settings > Linked Devices.
4. Add that bot number to the test group `Precious Pick - Test Admins`.
5. Test: send in the group `@agent, how many orders today?`

That is it. No other setup at that point.

## eSIM — how to add it when the QR is on the same phone
You do NOT need to scan a QR with the same phone's camera. Use one of these, they all work:

### iPhone — no manual entry? Use these instead (they work on iPhone)
Note: on iPhone, "Enter Details Manually" is a small link at the very bottom of the Use QR Code camera screen, not on the main Add eSIM screen. If you do not see it, use one of these:

1. **Long-press the QR (iOS 17.4+):** Open the QR image in Mail or Photos, touch and hold the QR code, tap **Add eSIM**.
2. **Open Photos from the scanner:** Save / screenshot the QR to Photos. Go Settings > Cellular > Add eSIM > Use QR Code, tap **Open Photos** / the gallery icon on the scanner screen, pick the QR screenshot.
3. **Show QR on another screen:** Open the same email on a laptop, tablet, or another phone, and scan that screen with your iPhone. That is the normal Apple way.
4. **Carrier app one-tap:** Install the Tello app, log in, tap Install eSIM — no QR, no manual entry.

### Best: Manual entry (no scan at all, Android / some iPhones)
1. In the Tello / carrier email, look for `SM-DP+ Address` and `Activation Code` — below the QR, or in your Tello account > eSIM details.
2. On your phone: Settings > Mobile / Cellular > Add eSIM > Use QR Code > Enter Details Manually at the bottom.
3. Paste the SM-DP+ address and Activation Code. Done — no camera, no second phone.

### Do NOT do
- Do not try to scan your own phone screen with the same phone — that cannot work.
- Do not share the QR / activation code with anyone else. Anyone with it can steal your number.

## What I still need from you (only these)
1. Bot number (+1 or +91) — once eSIM is active
2. Claude or OpenAI — I recommend Claude
3. Test group created — you + Shashi only for now
4. Later, for live PhonePe: PhonePe Business Merchant ID / Store ID / Salt Key — securely, never in chat

## Files in this folder
- `agent-prompt.md` — what the agent is told, locked in
- `index.js` — bot skeleton: Baileys linked-device login, tag-only, whitelist, group-only
- `package.json` — dependencies
- `.env.example` — copy to `.env`, fill in your keys, never share it
- `phonepe.js` — PhonePe Transaction List API stub: last 30 mins, last 2 hours
