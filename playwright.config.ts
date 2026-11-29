import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${String(PORT)}` },
  webServer: {
    command: "node scripts/serve.ts",
    url: `http://localhost:${String(PORT)}/`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"], testIgnore: /no-js/ },
    { name: "firefox", use: devices["Desktop Firefox"], testIgnore: /no-js/ },
    { name: "webkit", use: devices["Desktop Safari"], testIgnore: /no-js/ },
    { name: "mobile", use: devices["Pixel 7"], testIgnore: /no-js/ },
    {
      name: "no-js",
      use: { ...devices["Desktop Chrome"], javaScriptEnabled: false },
      testMatch: /no-js/,
    },
  ],
});
