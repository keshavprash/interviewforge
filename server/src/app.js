import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import passport, { configurePassport } from "./config/passport.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import routes from "./routes/index.js";
import { swaggerSpec } from "./utils/swagger.js";
import { corsOptions } from "./config/cors.js";
import { verifyCookieOrigin } from "./middleware/csrf.js";

dotenv.config();
configurePassport();

const app = express();
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(compression());
app.use(mongoSanitize());
app.use(cors(corsOptions));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(verifyCookieOrigin);
app.use(passport.initialize());
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api", routes);
if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../client/dist");
  app.use(express.static(clientDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path === "/api" || req.path.startsWith("/api-docs")) return next();
    res.sendFile(path.join(clientDist, "index.html"));
  });
}
app.use(notFound);
app.use(errorHandler);

export default app;
