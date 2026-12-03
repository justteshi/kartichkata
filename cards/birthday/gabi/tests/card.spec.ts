import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/?lang=en#story')
  await expect(page.locator('#story')).toBeVisible()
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
  await expect(sections).toHaveCount(10)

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

test('supports keyboard interaction for wishes and the scratch card', async ({ page }) => {
  const card = page.getByRole('group', { name: /Higher trails birthday wish/ })
  await card.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('group', { name: /Slow mornings birthday wish/ })).toBeVisible()

  const scratch = page.getByRole('button', { name: /Scratch card\. Press Enter/ })
  await scratch.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByText('For your brightest days')).toBeVisible()
})

test('has no automatically detectable serious accessibility violations', async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze()
  const serious = results.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')
  expect(serious).toEqual([])
})

test('cat looks upward after its clue is found and keeps the pose on further taps', async ({ page }) => {
  await page.getByRole('button', { name: 'Find out who wrote it' }).click()
  await page.getByRole('button', { name: 'Happy Endings', exact: true }).click()
  const flag = page.getByRole('button', { name: 'The flag at the summit' })
  await flag.scrollIntoViewIfNeeded()
  await flag.click({ timeout: 10_000 })
  const cat = page.getByRole('button', { name: 'Pet the cat', exact: true })
  await cat.scrollIntoViewIfNeeded()
  const head = page.locator('.cat-head')
  const before = await head.boundingBox()
  await cat.click()
  await expect(page.locator('.tracker-clue')).toContainText('cat keeps looking up')
  await expect.poll(async () => (await head.boundingBox())!.y - before!.y).toBeLessThan(-8)
  await expect(page.locator('.cat-eyes')).toBeVisible()
  await expect.poll(() => page.locator('.cat-pupils').evaluate(element => new DOMMatrix(getComputedStyle(element).transform).m42)).toBeCloseTo(-4, 1)
  await page.screenshot({ path: `/tmp/cat-clue-${test.info().project.name}.png` })
  await cat.click()
  await expect(page.locator('.cat-eyes')).toBeVisible()
  await expect(page.locator('.cat-eyes')).toHaveCSS('animation-name', 'none')
  await expect.poll(async () => (await head.boundingBox())!.y - before!.y).toBeLessThan(-8)
  await page.getByRole('button', { name: 'An old, bright star' }).focus()
  await page.keyboard.press('Enter')
  await expect(head).not.toHaveClass(/cat-head-looking-up/)
})
