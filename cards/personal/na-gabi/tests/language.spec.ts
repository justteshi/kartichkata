import { expect, test } from '@playwright/test'

test('shows only Bulgarian even with a saved English preference or old link', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('gabi-language', 'en'))
  for (const path of ['/', '/?lang=en']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: 'За Габи' })).toBeVisible()
    await expect(page).toHaveTitle('За Габи')
    await expect(page.locator('html')).toHaveAttribute('lang', 'bg')
    await expect(page.getByRole('button', { name: 'English', exact: true })).toHaveCount(0)
  }
})
