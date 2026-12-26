import { expect, test } from '@playwright/test';

const darkBackground = 'rgb(25, 26, 24)';
const lightBackground = 'rgb(251, 250, 247)';

test('follows system appearance and responds to system changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveValue('system');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS('background-color', lightBackground);
});

test('remembers explicit choices across navigation and reloads', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blog', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Color theme' })).toHaveValue('dark');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('light');
  await expect(page.locator('body')).toHaveCSS('background-color', lightBackground);
  await page.reload();
  await expect(page.locator('body')).toHaveCSS('background-color', lightBackground);
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('system');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  expect(errors).toEqual([]);
});

test('applies saved dark mode before hydration', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.route('**/*.js', route => route.abort());
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/blog/nutria-programming-language/');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await expect(page.locator('.prose pre').first()).toHaveCSS('background-color', 'rgb(37, 39, 32)');
});

test('works when storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage blocked'); } });
  });
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
});

test('system dark mode works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(baseURL!);
  await expect(page.locator('body')).toHaveCSS('background-color', darkBackground);
  await context.close();
});
