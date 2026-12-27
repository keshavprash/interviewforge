import dotenv from "dotenv";

dotenv.config();

const normalizeOrigin = (origin) => origin?.trim().replace(/\/$/, "");

const environmentOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

export const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  ...environmentOrigins
].filter((origin, index, origins) => origins.indexOf(origin) === index);

export const corsOptions = {
  origin(origin, callback) {
    // Requests without an Origin header are server-to-server or same-origin.
    callback(null, !origin || allowedOrigins.includes(normalizeOrigin(origin)));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};
