import {
  INITIAL_FAQS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_ZONES,
  ORDER_PREFIX,
  PICKUP_ADDRESS,
} from "./seed";
import { slugId } from "./format";
import type {
  BotSession,
  DeliveryZone,
  FaqItem,
  FulfillmentType,
  Language,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
} from "./types";

interface StoreState {
  products: Product[];
  zones: DeliveryZone[];
  faqs: FaqItem[];
  orders: Order[];
  sessions: Map<string, BotSession>;
  nextOrderNum: number;
}

const globalForStore = globalThis as unknown as { __kadebotStore?: StoreState };

function createInitialState(): StoreState {
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    zones: structuredClone(INITIAL_ZONES),
    faqs: structuredClone(INITIAL_FAQS),
    orders: structuredClone(INITIAL_ORDERS),
    sessions: new Map(),
    nextOrderNum: 1003,
  };
}

function getState(): StoreState {
  if (!globalForStore.__kadebotStore) {
    globalForStore.__kadebotStore = createInitialState();
  }
  return globalForStore.__kadebotStore;
}

export function resetDemoStore() {
  globalForStore.__kadebotStore = createInitialState();
}

export function listProducts(includeInactive = true): Product[] {
  const items = getState().products;
  return includeInactive ? items : items.filter((p) => p.active);
}

export function getProduct(id: string): Product | undefined {
  return getState().products.find((p) => p.id === id);
}

export function createProduct(input: Omit<Product, "id">): Product {
  const product: Product = {
    ...input,
    id: slugId("p", input.name),
  };
  getState().products.push(product);
  return product;
}

export function updateProduct(
  id: string,
  patch: Partial<Omit<Product, "id">>,
): Product | null {
  const item = getState().products.find((p) => p.id === id);
  if (!item) return null;
  if (patch.name !== undefined) item.name = patch.name;
  if (patch.category !== undefined) item.category = patch.category;
  if (patch.priceLkr !== undefined) item.priceLkr = Math.max(0, Math.round(patch.priceLkr));
  if (patch.stock !== undefined) item.stock = Math.max(0, Math.round(patch.stock));
  if (patch.unit !== undefined) item.unit = patch.unit;
  if (patch.description !== undefined) item.description = patch.description;
  if (patch.active !== undefined) item.active = patch.active;
  return item;
}

export function deleteProduct(id: string): boolean {
  const state = getState();
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  state.products.splice(idx, 1);
  return true;
}

export function listZones(): DeliveryZone[] {
  return getState().zones;
}

export function getZone(id: string): DeliveryZone | undefined {
  return getState().zones.find((z) => z.id === id);
}

export function listFaqs(): FaqItem[] {
  return getState().faqs;
}

export function createFaq(input: Omit<FaqItem, "id">): FaqItem {
  const faq: FaqItem = { ...input, id: slugId("f", input.question) };
  getState().faqs.push(faq);
  return faq;
}

export function deleteFaq(id: string): boolean {
  const state = getState();
  const idx = state.faqs.findIndex((f) => f.id === id);
  if (idx === -1) return false;
  state.faqs.splice(idx, 1);
  return true;
}

export function listOrders(): Order[] {
  return [...getState().orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function findOrderByCode(code: string): Order | undefined {
  const target = code.trim().toUpperCase();
  return getState().orders.find((o) => o.code.toUpperCase() === target);
}

export interface PlaceOrderInput {
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  zoneId?: string;
  address: string;
  paymentMethod: PaymentMethod;
  slipUrl?: string;
  language: Language;
  notes?: string;
  cart: { productId: string; qty: number }[];
}

export type PlaceOrderResult =
  | { ok: true; order: Order }
  | { ok: false; error: string };

export function placeOrder(input: PlaceOrderInput): PlaceOrderResult {
  const state = getState();
  if (input.cart.length === 0) {
    return { ok: false, error: "Cart is empty." };
  }

  // Validate stock across the whole cart before mutating anything.
  const resolved = [];
  for (const line of input.cart) {
    const product = state.products.find((p) => p.id === line.productId);
    if (!product || !product.active) {
      return { ok: false, error: "One of the items in your cart is unavailable." };
    }
    if (line.qty <= 0) continue;
    if (product.stock < line.qty) {
      return {
        ok: false,
        error: `Only ${product.stock} left for ${product.name}.`,
      };
    }
    resolved.push({ product, qty: line.qty });
  }

  if (resolved.length === 0) {
    return { ok: false, error: "Cart is empty." };
  }

  let zone: DeliveryZone | undefined;
  let deliveryFeeLkr = 0;
  if (input.fulfillment === "delivery") {
    zone = state.zones.find((z) => z.id === input.zoneId);
    if (!zone) {
      return { ok: false, error: "Invalid delivery area." };
    }
    deliveryFeeLkr = zone.feeLkr;
  }

  let subtotalLkr = 0;
  const items = resolved.map(({ product, qty }) => {
    product.stock -= qty;
    subtotalLkr += product.priceLkr * qty;
    return {
      productId: product.id,
      name: product.name,
      qty,
      priceLkr: product.priceLkr,
    };
  });

  const code = `${ORDER_PREFIX}-${state.nextOrderNum++}`;
  const order: Order = {
    id: `ord-${code.toLowerCase()}`,
    code,
    customerPhone: input.customerPhone,
    customerName: input.customerName,
    fulfillment: input.fulfillment,
    zoneId: zone?.id,
    zoneName: zone?.name,
    address: input.fulfillment === "pickup" ? `Store pickup — ${PICKUP_ADDRESS}` : input.address,
    paymentMethod: input.paymentMethod,
    slipUrl: input.slipUrl,
    slipApproved: input.paymentMethod === "bank_transfer" ? false : null,
    items,
    subtotalLkr,
    deliveryFeeLkr,
    totalLkr: subtotalLkr + deliveryFeeLkr,
    status: "pending",
    language: input.language,
    notes: input.notes ?? "",
    createdAt: new Date().toISOString(),
  };

  state.orders.unshift(order);
  return { ok: true, order };
}

export function updateOrder(
  id: string,
  patch: { status?: OrderStatus; slipApproved?: boolean | null },
): Order | null {
  const state = getState();
  const order = state.orders.find((o) => o.id === id);
  if (!order) return null;

  const prevStatus = order.status;
  if (patch.status && patch.status !== prevStatus) {
    // Restore stock when cancelling a non-cancelled order.
    if (patch.status === "cancelled" && prevStatus !== "cancelled") {
      for (const item of order.items) {
        const product = state.products.find((p) => p.id === item.productId);
        if (product) product.stock += item.qty;
      }
    }
    // Re-deduct if owner re-opens a cancelled order.
    if (prevStatus === "cancelled" && patch.status !== "cancelled") {
      for (const item of order.items) {
        const product = state.products.find((p) => p.id === item.productId);
        if (product) product.stock = Math.max(0, product.stock - item.qty);
      }
    }
    order.status = patch.status;
  }

  if (patch.slipApproved !== undefined) {
    order.slipApproved = patch.slipApproved;
    if (patch.slipApproved === true && order.status === "pending") {
      order.status = "confirmed";
    }
  }

  return order;
}

export function getOrCreateSession(sessionId: string): BotSession {
  const state = getState();
  const existing = state.sessions.get(sessionId);
  if (existing) return existing;

  const session: BotSession = {
    id: sessionId,
    language: "en",
    step: "idle",
    cart: [],
    draft: {},
    updatedAt: Date.now(),
  };
  state.sessions.set(sessionId, session);
  return session;
}

export function resetSession(sessionId: string, language?: Language): BotSession {
  const state = getState();
  const prevLang = language ?? state.sessions.get(sessionId)?.language ?? "en";
  const session: BotSession = {
    id: sessionId,
    language: prevLang,
    step: "idle",
    cart: [],
    draft: {},
    updatedAt: Date.now(),
  };
  state.sessions.set(sessionId, session);
  return session;
}
