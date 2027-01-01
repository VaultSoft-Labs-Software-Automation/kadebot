import { formatLkr } from "../format";
import { BANK_DETAILS, SHOP_NAME } from "../seed";
import {
  findOrderByCode,
  getOrCreateSession,
  getProduct,
  getZone,
  listFaqs,
  listProducts,
  listZones,
  placeOrder,
  resetSession,
} from "../store";
import type {
  BotResponse,
  BotSession,
  Language,
  ListRow,
  QuickReply,
} from "../types";
import { notifyOwnerNewOrder } from "../whatsapp";
import { answerFaqWithLlm } from "./llm";
import { COPY } from "./messages";

export interface IncomingMessage {
  sessionId: string;
  text?: string;
  actionId?: string;
  mediaUrl?: string;
}

const SL_PHONE_RE = /^(?:07\d{8}|\+?947\d{8})$/;

function mainMenuButtons(lang: Language, cartCount: number): QuickReply[] {
  const c = COPY[lang];
  return [
    { id: "menu:catalog", label: c.btnCatalog },
    { id: "menu:cart", label: cartCount > 0 ? `${c.btnCart} (${cartCount})` : c.btnCart },
    { id: "menu:faq", label: c.btnFaq },
    { id: "menu:track", label: c.btnTrack },
    { id: "menu:lang", label: c.btnLang },
  ];
}

function cartCount(session: BotSession): number {
  return session.cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderMainMenu(session: BotSession, prefix?: string): BotResponse {
  session.step = "idle";
  const c = COPY[session.language];
  const text = prefix ? `${prefix}\n\n${c.welcome(SHOP_NAME)}` : c.welcome(SHOP_NAME);
  return {
    text,
    buttons: mainMenuButtons(session.language, cartCount(session)),
    session,
  };
}

function renderCatalog(session: BotSession, category?: string): BotResponse {
  session.step = "catalog";
  session.selectedCategory = category;
  const c = COPY[session.language];
  const products = listProducts(false);
  const categories = Array.from(new Set(products.map((p) => p.category)));
  const filtered = category
    ? products.filter((p) => p.category === category)
    : products;

  const listRows: ListRow[] = filtered.map((p) => ({
    id: `add:${p.id}`,
    title: p.name,
    description: `${formatLkr(p.priceLkr)} / ${p.unit} — ${
      p.stock > 0 ? `${p.stock} in stock` : "Out of stock"
    }`,
    badge: p.stock <= 0 ? "SOLD OUT" : p.stock <= 5 ? "LOW" : undefined,
  }));

  const buttons: QuickReply[] = categories.slice(0, 3).map((cat) => ({
    id: `cat:${cat}`,
    label: cat,
  }));
  if (category) {
    buttons.push({ id: "menu:catalog", label: "All" });
  }
  const count = cartCount(session);
  buttons.push({ id: "menu:cart", label: count > 0 ? `${c.btnCart} (${count})` : c.btnCart });

  return {
    text: category ? `*${category}*\n${c.catalogIntro}` : c.catalogIntro,
    buttons,
    listTitle: "Tap to add 1 item",
    listRows,
    session,
  };
}

function renderCart(session: BotSession, prefix?: string): BotResponse {
  session.step = "cart";
  const c = COPY[session.language];
  if (session.cart.length === 0) {
    return {
      text: prefix ? `${prefix}\n\n${c.emptyCart}` : c.emptyCart,
      buttons: [
        { id: "menu:catalog", label: c.btnCatalog },
        { id: "menu:home", label: c.btnBackMenu },
      ],
      session,
    };
  }

  let subtotal = 0;
  const lines = session.cart.map((line) => {
    const product = getProduct(line.productId);
    if (!product) return `- Unknown item x${line.qty}`;
    const lineTotal = product.priceLkr * line.qty;
    subtotal += lineTotal;
    return `• ${product.name} × ${line.qty} = *${formatLkr(lineTotal)}*`;
  });

  const text = `${prefix ? `${prefix}\n\n` : ""}*Your Cart*\n${lines.join(
    "\n",
  )}\n\nSubtotal: *${formatLkr(subtotal)}*`;

  const listRows: ListRow[] = session.cart
    .map((line) => {
      const p = getProduct(line.productId);
      if (!p) return null;
      return {
        id: `remove:${p.id}`,
        title: `Remove 1 × ${p.name}`,
        description: `Currently ${line.qty} in cart (${p.stock} in stock)`,
      };
    })
    .filter(Boolean) as ListRow[];

  return {
    text,
    buttons: [
      { id: "checkout:start", label: c.btnCheckout },
      { id: "menu:catalog", label: "+ Add More" },
      { id: "cart:clear", label: c.btnClearCart },
    ],
    listTitle: "Adjust items",
    listRows,
    session,
  };
}

function renderCheckoutSummary(session: BotSession): BotResponse {
  session.step = "checkout_confirm";
  const c = COPY[session.language];
  const d = session.draft;

  let subtotal = 0;
  const lines = session.cart.map((line) => {
    const p = getProduct(line.productId);
    if (!p) return "";
    const total = p.priceLkr * line.qty;
    subtotal += total;
    return `• ${p.name} × ${line.qty} — ${formatLkr(total)}`;
  });

  const zone = d.zoneId ? getZone(d.zoneId) : undefined;
  const deliveryFee = d.fulfillment === "delivery" ? zone?.feeLkr ?? 0 : 0;
  const grandTotal = subtotal + deliveryFee;

  const text = [
    "*Order Summary*",
    ...lines.filter(Boolean),
    "",
    `Subtotal: ${formatLkr(subtotal)}`,
    d.fulfillment === "delivery"
      ? `Delivery (${zone?.name ?? ""}): ${formatLkr(deliveryFee)}`
      : "Pickup (Colombo 03): Free",
    `*Total: ${formatLkr(grandTotal)}*`,
    "",
    `Name: ${d.customerName}`,
    `Phone: ${d.customerPhone}`,
    d.fulfillment === "delivery" ? `Address: ${d.address}` : "Method: Store pickup",
    `Payment: ${
      d.paymentMethod === "bank_transfer"
        ? `Bank Transfer (slip: ${d.slipUrl ?? "attached"})`
        : "Cash on Delivery"
    }`,
  ].join("\n");

  return {
    text,
    buttons: [
      { id: "checkout:confirm", label: c.btnConfirm },
      { id: "checkout:cancel", label: c.btnCancel },
    ],
    session,
  };
}

function renderFaqMenu(session: BotSession, prefix?: string): BotResponse {
  session.step = "faq";
  const c = COPY[session.language];
  return {
    text: prefix ? `${prefix}\n\n${c.faqPrompt}` : c.faqPrompt,
    listTitle: "Frequently asked",
    listRows: listFaqs().map((f) => ({ id: `faq:${f.id}`, title: f.question })),
    buttons: [
      { id: "menu:catalog", label: c.btnCatalog },
      { id: "menu:home", label: c.btnBackMenu },
    ],
    session,
  };
}

function matchFaqKeyword(text: string) {
  const lower = text.toLowerCase();
  return listFaqs().find((faq) =>
    faq.keywords.some((kw) => lower.includes(kw.toLowerCase())),
  );
}

export async function handleIncomingMessage(
  input: IncomingMessage,
): Promise<BotResponse> {
  const session = getOrCreateSession(input.sessionId);
  session.updatedAt = Date.now();
  const c = COPY[session.language];
  const action = input.actionId?.trim() ?? "";
  const text = input.text?.trim() ?? "";
  const lower = text.toLowerCase();

  // Global reset/greeting commands.
  if (action === "menu:home" || ["hi", "hello", "menu", "start", "ayubowan"].includes(lower)) {
    return renderMainMenu(session);
  }
  if (action === "session:reset") {
    return renderMainMenu(resetSession(input.sessionId));
  }

  // Language switcher.
  if (action === "menu:lang") {
    return {
      text: "Choose your language / භාෂාව තෝරන්න / மொழியைத் தேர்ந்தெடுக்கவும்:",
      buttons: [
        { id: "lang:en", label: "English" },
        { id: "lang:si", label: "සිංහල" },
        { id: "lang:ta", label: "தமிழ்" },
      ],
      session,
    };
  }
  if (action.startsWith("lang:")) {
    const next = action.slice(5) as Language;
    if (next === "en" || next === "si" || next === "ta") {
      session.language = next;
      return renderMainMenu(session, COPY[next].langSwitched);
    }
  }

  // Top-level menu actions.
  if (action === "menu:catalog" || lower === "catalog" || lower === "shop") {
    return renderCatalog(session);
  }
  if (action.startsWith("cat:")) {
    return renderCatalog(session, action.slice(4));
  }
  if (action === "menu:cart" || lower === "cart") {
    return renderCart(session);
  }
  if (action === "cart:clear") {
    session.cart = [];
    return renderCart(session, "Cart cleared.");
  }
  if (action === "menu:faq" || lower === "faq" || lower === "help") {
    return renderFaqMenu(session);
  }
  if (action === "menu:track" || lower === "track") {
    session.step = "track_order";
    return {
      text: c.trackPrompt,
      buttons: [{ id: "menu:home", label: c.btnBackMenu }],
      session,
    };
  }

  // Add/remove cart actions.
  if (action.startsWith("add:")) {
    const product = getProduct(action.slice(4));
    if (!product || !product.active) {
      return renderCatalog(session, "That item is no longer available.");
    }
    const existing = session.cart.find((l) => l.productId === product.id);
    const desiredQty = (existing?.qty ?? 0) + 1;
    if (product.stock < desiredQty) {
      return {
        text:
          product.stock <= 0
            ? `*${product.name}* is currently out of stock.`
            : `Sorry, only *${product.stock}* left for *${product.name}*.`,
        buttons: [
          { id: "menu:catalog", label: c.btnCatalog },
          { id: "menu:cart", label: `${c.btnCart} (${cartCount(session)})` },
        ],
        session,
      };
    }
    if (existing) {
      existing.qty = desiredQty;
    } else {
      session.cart.push({ productId: product.id, qty: 1 });
    }
    return renderCart(session, `Added *${product.name}* to your cart.`);
  }

  if (action.startsWith("remove:")) {
    const productId = action.slice(7);
    const idx = session.cart.findIndex((l) => l.productId === productId);
    if (idx !== -1) {
      session.cart[idx].qty -= 1;
      if (session.cart[idx].qty <= 0) session.cart.splice(idx, 1);
    }
    return renderCart(session, "Updated cart.");
  }

  // FAQ tap.
  if (action.startsWith("faq:")) {
    const faq = listFaqs().find((f) => f.id === action.slice(4));
    if (faq) {
      return renderFaqMenu(session, `*${faq.question}*\n${faq.answer}`);
    }
  }

  // Checkout flow.
  if (action === "checkout:start") {
    if (session.cart.length === 0) return renderCart(session);
    session.draft = {};
    session.step = "checkout_fulfillment";
    return {
      text: c.askFulfillment,
      buttons: [
        { id: "fulfill:delivery", label: c.btnDelivery },
        { id: "fulfill:pickup", label: c.btnPickup },
        { id: "menu:cart", label: c.btnBackMenu },
      ],
      session,
    };
  }

  if (action === "checkout:cancel") {
    session.draft = {};
    return renderMainMenu(session, "Checkout cancelled. Your cart is saved.");
  }

  if (action === "fulfill:delivery") {
    session.draft.fulfillment = "delivery";
    session.step = "checkout_zone";
    return {
      text: c.askZone,
      listTitle: "Delivery areas & fees",
      listRows: listZones().map((z) => ({
        id: `zone:${z.id}`,
        title: z.name,
        description: `${formatLkr(z.feeLkr)} • ${z.etaText}`,
      })),
      buttons: [{ id: "checkout:cancel", label: c.btnCancel }],
      session,
    };
  }

  if (action === "fulfill:pickup") {
    session.draft.fulfillment = "pickup";
    session.draft.zoneId = undefined;
    session.draft.address = "Store pickup — Colombo 03";
    session.step = "checkout_name";
    return {
      text: c.askName,
      buttons: [{ id: "checkout:cancel", label: c.btnCancel }],
      session,
    };
  }

  if (action.startsWith("zone:")) {
    const zone = getZone(action.slice(5));
    if (!zone) {
      return { text: c.askZone, session };
    }
    session.draft.zoneId = zone.id;
    session.step = "checkout_name";
    return {
      text: `Area: *${zone.name}* (${formatLkr(zone.feeLkr)}).\n\n${c.askName}`,
      buttons: [{ id: "checkout:cancel", label: c.btnCancel }],
      session,
    };
  }

  if (session.step === "checkout_name" && text) {
    session.draft.customerName = text.slice(0, 80);
    session.step = "checkout_phone";
    return {
      text: c.askPhone,
      buttons: [{ id: "checkout:cancel", label: c.btnCancel }],
      session,
    };
  }

  if (session.step === "checkout_phone" && text) {
    const normalized = text.replace(/[\s-]/g, "");
    if (!SL_PHONE_RE.test(normalized)) {
      return {
        text: c.invalidPhone,
        buttons: [{ id: "checkout:cancel", label: c.btnCancel }],
        session,
      };
    }
    session.draft.customerPhone = normalized;
    if (session.draft.fulfillment === "pickup") {
      session.step = "checkout_payment";
      return {
        text: c.askPayment,
        buttons: [
          { id: "pay:cod", label: c.btnCod },
          { id: "pay:bank_transfer", label: c.btnBank },
          { id: "checkout:cancel", label: c.btnCancel },
        ],
        session,
      };
    }
    session.step = "checkout_address";
    return {
      text: c.askAddress,
      buttons: [{ id: "checkout:cancel", label: c.btnCancel }],
      session,
    };
  }

  if (session.step === "checkout_address" && text) {
    session.draft.address = text.slice(0, 200);
    session.step = "checkout_payment";
    return {
      text: c.askPayment,
      buttons: [
        { id: "pay:cod", label: c.btnCod },
        { id: "pay:bank_transfer", label: c.btnBank },
        { id: "checkout:cancel", label: c.btnCancel },
      ],
      session,
    };
  }

  if (action === "pay:cod") {
    session.draft.paymentMethod = "cod";
    session.draft.slipUrl = undefined;
    return renderCheckoutSummary(session);
  }

  if (action === "pay:bank_transfer") {
    session.draft.paymentMethod = "bank_transfer";
    session.step = "checkout_slip";
    return {
      text: [
        "*Bank Transfer Details*",
        `Bank: ${BANK_DETAILS.bank} (${BANK_DETAILS.branch})`,
        `Name: ${BANK_DETAILS.accountName}`,
        `Account: *${BANK_DETAILS.accountNumber}*`,
        "",
        c.askSlip,
      ].join("\n"),
      expectMedia: "slip",
      buttons: [
        { id: "slip:demo", label: "Upload Sample Slip" },
        { id: "checkout:cancel", label: c.btnCancel },
      ],
      session,
    };
  }

  if (session.step === "checkout_slip" && (action === "slip:demo" || input.mediaUrl)) {
    session.draft.slipUrl = input.mediaUrl || `demo-slip-${Date.now()}.jpg`;
    return renderCheckoutSummary(session);
  }

  if (action === "checkout:confirm") {
    const d = session.draft;
    if (!d.fulfillment || !d.customerName || !d.customerPhone || !d.paymentMethod) {
      return renderMainMenu(session, "Checkout session expired. Please try again.");
    }
    const result = placeOrder({
      customerName: d.customerName,
      customerPhone: d.customerPhone,
      fulfillment: d.fulfillment,
      zoneId: d.zoneId,
      address: d.address ?? "",
      paymentMethod: d.paymentMethod,
      slipUrl: d.slipUrl,
      language: session.language,
      notes: d.notes,
      cart: session.cart,
    });
    if (!result.ok) {
      return renderCart(session, `Could not place order: ${result.error}`);
    }

    const { order } = result;
    session.cart = [];
    session.draft = {};
    session.step = "idle";

    await notifyOwnerNewOrder(order);

    return {
      text: c.orderPlaced(
        order.code,
        formatLkr(order.totalLkr),
        order.paymentMethod === "bank_transfer",
      ),
      orderCreated: {
        code: order.code,
        totalLkr: order.totalLkr,
        status: order.status,
      },
      buttons: [
        { id: "menu:catalog", label: c.btnCatalog },
        { id: "menu:track", label: c.btnTrack },
        { id: "menu:home", label: c.btnBackMenu },
      ],
      session,
    };
  }

  // Order tracking (also allow direct KB-XXXX lookup from anywhere).
  if (session.step === "track_order" || /^kb-\d{3,}$/i.test(text)) {
    const code = text.toUpperCase();
    const order = findOrderByCode(code);
    if (!order) {
      return {
        text: c.trackNotFound(code),
        buttons: [{ id: "menu:home", label: c.btnBackMenu }],
        session,
      };
    }
    session.step = "idle";
    const statusLabel = order.status.replace(/_/g, " ").toUpperCase();
    const slipNote =
      order.paymentMethod === "bank_transfer"
        ? `\nPayment slip: ${order.slipApproved ? "Approved" : "Pending owner review"}`
        : "";
    return {
      text: [
        `*Order ${order.code}*`,
        `Status: *${statusLabel}*`,
        `Total: ${formatLkr(order.totalLkr)}`,
        `Customer: ${order.customerName}`,
        `${order.address}${slipNote}`,
      ].join("\n"),
      buttons: mainMenuButtons(session.language, cartCount(session)),
      session,
    };
  }

  // Free-text FAQ fallback (keyword match first, then optional Gemini Flash).
  if (text) {
    const kwMatch = matchFaqKeyword(text);
    if (kwMatch) {
      return renderFaqMenu(session, `*${kwMatch.question}*\n${kwMatch.answer}`);
    }
    const llmReply = await answerFaqWithLlm(text);
    if (llmReply) {
      return {
        text: llmReply,
        buttons: mainMenuButtons(session.language, cartCount(session)),
        session,
      };
    }
    return renderFaqMenu(session, c.faqFallback);
  }

  return renderMainMenu(session);
}
