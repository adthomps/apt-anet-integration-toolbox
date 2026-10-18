import base from './playwright.config';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  ...base,
  testIgnore: [],
  testMatch: 'production-loading.spec.ts',
  projects: [{ name: 'production-chromium', use: { browserName: 'chromium', viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } }],
  webServer: { ...base.webServer as object, command: 'corepack pnpm --filter @apt-anet-integration/web exec vite preview --host 127.0.0.1 --port 4187 --strictPort', url: 'http://127.0.0.1:4187', reuseExistingServer: false, timeout: 60000 },
});
