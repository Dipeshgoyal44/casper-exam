import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    timezoneId: "Pacific/Auckland",
    locale: "en-NZ",
    // Fake camera + mic so recording can be tested headlessly.
    permissions: ["camera", "microphone"],
    launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: "android-chrome", use: { ...devices["Pixel 7"] } },
    // iPhone screen size and touch, but the Chromium engine (WebKit isn't available in CI here).
    // Not a substitute for testing on a real iPhone: see README.
    { name: "iphone-size", use: { ...devices["iPhone 15"], browserName: "chromium" } },
  ],
});
