"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  MessageSquare,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { formatLkr } from "@/lib/format";
import type { DeliveryZone, FaqItem, Order, OrderStatus, Product } from "@/lib/types";

type Tab = "orders" | "catalog" | "faqs" | "settings";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "completed",
  "cancelled",
];

interface MetaInfo {
  shopName: string;
  bankDetails: {
    bank: string;
    branch: string;
    accountName: string;
    accountNumber: string;
  };
  zones: DeliveryZone[];
  integrations: {
    postgres: boolean;
    whatsappCloud: boolean;
    webhookSignature: boolean;
    telegramAlerts: boolean;
    geminiFallback: boolean;
  };
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [meta, setMeta] = useState<MetaInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "Short Eats",
    priceLkr: "",
    stock: "",
    unit: "each",
    description: "",
  });

  const [newFaq, setNewFaq] = useState({
    question: "",
    answer: "",
    keywords: "",
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [ordRes, prodRes, faqRes, metaRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/products"),
        fetch("/api/faqs"),
        fetch("/api/meta"),
      ]);
      const ordData = await ordRes.json();
      const prodData = await prodRes.json();
      const faqData = await faqRes.json();
      const metaData = await metaRes.json();
      setOrders(ordData.orders ?? []);
      setProducts(prodData.products ?? []);
      setFaqs(faqData.faqs ?? []);
      setMeta(metaData);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAll();
  }, []);

  async function handleOrderUpdate(
    id: string,
    patch: { status?: OrderStatus; slipApproved?: boolean },
  ) {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await loadAll();
    }
  }

  async function handleStockChange(product: Product, delta: number) {
    const nextStock = Math.max(0, product.stock + delta);
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    await loadAll();
  }

  async function handleToggleActive(product: Product) {
    await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !product.active }),
    });
    await loadAll();
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newProduct.name.trim(),
        category: newProduct.category.trim() || "General",
        priceLkr: Number(newProduct.priceLkr) || 0,
        stock: Number(newProduct.stock) || 0,
        unit: newProduct.unit.trim() || "each",
        description: newProduct.description.trim(),
        active: true,
      }),
    });
    if (res.ok) {
      setNewProduct({
        name: "",
        category: "Short Eats",
        priceLkr: "",
        stock: "",
        unit: "each",
        description: "",
      });
      await loadAll();
    }
  }

  async function handleDeleteProduct(id: string) {
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    await loadAll();
  }

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
    const keywords = newFaq.keywords
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);
    const res = await fetch("/api/faqs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: newFaq.question.trim(),
        answer: newFaq.answer.trim(),
        keywords,
      }),
    });
    if (res.ok) {
      setNewFaq({ question: "", answer: "", keywords: "" });
      await loadAll();
    }
  }

  async function handleDeleteFaq(id: string) {
    await fetch(`/api/faqs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await loadAll();
  }

  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const totalRevenue = activeOrders.reduce((s, o) => s + o.totalLkr, 0);
  const pendingSlips = orders.filter(
    (o) => o.paymentMethod === "bank_transfer" && o.slipApproved === false,
  ).length;
  const lowStockCount = products.filter((p) => p.active && p.stock <= 5).length;

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-[#161816]">
      <header className="border-b border-[#e2e6e0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-[#4f5850] hover:text-[#0d6f4e]"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
            <div>
              <h1 className="text-lg font-semibold">Owner Dashboard</h1>
              <p className="text-xs text-[#616b62]">
                {meta?.shopName ?? "Ceylon Bake House"} • KadeBot
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAll()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4dad2] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f2f4f1]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <a
              href="/api/orders/export"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4dad2] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f2f4f1]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
            <Link
              href="/demo"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d6f4e] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0a5a3f]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Open Demo Chat
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#e2e6e0] bg-white p-4">
            <div className="text-xs text-[#616b62]">Total Orders</div>
            <div className="mt-1 text-2xl font-bold">{orders.length}</div>
          </div>
          <div className="rounded-xl border border-[#e2e6e0] bg-white p-4">
            <div className="text-xs text-[#616b62]">Revenue (excl. cancelled)</div>
            <div className="mt-1 text-2xl font-bold">{formatLkr(totalRevenue)}</div>
          </div>
          <div className="rounded-xl border border-[#e2e6e0] bg-white p-4">
            <div className="text-xs text-[#616b62]">Pending Bank Slips</div>
            <div className="mt-1 text-2xl font-bold text-[#b45309]">{pendingSlips}</div>
          </div>
          <div className="rounded-xl border border-[#e2e6e0] bg-white p-4">
            <div className="text-xs text-[#616b62]">Low Stock Items (&le;5)</div>
            <div className="mt-1 text-2xl font-bold text-[#991b1b]">{lowStockCount}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-2 border-b border-[#dde2dc]">
          {(
            [
              ["orders", "Orders"],
              ["catalog", "Catalog & Stock"],
              ["faqs", "FAQs"],
              ["settings", "Settings & Webhook"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium ${
                tab === id
                  ? "border-[#0d6f4e] text-[#0d6f4e]"
                  : "border-transparent text-[#586259] hover:text-[#161816]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading && orders.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#616b62]">Loading…</div>
        ) : null}

        {tab === "orders" && (
          <div className="mt-5 overflow-x-auto rounded-xl border border-[#e2e6e0] bg-white">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#e8ece7] bg-[#f8f9f7] text-xs uppercase text-[#5e685f]">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1ed]">
                {orders.map((order) => (
                  <tr key={order.id} className="align-top">
                    <td className="px-4 py-3">
                      <div className="font-semibold">{order.code}</div>
                      <div className="text-xs text-[#667067]">
                        {new Date(order.createdAt).toLocaleString()}
                      </div>
                      <div className="mt-1 inline-block rounded bg-[#f0f3ef] px-1.5 py-0.5 text-[10px] uppercase text-[#4d574e]">
                        {order.language}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-xs text-[#5d675e]">{order.customerPhone}</div>
                      <div className="mt-0.5 max-w-[200px] text-xs text-[#6b756c]">
                        {order.address}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#3a433b]">
                      {order.items.map((item) => (
                        <div key={item.productId}>
                          {item.name} × {item.qty}
                        </div>
                      ))}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{formatLkr(order.totalLkr)}</div>
                      <div className="text-xs text-[#6b756c]">
                        {order.deliveryFeeLkr > 0
                          ? `Incl. ${formatLkr(order.deliveryFeeLkr)} delivery`
                          : "Pickup"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-medium">
                        {order.paymentMethod === "bank_transfer"
                          ? "Bank Transfer"
                          : "Cash on Delivery"}
                      </div>
                      {order.paymentMethod === "bank_transfer" && (
                        <div className="mt-1 space-y-1">
                          <div className="text-[#5d675e]">{order.slipUrl}</div>
                          {order.slipApproved ? (
                            <span className="inline-flex items-center gap-1 rounded bg-[#e6f3ee] px-1.5 py-0.5 text-[11px] font-medium text-[#0d6f4e]">
                              <CheckCircle2 className="h-3 w-3" />
                              Slip approved
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                handleOrderUpdate(order.id, { slipApproved: true })
                              }
                              className="rounded bg-[#0d6f4e] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#0a5a3f]"
                            >
                              Approve Slip
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderUpdate(order.id, {
                            status: e.target.value as OrderStatus,
                          })
                        }
                        className="rounded-md border border-[#cdd4cb] bg-white px-2 py-1 text-xs font-medium"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "catalog" && (
          <div className="mt-5 space-y-6">
            <form
              onSubmit={handleAddProduct}
              className="grid gap-3 rounded-xl border border-[#e2e6e0] bg-white p-4 sm:grid-cols-6"
            >
              <input
                required
                placeholder="Product name"
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, name: e.target.value }))
                }
                className="rounded-md border border-[#d4dad2] px-3 py-2 text-sm sm:col-span-2"
              />
              <input
                placeholder="Category"
                value={newProduct.category}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, category: e.target.value }))
                }
                className="rounded-md border border-[#d4dad2] px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Price (LKR)"
                value={newProduct.priceLkr}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, priceLkr: e.target.value }))
                }
                className="rounded-md border border-[#d4dad2] px-3 py-2 text-sm"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Stock"
                value={newProduct.stock}
                onChange={(e) =>
                  setNewProduct((p) => ({ ...p, stock: e.target.value }))
                }
                className="rounded-md border border-[#d4dad2] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0d6f4e] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a5a3f]"
              >
                Add Item
              </button>
            </form>

            <div className="overflow-x-auto rounded-xl border border-[#e2e6e0] bg-white">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#e8ece7] bg-[#f8f9f7] text-xs uppercase text-[#5e685f]">
                  <tr>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Visible</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef1ed]">
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium">{product.name}</div>
                        <div className="text-xs text-[#667067]">per {product.unit}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#4f5850]">
                        {product.category}
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {formatLkr(product.priceLkr)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStockChange(product, -1)}
                            className="rounded border border-[#d4dad2] p-1 hover:bg-[#f2f4f1]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            className={`min-w-[2.5rem] text-center font-semibold ${
                              product.stock === 0
                                ? "text-[#991b1b]"
                                : product.stock <= 5
                                  ? "text-[#b45309]"
                                  : ""
                            }`}
                          >
                            {product.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleStockChange(product, 1)}
                            className="rounded border border-[#d4dad2] p-1 hover:bg-[#f2f4f1]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(product)}
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            product.active
                              ? "bg-[#e6f3ee] text-[#0d6f4e]"
                              : "bg-[#f0f1ef] text-[#687169]"
                          }`}
                        >
                          {product.active ? "Active" : "Hidden"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-[#991b1b] hover:opacity-75"
                          title="Delete item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "faqs" && (
          <div className="mt-5 space-y-5">
            <form
              onSubmit={handleAddFaq}
              className="space-y-3 rounded-xl border border-[#e2e6e0] bg-white p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Question (e.g. Do you deliver on Sundays?)"
                  value={newFaq.question}
                  onChange={(e) =>
                    setNewFaq((f) => ({ ...f, question: e.target.value }))
                  }
                  className="rounded-md border border-[#d4dad2] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Keywords (comma separated: sunday, weekend)"
                  value={newFaq.keywords}
                  onChange={(e) =>
                    setNewFaq((f) => ({ ...f, keywords: e.target.value }))
                  }
                  className="rounded-md border border-[#d4dad2] px-3 py-2 text-sm"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Answer shown on WhatsApp"
                value={newFaq.answer}
                onChange={(e) => setNewFaq((f) => ({ ...f, answer: e.target.value }))}
                className="w-full rounded-md border border-[#d4dad2] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-md bg-[#0d6f4e] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a5a3f]"
              >
                Add FAQ
              </button>
            </form>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-[#e2e6e0] bg-white p-4"
                >
                  <div>
                    <div className="font-semibold">{faq.question}</div>
                    <p className="mt-1 text-sm text-[#4f5850]">{faq.answer}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {faq.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="rounded bg-[#f0f3ef] px-2 py-0.5 text-[11px] text-[#556056]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteFaq(faq.id)}
                    className="text-[#991b1b] hover:opacity-75"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "settings" && meta && (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-[#e2e6e0] bg-white p-5">
              <h2 className="font-semibold">Delivery Zones</h2>
              <div className="mt-3 divide-y divide-[#eef1ed] text-sm">
                {meta.zones.map((z) => (
                  <div key={z.id} className="flex items-center justify-between py-2">
                    <div>
                      <div className="font-medium">{z.name}</div>
                      <div className="text-xs text-[#667067]">{z.etaText}</div>
                    </div>
                    <span className="font-semibold">{formatLkr(z.feeLkr)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-xl border border-[#e2e6e0] bg-white p-5 text-sm">
                <h2 className="font-semibold">Bank Transfer Account</h2>
                <dl className="mt-3 space-y-1.5 text-[#414a42]">
                  <div>Bank: {meta.bankDetails.bank}</div>
                  <div>Branch: {meta.bankDetails.branch}</div>
                  <div>Account Name: {meta.bankDetails.accountName}</div>
                  <div>
                    Account No:{" "}
                    <span className="font-mono font-semibold">
                      {meta.bankDetails.accountNumber}
                    </span>
                  </div>
                </dl>
              </div>

              <div className="rounded-xl border border-[#e2e6e0] bg-white p-5 text-sm">
                <h2 className="font-semibold">Webhook & Integrations</h2>
                <p className="mt-2 rounded bg-[#f4f6f3] px-3 py-2 font-mono text-xs">
                  POST /api/webhook/whatsapp
                </p>
                <ul className="mt-3 space-y-2">
                  {[
                    ["Postgres (DATABASE_URL)", meta.integrations.postgres],
                    ["Meta WhatsApp Cloud API", meta.integrations.whatsappCloud],
                    ["Webhook Signature (HMAC)", meta.integrations.webhookSignature],
                    ["Telegram Owner Alerts", meta.integrations.telegramAlerts],
                    ["Gemini Flash FAQ Fallback", meta.integrations.geminiFallback],
                  ].map(([label, enabled]) => (
                    <li
                      key={label as string}
                      className="flex items-center justify-between text-xs"
                    >
                      <span>{label}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-medium ${
                          enabled
                            ? "bg-[#e6f3ee] text-[#0d6f4e]"
                            : "bg-[#f2f3f1] text-[#667067]"
                        }`}
                      >
                        {enabled ? "Connected" : "Demo / Not set"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
