import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const protect = asyncHandler(async (req, res, next) => {
  const [scheme, credential] = (req.headers.authorization || "").split(" ");
  const headerToken = scheme?.toLowerCase() === "bearer" && credential ? credential : null;
  const cookieToken = req.cookies?.token || null;
  const token = headerToken || cookieToken;
  const debugAuth = process.env.NODE_ENV !== "production" || process.env.AUTH_DEBUG === "true";

  if (!token) {
    if (debugAuth) {
      console.warn(`[auth] Rejected ${req.method} ${req.originalUrl}: no Bearer token or auth cookie.`);
      console.warn(`[auth] cookie token present: ${Boolean(req.cookies?.token)} | auth header: ${Boolean(headerToken)}`);
    }
    return res.status(401).json({ message: "Authentication required" });
  }


  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (debugAuth) console.warn(`[auth] Rejected ${req.method} ${req.originalUrl}: ${error.name}.`);
    return res.status(401).json({ message: error.name === "TokenExpiredError" ? "Authentication token has expired" : "Authentication token is invalid" });
  }
  const user = await User.findById(decoded.id);
  if (!user) {
    if (debugAuth) console.warn(`[auth] Rejected ${req.method} ${req.originalUrl}: token user no longer exists.`);
    return res.status(401).json({ message: "User no longer exists" });
  }

  req.user = user;
  if (debugAuth) console.log(`[auth] Authorized ${req.method} ${req.originalUrl} via ${headerToken ? "Bearer token" : "HTTP-only cookie"} for user ${user._id}.`);
  next();
});

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You do not have permission for this action" });
  }
  next();
};
