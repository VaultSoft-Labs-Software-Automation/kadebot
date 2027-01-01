export type Language = "en" | "si" | "ta";

export type FulfillmentType = "delivery" | "pickup";

export type PaymentMethod = "cod" | "bank_transfer";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export interface Product {
  id: string;
  name: string;
  category: string;
  priceLkr: number;
  stock: number;
  unit: string;
  description: string;
  active: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feeLkr: number;
  etaText: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  priceLkr: number;
}

export interface Order {
  id: string;
  code: string;
  customerPhone: string;
  customerName: string;
  fulfillment: FulfillmentType;
  zoneId?: string;
  zoneName?: string;
  address: string;
  paymentMethod: PaymentMethod;
  slipUrl?: string;
  slipApproved?: boolean | null;
  items: OrderItem[];
  subtotalLkr: number;
  deliveryFeeLkr: number;
  totalLkr: number;
  status: OrderStatus;
  language: Language;
  notes: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export type BotStep =
  | "idle"
  | "catalog"
  | "cart"
  | "checkout_fulfillment"
  | "checkout_zone"
  | "checkout_name"
  | "checkout_phone"
  | "checkout_address"
  | "checkout_payment"
  | "checkout_slip"
  | "checkout_confirm"
  | "faq"
  | "track_order";

export interface BotSession {
  id: string;
  language: Language;
  step: BotStep;
  cart: CartItem[];
  selectedCategory?: string;
  draft: {
    fulfillment?: FulfillmentType;
    zoneId?: string;
    customerName?: string;
    customerPhone?: string;
    address?: string;
    paymentMethod?: PaymentMethod;
    slipUrl?: string;
    notes?: string;
  };
  updatedAt: number;
}

export interface QuickReply {
  id: string;
  label: string;
}

export interface ListRow {
  id: string;
  title: string;
  description?: string;
  badge?: string;
}

export interface BotResponse {
  text: string;
  buttons?: QuickReply[];
  listTitle?: string;
  listRows?: ListRow[];
  expectMedia?: "slip";
  orderCreated?: {
    code: string;
    totalLkr: number;
    status: OrderStatus;
  };
  session: BotSession;
}
