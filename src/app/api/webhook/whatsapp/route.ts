import { NextResponse } from "next/server";
import { handleIncomingMessage } from "@/lib/bot/engine";
import { sendWhatsAppReply } from "@/lib/whatsapp";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN || "kadebot-verify-token";

  if (mode === "subscribe" && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

interface WebhookMessage {
  from: string;
  type: string;
  text?: { body: string };
  image?: { id: string };
  interactive?: {
    button_reply?: { id: string; title: string };
    list_reply?: { id: string; title: string };
  };
}

interface WebhookPayload {
  entry?: {
    changes?: {
      value?: {
        messages?: WebhookMessage[];
      };
    }[];
  }[];
}

export async function POST(req: Request) {
  const payload = (await req.json().catch(() => null)) as WebhookPayload | null;
  const messages = payload?.entry?.[0]?.changes?.[0]?.value?.messages ?? [];

  for (const msg of messages) {
    const actionId =
      msg.interactive?.button_reply?.id ?? msg.interactive?.list_reply?.id;
    const text = msg.text?.body;
    const mediaUrl = msg.type === "image" && msg.image?.id ? `wa-media:${msg.image.id}` : undefined;

    const reply = await handleIncomingMessage({
      sessionId: `wa:${msg.from}`,
      text,
      actionId,
      mediaUrl,
    });
    await sendWhatsAppReply(msg.from, reply);
  }

  return NextResponse.json({ status: "ok" });
}
