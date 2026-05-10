import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import crypto from "node:crypto";
import fs from "node:fs";
import compression from "compression";
import { config } from "./config";
import { ensureSettings } from "./db";
import { libraryRouter } from "./routes/library";
import { comicsRouter } from "./routes/comics";
import { settingsRouter } from "./routes/settings";
import { statsRouter } from "./routes/stats";
import { bookmarksRouter } from "./routes/bookmarks";
import { scanLibrary, cleanupUploadOrphans } from "./services/scanner";
import {
  strictLimiter,
} from "./middleware/security";

const REQUEST_TIMEOUT_MS = 60_000;

async function main() {
  fs.mkdirSync(config.libraryPath, { recursive: true });
  fs.mkdirSync(config.cacheDir, { recursive: true });
  await ensureSettings();

  const app = express();
  app.use(cors({
    origin: process.env.ALLOWED_ORIGIN
      ? process.env.ALLOWED_ORIGIN.split(",").map((o) => o.trim())
      : ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "x-owner-id"],
    exposedHeaders: [
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
      "X-RateLimit-Reset",
    ],
    credentials: true,
    maxAge: 86400,
  }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(compression());

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("X-XSS-Protection", "1; mode=block");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' http://localhost:*",
    );
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
  });

  app.use((req, res, next) => {
    res.setTimeout(REQUEST_TIMEOUT_MS, () => {
      res.status(503).json({ error: "Request timeout" });
    });
    next();
  });

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api/library", strictLimiter, libraryRouter);
  app.use("/api/comics", strictLimiter, comicsRouter);
  app.use("/api/settings", strictLimiter, settingsRouter);
  app.use("/api", strictLimiter, statsRouter);
  app.use("/api", strictLimiter, bookmarksRouter);

  const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    const timestamp = new Date().toISOString();
    const errorId = crypto.randomUUID().slice(0, 8);

    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({ error: "Invalid JSON payload", errorId });
      return;
    }

    if (err.message?.includes("maxFileSize")) {
      res.status(413).json({ error: "File too large", errorId });
      return;
    }

    if (err.name === "PrismaClientKnownRequestError") {
      const prismaErr = err as { code: string; meta?: Record<string, unknown> };
      if (prismaErr.code === "P2002") {
        res.status(409).json({ error: "Resource already exists", errorId });
        return;
      }
      if (prismaErr.code === "P2025") {
        res.status(404).json({ error: "Resource not found", errorId });
        return;
      }
    }

    if (err.name === "PrismaClientValidationError") {
      res.status(400).json({ error: "Invalid database operation", errorId });
      return;
    }

    console.error(`[percys][${errorId}] route error:`, {
      message: err.message,
      name: err.name,
      stack: err.stack,
      path: req.path,
      method: req.method,
      timestamp,
    });
    if (res.headersSent) return;
    res.status(500).json({
      error: "Internal server error",
      errorId,
      message: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  };
  app.use(errorHandler);

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  process.on("uncaughtException", (err) => {
    console.error("[percys] uncaught exception:", err);
    process.exit(1);
  });

  process.on("unhandledRejection", (reason) => {
    console.error("[percys] unhandled rejection:", reason);
  });

  // Warm cache for recently read comics in background
  async function warmCache() {
    try {
      const { prisma } = await import("./db");
      const recent = await prisma.comic.findMany({
        where: { lastReadAt: { not: null } },
        orderBy: { lastReadAt: "desc" },
        take: 10,
        select: { id: true, pageCount: true },
      });
      // Prefetch first page of recent comics for fast initial load
      const { getPage } = await import("./services/pages");
      let warmed = 0;
      for (const comic of recent) {
        if (comic.pageCount > 0) {
          try {
            await getPage(comic.id, 0, { quality: "balanced" });
            warmed++;
          } catch { /* ignore per-comic errors */ }
        }
      }
      if (warmed > 0) {
        console.log(`[percys] warmed cache for ${warmed} recent comic(s)`);
      }
    } catch (err) {
      console.warn("[percys] cache warming failed:", err);
    }
  }

  scanLibrary()
    .then(async () => {
      try {
        const removed = await cleanupUploadOrphans();
        if (removed > 0) {
          console.log(`[percys] cleaned up ${removed} orphaned upload(s)`);
        }
      } catch (err) {
        console.error("Upload orphan cleanup failed:", err);
      }
      // Warm cache after main work is done
      warmCache();
    })
    .catch((err) => console.error("Initial scan failed:", err));

  app.listen(config.port, () => {
    console.log(`[percys] server listening on http://localhost:${config.port}`);
    console.log(`[percys] library: ${config.libraryPath}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
