import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { corsOptions } from "./config/cors.js";
import { validateEnvironment } from "./config/env.js";
import User from "./models/User.js";
import mongoose from "mongoose";
import { ensureDefaultCatalog } from "./services/catalogService.js";

dotenv.config();
validateEnvironment();

const port = process.env.PORT || 5000;
const server = http.createServer(app);
const io = new Server(server, {
  cors: corsOptions
});

const readCookie = (cookieHeader, name) => String(cookieHeader || "")
  .split(";")
  .map((part) => part.trim().split("="))
  .find(([key]) => key === name)?.slice(1).join("=");

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || readCookie(socket.handshake.headers.cookie, "token");
    if (!token) return next(new Error("Authentication required"));
    const decoded = jwt.verify(decodeURIComponent(token), process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("_id");
    if (!user) return next(new Error("Authentication required"));
    socket.data.userId = user.id;
    next();
  } catch {
    next(new Error("Authentication required"));
  }
});

io.on("connection", (socket) => {
  socket.join(socket.data.userId);
  socket.emit("notification", { title: "Connected", body: "Real-time notifications are active." });
});

app.set("io", io);

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${port} is already in use. Stop the existing development server before running npm run dev again.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

connectDB()
  .then(async () => {
    await ensureDefaultCatalog();
    server.listen(port, () => console.log(`API listening on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

const shutdown = (signal) => {
  console.log(`${signal} received; shutting down gracefully.`);
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.once("SIGTERM", () => shutdown("SIGTERM"));
process.once("SIGINT", () => shutdown("SIGINT"));
