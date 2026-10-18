import { test, expect } from './fixtures';

test('production homepage defers documentation, demos and Mermaid, then loads deep links', async ({ page }) => {
  const scripts: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => { if (new URL(request.url()).pathname.endsWith('.js')) scripts.push(request.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Methods', exact: true })).toBeVisible();
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.some(url => /DemoPage-|MethodTopNav-|mermaid\.core-|DiagramsPage-/.test(url))).toBe(false);
  await page.goto('/overview/accepthosted');
  await expect(page.getByRole('heading', { name: 'Accept Hosted Overview', exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Accept Hosted sections', exact: true }).getByRole('link', { name: 'Diagrams', exact: true }).click();
  await expect(page.locator('[data-walkthrough]')).toBeVisible();
  await expect(page.locator('.diagram-surface svg')).toHaveCount(3);
  expect(scripts.some(url => /DiagramsPage-/.test(url))).toBe(true);
  expect(scripts.some(url => /mermaid\.core-/.test(url))).toBe(true);
  expect(scripts.some(url => /DemoPage-/.test(url))).toBe(false);
  expect(errors).toEqual([]);
});

test('a failed production route chunk offers recovery without losing Methods', async ({ page }) => {
  await page.route('**/assets/GuidePage-*.js', route => route.abort());
  await page.goto('/guides/accepthosted');
  await expect(page.getByRole('heading', { name: 'Page could not be loaded', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload page', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Return to Methods', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Methods', exact: true })).toBeVisible();
});

test('production content routes retain API examples, AI guidance and reference pages', async ({ page }) => {
  // Navigate the UI route client-side: fixtures intentionally block /api/* network requests.
  await page.goto('/overview/accepthosted');
  await page.getByRole('navigation', { name: 'Accept Hosted sections', exact: true }).getByRole('link', { name: 'API Examples', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Accept Hosted API Examples', exact: true })).toBeVisible();
  const routes = [
    ['/ai/acceptjs', 'AcceptJS AI Examples'],
    ['/feature-matrix', 'API Feature Matrix'],
    ['/vas-map', 'Authorize.Net to VAS Map'],
  ];
  for (const [path, heading] of routes) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Page could not be loaded', exact: true })).toHaveCount(0);
  }
  await page.goto('/reference');
  await expect(page.getByRole('heading', { name: 'Authorize.net Reference Library', exact: true })).toBeVisible();
});
