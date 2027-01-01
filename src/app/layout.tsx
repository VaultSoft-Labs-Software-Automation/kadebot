import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KadeBot — WhatsApp Ordering Demo | VaultSoft Labs",
  description:
    "Automated WhatsApp ordering system for Sri Lankan small businesses. Live catalog, stock tracking, COD and bank transfer slips, order dashboard.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
