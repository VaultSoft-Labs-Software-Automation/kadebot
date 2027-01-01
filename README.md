# KadeBot

Reusable WhatsApp ordering system template for Sri Lankan small businesses (`vaultsoftlabs.tech`).

Includes:
- Single client template config: [`config/shop.config.ts`](config/shop.config.ts)
- Meta WhatsApp Cloud API webhook (`/api/webhook/whatsapp`) with HMAC signature check, message deduplication, read receipts, and auto list-message upgrade when menus exceed 3 buttons
- Live web simulator (`/demo`) so prospective clients can test ordering before buying
- Owner dashboard (`/admin`) for orders, bank transfer slip approval, customer WhatsApp status updates, stock management, FAQs, and CSV export
- Sri Lankan defaults: `LKR` / `Rs.`, COD + bank transfer slips, area-based delivery fees or store pickup, English / Sinhala / Tamil switcher
- Optional Gemini Flash fallback for free-text FAQ / Singlish messages
- Drizzle Postgres schema (`src/db/schema.ts`) and idempotent seed script (`src/db/seed.ts`)

## Launch for a new client

1. Copy `.env.example` to `.env.local` and fill in the client's Meta WhatsApp values (plus optional `DATABASE_URL`, `TELEGRAM_*`, `GEMINI_API_KEY`).
2. Edit [`config/shop.config.ts`](config/shop.config.ts): shop name, order prefix, bank details, delivery zones, FAQs, and starter catalog.
3. Run `npm run setup:check` to confirm env vars.
4. If using Postgres (Supabase/Neon):
   ```bash
   npm run db:push
   npm run db:seed
   ```
5. In Meta Developer Console → WhatsApp → Configuration:
   - Callback URL: `https://<your-domain>/api/webhook/whatsapp`
   - Verify token: value of `WHATSAPP_VERIFY_TOKEN`
   - Subscribe to `messages`

## Local development

```bash
npm install
npm run dev
```

Open:
- `http://localhost:3000` — overview
- `http://localhost:3000/demo` — WhatsApp ordering simulator
- `http://localhost:3000/admin` — owner dashboard

## Checks

```bash
npm run typecheck
npm run test:bot
npm run setup:check
npm run build
```
