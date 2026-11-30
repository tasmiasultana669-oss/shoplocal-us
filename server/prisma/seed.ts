import { prisma } from "../src/db/prisma";
import { products } from "../src/data/products";

// Adds the sample products only if the store has none yet.
// It never deletes anything, because orders point to products.
async function main() {
  const existing = await prisma.product.count();
  if (existing > 0) {
    console.log(`Store already has ${existing} products, so nothing was added.`);
    return;
  }

  await prisma.product.createMany({
    data: products.map(({ id, ...product }) => product),
  });
  console.log(`Seeded ${await prisma.product.count()} products`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
