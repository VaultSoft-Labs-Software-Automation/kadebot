import Link from "next/link";
import {
  MessageSquare,
  LayoutDashboard,
  PackageCheck,
  ReceiptText,
  Languages,
  ArrowRight,
} from "lucide-react";

const FEATURES = [
  {
    icon: MessageSquare,
    title: "Catalog & cart in WhatsApp",
    text: "Customers browse categories, check live stock, add items, and confirm orders without leaving WhatsApp.",
  },
  {
    icon: ReceiptText,
    title: "COD & bank transfer slips",
    text: "Flat delivery fees by Sri Lankan area, free store pickup, Cash on Delivery, or bank slip upload for owner approval.",
  },
  {
    icon: PackageCheck,
    title: "Stock that stays accurate",
    text: "Inventory decrements atomically on checkout and restores automatically if an owner cancels an order.",
  },
  {
    icon: Languages,
    title: "EN / සිංහල / தமிழ் ready",
    text: "Built-in language switcher plus keyword FAQ matching and optional Gemini Flash fallback for Singlish.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f6f7f5] text-[#161816]">
      <header className="border-b border-[#e2e6e0] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0d6f4e] text-sm font-bold text-white">
              K
            </span>
            <div>
              <span className="text-base font-semibold tracking-tight">KadeBot</span>
              <span className="ml-2 text-xs text-[#5f6860]">by VaultSoft Labs</span>
            </div>
          </div>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/demo" className="text-[#0d6f4e] hover:underline">
              Live Demo
            </Link>
            <Link
              href="/admin"
              className="rounded-lg border border-[#d4dad2] bg-white px-3 py-1.5 text-[#1f2620] hover:bg-[#f2f4f1]"
            >
              Owner Dashboard
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16">
        <section className="max-w-2xl">
          <p className="mb-3 inline-block rounded-full bg-[#e6f3ee] px-3 py-1 text-xs font-medium text-[#0d6f4e]">
            Live interactive demo — vaultsoftlabs.tech
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#121613] sm:text-5xl">
            Automated WhatsApp ordering for Sri Lankan shops
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4f5850]">
            Let customers browse your catalog, pick a delivery zone, upload bank
            transfer slips, and track orders straight on WhatsApp — while stock and
            order logs stay synced in one dashboard.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0d6f4e] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0a5a3f]"
            >
              Try WhatsApp Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-lg border border-[#ccd3ca] bg-white px-5 py-2.5 text-sm font-medium text-[#1b221c] hover:bg-[#f2f4f1]"
            >
              <LayoutDashboard className="h-4 w-4" />
              Open Owner Dashboard
            </Link>
          </div>
        </section>

        <section className="mt-16 grid gap-5 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-xl border border-[#e2e6e0] bg-white p-5"
            >
              <Icon className="h-5 w-5 text-[#0d6f4e]" />
              <h2 className="mt-3 text-base font-semibold">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#545d55]">{text}</p>
            </div>
          ))}
        </section>

        <section className="mt-12 rounded-xl border border-[#e2e6e0] bg-white p-5 text-sm text-[#4f5850]">
          <strong className="font-semibold text-[#161816]">How to test:</strong> Open the{" "}
          <Link href="/demo" className="text-[#0d6f4e] underline">
            WhatsApp Demo
          </Link>
          , place a COD or Bank Transfer order (sample shop: <em>Ceylon Bake House</em>),
          then switch to the{" "}
          <Link href="/admin" className="text-[#0d6f4e] underline">
            Owner Dashboard
          </Link>{" "}
          to see the order, approve the slip, check stock levels, or export CSV.
        </section>
      </main>
    </div>
  );
}
