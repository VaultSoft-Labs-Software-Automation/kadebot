# KadeBot

Automated WhatsApp ordering system built for Sri Lankan small businesses (demo for `vaultsoftlabs.tech`).

Includes:
- Interactive WhatsApp web simulator (`/demo`) so prospective clients can test ordering without Meta API setup
- Owner dashboard (`/admin`) for orders, bank transfer slip approval, stock levels, FAQs, and CSV export
- Meta WhatsApp Cloud API webhook (`/api/webhook/whatsapp`)
- Sri Lankan defaults: `LKR` / `Rs.`, COD + bank transfer slip upload, area-based delivery fees or store pickup, English / Sinhala / Tamil switcher
- Optional Gemini Flash fallback for free-text FAQ / Singlish messages
- Drizzle Postgres schema (`src/db/schema.ts`) ready for Supabase or Neon

## Local setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open:
- `http://localhost:3000` — overview
- `http://localhost:3000/demo` — WhatsApp ordering simulator
- `http://localhost:3000/admin` — owner dashboard

Leave `DATABASE_URL` and WhatsApp tokens empty to run in demo mode with seeded in-memory data (*Ceylon Bake House*).

## Checks

```bash
npm run typecheck
npm run test:bot
npm run build
```

## Production notes

- Set `DATABASE_URL` (Supabase/Neon) and run `npm run db:push` to create tables from `src/db/schema.ts`.
- Point your Meta WhatsApp Cloud API webhook to `https://demo.vaultsoftlabs.tech/api/webhook/whatsapp` using `WHATSAPP_VERIFY_TOKEN`.
- Set `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (or `WHATSAPP_OWNER_PHONE`) for instant new-order alerts.
- Set `GEMINI_API_KEY` to enable LLM fallback when FAQ keywords do not match.
