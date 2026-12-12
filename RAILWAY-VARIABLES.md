# Precious Pick — Railway Variables for Chicha

Copy these into Railway > your project > Variables. One variable per line, exact names.
Corrected 2026-12-11 16:10 EST: LINK_METHOD is now `qr`, NOT `code`. The pairing code was rejected by WhatsApp (bad-request) and then rate-limited — do not use it. Link with the clean QR image at /qr instead.

## Add now — copy-paste

```
ANTHROPIC_API_KEY=<paste your Claude key from console.anthropic.com > API Keys>
AI_PROVIDER=claude
CLAUDE_MODEL=claude-haiku-5-5
BOT_NUMBER=+14702694520
AGENT_TAG=chicha
LINK_METHOD=qr
ADMIN_SHASHI=+916303042625
ADMIN_SAKETH=+15104587743
```

Notes:
- `LINK_METHOD=qr` — the pairing code does not work for this number (WhatsApp said bad-request twice, then rate-overlimit). With `qr`, Chicha shows a clean QR image on a web page instead of ASCII text in the logs.
- `ADMIN_SAKETH=+15104587743` — your personal number, with +1. Your Railway logs showed it as `5104587743` without +1 — with that, Chicha would ignore your messages and only answer Shashi. Fix it to `+15104587743`.
- `ANTHROPIC_API_KEY` — paste it only in Railway Variables. Never in chat or in the WhatsApp group. It is the Claude key from console.anthropic.com, with the $5 credit you added as an Individual account.
- `BOT_NUMBER` — the bot eSIM, +1 (470) 269-4520, active 2026-12-11.
- Do NOT add `OPENAI_API_KEY` — Claude Haiku 5.5 is the chosen AI.

## Leave blank for now

- `TEST_GROUP_JID` — no longer needed. Chicha now learns the group by itself: the first group Saketh or Shashi talk in becomes the group for the morning goal, 2-hour reports and evening close. You can still set it to lock Chicha to one group only.
- `PHONEPE_MERCHANT_ID`, `PHONEPE_STORE_ID`, `PHONEPE_SALT_KEY`, `PHONEPE_SALT_INDEX` — PhonePe phase, after the group test works. Nothing to add yet.

## Orders are saved now (fixed 2026-12-11 evening)

- Shashi or Saketh write in the group or DM: `order: Ramesh, 4 idly, 1 pulao` — Chicha saves it and replies with the running total for today. Before this fix Chicha only chatted about orders and forgot them, so every count stayed at 0.
- Orders are saved in the Volume at `/app/auth_info_baileys/orders.json`, so they survive redeploys like the login does. `orders.json` and `group.json` are git-ignored — customer data never goes to GitHub.

## Also add — Volume (so Chicha stays logged in)

Railway > your project > Add Volume, mount path:

```
/app/auth_info_baileys
```

Without this, Railway wipes the WhatsApp login on every redeploy and you have to link again. You could not find Volume in Railway — it is not a blocker, add it later after the first link works.

## After you add the variables

Railway redeploys by itself — you do not need to press redeploy. Wait for the deployment to say Active / Success, then check the logs. You should see:

```
QR page running on port 8080
Bot number: +14702694520
Admins allowed: 15104587743, 916303042625
Clean QR is on the web page
```

If Admins shows only `5104587743` without the 1 in front, `ADMIN_SAKETH` is still wrong — fix it to `+15104587743` and let it redeploy.

## Link Chicha — scan the QR page

1. In Railway, go to Settings > **Networking** > **Generate Domain** — copy the domain, it looks like `something.up.railway.app`
2. Open `https://<that-domain>/qr` on a laptop — you will see a big, clear QR image (it refreshes itself)
3. In WhatsApp Business > Settings > Linked Devices > Link a Device, scan that QR
4. Logs should then say Connected. Add +1 (470) 269-4520 to the group **DOMINANT - Admins**, and test `@chicha how many orders today?` — it should answer 0 today, no orders yet.
