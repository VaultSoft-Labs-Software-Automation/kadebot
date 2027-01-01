import { NextResponse } from "next/server";
import { z } from "zod";
import { createFaq, deleteFaq, listFaqs } from "@/lib/store";

const faqSchema = z.object({
  question: z.string().min(1).max(120),
  answer: z.string().min(1).max(500),
  keywords: z.array(z.string().min(1).max(40)).default([]),
});

export async function GET() {
  return NextResponse.json({ faqs: listFaqs() });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = faqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid FAQ payload" }, { status: 400 });
  }
  const faq = createFaq(parsed.data);
  return NextResponse.json({ faq }, { status: 201 });
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  const removed = deleteFaq(id);
  if (!removed) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
