import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const TOKEN_LIFETIME = "7d";

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is missing from server/.env");
  return secret;
}

// Passwords are never stored. Only a one-way bcrypt hash goes in the database.
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createToken(userId: number): string {
  return jwt.sign({ sub: String(userId) }, getSecret(), { expiresIn: TOKEN_LIFETIME });
}

// Returns the user id, or null if the token is missing, fake or expired
export function readToken(token: string | undefined): number | null {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, getSecret());
    const userId = typeof payload === "object" ? Number(payload.sub) : NaN;
    return Number.isInteger(userId) ? userId : null;
  } catch {
    return null;
  }
}
