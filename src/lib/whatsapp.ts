import { formatLkr } from "./format";
import type { BotResponse, Order } from "./types";

const GRAPH_VERSION = "v21.0";

export async function sendWhatsAppReply(to: string, reply: BotResponse): Promise<boolean> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return false;

  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${phoneId}/messages`;

  let body: Record<string, unknown>;
  if (reply.listRows && reply.listRows.length > 0) {
    body = {
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "list",
        body: { text: reply.text.slice(0, 1024) },
        action: {
          button: (reply.listTitle || "View options").slice(0, 20),
          sections: [
            {
              title: "Options",
              rows: reply.listRows.slice(0, 10).map((row) => ({
                id: row.id,
                title: row.title.slice(0, 24),
                description: row.description?.slice(0, 72),
              })),
            },
          ],
        },
      },
    };
  } else if (reply.buttons && reply.buttons.length > 0) {
    body = {
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: reply.text.slice(0, 1024) },
        action: {
          buttons: reply.buttons.slice(0, 3).map((btn) => ({
            type: "reply",
            reply: { id: btn.id, title: btn.label.slice(0, 20) },
          })),
        },
      },
    };
  } else {
    body = {
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body: reply.text },
    };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return res.ok;
}

export async function notifyOwnerNewOrder(order: Order): Promise<void> {
  const items = order.items.map((i) => `${i.name} x${i.qty}`).join(", ");
  const summary = [
    `New order ${order.code}`,
    `${order.customerName} (${order.customerPhone})`,
    items,
    `Total: ${formatLkr(order.totalLkr)} (${order.paymentMethod})`,
    order.address,
  ].join("\n");

  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChat = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChat) {
    await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: tgChat, text: summary }),
    }).catch(() => undefined);
  }

  const ownerPhone = process.env.WHATSAPP_OWNER_PHONE;
  const waToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (ownerPhone && waToken && waPhoneId) {
    await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${waPhoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${waToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: ownerPhone,
        type: "text",
        text: { body: summary },
      }),
    }).catch(() => undefined);
  }
}
