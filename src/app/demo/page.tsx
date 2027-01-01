"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutDashboard,
  Paperclip,
  RotateCcw,
  Send,
  ShoppingCart,
} from "lucide-react";
import { ChatMessageText } from "@/components/ChatMessageText";
import type { BotResponse, Language, ListRow, QuickReply } from "@/lib/types";

interface ChatBubble {
  id: string;
  sender: "bot" | "user";
  text: string;
  time: string;
  buttons?: QuickReply[];
  listTitle?: string;
  listRows?: ListRow[];
  expectMedia?: "slip";
  orderCreated?: { code: string; totalLkr: number; status: string };
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function DemoPage() {
  const [sessionId] = useState(() => `demo-${Math.random().toString(36).slice(2, 10)}`);
  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<Language>("en");
  const [cartQty, setCartQty] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  async function callBot(payload: {
    text?: string;
    actionId?: string;
    mediaUrl?: string;
    echoLabel?: string;
  }) {
    if (payload.echoLabel) {
      setMessages((prev) => [
        ...prev,
        {
          id: `u-${Date.now()}-${Math.random()}`,
          sender: "user",
          text: payload.echoLabel!,
          time: nowTime(),
        },
      ]);
    }

    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          text: payload.text,
          actionId: payload.actionId,
          mediaUrl: payload.mediaUrl,
        }),
      });
      const data = (await res.json()) as BotResponse;
      setLang(data.session.language);
      setCartQty(data.session.cart.reduce((s, item) => s + item.qty, 0));
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}-${Math.random()}`,
          sender: "bot",
          text: data.text,
          time: nowTime(),
          buttons: data.buttons,
          listTitle: data.listTitle,
          listRows: data.listRows,
          expectMedia: data.expectMedia,
          orderCreated: data.orderCreated,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    void callBot({ actionId: "menu:home" });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput("");
    void callBot({ text: trimmed, echoLabel: trimmed });
  }

  function handleReset() {
    setMessages([]);
    void callBot({ actionId: "session:reset" });
  }

  function handleLangSwitch(next: Language) {
    if (loading) return;
    void callBot({
      actionId: `lang:${next}`,
      echoLabel: next === "en" ? "English" : next === "si" ? "සිංහල" : "தமிழ்",
    });
  }

  const lastBot = [...messages].reverse().find((m) => m.sender === "bot");

  return (
    <div className="min-h-screen bg-[#eef1ec] px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#344036] hover:text-[#0d6f4e]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            {(["en", "si", "ta"] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLangSwitch(code)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  lang === code
                    ? "bg-[#0d6f4e] text-white"
                    : "bg-white text-[#414c42] border border-[#d4dad2] hover:bg-[#f4f6f3]"
                }`}
              >
                {code === "en" ? "EN" : code === "si" ? "සිං" : "த"}
              </button>
            ))}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-md border border-[#d4dad2] bg-white px-2.5 py-1 text-xs font-medium text-[#414c42] hover:bg-[#f4f6f3]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 rounded-md border border-[#d4dad2] bg-white px-2.5 py-1 text-xs font-medium text-[#0d6f4e] hover:bg-[#f4f6f3]"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Owner View
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#cfd6cd] bg-white shadow-sm">
          {/* WhatsApp-style header */}
          <div className="flex items-center justify-between bg-[#075e54] px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#128c7e] text-sm font-bold">
                CB
              </div>
              <div>
                <div className="text-sm font-semibold">Ceylon Bake House</div>
                <div className="text-[11px] text-[#cfe8e3]">
                  Official business simulator • KadeBot
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => callBot({ actionId: "menu:cart", echoLabel: "My Cart" })}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#128c7e] px-3 py-1 text-xs font-medium hover:bg-[#0f786c]"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {cartQty}
            </button>
          </div>

          {/* Chat body */}
          <div className="h-[540px] space-y-3 overflow-y-auto bg-[#ece5dd] px-4 py-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 shadow-sm ${
                    msg.sender === "user"
                      ? "bg-[#d9fdd3] text-[#111b21]"
                      : "bg-white text-[#111b21]"
                  }`}
                >
                  <ChatMessageText text={msg.text} />
                  <div className="mt-1 text-right text-[10px] text-[#667781]">
                    {msg.time}
                  </div>
                </div>

                {msg.sender === "bot" && msg.id === lastBot?.id && (
                  <div className="mt-2 max-w-[88%] space-y-2">
                    {msg.listRows && msg.listRows.length > 0 && (
                      <div className="overflow-hidden rounded-xl border border-[#d6dcd5] bg-white">
                        {msg.listTitle && (
                          <div className="border-b border-[#ecefed] bg-[#f7f9f7] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#566158]">
                            {msg.listTitle}
                          </div>
                        )}
                        <div className="divide-y divide-[#eef1ee]">
                          {msg.listRows.map((row) => (
                            <button
                              key={row.id}
                              type="button"
                              disabled={loading}
                              onClick={() =>
                                callBot({ actionId: row.id, echoLabel: row.title })
                              }
                              className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-[#f2f7f4] disabled:opacity-50"
                            >
                              <div>
                                <div className="text-[13px] font-medium text-[#151c16]">
                                  {row.title}
                                </div>
                                {row.description && (
                                  <div className="text-[11px] text-[#5d685f]">
                                    {row.description}
                                  </div>
                                )}
                              </div>
                              {row.badge && (
                                <span
                                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                    row.badge === "SOLD OUT"
                                      ? "bg-[#fee2e2] text-[#991b1b]"
                                      : "bg-[#fef3c7] text-[#92400e]"
                                  }`}
                                >
                                  {row.badge}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.buttons && msg.buttons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {msg.buttons.map((btn) => (
                          <button
                            key={btn.id}
                            type="button"
                            disabled={loading}
                            onClick={() =>
                              callBot({ actionId: btn.id, echoLabel: btn.label })
                            }
                            className="rounded-full border border-[#0d6f4e]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#075e54] shadow-sm hover:bg-[#e7f4ef] disabled:opacity-50"
                          >
                            {btn.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.orderCreated && (
                      <Link
                        href="/admin"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d6f4e] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0a5a3f]"
                      >
                        View {msg.orderCreated.code} in Owner Dashboard
                      </Link>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs italic text-[#5f6b64]">Typing…</div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#dde2dc] bg-[#f0f2f5] px-3 py-2.5"
          >
            <label
              title="Attach bank transfer slip"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#54656f] hover:bg-[#e2e6ea]"
            >
              <Paperclip className="h-4 w-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    void callBot({
                      mediaUrl: file.name,
                      echoLabel: `[Uploaded slip: ${file.name}]`,
                    });
                  }
                  e.target.value = "";
                }}
              />
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message (e.g. hi, delivery fee, KB-1001)…"
              className="flex-1 rounded-full border border-[#d6dbd6] bg-white px-4 py-2 text-sm outline-none focus:border-[#0d6f4e]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#075e54] text-white hover:bg-[#064c44] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>

        <p className="mt-3 text-center text-xs text-[#646e66]">
          Demo runs in-memory on this server. Connect Supabase + Meta WhatsApp Cloud API
          via <code>.env</code> for production.
        </p>
      </div>
    </div>
  );
}
