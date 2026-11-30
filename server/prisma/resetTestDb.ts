import { prisma } from "../src/db/prisma";
import { products } from "../src/data/products";
import { hashPassword } from "../src/utils/auth";

// Wipes the TEST database and fills it with known data, so every
// end-to-end test run starts from the same state.
// Safety check: refuses to run unless the database name contains "test",
// so it can never wipe your real store.
export const TEST_ADMIN = { email: "admin@shoplocal.test", password: "AdminPass123", name: "Test Admin" };

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  const dbName = url.split("?")[0]?.split("/").pop() ?? "";
  if (!dbName.includes("test")) {
    console.error(`Refusing to reset "${dbName || "unknown"}": the database name must contain "test".`);
    process.exit(1);
  }

  await prisma.$executeRaw`TRUNCATE TABLE "OrderItem", "Order", "User", "Product" RESTART IDENTITY CASCADE`;
  await prisma.product.createMany({ data: products.map(({ id, ...product }) => product) });
  await prisma.user.create({
    data: {
      name: TEST_ADMIN.name,
      email: TEST_ADMIN.email,
      passwordHash: await hashPassword(TEST_ADMIN.password),
      role: "ADMIN",
    },
  });
  console.log(`Test database "${dbName}" reset: ${products.length} products, 1 admin.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
