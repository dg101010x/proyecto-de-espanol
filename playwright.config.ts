import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;
/** The solo-only site (VITE_APP_MODE=solo), built into its own folder. */
const SOLO_PORT = 4174;

export default defineConfig({
  testDir: './tests',
  timeout: 120_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1366, height: 768 },
    trace: 'off',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /solo-site\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'solo-site',
      testMatch: /solo-site\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 }, baseURL: `http://localhost:${SOLO_PORT}` },
    },
  ],
  webServer: [
    {
      command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
    {
      command: `npx vite build --outDir dist-solo && npx vite preview --outDir dist-solo --port ${SOLO_PORT} --strictPort`,
      env: { VITE_APP_MODE: 'solo' },
      url: `http://localhost:${SOLO_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
});
