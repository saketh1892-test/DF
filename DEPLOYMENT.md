# Precious Pick Group Agent — Where to host it (deep thinking)

## The question
API key has no hosting choice. The hosting choice is for the bot code itself:
your own machine, cloud VPS, Kubernetes, or somewhere else?

## Requirements (what the bot actually needs)
- Run 24/7, always on — WhatsApp linked device must stay connected
- Node.js 22, ~512MB RAM, 1 CPU — very small
- Stable internet, auto-restart if it crashes or the server reboots
- Low cost, simple to fix if it stops

## Options, compared

### 1. Small cloud VPS — RECOMMENDED
- Hetzner CX22: ~€3.79/month (~$4), 2GB RAM, 1 CPU
- DigitalOcean Droplet: $6/month, 1GB RAM, 1 CPU
- Hostinger VPS KVM 1: ~$5/month
- Why best: cheapest reliable 24/7, you own the server, PM2 auto-restarts the bot, easy to SSH in and fix.
- Total with bot: VPS $5 + Tello $5 + Claude $0.30 = ~$10.30/month

### 2. Railway / Render (managed cloud)
- ~$5/month, deploy from GitHub, auto-restart, no server management
- Why second: easier, but costs a bit more over time, and WhatsApp linked-device session files need persistent disk — extra setup.
- Use this if you do not want to manage a server at all.

### 3. Your own machine / old laptop in Noida
- Free, but: power cuts, Wi-Fi drops, laptop sleeps, bot goes offline and misses orders/reports.
- Not reliable for a business. Only for testing for 1-2 days.

### 4. Kubernetes
- NO. Overkill for one small bot.
- Needs a cluster ($50+/month), complex setup, team to manage it, no benefit for 1 bot with 2 users.
- You would spend 5x more and get nothing extra.

### 5. This Muse VM
- NO for production. VM gets replaced on deployment, processes stop, no 24/7 guarantee.
- Good only for building and testing the code, which is what we did here.

## Decision
Use a small VPS, Hetzner or DigitalOcean, $4-6/month, Ubuntu 24.04, PM2.
Files ready in this folder:
- `ecosystem.config.js` — PM2: auto-restart, log, start on boot
- `Dockerfile` — optional, if you use Railway/Render instead
- `.env` — copy from `.env.example`, fill Claude key + bot number, never share it

## Deploy steps (VPS, 10 minutes)
1. Buy VPS, Ubuntu 24.04, note its IP + root password
2. SSH in: `ssh root@<IP>`
3. `apt update && apt install -y nodejs npm git`
4. Copy this folder to the server, `cd group-agent-build`
5. Copy `.env.example` to `.env`, fill ANTHROPIC_API_KEY, BOT_NUMBER=+14702694520
6. `npm install`
7. `npm install -g pm2 && pm2 start ecosystem.config.js && pm2 startup && pm2 save`
8. `npm start` will show a QR — scan it from WhatsApp Business > Linked Devices on +1 (470) 269-4520
9. Add bot to test group, test `@agent, how many orders today?`
