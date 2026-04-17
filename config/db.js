import mongoose from "mongoose";
import { config } from "dotenv";

config();

export async function connectDb() {
  let cached = global.mongoose;

  if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGOOSE_URL, { bufferCommands: false })
      .then((mongoose) => mongoose)
      .then(() => console.info("Database Connected Successfully"));
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
