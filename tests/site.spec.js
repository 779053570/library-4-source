const { test, expect } = require('@playwright/test');
const { AxeBuilder } = require('@axe-core/playwright');

test('homepage exposes archive collections and a search route', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.a4-hero h1')).toBeVisible();
  await expect(page.locator('.a4-search-form')).toBeVisible();
  await expect(page.locator('.a4-collection-card').first()).toBeVisible();
  await expect(page.locator('a[href="/search/"]').first()).toHaveAttribute('href', '/search/');
});

test('taxonomy terms resolve to real term pages', async ({ page }) => {
  await page.goto('/categories/');
  const firstTerm = page.locator('.a4-taxonomy-card').first();
  await expect(firstTerm).toBeVisible();
  const href = await firstTerm.getAttribute('href');
  expect(href).toBeTruthy();
  await page.goto(href);
  await expect(page.locator('.a4-page-heading h1')).toBeVisible();
  await expect(page.locator('.a4-index-shortcuts a[href="/search/"]')).toBeVisible();
});

test('search restores a shareable query parameter', async ({ page }) => {
  await page.goto('/search/?q=%E7%A4%BC%E7%89%A9');
  await expect(page.locator('pagefind-input')).toBeVisible();

  const searchState = async () => page.evaluate(() => {
    const manager = window.PagefindComponents?.getInstanceManager();
    const instance = manager?.getInstance('default');
    const component = document.querySelector('pagefind-input');
    const input = component?.querySelector('input')
      || component?.shadowRoot?.querySelector('input');
    return {
      term: instance?.searchTerm || '',
      inputValue: input?.value || ''
    };
  });

  await expect.poll(searchState).toMatchObject({ term: '礼物' });
  await expect.poll(searchState).toMatchObject({ inputValue: '礼物' });
  await expect.poll(async () => new URL(page.url()).searchParams.get('q')).toBe('礼物');
});

test('Pagefind returns public Chinese archive records but not restricted records', async ({ page }) => {
  await page.goto('/search/');
  await expect(page.locator('pagefind-input')).toBeVisible();

  const publicMatches = await page.evaluate(async () => {
    const pagefind = await import('/pagefind/pagefind.js');
    const search = await pagefind.search('礼物');
    return Promise.all(search.results.slice(0, 20).map(async (result) => {
      const data = await result.data();
      return { title: data.meta && data.meta.title, url: data.url };
    }));
  });
  expect(publicMatches.some((result) => result.title === '礼物')).toBeTruthy();

  const restrictedMatches = await page.evaluate(async () => {
    const pagefind = await import('/pagefind/pagefind.js');
    const search = await pagefind.search('A01-洛千秋');
    return Promise.all(search.results.map(async (result) => (await result.data()).url));
  });
  expect(restrictedMatches.some((url) => url.includes('/Character/A01-'))).toBeFalsy();
});

test('mobile homepage does not introduce horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test('core archive interfaces have no detected WCAG A/AA violations', async ({ page }) => {
  await page.addInitScript(() => {
    try { sessionStorage.setItem('intro-done', 'true'); } catch (_) {}
  });

  for (const route of ['/', '/categories/', '/search/']) {
    await page.goto(route);
    await expect(page.locator('main').first()).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();

    const summary = results.violations.map((violation) => {
      const targets = violation.nodes.slice(0, 4).map((node) => node.target.join(' ')).join('; ');
      return `${violation.id} (${violation.impact}): ${violation.help} [${targets}]`;
    }).join('\n');

    expect(results.violations, `${route} accessibility violations:\n${summary}`).toEqual([]);
  }
});


test('extended archive journey has no detected WCAG A/AA violations', async ({ page }) => {
  await page.addInitScript(() => {
    try { sessionStorage.setItem('intro-done', 'true'); } catch (_) {}
  });

  const routes = ['/', '/categories/', '/search/'];

  await page.goto('/categories/');
  const firstTerm = page.locator('.a4-taxonomy-card').first();
  await expect(firstTerm).toBeVisible();
  const termHref = await firstTerm.getAttribute('href');
  expect(termHref).toBeTruthy();
  routes.push(termHref);

  await page.goto('/');
  const firstPublicRecord = page.locator('.a4-recent-item').first();
  await expect(firstPublicRecord).toBeVisible();
  const recordHref = await firstPublicRecord.getAttribute('href');
  expect(recordHref).toBeTruthy();
  routes.push(recordHref);

  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('main').first()).toBeVisible();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();

    const summary = results.violations.map((violation) => {
      const targets = violation.nodes.slice(0, 4).map((node) => node.target.join(' ')).join('; ');
      return `${violation.id} (${violation.impact}): ${violation.help} [${targets}]`;
    }).join('\\n');

    expect(results.violations, `${route} accessibility violations:\\n${summary}`).toEqual([]);
  }
});

test('home, search, taxonomy and archive pages fit mobile, tablet and desktop viewports', async ({ page }) => {
  const routes = ['/', '/search/', '/categories/'];

  await page.goto('/categories/');
  const firstTerm = page.locator('.a4-taxonomy-card').first();
  await expect(firstTerm).toBeVisible();
  routes.push(await firstTerm.getAttribute('href'));

  await page.goto('/');
  const firstPublicRecord = page.locator('.a4-recent-item').first();
  await expect(firstPublicRecord).toBeVisible();
  routes.push(await firstPublicRecord.getAttribute('href'));

  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth
      }));
      expect(
        dimensions.document,
        `Horizontal overflow at ${width}px on ${route}`
      ).toBeLessThanOrEqual(dimensions.viewport + 1);
    }
  }
});
