import { SHOP_CONFIG } from "../../config/shop.config";
import { getDb } from "./index";
import { deliveryZones, faqs, products } from "./schema";

async function main() {
  const db = getDb();
  if (!db) {
    console.error("DATABASE_URL is not set. Add it to .env.local before seeding.");
    process.exit(1);
  }

  for (const product of SHOP_CONFIG.initialProducts) {
    await db.insert(products).values(product).onConflictDoNothing();
  }
  for (const zone of SHOP_CONFIG.initialZones) {
    await db.insert(deliveryZones).values(zone).onConflictDoNothing();
  }
  for (const faq of SHOP_CONFIG.initialFaqs) {
    await db.insert(faqs).values(faq).onConflictDoNothing();
  }

  console.log(`Seeded ${SHOP_CONFIG.shopName} into Postgres.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
