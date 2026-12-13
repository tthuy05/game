import { test, expect } from '@playwright/test'
test('WebGL2 canvas starts without errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.goto('./')
  await expect(page.getByRole('button', { name: 'Bắt đầu' })).toBeVisible()
  await expect(page.locator('canvas').first()).toBeVisible()
  expect(
    await page
      .locator('canvas')
      .first()
      .evaluate((c) => !!(c as HTMLCanvasElement).getContext('webgl2')),
  ).toBe(true)
  expect(errors).toEqual([])
})
