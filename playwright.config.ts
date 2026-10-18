import { defineConfig, devices } from '@playwright/test';
process.env.APT_RUN_ID ??= `${new Date().toISOString().replace(/[:.]/g, '-')}-${process.pid}`;
const baseURL = 'http://127.0.0.1:4187';
export default defineConfig({
  testDir: './tests/browser', fullyParallel: false, workers: 1, retries: 0, timeout: 60000,
  testIgnore: 'production-loading.spec.ts',
  outputDir: `reports/${process.env.APT_RUN_ID}/artifacts`,
  reporter: [['list'], ['html', {open:'never',outputFolder:`reports/${process.env.APT_RUN_ID}/html`}], ['json',{outputFile:`reports/${process.env.APT_RUN_ID}/playwright-results.json`}]],
  use: {baseURL, serviceWorkers:'block',trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer: {command:'corepack pnpm --filter @apt-anet-integration/web exec vite --host 127.0.0.1 --port 4187 --strictPort',url:baseURL,reuseExistingServer:false,timeout:60000},
  projects: [
    {name:'desktop-light',use:{...devices['Desktop Chrome'],viewport:{width:1280,height:900},colorScheme:'light'}},
    {name:'desktop-dark',use:{...devices['Desktop Chrome'],viewport:{width:1280,height:900},colorScheme:'dark'}},
    {name:'mobile-light',use:{...devices['Pixel 7'],viewport:{width:390,height:844},colorScheme:'light'}},
    {name:'mobile-dark',use:{...devices['Pixel 7'],viewport:{width:390,height:844},colorScheme:'dark'}},
  ],
});
