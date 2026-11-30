import type { NextFunction, Request, Response } from "express";
import { readToken } from "../utils/auth";

export const AUTH_COOKIE = "shoplocal_token";

// Lets a route run only for logged-in users. Saves the user id in res.locals.userId.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const userId = readToken(req.cookies?.[AUTH_COOKIE]);
  if (userId === null) {
    res.status(401).json({ error: "Please log in" });
    return;
  }
  res.locals.userId = userId;
  next();
}
