import { Router } from "express";
import { prisma } from "../db/prisma";
import { buildProductQuery } from "../utils/productQuery";

export const productsRouter = Router();

// GET /api/products?q=mug&category=Kitchen&minPrice=10&maxPrice=30&sort=price-asc
productsRouter.get("/", async (req, res) => {
  try {
    const { where, orderBy } = buildProductQuery(req.query);
    const products = await prisma.product.findMany({
      where: { ...where, isActive: true }, // archived products are hidden from shoppers
      orderBy,
    });
    res.json(products);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load products" });
  }
});

// GET /api/products/categories -> ["Home", "Kitchen"]
productsRouter.get("/categories", async (_req, res) => {
  try {
    const rows = await prisma.product.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ["category"],
      orderBy: { category: "asc" },
    });
    res.json(rows.map((row) => row.category));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load categories" });
  }
});

// GET /api/products/3
productsRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  try {
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product || !product.isActive) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to load product" });
  }
});
