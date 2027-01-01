import { NextResponse } from "next/server";
import { handleIncomingMessage } from "@/lib/bot/engine";
import {
  markWhatsAppRead,
  sendWhatsAppReply,
  verifyMetaSignature,
} from "@/lib/whatsapp";

const MAX_SEEN_IDS = 500;
const seenMessageIds = new Set<string>();

function trackMessageId(id: string | undefined): boolean {
  if (!id) return true;
  if (seenMessageIds.has(id)) return false;
  if (seenMessageIds.size >= MAX_SEEN_IDS) {
    const oldest = seenMessageIds.values().next().value;
    if (oldest) seenMessageIds.delete(oldest);
  }
  seenMessageIds.add(id);
  return true;
}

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
  id?: string;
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
  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");
  if (!verifyMetaSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: WebhookPayload | null = null;
  try {
    payload = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = payload?.entry?.[0]?.changes?.[0]?.value?.messages ?? [];

  for (const msg of messages) {
    if (!trackMessageId(msg.id)) continue;
    if (msg.id) void markWhatsAppRead(msg.id);

    const actionId =
      msg.interactive?.button_reply?.id ?? msg.interactive?.list_reply?.id;
    const text = msg.text?.body;
    const mediaUrl =
      msg.type === "image" && msg.image?.id ? `wa-media:${msg.image.id}` : undefined;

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
