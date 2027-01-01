import { NextResponse } from "next/server";
import { z } from "zod";
import { updateOrder } from "@/lib/store";
import { notifyCustomerOrderStatus } from "@/lib/whatsapp";

const patchSchema = z.object({
  status: z
    .enum([
      "pending",
      "confirmed",
      "preparing",
      "out_for_delivery",
      "completed",
      "cancelled",
    ])
    .optional(),
  slipApproved: z.boolean().nullable().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order update" }, { status: 400 });
  }
  const order = updateOrder(id, parsed.data);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const note =
    parsed.data.slipApproved === true
      ? "Bank transfer slip approved."
      : undefined;
  void notifyCustomerOrderStatus(order, note);

  return NextResponse.json({ order });
}
