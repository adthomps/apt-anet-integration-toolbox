import base from './playwright.config';
import { defineConfig } from '@playwright/test';

// Narrow viewport projects test layout, not real mobile-device or Safari/iOS parity.
export default defineConfig({
  ...base,
  testMatch: ['visualizations.spec.ts', 'guide-pointer.spec.ts'],
  projects: (['firefox', 'webkit'] as const).flatMap(browserName =>
    (['desktop', 'narrow'] as const).flatMap(layout =>
      (['light', 'dark'] as const).map(colorScheme => ({
        name: `${browserName}-${layout}-${colorScheme}`,
        use: { browserName, colorScheme, viewport: layout === 'desktop' ? { width: 1280, height: 900 } : { width: 390, height: 844 } },
      })),
    ),
  ),
});
