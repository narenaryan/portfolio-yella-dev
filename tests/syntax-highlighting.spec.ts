import { expect, test } from '@playwright/test';
import { renderMarkdown } from '../lib/markdown';

const fence = (language: string, code: string) => '\x60\x60\x60' + language + '\n' + code + '\n\x60\x60\x60';

test('Nutria highlights actual syntax and preserves the exact source', async ({ page }) => {
  const code = [
    'record Product { price: Int }',
    'fun Product::Discounted(self) Int { return self.price }',
    'test "discount" {',
    '    let record = 1..5',
    '    let case = 10',
    '    case = case + 1',
    '    let ok = true',
    '    let err = null',
    '    let café٢ = 3.5e-2',
    '    let αreturn = 1',
    '    let literal = "record // \\"fun\\""',
    '    let raw = """',
    '        fun & <record>',
    '        """',
    '    // return false',
    '    /* record */',
    '    match result.Success(42) {',
    '        ok(n) { Println(n) }',
    '        err(code, message) { Println(message) }',
    '    }',
    '    match case {',
    '        case 1 { Println("one") }',
    '        else { Println("other") }',
    '    }',
    '}',
  ].join('\n');
  const { html } = await renderMarkdown(fence('nutria', code));
  await page.setContent(html);
  const block = page.locator('pre code.language-nutria');
  expect(await block.textContent()).toBe(code + '\n');
  await expect(block.locator('.hljs-keyword', { hasText: /^record$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-keyword', { hasText: /^case$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-keyword', { hasText: /^ok$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-keyword', { hasText: /^err$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-keyword', { hasText: /^return$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-title.class_', { hasText: 'Product' })).toHaveCount(2);
  await expect(block.locator('.hljs-title.function_', { hasText: 'Discounted' })).toHaveCount(1);
  await expect(block.locator('.hljs-title.function_', { hasText: 'Success' })).toHaveCount(1);
  await expect(block.locator('.hljs-number', { hasText: /^3\.5e-2$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-operator', { hasText: /^\.\.$/ })).toHaveCount(1);
  await expect(block.locator('.hljs-comment')).toHaveCount(2);
  await expect(block.locator('.hljs-string', { hasText: 'fun & <record>' })).toHaveCount(1);
});

test('known fences are escaped, while plain text, inline code and unknown fences remain plain', async ({ page }) => {
  const payload = '<script>globalThis.highlightInjection = true</script>';
  const { html, headings } = await renderMarkdown([
    '## Code example',
    'Inline: `let example = 42`',
    fence('nutria', 'Println("' + payload + '")'),
    fence('go', 'func main() { fmt.Println("Hello") }'),
    fence('sh', '# shell comment\necho "Hello"'),
    fence('text', payload),
    fence('unknown-language', payload),
    fence('', payload),
  ].join('\n\n'));
  expect(headings[0].id).toBe('code-example');
  await page.setContent(html);
  await expect(page.locator('script')).toHaveCount(0);
  expect(await page.locator('pre code.language-nutria').textContent()).toBe('Println("' + payload + '")\n');
  await expect(page.locator('code.language-go .hljs-keyword').first()).toHaveText('func');
  await expect(page.locator('code.language-sh .hljs-comment')).toHaveText('# shell comment');
  for (const selector of ['code.language-text', 'code.language-unknown-language', 'pre code:not([class])']) {
    expect(await page.locator(selector).textContent()).toBe(payload + '\n');
    await expect(page.locator(selector + ' span')).toHaveCount(0);
  }
  await expect(page.locator('p code span')).toHaveCount(0);
});

test('the published tutorial is highlighted in static HTML and supports the theme toggle', async ({ browser, baseURL, page }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'dark' });
  const staticPage = await context.newPage();
  try {
    for (const slug of ['nutria-programming-language-basics']) {
      await staticPage.goto(baseURL + '/blog/' + slug + '/');
      const keyword = staticPage.locator('pre code.language-nutria .hljs-keyword').first();
      await expect(keyword).toHaveText('pkg');
      await expect(keyword).toHaveCSS('color', 'rgb(220, 185, 239)');
      await expect(staticPage.locator('pre code.language-nutria .hljs-string').first()).toBeVisible();
    }
    await expect(staticPage.locator('pre code.language-bash .hljs-comment').first()).toHaveText('# Hello, Nutria!');
  } finally { await context.close(); }
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/blog/nutria-programming-language-basics/');
  const keyword = page.locator('pre code.language-nutria .hljs-keyword').first();
  await expect(keyword).toHaveCSS('color', 'rgb(113, 54, 148)');
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('dark');
  await expect(keyword).toHaveCSS('color', 'rgb(220, 185, 239)');
  await page.getByRole('combobox', { name: 'Color theme' }).selectOption('light');
  await expect(keyword).toHaveCSS('color', 'rgb(113, 54, 148)');
});
