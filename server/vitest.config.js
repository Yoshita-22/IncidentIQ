import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    setupFiles: ["./src/test/setup.js"],
    env: {
      JWT_SECRET: "test-secret",
      JWT_EXPIRES_IN: "1d",
      MONGO_URI_TEST: "mongodb://127.0.0.1:27017/incidentiq_test",
    },
  },
});
