import { defineConfig } from "@playwright/test";

const port = Number(process.env.PLAYWRIGHT_PORT ?? 4377);

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  use: { baseURL: `http://127.0.0.1:${port}`, launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROME_EXECUTABLE } },
  webServer: { command: `npx vite gallery --host 127.0.0.1 --port ${port} --strictPort`, port, reuseExistingServer: !process.env.CI },
});
