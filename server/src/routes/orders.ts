import { Router } from "express";
import { prisma } from "../db/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { buildStripeLineItems, paymentMode, stripe } from "../services/payments";
import { isValidItemList, priceCart } from "../services/pricing";
import { cleanAddress, validateAddress, type ShippingAddress } from "../utils/address";
import { calculateCartTotals } from "../utils/cart";
import { calculateShipping, findShippingMethod } from "../utils/shipping";

export const ordersRouter = Router();
ordersRouter.use(requireAuth); // every order route needs a logged-in user

const CLIENT_URL = process.env.CLIENT_URL ?? "http://localhost:5173";
const withItems = { items: { orderBy: { id: "asc" as const } } };

// GET /api/orders/payment-mode -> { mode: "stripe" | "demo" }
ordersRouter.get("/payment-mode", (_req, res) => {
  res.json({ mode: paymentMode });
});

// POST /api/orders/checkout
// Body: { items: [{ productId, quantity }], address: {...}, shippingMethod: "standard" }
ordersRouter.post("/checkout", async (req, res) => {
  const userId: number = res.locals.userId;
  const { items, address, shippingMethod } = req.body ?? {};

  if (!isValidItemList(items) || items.length === 0) {
    res.status(400).json({ error: "Your cart is empty." });
    return;
  }
  const addressErrors = validateAddress(address ?? {});
  if (addressErrors.length > 0) {
    res.status(400).json({ error: addressErrors[0], errors: addressErrors });
    return;
  }
  const method = findShippingMethod(shippingMethod);
  if (!method) {
    res.status(400).json({ error: "Please choose a shipping method." });
    return;
  }

  try {
    // Re-check prices and stock right before taking payment
    const { lines, problems } = await priceCart(items);
    if (problems.length > 0 || lines.length === 0) {
      res.status(409).json({
        error: "Your cart changed. Please review it before checking out.",
        problems,
      });
      return;
    }

    const shipTo = cleanAddress(address as ShippingAddress);
    const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
    const shippingCents = calculateShipping(method.id, subtotalCents);
    const totals = calculateCartTotals(lines, shipTo.state, shippingCents);

    const order = await prisma.order.create({
      data: {
        userId,
        ...shipTo,
        shippingMethod: method.id,
        subtotalCents: totals.subtotalCents,
        shippingCents: totals.shippingCents,
        taxCents: totals.taxCents,
        totalCents: totals.totalCents,
        items: {
          create: lines.map((line) => ({
            productId: line.productId,
            name: line.name,
            priceCents: line.priceCents,
            quantity: line.quantity,
          })),
        },
      },
      include: withItems,
    });

    if (!stripe) {
      // Demo mode: no card needed, the order is paid immediately
      await markOrderPaid(order.id);
      res.status(201).json({ orderId: order.id, redirectUrl: `/orders/${order.id}` });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: buildStripeLineItems({
        items: order.items,
        shippingCents: order.shippingCents,
        shippingLabel: method.label,
        taxCents: order.taxCents,
      }),
      ...(user ? { customer_email: user.email } : {}),
      metadata: { orderId: String(order.id) },
      success_url: `${CLIENT_URL}/orders/${order.id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/checkout?canceled=1`,
    });

    await prisma.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
    res.status(201).json({ orderId: order.id, redirectUrl: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not start checkout. Please try again." });
  }
});

// GET /api/orders -> the logged-in user's orders, newest first
ordersRouter.get("/", async (_req, res) => {
  try {
    const orders = await prisma.order.findMany({
      // Unfinished checkouts (left on the payment page) aren't real orders yet
      where: { userId: res.locals.userId, status: { not: "PENDING" } },
      orderBy: { createdAt: "desc" },
      include: withItems,
    });
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load your orders" });
  }
});

// GET /api/orders/7 -> one order. If it's still pending, check with Stripe
// whether the payment went through.
ordersRouter.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Invalid order id" });
    return;
  }

  try {
    let order = await prisma.order.findFirst({
      where: { id, userId: res.locals.userId }, // users can only see their own orders
      include: withItems,
    });
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }

    if (order.status === "PENDING" && order.stripeSessionId && stripe) {
      const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
      if (session.payment_status === "paid") {
        await markOrderPaid(order.id);
        order = await prisma.order.findFirstOrThrow({ where: { id }, include: withItems });
      }
    }
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load this order" });
  }
});

// Marks an order paid and takes the items out of stock, all in one
// database transaction: either everything happens or nothing does.
// Safe to call twice: only a PENDING order is changed.
async function markOrderPaid(orderId: number) {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "PAID", paidAt: new Date() },
    });
    if (count === 0) return; // already paid

    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const item of items) {
      await tx.product.updateMany({
        where: { id: item.productId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      });
    }
  });
}
