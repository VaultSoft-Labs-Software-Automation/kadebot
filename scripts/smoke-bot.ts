import assert from "node:assert/strict";
import { handleIncomingMessage } from "../src/lib/bot/engine";
import { getProduct, resetDemoStore, updateOrder } from "../src/lib/store";

async function run() {
  resetDemoStore();
  const sid = "smoke-1";

  // 1. Greeting
  const home = await handleIncomingMessage({ sessionId: sid, text: "hi" });
  assert.ok(home.buttons && home.buttons.length >= 4);

  // 2. Out-of-stock guard (Pol Toffee Box starts at 0)
  const soldOut = await handleIncomingMessage({ sessionId: sid, actionId: "add:p-pol-toffee" });
  assert.match(soldOut.text, /out of stock/i);

  // 3. Add item and complete COD checkout
  const rotiBefore = getProduct("p-chicken-roti")!.stock;
  await handleIncomingMessage({ sessionId: sid, actionId: "add:p-chicken-roti" });
  await handleIncomingMessage({ sessionId: sid, actionId: "add:p-chicken-roti" });
  await handleIncomingMessage({ sessionId: sid, actionId: "checkout:start" });
  await handleIncomingMessage({ sessionId: sid, actionId: "fulfill:delivery" });
  await handleIncomingMessage({ sessionId: sid, actionId: "zone:z-colombo" });
  await handleIncomingMessage({ sessionId: sid, text: "Kasun Silva" });
  const badPhone = await handleIncomingMessage({ sessionId: sid, text: "123" });
  assert.match(badPhone.text, /valid/i);
  await handleIncomingMessage({ sessionId: sid, text: "0775551234" });
  await handleIncomingMessage({ sessionId: sid, text: "12 Flower Rd, Colombo 07" });
  const summary = await handleIncomingMessage({ sessionId: sid, actionId: "pay:cod" });
  assert.match(summary.text, /710/); // 2 * 180 + 350

  const placed = await handleIncomingMessage({ sessionId: sid, actionId: "checkout:confirm" });
  assert.ok(placed.orderCreated);
  assert.equal(getProduct("p-chicken-roti")!.stock, rotiBefore - 2);

  // 4. Track order
  const tracked = await handleIncomingMessage({
    sessionId: sid,
    text: placed.orderCreated.code,
  });
  assert.match(tracked.text, /PENDING/);

  // 5. Cancel restores stock
  const orderId = `ord-${placed.orderCreated.code.toLowerCase()}`;
  updateOrder(orderId, { status: "cancelled" });
  assert.equal(getProduct("p-chicken-roti")!.stock, rotiBefore);

  // 6. Bank transfer + slip upload
  await handleIncomingMessage({ sessionId: sid, actionId: "add:p-iced-coffee" });
  await handleIncomingMessage({ sessionId: sid, actionId: "checkout:start" });
  await handleIncomingMessage({ sessionId: sid, actionId: "fulfill:pickup" });
  await handleIncomingMessage({ sessionId: sid, text: "Amaya" });
  await handleIncomingMessage({ sessionId: sid, text: "0712223344" });
  const bankPrompt = await handleIncomingMessage({
    sessionId: sid,
    actionId: "pay:bank_transfer",
  });
  assert.equal(bankPrompt.expectMedia, "slip");
  await handleIncomingMessage({ sessionId: sid, actionId: "slip:demo" });
  const bankPlaced = await handleIncomingMessage({
    sessionId: sid,
    actionId: "checkout:confirm",
  });
  assert.ok(bankPlaced.orderCreated);
  assert.match(bankPlaced.text, /approval/i);

  // 7. FAQ keyword + Sinhala switch
  const faq = await handleIncomingMessage({ sessionId: sid, text: "delivery fee gana?" });
  assert.match(faq.text, /Colombo/i);
  const si = await handleIncomingMessage({ sessionId: sid, actionId: "lang:si" });
  assert.equal(si.session.language, "si");

  console.log("smoke-bot passed");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
