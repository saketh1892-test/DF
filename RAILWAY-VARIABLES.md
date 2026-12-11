# Precious Pick — Railway Variables for Chicha

Copy these into Railway > your project > Variables. One variable per line, exact names.
Corrected 2026-12-11: adds LINK_METHOD=code, and your personal number is now filled in — no QR scan anymore.

## Add now — copy-paste

```
ANTHROPIC_API_KEY=<paste your Claude key from console.anthropic.com > API Keys>
AI_PROVIDER=claude
CLAUDE_MODEL=claude-haiku-5-5
BOT_NUMBER=+14702694520
AGENT_TAG=chicha
LINK_METHOD=code
ADMIN_SHASHI=+916303042625
ADMIN_SAKETH=+15104587743
```

Notes:
- `LINK_METHOD=code` — this is the new one. Without it, Chicha still prints the ASCII QR in the logs. With it, the logs print an 8-digit pairing code instead, no scanning.
- `ADMIN_SAKETH=+15104587743` — your personal number, with +1. Your Railway logs showed it as `5104587743` without +1 — with that, Chicha would ignore your messages and only answer Shashi. Fix it to `+15104587743`.
- `ANTHROPIC_API_KEY` — paste it only in Railway Variables. Never in chat or in the WhatsApp group. It is the Claude key from console.anthropic.com, with the $5 credit you added as an Individual account.
- `BOT_NUMBER` — the bot eSIM, +1 (470) 269-4520, active 2026-12-11.
- Do NOT add `OPENAI_API_KEY` — Claude Haiku 5.5 is the chosen AI.

## Leave blank for now

- `TEST_GROUP_JID` — fill after Chicha joins the group, from the group JID in the logs.
- `PHONEPE_MERCHANT_ID`, `PHONEPE_STORE_ID`, `PHONEPE_SALT_KEY`, `PHONEPE_SALT_INDEX` — PhonePe phase, after the group test works. Nothing to add yet.

## Also add — Volume (so Chicha stays logged in)

Railway > your project > Add Volume, mount path:

```
/app/auth_info_baileys
```

Without this, Railway wipes the WhatsApp login on every redeploy and you have to link again. You could not find Volume in Railway — it is not a blocker, add it later after the first link works.

## After you add the variables

Railway redeploys by itself — you do not need to press redeploy. The pairing-code change (commit `Add pairing-code login - no QR scan needed, LINK_METHOD=code`) deploys automatically from GitHub repo DF.

Wait for the deployment to say Active / Success, then check the logs. You should see:

```
Bot number: +14702694520
Admins allowed: 15104587743, 916303042625
CHICHA PAIRING CODE (enter in WhatsApp Business, Link with phone number)
Pairing code for +14702694520: 12345678
```

If Admins shows only `5104587743` without the 1 in front, `ADMIN_SAKETH` is still wrong — fix it to `+15104587743` and let it redeploy.

## Link Chicha — no QR scan

1. In WhatsApp Business > Settings > Linked Devices > Link a Device > **Link with phone number instead**
2. Type the 8-digit code from the Railway logs
3. Logs should then say Connected. Add +1 (470) 269-4520 to the group **DOMINANT - Admins**, and test `@chicha how many orders today?` — it should answer 0 today, no orders yet.
