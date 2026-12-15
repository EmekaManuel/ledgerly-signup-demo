import { defineConfig } from "vitest/config";

/** Gate tests: correctness only (no assertions about the baseline's friction), so a better variant still passes. */
export default defineConfig({
  test: { include: ["**/*.unit.test.ts"], exclude: ["**/node_modules/**", "**/.next/**"] },
});
