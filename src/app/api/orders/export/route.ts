import { csvEscape } from "@/lib/format";
import { listOrders } from "@/lib/store";

export async function GET() {
  const orders = listOrders();
  const header = [
    "Code",
    "Date",
    "Customer",
    "Phone",
    "Fulfillment",
    "Zone",
    "Address",
    "Items",
    "Subtotal LKR",
    "Delivery Fee LKR",
    "Total LKR",
    "Payment",
    "Slip Approved",
    "Status",
    "Language",
  ];

  const rows = orders.map((o) =>
    [
      o.code,
      o.createdAt,
      o.customerName,
      o.customerPhone,
      o.fulfillment,
      o.zoneName ?? "",
      o.address,
      o.items.map((i) => `${i.name} x${i.qty}`).join("; "),
      o.subtotalLkr,
      o.deliveryFeeLkr,
      o.totalLkr,
      o.paymentMethod,
      o.slipApproved == null ? "" : o.slipApproved ? "yes" : "pending",
      o.status,
      o.language,
    ]
      .map(csvEscape)
      .join(","),
  );

  const csv = [header.join(","), ...rows].join("\n");
  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kadebot-orders.csv"',
    },
  });
}
