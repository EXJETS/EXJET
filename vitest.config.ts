import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
    pool: "forks",
    poolOptions: { forks: { singleFork: true } },
    testTimeout: 60_000,
    hookTimeout: 120_000,
    env: { PGLITE_DIR: "memory", EXJET_MARKETPLACE: "on", AUTH_SECRET: "test-secret-test-secret-test-secret-00", EXPAY_SANDBOX_WEBHOOK_SECRET: "whsec_test_only" },
  },
});
