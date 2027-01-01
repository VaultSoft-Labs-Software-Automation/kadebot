import { NextResponse } from "next/server";
import { BANK_DETAILS, SHOP_NAME } from "@/lib/seed";
import { listZones } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    shopName: SHOP_NAME,
    bankDetails: BANK_DETAILS,
    zones: listZones(),
    integrations: {
      postgres: Boolean(process.env.DATABASE_URL),
      whatsappCloud: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
      ),
      webhookSignature: Boolean(process.env.WHATSAPP_APP_SECRET),
      telegramAlerts: Boolean(
        process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID,
      ),
      geminiFallback: Boolean(process.env.GEMINI_API_KEY),
    },
  });
}
