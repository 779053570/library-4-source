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

test('restricted-only indexes explain why no records are visible to reader role', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('intro-done', 'true');
      sessionStorage.removeItem('user-role');
    } catch (_) {}
  });

  for (const route of ['/Case-File/', '/categories/事相/']) {
    await page.goto(route);
    await expect(page.locator('[data-a4-empty-state]'), `${route} should explain why no records are visible`).toBeVisible();
  }
});

test('the empty state disappears when the session role can view the records', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('intro-done', 'true');
      sessionStorage.setItem('user-role', 'observer');
    } catch (_) {}
  });

  await page.goto('/Case-File/');
  await expect(page.locator('[data-a4-empty-state]')).toBeHidden();
  await expect(page.locator('.a4-record-row')).toBeVisible();
});

test('custom page templates retain one top-level main landmark', async ({ page }) => {
  const routes = [
    '/',
    '/Case-File/',
    '/Character/',
    '/Case-File/LA4-0001-三位一体/',
    '/categories/',
    '/categories/事相/',
    '/tags/',
    '/tags/七列神/',
    '/search/'
  ];

  for (const route of routes) {
    await page.goto(route);
    const main = page.locator('main');
    await expect(main, `${route} should expose exactly one main landmark`).toHaveCount(1);
    const parentId = await main.evaluate((element) => element.parentElement?.id || '');
    expect(parentId, `${route} main landmark should be a top-level page landmark`).toBe('top');
  }
});

test('capture visual review snapshots for key page types, themes, and viewports', async ({ page }) => {
  const fs = require('fs');
  const path = require('path');
  const outputDirectory = path.join(process.cwd(), 'public', 'visual-review');
  fs.mkdirSync(outputDirectory, { recursive: true });

  await page.addInitScript(() => {
    try { sessionStorage.setItem('intro-done', 'true'); } catch (_) {}
  });

  const routes = [
    { name: 'home', path: '/', fullPage: true },
    { name: 'section', path: '/Case-File/', fullPage: true },
    { name: 'archive', path: '/Case-File/LA4-0001-三位一体/', fullPage: false },
    { name: 'taxonomy', path: '/categories/', fullPage: true },
    { name: 'term', path: '/categories/事相/', fullPage: true },
    { name: 'search', path: '/search/', fullPage: false }
  ];
  const viewports = [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'mobile', width: 390, height: 844 }
  ];
  const themes = ['light', 'dark'];

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    for (const theme of themes) {
      for (const route of routes) {
        await page.goto(route.path, { waitUntil: 'networkidle' });
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        await page.evaluate(() => document.fonts.ready);
        const filename = `${viewport.name}-${theme}-${route.name}.png`;
        await page.screenshot({
          path: path.join(outputDirectory, filename),
          fullPage: route.fullPage
        });
      }
    }
  }
});
