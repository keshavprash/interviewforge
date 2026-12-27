import { allowedOrigins } from "../config/cors.js";

const safeMethods = new Set(["GET", "HEAD", "OPTIONS"]);
const normalizeOrigin = (origin) => origin?.trim().replace(/\/$/, "");

export const verifyCookieOrigin = (req, res, next) => {
  if (process.env.NODE_ENV !== "production" || safeMethods.has(req.method)) return next();
  const hasCookieAuth = Boolean(req.cookies?.token);
  const hasBearerAuth = /^Bearer\s+\S+$/i.test(req.headers.authorization || "");
  if (!hasCookieAuth || hasBearerAuth) return next();
  const origin = normalizeOrigin(req.headers.origin);
  if (!origin || !allowedOrigins.includes(origin)) return res.status(403).json({ message: "Request origin is not allowed" });
  next();
};
