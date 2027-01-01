import fs from "node:fs";
import path from "node:path";

// Lightweight .env.local loader so setup:check works without extra packages.
const envFile = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envFile)) {
  const lines = fs.readFileSync(envFile, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = val;
  }
}

const CHECKS: { key: string; requiredFor: string }[] = [
  { key: "WHATSAPP_ACCESS_TOKEN", requiredFor: "Meta WhatsApp Cloud API replies" },
  { key: "WHATSAPP_PHONE_NUMBER_ID", requiredFor: "Meta WhatsApp sender ID" },
  { key: "WHATSAPP_VERIFY_TOKEN", requiredFor: "Meta webhook GET verification" },
  { key: "WHATSAPP_APP_SECRET", requiredFor: "Webhook signature verification (recommended)" },
  { key: "WHATSAPP_OWNER_PHONE", requiredFor: "WhatsApp alert to owner on new order" },
  { key: "DATABASE_URL", requiredFor: "Supabase/Neon Postgres persistence" },
  { key: "TELEGRAM_BOT_TOKEN", requiredFor: "Telegram owner alerts (optional)" },
  { key: "GEMINI_API_KEY", requiredFor: "Singlish/free-text FAQ fallback (optional)" },
];

console.log("KadeBot environment check:\n");
for (const check of CHECKS) {
  const ok = Boolean(process.env[check.key]);
  console.log(`  [${ok ? "OK" : "--"}] ${check.key} — ${check.requiredFor}`);
}
