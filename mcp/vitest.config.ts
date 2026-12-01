import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    testTimeout: 30000,
    env: { LLM_PROVIDERS_OFFLINE: "1" },
  },
});
