import type { DeliveryZone, FaqItem, Order, Product } from "./types";

export const SHOP_NAME = process.env.NEXT_PUBLIC_SHOP_NAME || "Ceylon Bake House";

export const BANK_DETAILS = {
  bank: "Commercial Bank of Ceylon",
  branch: "Kollupitiya",
  accountName: "Ceylon Bake House (Pvt) Ltd",
  accountNumber: "8012345678",
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "p-chicken-roti",
    name: "Spicy Chicken Roti",
    category: "Short Eats",
    priceLkr: 180,
    stock: 25,
    unit: "each",
    description: "Flaky triangle roti stuffed with devilled chicken and onion.",
    active: true,
  },
  {
    id: "p-fish-cutlet",
    name: "Fish Cutlet Pack (6 pcs)",
    category: "Short Eats",
    priceLkr: 650,
    stock: 14,
    unit: "pack",
    description: "Crispy mackerel cutlets with Ceylon pepper and potato.",
    active: true,
  },
  {
    id: "p-egg-pastry",
    name: "Baked Egg Pastry",
    category: "Short Eats",
    priceLkr: 160,
    stock: 3,
    unit: "each",
    description: "Golden puff pastry with spiced egg filling.",
    active: true,
  },
  {
    id: "p-ribbon-cake",
    name: "Ribbon Cake (500g)",
    category: "Cakes",
    priceLkr: 1950,
    stock: 6,
    unit: "cake",
    description: "Three-layer Sri Lankan butter ribbon cake with icing.",
    active: true,
  },
  {
    id: "p-chocolate-cake",
    name: "Rich Chocolate Gateau",
    category: "Cakes",
    priceLkr: 2800,
    stock: 4,
    unit: "cake",
    description: "Moist dark cocoa sponge with ganache frosting.",
    active: true,
  },
  {
    id: "p-pol-toffee",
    name: "Pol Toffee Box",
    category: "Sweets",
    priceLkr: 850,
    stock: 0,
    unit: "box",
    description: "Traditional coconut milk toffee, 12 pieces.",
    active: true,
  },
  {
    id: "p-iced-coffee",
    name: "Bottled Iced Coffee",
    category: "Drinks",
    priceLkr: 450,
    stock: 18,
    unit: "bottle",
    description: "Chilled 300ml Sri Lankan roast with condensed milk.",
    active: true,
  },
];

export const INITIAL_ZONES: DeliveryZone[] = [
  { id: "z-colombo", name: "Colombo 01–15", feeLkr: 350, etaText: "45–90 mins" },
  { id: "z-dehiwala", name: "Dehiwala / Mount Lavinia", feeLkr: 400, etaText: "60–90 mins" },
  { id: "z-nugegoda", name: "Nugegoda / Maharagama", feeLkr: 450, etaText: "60–120 mins" },
  { id: "z-gampaha", name: "Wattala / Negombo / Gampaha", feeLkr: 600, etaText: "Next day" },
  { id: "z-kandy", name: "Kandy City", feeLkr: 750, etaText: "Next day courier" },
  { id: "z-galle", name: "Galle / Matara", feeLkr: 750, etaText: "Next day courier" },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: "f-hours",
    question: "Opening hours",
    answer: "Open daily from 8:00 AM to 8:30 PM. Same-day delivery cutoff is 5:00 PM.",
    keywords: ["open", "hours", "time", "close", "when", "welawa", "arinnada"],
  },
  {
    id: "f-delivery",
    question: "Delivery fees & areas",
    answer:
      "Colombo 01–15: Rs. 350. Dehiwala/Mt Lavinia: Rs. 400. Nugegoda/Maharagama: Rs. 450. Outstation (Gampaha/Kandy/Galle): Rs. 600–750. Pickup from Kollupitiya is free.",
    keywords: ["delivery", "fee", "charge", "shipping", "area", "district", "courier", "gana"],
  },
  {
    id: "f-payment",
    question: "Payment methods",
    answer:
      "We accept Cash on Delivery (COD) and Bank Transfer (Commercial Bank). For bank transfers, upload the slip right here on WhatsApp.",
    keywords: ["pay", "payment", "cod", "cash", "bank", "transfer", "slip", "card", "salli"],
  },
  {
    id: "f-location",
    question: "Shop location",
    answer: "No. 42, Galle Road, Colombo 03 (opposite Liberty Plaza junction).",
    keywords: ["location", "address", "where", "map", "pickup", "shop", "koheda"],
  },
  {
    id: "f-refund",
    question: "Returns & freshness",
    answer:
      "All items are baked fresh daily. If anything arrives damaged or incorrect, message us within 2 hours with a photo for a replacement or refund.",
    keywords: ["return", "refund", "damaged", "exchange", "fresh", "policy"],
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1001",
    code: "KB-1001",
    customerPhone: "0771234567",
    customerName: "Nimal Perera",
    fulfillment: "delivery",
    zoneId: "z-colombo",
    zoneName: "Colombo 01–15",
    address: "18 Ward Place, Colombo 07",
    paymentMethod: "cod",
    slipApproved: null,
    items: [
      { productId: "p-chicken-roti", name: "Spicy Chicken Roti", qty: 5, priceLkr: 180 },
      { productId: "p-iced-coffee", name: "Bottled Iced Coffee", qty: 2, priceLkr: 450 },
    ],
    subtotalLkr: 1800,
    deliveryFeeLkr: 350,
    totalLkr: 2150,
    status: "confirmed",
    language: "en",
    notes: "Call on arrival",
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: "ord-1002",
    code: "KB-1002",
    customerPhone: "0719876543",
    customerName: "Dilani Jayawardena",
    fulfillment: "delivery",
    zoneId: "z-nugegoda",
    zoneName: "Nugegoda / Maharagama",
    address: "74 High Level Road, Nugegoda",
    paymentMethod: "bank_transfer",
    slipUrl: "slip-KB-1002-commercial-bank.jpg",
    slipApproved: false,
    items: [
      { productId: "p-ribbon-cake", name: "Ribbon Cake (500g)", qty: 1, priceLkr: 1950 },
      { productId: "p-fish-cutlet", name: "Fish Cutlet Pack (6 pcs)", qty: 1, priceLkr: 650 },
    ],
    subtotalLkr: 2600,
    deliveryFeeLkr: 450,
    totalLkr: 3050,
    status: "pending",
    language: "si",
    notes: "",
    createdAt: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
  },
];
