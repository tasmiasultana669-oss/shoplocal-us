import { prisma } from "../src/db/prisma";
import { products } from "../src/data/products";

// One-time update: swaps the gray placeholder pictures on the 4 sample
// products for the real product images. Products you added yourself,
// or images you already changed in the admin panel, are left alone.
async function main() {
  let updated = 0;
  for (const product of products) {
    const result = await prisma.product.updateMany({
      where: { name: product.name, imageUrl: { startsWith: "https://placehold.co" } },
      data: { imageUrl: product.imageUrl },
    });
    updated += result.count;
  }
  console.log(`Updated ${updated} product image(s).`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
