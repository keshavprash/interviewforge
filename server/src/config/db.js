import mongoose from "mongoose";

export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Add it to server/.env.");
  }

  let connectionUri = process.env.MONGODB_URI;
  if (connectionUri.includes("{{PASSWORD}}")) {
    if (!process.env.MONGODB_PASSWORD) throw new Error("MONGODB_PASSWORD is missing.");
    connectionUri = connectionUri.replace("{{PASSWORD}}", encodeURIComponent(process.env.MONGODB_PASSWORD));
  }

  mongoose.set("strictQuery", true);
  const connection = await mongoose.connect(connectionUri);
  console.log(`MongoDB Connected: ${connection.connection.host}`);
  console.log(`Database Name: ${connection.connection.name}`);
  console.log(`Mongoose Ready State: ${mongoose.connection.readyState} (1 = connected)`);
  console.log(`Collections Loaded: ${Object.keys(connection.connection.collections).sort().join(", ") || "none"}`);
  return connection;
};
