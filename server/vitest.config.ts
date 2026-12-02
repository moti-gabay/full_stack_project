
import { defineConfig } from "vitest/config";


export default defineConfig({
    test: {
        include: ["test/**/*.test.ts"],
        env: { JWT_SECRET: "test-secret-that-is-long-enough" },
        hookTimeout: 120_000, // first run downloads MongoDB
    },
});