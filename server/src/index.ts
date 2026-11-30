import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { adminRouter } from "./routes/admin";
import { authRouter } from "./routes/auth";
import { cartRouter } from "./routes/cart";
import { ordersRouter } from "./routes/orders";
import { productsRouter } from "./routes/products";

// Which websites may call this API. In development, any localhost port is allowed
// (Vite uses 5174, 5175... if 5173 is busy). In production, set CLIENT_URL in .env.
const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
const allowedOrigin = process.env.CLIENT_URL ?? LOCALHOST;

const app = express();
// In production the app sits behind proxies (Render and Vercel) that handle HTTPS.
// This tells Express to trust them, so it knows the visitor's connection is secure.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
// credentials: true lets the browser send the login cookie to the API
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/admin", adminRouter);

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
