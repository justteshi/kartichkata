import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/?lang=en#story')
  await expect(page.locator('#story')).toBeVisible()
})

test('opens the envelope on refresh and replay', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Break the seal' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Break the seal' })).toBeVisible()
  await expect(page.locator('#story')).toHaveCount(0)
  await page.goto('/?lang=en#story')
  await page.getByRole('button', { name: 'Watch it again' }).click()
  await expect(page.getByRole('button', { name: 'Break the seal' })).toBeVisible()
})

test('keeps the complete envelope, cake, and birthday-title journey working', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Break the seal' }).click()
  await expect(page.getByRole('heading', { name: /Make a wish/ })).toBeVisible({ timeout: 5_000 })

  const candles = page.getByRole('button', { name: /Blow out candle/ })
  await expect(candles).toHaveCount(5)
  for (let index = 0; index < 5; index += 1) await candles.nth(index).click()

  await expect(page.getByRole('heading', { level: 1, name: /Happy birthday, Gabi/i })).toBeVisible({ timeout: 4_000 })
})

test('keeps every chapter in stable document flow without horizontal drift', async ({ page }) => {
  const sections = page.locator('#story > section')
  await expect(sections).toHaveCount(8)
  await expect(page.locator('#wishes, #letter')).toHaveCount(0)

  const layout = await page.evaluate(() => {
    const chapters = [...document.querySelectorAll<HTMLElement>('#story > section')]
    const before = chapters.map(chapter => chapter.offsetTop)
    window.scrollTo(0, document.body.scrollHeight / 2)
    const after = chapters.map(chapter => chapter.offsetTop)
    return {
      before,
      after,
      viewportWidth: document.documentElement.clientWidth,
      documentWidth: document.documentElement.scrollWidth,
    }
  })

  expect(layout.after).toEqual(layout.before)
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth)
})

test('supports keyboard interaction for the scratch card', async ({ page }) => {
  const scratch = page.getByRole('button', { name: /Scratch card\. Press Enter/ })
  await scratch.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('Looking back')).toBeVisible()
})

test('has no automatically detectable serious accessibility violations', async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze()
  const serious = results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')
  expect(serious).toEqual([])
})

test('shows petting progress up to five and preserves the cat milestones', async ({ page }) => {
  const cat = page.getByRole('button', { name: 'Pet the cat', exact: true })
  const progress = page.locator('.cat-progress [aria-hidden="true"]')
  await expect(progress).toHaveText('0/5')
  for (let count = 1; count <= 10; count += 1) {
    await cat.click()
    await expect(progress).toHaveText(`${Math.min(count, 5)}/5`)
    if (count === 5) await expect(page.getByText('She likes you, Gabi.', { exact: true })).toBeVisible()
  }
  await expect(page.getByText('Certified cat whisperer.', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Български', exact: true }).click()
  await expect(progress).toHaveText('5/5')
  await expect(page.getByText('Котките определено те разбират.', { exact: true })).toBeVisible()
})

test('fills the viewport and holds chapter animations until the chapter is in view', async ({ page }) => {
  const sizes = await page.locator('#story > section').evaluateAll(sections => sections.map(section => section.getBoundingClientRect().height))
  const viewportHeight = await page.evaluate(() => window.innerHeight)
  for (const height of sizes) expect(height).toBeGreaterThanOrEqual(viewportHeight - 1)

  const mountain = page.locator('#mountain')
  const marker = mountain.locator('circle').last()
  await page.evaluate(() => {
    const section = document.getElementById('mountain')!
    window.scrollTo(0, section.offsetTop - window.innerHeight * 0.8)
  })
  await expect(mountain).toHaveAttribute('data-entered', 'false')
  // Even after the entire animation duration, a glimpse cannot consume it.
  await page.waitForTimeout(4_000)
  await expect(marker).toHaveAttribute('cy', '232')

  await page.evaluate(() => window.scrollTo(0, document.getElementById('mountain')!.offsetTop))
  await expect(mountain).toHaveAttribute('data-entered', 'true')
  await expect.poll(() => marker.getAttribute('cy'), { timeout: 7_000 }).not.toBe('232')
  await expect(mountain.locator('.hike-caption .message-option[data-active="true"]')).toContainText('Stay a little while', { timeout: 7_000 })
})
