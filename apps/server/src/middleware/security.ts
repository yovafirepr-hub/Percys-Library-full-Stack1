import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import path from "node:path";

interface RateLimitEntry {
  count: number;
  resetAt: number;
  blocked: boolean;
}

type KeyGenerator = (req: Request) => string;

const store = new Map<string, RateLimitEntry>();

const DEFAULT_WINDOW_MS = 60_000;
const DEFAULT_MAX_REQUESTS = 100;

function getClientKey(req: Request): string {
  return crypto
    .createHash("sha256")
    .update(
      [
        req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? "",
        req.header("x-real-ip") ?? "",
        req.socket.remoteAddress ?? "",
      ].join("|"),
    )
    .digest("hex")
    .slice(0, 16);
}

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  }
}, 60_000);

export interface RateLimitOptions {
  windowMs?: number;
  max?: number;
  keyGenerator?: KeyGenerator;
  skip?: (req: Request) => boolean;
}

export function createRateLimiter(options: RateLimitOptions = {}) {
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const max = options.max ?? DEFAULT_MAX_REQUESTS;
  const keyGenerator = options.keyGenerator ?? getClientKey;
  const skip = options.skip;

  return (req: Request, res: Response, next: NextFunction) => {
    if (skip?.(req)) return next();

    const key = keyGenerator(req);
    const now = Date.now();
    let entry = store.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs, blocked: false };
      store.set(key, entry);
    }

    entry.count += 1;

    if (entry.blocked) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      res.status(429).json({ error: "Too many requests. Please slow down." });
      return;
    }

    if (entry.count > max) {
      entry.blocked = true;
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      res.status(429).json({ error: "Too many requests. Please slow down." });
      return;
    }

    res.setHeader("X-RateLimit-Limit", max.toString());
    res.setHeader("X-RateLimit-Remaining", Math.max(0, max - entry.count).toString());
    res.setHeader("X-RateLimit-Reset", Math.ceil(entry.resetAt / 1000).toString());
    next();
  };
}

export const strictLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
});

export const uploadLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 10,
});

export const bulkLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 15,
});

export const scanLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 5,
});

export const pageLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 200,
});

export function sanitizedFilename(filename: string): string {
  const base = path.basename(filename);
  return base.replace(/[\\/:*?"<>|]/g, "_").slice(0, 200);
}

const PATH_TRAVERSAL_PATTERNS = [
  /\.\./i,
  /\0/i,
  /%2e%2e/i,
  /%252e/i,
  /^\.\.?$/i,
];

export function validateRequestPath(req: Request, res: Response, next: NextFunction) {
  const requestPath = req.path;

  for (const pattern of PATH_TRAVERSAL_PATTERNS) {
    if (pattern.test(requestPath)) {
      res.status(400).json({ error: "Invalid request path" });
      return;
    }
  }

  const userAgent = req.header("user-agent") ?? "";
  if (userAgent.includes("sqlmap") || userAgent.includes("Nikto")) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  next();
}
