import { defineConfig } from '@playwright/test'
const remote = process.env.SITE_URL
const baseURL = remote || 'http://127.0.0.1:4173' + (process.env.BASE_PATH || '/')
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  fullyParallel: true,
  timeout: process.env.CI ? 300000 : 120000,
  expect: { timeout: process.env.CI ? 90000 : 30000 },
  use: {
    baseURL,
    channel: process.env.CI ? undefined : 'chromium',
    viewport: { width: 960, height: 600 },
    screenshot: 'only-on-failure',
    launchOptions: {
      args: [
        '--enable-unsafe-swiftshader',
        '--enable-webgl',
        ...(process.env.CI ? ['--use-angle=swiftshader'] : ['--force_high_performance_gpu']),
      ],
    },
  },
  webServer: remote
    ? undefined
    : [
        {
          reuseExistingServer: !process.env.CI,
          command: 'npm run dev -- --port 5193 --strictPort',
          url: 'http://127.0.0.1:5193' + (process.env.BASE_PATH || '/'),
        },
        { command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort', url: baseURL },
      ],
})
