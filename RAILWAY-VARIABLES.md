# Precious Pick — Railway Variables for Chicha

Copy these into Railway > your project > Variables. One variable per line, exact names.

## Add now — copy-paste

```
ANTHROPIC_API_KEY=<paste your Claude key from console.anthropic.com > API Keys>
AI_PROVIDER=claude
CLAUDE_MODEL=claude-haiku-5-5
BOT_NUMBER=+14702694520
AGENT_TAG=chicha
ADMIN_SHASHI=+916303042625
ADMIN_SAKETH=<your personal number, full international format, no spaces — still missing>
```

Notes:
- `ANTHROPIC_API_KEY` — paste it only in Railway Variables. Never in chat or in the WhatsApp group. It is the Claude key from console.anthropic.com, with the $5 credit you added as an Individual account.
- `ADMIN_SAKETH` — **do not deploy without this.** The bot only answers Saketh and Shashi. If this is blank, the bot will ignore your messages in the group and only answer Shashi. Send your personal number and add it here.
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

Without this, Railway wipes the WhatsApp login on every redeploy and you have to scan the QR again.

## After you add the variables

Railway redeploys by itself — you do not need to press redeploy. The Chicha rename (commit `Rename agent to Chicha - tag @chicha in group`) deploys automatically from GitHub repo DF.

Wait for the deployment to say Active / Success, then check the logs. You should see:

```
Bot number: +14702694520
Admins: <your number>, +916303042625
```

If Admins shows only Shashi, `ADMIN_SAKETH` is still missing — add it and let it redeploy.

Then the QR appears in the logs. Scan it from WhatsApp Business > Settings > Linked Devices, add +1 (470) 269-4520 to the group **DOMINANT - Admins**, and test `@chicha how many orders today?`
