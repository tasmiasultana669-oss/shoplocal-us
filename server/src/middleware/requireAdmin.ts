import type { NextFunction, Request, Response } from "express";
import { prisma } from "../db/prisma";
import { requireAuth } from "./requireAuth";

// Only lets admins through. The role is read fresh from the database on every
// request, so removing someone's admin role takes effect immediately.
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, async () => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: res.locals.userId },
        select: { role: true },
      });
      if (user?.role !== "ADMIN") {
        res.status(403).json({ error: "Admins only" });
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  });
}
