import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

function limiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max: env.isProduction ? max : 5000,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ ok: false, message });
    },
  });
}

export const apiLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: "Too many requests. Please try again later.",
});

export const leadLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: "Too many submissions. Please try again later.",
});

export const loginLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Please try again later.",
});
