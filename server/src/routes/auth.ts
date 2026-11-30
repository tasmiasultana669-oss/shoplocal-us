import { Router, type Response } from "express";
import { prisma } from "../db/prisma";
import { AUTH_COOKIE, requireAuth } from "../middleware/requireAuth";
import { createToken, hashPassword, verifyPassword } from "../utils/auth";
import { normalizeEmail, validateSignup } from "../utils/validation";

export const authRouter = Router();

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// The login token lives in an httpOnly cookie: page JavaScript can't read it,
// which protects it from being stolen by injected scripts (XSS).
function setLoginCookie(res: Response, userId: number) {
  res.cookie(AUTH_COOKIE, createToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SEVEN_DAYS_MS,
  });
}

// Never send the password hash to the browser
const publicUser = { id: true, name: true, email: true, role: true, createdAt: true } as const;

// POST /api/auth/signup  { name, email, password }
authRouter.post("/signup", async (req, res) => {
  const errors = validateSignup(req.body ?? {});
  if (errors.length > 0) {
    res.status(400).json({ error: errors[0], errors });
    return;
  }

  const email = normalizeEmail(req.body.email);
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }

    const user = await prisma.user.create({
      data: { name: req.body.name.trim(), email, passwordHash: await hashPassword(req.body.password) },
      select: publicUser,
    });
    setLoginCookie(res, user.id);
    res.status(201).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not create your account" });
  }
});

// POST /api/auth/login  { email, password }
authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: normalizeEmail(email) } });
    // Same message for "no such email" and "wrong password", so attackers
    // can't use the login form to find out which emails have accounts
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    setLoginCookie(res, user.id);
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not log you in" });
  }
});

// POST /api/auth/logout
authRouter.post("/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(204).end();
});

// GET /api/auth/me -> the logged-in user, or 401
authRouter.get("/me", requireAuth, async (_req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: res.locals.userId },
      select: publicUser,
    });
    if (!user) {
      res.status(401).json({ error: "Please log in" });
      return;
    }
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load your account" });
  }
});
