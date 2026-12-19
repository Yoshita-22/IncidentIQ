import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import { seedDatabase } from "./seed.js";

await connectDB();
const result = await seedDatabase();
console.log(
  `Seed complete: ${result.users} users, ${result.incidents} incidents`
);
await mongoose.disconnect();
