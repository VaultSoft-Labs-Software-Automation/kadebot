import { NextResponse } from "next/server";
import { z } from "zod";
import { handleIncomingMessage } from "@/lib/bot/engine";

const chatSchema = z.object({
  sessionId: z.string().min(1).max(100),
  text: z.string().max(1000).optional(),
  actionId: z.string().max(120).optional(),
  mediaUrl: z.string().max(300).optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = chatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid chat payload." }, { status: 400 });
  }

  const reply = await handleIncomingMessage(parsed.data);
  return NextResponse.json(reply);
}
