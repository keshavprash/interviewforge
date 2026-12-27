import Notification from "../models/Notification.js";

export const createNotification = async ({ app, userId, title, body, type = "system" }) => {
  try {
    const notification = await Notification.create({ user: userId, title, body, type });
    app.get("io")?.to(String(userId)).emit("notification", notification.toJSON());
    return notification;
  } catch (error) {
    console.warn(`[notifications] Could not persist notification: ${error.message}`);
    app.get("io")?.to(String(userId)).emit("notification", { title, body, type, createdAt: new Date() });
    return null;
  }
};
