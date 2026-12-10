import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('switches languages without resetting the bookshelf or scratch card', async ({ page }) => {
  await page.goto('/?lang=en#story')
  await page.getByRole('button', { name: 'A Place to Belong', exact: true }).click()
  const scratch = page.getByRole('button', { name: /Scratch card\. Press Enter/ })
  await scratch.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('button', { name: 'Български', exact: true }).click()

  await expect(page.locator('html')).toHaveAttribute('lang', 'bg')
  await expect(page).toHaveTitle('Честит рожден ден, Габи')
  await expect(page.getByRole('button', { name: 'Място за теб', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Пожеланието е разкрито' })).toHaveAttribute('aria-disabled', 'true')
  await page.getByRole('button', { name: 'Мечти', exact: true }).click()

  await page.getByRole('button', { name: 'English', exact: true }).click()
  await expect(page.getByRole('button', { name: 'A Place to Belong', exact: true })).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Български', exact: true }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'bg')
})

test('Bulgarian intro, Cyrillic font selection, and phone layout work', async ({ page }) => {
  await page.goto('/?lang=bg#intro')
  await page.getByRole('button', { name: 'Отвори печата' }).click()
  const candles = page.getByRole('button', { name: /Духни свещичка/ })
  await expect(candles).toHaveCount(5, { timeout: 6_000 })
  for (let index = 0; index < 5; index += 1) await candles.nth(index).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Честит рожден ден, Габи' })).toBeVisible({ timeout: 5_000 })
  await expect(page.locator('h1')).toHaveCSS('font-family', /Literata/)
  await expect(page.locator('.lede').first()).toHaveCSS('font-family', /Inter/)
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
  await page.screenshot({ path: `/tmp/birthday-bg-${test.info().project.name}.png`, fullPage: true })
})
