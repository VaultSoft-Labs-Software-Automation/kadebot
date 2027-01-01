import { SHOP_CONFIG } from "../../config/shop.config";
import type { Order } from "./types";

export const SHOP_NAME = SHOP_CONFIG.shopName;
export const BANK_DETAILS = SHOP_CONFIG.bankDetails;
export const ORDER_PREFIX = SHOP_CONFIG.orderPrefix;
export const PICKUP_ADDRESS = SHOP_CONFIG.pickupAddress;

export const INITIAL_PRODUCTS = SHOP_CONFIG.initialProducts;
export const INITIAL_ZONES = SHOP_CONFIG.initialZones;
export const INITIAL_FAQS = SHOP_CONFIG.initialFaqs;

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1001",
    code: `${ORDER_PREFIX}-1001`,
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
    code: `${ORDER_PREFIX}-1002`,
    customerPhone: "0719876543",
    customerName: "Dilani Jayawardena",
    fulfillment: "delivery",
    zoneId: "z-nugegoda",
    zoneName: "Nugegoda / Maharagama",
    address: "74 High Level Road, Nugegoda",
    paymentMethod: "bank_transfer",
    slipUrl: `slip-${ORDER_PREFIX}-1002-commercial-bank.jpg`,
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
