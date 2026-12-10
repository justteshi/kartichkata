import { expect, test } from '@playwright/test'

test('serves static sharing metadata and correctly sized local assets', async ({ request }) => {
  const response = await request.get('/')
  const html = await response.text()
  expect(html).toContain('<title>Честит рожден ден, Габи</title>')
  expect(html).toContain('name="robots" content="noindex, nofollow, noarchive"')
  expect(html).toContain('property="og:title" content="Честит рожден ден, Габи"')
  expect(html).toContain('name="twitter:card" content="summary_large_image"')
  for (const [file, width, height] of [
    ['social-preview.png', 1200, 630],
    ['apple-touch-icon.png', 180, 180],
    ['favicon-32.png', 32, 32],
  ] as const) {
    const asset = await request.get(`/${file}`)
    expect(asset.ok()).toBe(true)
    expect(asset.headers()['content-type']).toContain('image/png')
    const bytes = await asset.body()
    expect(bytes.readUInt32BE(16)).toBe(width)
    expect(bytes.readUInt32BE(20)).toBe(height)
  }
  const icon = await request.get('/favicon.svg')
  expect(icon.ok()).toBe(true)
  expect(icon.headers()['content-type']).toContain('image/svg+xml')
})

test('keeps browser and sharing metadata aligned when switching languages', async ({ page }) => {
  await page.goto('/?lang=en')
  await expect(page).toHaveTitle('Happy birthday, Gabi')
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'en_US')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Happy birthday, Gabi')
  await page.getByRole('button', { name: 'Български', exact: true }).click()
  await expect(page).toHaveTitle('Честит рожден ден, Габи')
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'bg_BG')
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', 'Честит рожден ден, Габи')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Една малка изненада/)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow, noarchive')
})
