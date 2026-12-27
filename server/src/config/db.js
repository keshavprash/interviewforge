import mongoose from "mongoose";

export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Add it to server/.env.");
  }

  mongoose.set("strictQuery", true);
  const connection = await mongoose.connect(process.env.MONGODB_URI);
  console.log(`MongoDB Connected: ${connection.connection.host}`);
  console.log(`Database Name: ${connection.connection.name}`);
  console.log(`Mongoose Ready State: ${mongoose.connection.readyState} (1 = connected)`);
  console.log(`Collections Loaded: ${Object.keys(connection.connection.collections).sort().join(", ") || "none"}`);
  return connection;
};
