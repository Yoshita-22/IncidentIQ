import { beforeAll, afterEach, afterAll } from "vitest";
import mongoose from "mongoose";

const testUri =
  process.env.MONGO_URI_TEST || "mongodb://127.0.0.1:27017/incidentiq_test";

if (!/_test(\?|$)/.test(testUri)) {
  throw new Error(`Refusing to run tests against non-test database: ${testUri}`);
}

beforeAll(async () => {
  await mongoose.connect(testUri);
});

afterEach(async () => {
  for (const collection of Object.values(mongoose.connection.collections)) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});
