import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('shows only the dedication on arrival and on the old story link', async ({ page }) => {
  for (const path of ['/', '/#story']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: 'За Габи' })).toBeVisible()
    await expect(page.locator('.dedication-message [aria-hidden="true"]')).toHaveText([
      /^Чудно нещо е човешката природа\./,
      /вече няколко месеца живеят.*да им го искам\.$/,
    ])
    await expect(page.locator('main section')).toHaveCount(1)
    await expect(page.locator('.stage, .scroll-cue, .progress, .tracker')).toHaveCount(0)
  }
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const results = await new AxeBuilder({ page }).analyze()
  expect(results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([])
})

test('reveals the words on ruled paper before signing', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const writing = page.locator('.notebook-writing')
  const words = writing.locator('.word')
  const signature = writing.locator('.dedication-signature img')
  await expect(words.first()).toHaveCSS('opacity', '1')
  await expect(words.last()).toHaveCSS('opacity', '0')
  await expect(signature).toHaveCount(0)
  expect(await writing.evaluate(el => getComputedStyle(el, '::before').backgroundImage))
    .toContain('repeating-linear-gradient')
  await expect(signature).toHaveAttribute('src', /letter-signature\.gif/, { timeout: 10000 })
  await expect(words.last()).toHaveCSS('opacity', '1')
})

test('shows the full message and static signature with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.dedication-message').last()).toContainText('вече няколко месеца живеят')
  await expect(page.locator('.dedication-signature img')).toHaveAttribute('src', /letter-signature\.png$/)
})

test('keeps the bouquet size stable when browser chrome changes viewport height', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 })
  await page.goto('/')
  const bouquet = page.locator('.bouquet')
  const before = await bouquet.boundingBox()
  expect(before).not.toBeNull()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => window.scrollTo(0, 200))
  const after = await bouquet.boundingBox()
  expect(after).not.toBeNull()
  expect(after!.width).toBeCloseTo(before!.width, 1)
  expect(after!.height).toBeCloseTo(before!.height, 1)
})
