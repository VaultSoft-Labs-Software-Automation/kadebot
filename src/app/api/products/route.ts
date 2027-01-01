import { NextResponse } from "next/server";
import { z } from "zod";
import { createProduct, listProducts } from "@/lib/store";

const productSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.string().min(1).max(40),
  priceLkr: z.number().int().min(0),
  stock: z.number().int().min(0),
  unit: z.string().min(1).max(20).default("each"),
  description: z.string().max(240).default(""),
  active: z.boolean().default(true),
});

export async function GET() {
  return NextResponse.json({ products: listProducts(true) });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid product data", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const product = createProduct(parsed.data);
  return NextResponse.json({ product }, { status: 201 });
}
