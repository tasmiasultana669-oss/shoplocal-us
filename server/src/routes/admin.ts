import { Router } from "express";
import { prisma } from "../db/prisma";
import { requireAdmin } from "../middleware/requireAdmin";
import { allowedNextStatuses, canChangeStatus, type OrderStatus } from "../utils/orderStatus";
import { parseProductInput } from "../utils/productInput";

export const adminRouter = Router();
adminRouter.use(requireAdmin); // every route below is admin-only

const LOW_STOCK = 5;

function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/admin/stats -> numbers for the dashboard
adminRouter.get("/stats", async (_req, res) => {
  try {
    const [revenue, paidOrders, toShip, lowStock] = await Promise.all([
      prisma.order.aggregate({
        _sum: { totalCents: true },
        where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      }),
      prisma.order.count({ where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } }),
      prisma.order.count({ where: { status: "PAID" } }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: LOW_STOCK } },
        orderBy: { stock: "asc" },
        select: { id: true, name: true, stock: true },
      }),
    ]);
    res.json({
      revenueCents: revenue._sum.totalCents ?? 0,
      paidOrders,
      ordersToShip: toShip,
      lowStock,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load stats" });
  }
});

// ---------- Products ----------

// GET /api/admin/products -> every product, including archived ones
adminRouter.get("/products", async (_req, res) => {
  try {
    res.json(await prisma.product.findMany({ orderBy: { id: "asc" } }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load products" });
  }
});

// GET /api/admin/products/3
adminRouter.get("/products/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

// POST /api/admin/products  { name, category, price, stock, imageUrl }
adminRouter.post("/products", async (req, res) => {
  const parsed = parseProductInput(req.body ?? {});
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.errors[0], errors: parsed.errors });
    return;
  }
  try {
    res.status(201).json(await prisma.product.create({ data: parsed.data }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create product" });
  }
});

// PUT /api/admin/products/3  { name, category, price, stock, imageUrl }
adminRouter.put("/products/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }
  const parsed = parseProductInput(req.body ?? {});
  if (!parsed.ok) {
    res.status(400).json({ error: parsed.errors[0], errors: parsed.errors });
    return;
  }
  try {
    const { count } = await prisma.product.updateMany({ where: { id }, data: parsed.data });
    if (count === 0) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(await prisma.product.findUnique({ where: { id } }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update product" });
  }
});

// PATCH /api/admin/products/3/active  { isActive: false }
// Products are archived instead of deleted, because past orders point to them.
adminRouter.patch("/products/:id/active", async (req, res) => {
  const id = parseId(req.params.id);
  const isActive = req.body?.isActive;
  if (!id || typeof isActive !== "boolean") {
    res.status(400).json({ error: "Send { isActive: true | false }" });
    return;
  }
  try {
    const { count } = await prisma.product.updateMany({ where: { id }, data: { isActive } });
    if (count === 0) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(await prisma.product.findUnique({ where: { id } }));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update product" });
  }
});

// ---------- Orders ----------

// GET /api/admin/orders?status=PAID -> all customers' orders, newest first
adminRouter.get("/orders", async (req, res) => {
  const status = req.query.status;
  const validStatuses = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELED"];
  try {
    const orders = await prisma.order.findMany({
      where: typeof status === "string" && validStatuses.includes(status) ? { status: status as OrderStatus } : {},
      orderBy: { createdAt: "desc" },
      include: {
        items: { orderBy: { id: "asc" } },
        user: { select: { name: true, email: true } },
      },
    });
    res.json(orders.map((order) => ({ ...order, nextStatuses: allowedNextStatuses(order.status) })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load orders" });
  }
});

// PATCH /api/admin/orders/7/status  { status: "SHIPPED" }
adminRouter.patch("/orders/:id/status", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid order id" });
    return;
  }
  try {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    const next = req.body?.status;
    if (!canChangeStatus(order.status, next)) {
      res.status(409).json({ error: `An order that is ${order.status} can't be changed to ${next}.` });
      return;
    }
    const updatedNow = await prisma.$transaction(async (tx) => {
      // Only update if nobody else changed it in the meantime
      const { count } = await tx.order.updateMany({
        where: { id, status: order.status },
        data: { status: next },
      });
      if (count === 0) return false;

      // Canceling a paid order puts its items back in stock.
      // (With Stripe, refund the customer from the Stripe dashboard.)
      if (next === "CANCELED" && order.status === "PAID") {
        const items = await tx.orderItem.findMany({ where: { orderId: id } });
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
      return true;
    });
    if (!updatedNow) {
      res.status(409).json({ error: "This order was just updated. Please refresh." });
      return;
    }
    const updated = await prisma.order.findUniqueOrThrow({ where: { id } });
    res.json({ ...updated, nextStatuses: allowedNextStatuses(updated.status) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update order" });
  }
});
