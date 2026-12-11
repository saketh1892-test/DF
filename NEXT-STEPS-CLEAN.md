# Precious Pick — Clean Next Steps, One by One

> Update 2026-12-11: the bot code in this folder is now real, not a skeleton — it connects via Baileys, answers only when tagged @agent, only to Saketh + Shashi, calls Claude Haiku, and PhonePe really calls the Transaction List API. `npm run check` passes. The live WhatsApp QR could not be produced from the Muse test VM (WhatsApp's socket is blocked there), so the first QR + connect happens on Railway in Step 4/5 below. Still only 2 things needed from Saketh: the Claude API key (securely — and say if the key he generated is Claude or something else) and WhatsApp Business registration + test group.


## Rule, confirmed
- Primary WhatsApp = your personal WhatsApp, untouched. Do NOT use it for the bot.
- WhatsApp Business = bot number only, +1 (470) 269-4520.
- Group = created in WhatsApp, with 4520 bot number as a member, plus you + Shashi.
- This Muse chat = only you + me, for building. No group here.

## Step 1 — Register bot number in WhatsApp Business (you, 5 min)
1. Download WhatsApp Business from App Store.
2. Open it, enter +1 (470) 269-4520.
3. Get SMS code in Messages (green SMS, to Tello line, not iMessage blue).
4. Set profile name: Precious Pick Agent.
5. Done. Your primary WhatsApp is untouched.

## Step 2 — Create the test group (you, 2 min)
1. Open WhatsApp (personal is fine).
2. New Group > Add Shashi (+91 63030 42625) only.
3. Name: Precious Pick - Test Admins.
4. Create. Make Shashi admin too.
5. Do NOT add the bot yet — bot joins in Step 5.

## Step 3 — Send Claude API key securely (you, 2 min)
1. Go to console.anthropic.com > API Keys > Create Key.
2. Paste it in the secure link I sent, never in chat or the group.
3. Tell me "key sent" — do not send the key itself here.

## Step 4 — Deploy bot on Railway (me, after Step 3)
1. Create Railway project, deploy folder group-agent-build.
2. Set env: AI_PROVIDER=claude, CLAUDE_MODEL=claude-haiku-5-5, ANTHROPIC_API_KEY=<secure>, BOT_NUMBER=+14702694520, ADMIN_SHASHI=+916303042625.
3. Add Volume for WhatsApp session, so bot stays logged in.
4. Deploy, check logs say "Precious Pick Agent starting..."

## Step 5 — Link bot to WhatsApp (you, 2 min)
1. I give you a QR from Railway logs.
2. Open WhatsApp Business > Settings > Linked Devices > Link a Device, scan QR.
3. Add +1 (470) 269-4520 to the test group: Precious Pick - Test Admins.
4. Bot is now in the group.

## Step 6 — Test with Shashi (both, 7 days)
In the group, send:
1. `@agent, how many orders today?`
2. `@agent, total revenue today?`
3. `@agent, repeating customers today?`
Bot replies only when tagged, only to you + Shashi.
Watch daily for any WhatsApp warning. If warning, remove bot at once, tell me.
After 7 clean days, move bot to the real Owners group.

## Step 7 — PhonePe integration (after Step 6 works)
1. You / Shashi: PhonePe Business account, ask for Integrated Static QR.
2. You get: Merchant ID, Store ID, Salt Key. Send securely only, never in chat/group.
3. Me: connect bot to PhonePe Transaction List API, poll every 5 min.
4. Test: pay ₹15 / ₹40 on PhonePe QR, ask `@agent, last 30 mins transactions?`
5. Bot lists time, amount, total — no screenshot needed.
6. Every 2 hours bot posts sales + repeating customers + PhonePe paid vs unpaid.

## Done checklist
- [ ] Step 1: Bot registered in WhatsApp Business
- [ ] Step 2: Test group created, Shashi in
- [ ] Step 3: Claude key sent securely
- [ ] Step 4: Bot deployed on Railway
- [ ] Step 5: Bot linked + added to group
- [ ] Step 6: 7-day test passed
- [ ] Step 7: PhonePe live
