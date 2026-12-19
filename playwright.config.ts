import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  reporter: 'list',
  globalSetup: './tests/e2e/global-setup.ts',
  use: {
    baseURL: 'http://127.0.0.1:4321',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command:
      'NODE_ENV=production HOST=127.0.0.1 PORT=4321 DATABASE_PATH=./tests/e2e/.tmp/documovia.db UPLOAD_DIR=./tests/e2e/.tmp/uploads BETTER_AUTH_SECRET=e2e-secret-1234567890-abcdefghijklmn BETTER_AUTH_URL=http://127.0.0.1:4321 PUBLIC_SITE_URL=http://127.0.0.1:4321 node dist/server/entry.mjs',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
