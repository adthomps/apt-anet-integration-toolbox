import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './fixtures';
import { readFile } from 'node:fs/promises';

test('Hosted pilot supports keyboard selection, details, scenarios and responsive layout @visualizations', async ({ page, colorScheme }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/diagrams/accepthosted');
  await expect(page.getByRole('heading', { name: 'Accept Hosted Diagrams', exact: true })).toBeVisible();
  const player = page.locator('[data-walkthrough]');
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 8');
  await expect(player.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled();
  const next = player.getByRole('button', { name: 'Next', exact: true });
  await next.focus(); await next.press('Enter');
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 2 of 8');
  await expect(player.getByRole('button', { name: 'Prepare the hosted form', exact: true })).toHaveAttribute('aria-current', 'step');
  await player.getByRole('button', { name: 'Technical', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('getHostedPaymentPageRequest');
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 2 of 8');
  await player.getByRole('button', { name: 'Restart', exact: true }).click();
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 8');
  const scenarios = await player.getByLabel('Scenario', { exact: true }).locator('option').evaluateAll(items => items.map(item => (item as HTMLOptionElement).value));
  for (const id of scenarios) {
    await player.getByLabel('Scenario', { exact: true }).selectOption(id);
    await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of');
    const steps = player.getByRole('list', { name: 'Walkthrough steps' }).getByRole('button');
    await steps.last().click();
    await expect(next).toBeDisabled();
    await expect(player.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
    await expect(player).toContainText('End of scenario');
  }
  await player.getByLabel('Scenario', { exact: true }).selectOption('record-pending');
  await player.getByRole('button', { name: 'Read recorded payment status', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('without a fresh gateway lookup');
  await expect(player.getByRole('complementary', { name: 'Independent notifications' })).toContainText('fulfillment is not implemented');
  await expect(page.locator('.diagram-surface svg')).toHaveCount(3);
  await expect(page.locator('.light')).toHaveCount(colorScheme === 'light' ? 1 : 0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const audit = await new AxeBuilder({ page }).include('main').analyze();
  expect(audit.violations).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: info.outputPath('hosted-walkthrough.png'), fullPage: false });
});

test('Hosted playback uses four-second steps and clears timers on manual actions @visualizations', async ({ page }) => {
  await page.clock.install();
  await page.goto('/diagrams/accepthosted');
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000));
  const player = page.locator('[data-walkthrough]');
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 8');
  await page.clock.fastForward(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 8');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  await page.clock.runFor(3999);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 8');
  await page.clock.runFor(1);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 2 of 8');
  await player.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.clock.runFor(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 2 of 8');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  await player.getByRole('button', { name: 'Next', exact: true }).click();
  await page.clock.runFor(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 3 of 8');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  await player.getByLabel('Scenario', { exact: true }).selectOption('iframe-cancel');
  await page.clock.runFor(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 5');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  for (let index = 0; index < 4; index++) {
    await page.clock.runFor(4000);
    await expect(player.locator('[data-flow-progress]')).toContainText('Step ' + (index + 2) + ' of 5');
  }
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 5 of 5');
  await expect(player).toContainText('End of scenario');
  await page.clock.runFor(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 5 of 5');
  await page.goto('/');
  await page.clock.runFor(8000);
  await expect(page.locator('[data-walkthrough]')).toHaveCount(0);
});

test('multiple diagrams preserve prose, source, copy, Markdown and themed SVG exports @visualizations', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  else await page.addInitScript(() => {
    // Firefox/WebKit: app copy-contract check, not native clipboard permission coverage.
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (text: string) => { (window as unknown as { copiedMermaid: string }).copiedMermaid = text; },
    } });
  });
  await page.goto('/diagrams/accepthosted');
  const diagramDocument = page.locator('[data-diagram-document]').nth(1);
  await expect(diagramDocument.locator('.diagram-surface svg')).toHaveCount(2);
  await expect(diagramDocument.getByRole('heading', { name: 'iFrame / Lightbox Mode', exact: true })).toBeVisible();
  await expect(diagramDocument.getByRole('heading', { name: 'Full-Page Redirect Mode', exact: true })).toBeVisible();
  await expect(diagramDocument.getByRole('table')).toHaveCount(1);
  await diagramDocument.getByRole('button', { name: 'Copy Mermaid', exact: true }).click();
  const copied = browserName === 'chromium' ? await page.evaluate(() => navigator.clipboard.readText()) : await page.evaluate(() => (window as unknown as { copiedMermaid: string }).copiedMermaid);
  expect(copied).toMatch(/sequenceDiagram[\s\S]*sequenceDiagram/);
  const svgDownload = page.waitForEvent('download');
  await diagramDocument.getByRole('button', { name: 'Download SVG', exact: true }).first().click();
  const downloadedSvg = await svgDownload;
  expect(downloadedSvg.suggestedFilename()).toMatch(/\.svg$/);
  const svg = await readFile((await downloadedSvg.path())!, 'utf8');
  expect(svg).toContain('<svg');
  expect(svg).toContain('hsl(');
  expect(svg).not.toContain('var(--');
  const expectedText = await page.evaluate(() => `hsl(${getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim().split(/\s+/).join(', ')})`);
  expect(svg).toContain(expectedText);
  expect(await page.evaluate(source => {
    const xml = new DOMParser().parseFromString(source, 'image/svg+xml');
    return xml.documentElement.localName === 'svg' && !xml.querySelector('parsererror');
  }, svg)).toBe(true);
  const mdDownload = page.waitForEvent('download');
  await diagramDocument.getByRole('button', { name: 'Download MD', exact: true }).click();
  const downloadedMd = await mdDownload;
  expect(downloadedMd.suggestedFilename()).toMatch(/\.md$/);
  const markdown = await readFile((await downloadedMd.path())!, 'utf8');
  expect(markdown.match(/```mermaid/g)).toHaveLength(2);
  expect(markdown).toContain('## Key Differences');
  await diagramDocument.getByRole('button', { name: 'Mermaid', exact: true }).click();
  expect(await diagramDocument.locator('pre').innerText()).toMatch(/sequenceDiagram[\s\S]*sequenceDiagram/);
  await diagramDocument.getByRole('button', { name: 'Markdown', exact: true }).click();
  await expect(diagramDocument.locator('pre')).toContainText('## Key Differences');
  await diagramDocument.getByRole('button', { name: 'Diagram', exact: true }).click();
  await expect(diagramDocument.locator('.diagram-surface svg')).toHaveCount(2);
  const before = await diagramDocument.locator('.diagram-surface svg').first().getAttribute('id');
  await page.evaluate(() => { document.documentElement.classList.toggle('light'); document.documentElement.classList.toggle('light'); document.documentElement.classList.toggle('light'); });
  await expect.poll(async () => diagramDocument.locator('.diagram-surface svg').first().getAttribute('id')).not.toBe(before);
  const toggledText = await page.evaluate(() => `hsl(${getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim().split(/\s+/).join(', ')})`);
  expect(toggledText).not.toBe(expectedText);
  await expect.poll(() => diagramDocument.locator('.diagram-surface svg').first().evaluate(node => node.outerHTML)).toContain(toggledText);
  const ids = await page.locator('.diagram-surface svg[id]').evaluateAll(nodes => nodes.map(node => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await page.goto('/diagrams/acceptcustomer');
  await expect(page.locator('.diagram-surface svg')).toHaveCount(2);
  await expect(page.getByRole('heading', { name: 'Charging a Saved Profile (Separate Flow)', exact: true })).toBeVisible();
});

test('a malformed diagram retains source and does not hide later diagrams @visualizations', async ({ page }) => {
  await page.route('**/src/content/accepthosted/diagrams/01-integration-flow.md?*', async route => {
    if (!route.request().url().includes('raw')) return route.continue();
    return route.fulfill({ contentType: 'application/javascript', body: `export default ${JSON.stringify('# Broken fixture\nExplanation survives.\n```mermaid\ninvalid fixture syntax\n```\nTrailing explanation.')}` });
  });
  await page.goto('/diagrams/accepthosted');
  const first = page.locator('[data-diagram-document]').first();
  await expect(first.getByRole('alert')).toContainText('Unable to render');
  await expect(first.getByRole('button', { name: 'Download SVG', exact: true })).toBeDisabled();
  await first.getByText('Text and Mermaid source', { exact: true }).click();
  await expect(first.locator('pre')).toContainText('invalid fixture syntax');
  await expect(first).toContainText('Trailing explanation');
  await expect(page.locator('[data-diagram-document]').nth(1).locator('svg')).toHaveCount(2);
  await first.getByRole('button', { name: 'Retry diagram', exact: true }).click();
  await expect(first.getByRole('alert')).toBeVisible();
});

test('Accept.js reuses the player for approval, decline, tokenization failure and unknown outcome @visualizations', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/diagrams/acceptjs');
  await expect(page.getByRole('heading', { name: 'AcceptJS Diagrams', exact: true })).toBeVisible();
  const player = page.locator('[data-walkthrough]');
  await player.getByRole('button', { name: 'Receive opaqueData', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('No charge has happened yet');
  await player.getByRole('button', { name: 'Technical', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('[SIMULATED_NONCE]');
  await player.getByLabel('Scenario', { exact: true }).selectOption('declined');
  await player.getByRole('button', { name: 'Show the declined outcome', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('Do not silently retry');
  await player.getByLabel('Scenario', { exact: true }).selectOption('tokenization-error');
  await expect(player.getByRole('list', { name: 'Walkthrough steps' }).getByRole('button')).toHaveCount(3);
  await expect(player.getByRole('button', { name: 'Submit the token to the Worker', exact: true })).toHaveCount(0);
  await player.getByRole('button', { name: 'Stop at tokenization error', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('No token is submitted');
  await player.getByLabel('Scenario', { exact: true }).selectOption('unknown');
  await player.getByRole('button', { name: 'Review the unknown outcome', exact: true }).click();
  await expect(player.locator('[data-flow-inspector]')).toContainText('does not reconcile or retry');
  await player.getByRole('button', { name: 'Restart', exact: true }).click();
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 6');
  await expect(page.locator('.diagram-surface svg')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).include('main').analyze()).violations).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: info.outputPath('acceptjs-walkthrough.png'), fullPage: false });
});

test('reduced motion keeps both players keyboard-operable at 375px @visualizations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 375, height: 812 });
  for (const method of ['accepthosted', 'acceptjs']) {
    await page.goto(`/diagrams/${method}`);
    const player = page.locator('[data-walkthrough]');
    const next = player.getByRole('button', { name: 'Next', exact: true });
    await next.focus(); await next.press('Enter');
    await expect(player.locator('[data-flow-progress]')).toContainText('Step 2 of');
    const step = player.getByRole('list', { name: 'Walkthrough steps' }).getByRole('button').nth(1);
    await step.focus();
    expect(await step.evaluate(node => getComputedStyle(node).transitionProperty)).toBe('none');
    expect(await step.evaluate(node => getComputedStyle(node).boxShadow)).not.toBe('none');
    const details = player.locator('summary');
    await details.focus(); await details.press('Enter');
    await expect(player.locator('details')).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

test('Accept.js playback pauses, resets and stops at the selected scenario end @visualizations', async ({ page }) => {
  await page.clock.install();
  await page.goto('/diagrams/acceptjs');
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000));
  const player = page.locator('[data-walkthrough]');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  await page.clock.runFor(4000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 2 of 7');
  await player.getByRole('button', { name: 'Restart', exact: true }).click();
  await page.clock.runFor(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 7');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  await player.getByLabel('Scenario', { exact: true }).selectOption('tokenization-error');
  await page.clock.runFor(8000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 1 of 3');
  await player.getByRole('button', { name: 'Play', exact: true }).click();
  for (let index = 0; index < 2; index++) await page.clock.runFor(4000);
  await expect(player.locator('[data-flow-progress]')).toContainText('Step 3 of 3');
  await expect(player.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
});

test('all registered method diagram routes render their retained blocks @visualizations', async ({ page }) => {
  const counts: Record<string, number> = { acceptjs: 1, acceptui: 1, accepthosted: 3, acceptcustomer: 2, sim: 5, dpm: 5, simpleCheckout: 2, invoicing: 2, xmlJsonApi: 1, soapApi: 1, restApi: 1, nvpApi: 1, oauth: 1, silentPost: 2, medusa: 0 };
  for (const [method, count] of Object.entries(counts)) {
    await page.goto(`/diagrams/${method}`);
    await expect(page.locator('.diagram-surface svg')).toHaveCount(count);
    await expect(page.getByText('Unable to render this diagram.', { exact: false })).toHaveCount(0);
    if (count === 0) await expect(page.getByText('No diagrams found for this method.', { exact: true })).toBeVisible();
  }
});
