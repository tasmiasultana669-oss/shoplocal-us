import { prisma } from "../src/db/prisma";
import { products } from "../src/data/products";

async function main() {
  // Empty the table and restart ids at 1, so you can run the seed again safely
  await prisma.$executeRaw`TRUNCATE TABLE "Product" RESTART IDENTITY`;

  await prisma.product.createMany({
    data: products.map(({ id, ...product }) => product),
  });

  const count = await prisma.product.count();
  console.log(`Seeded ${count} products`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
