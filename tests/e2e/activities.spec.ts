import { expect, test, type Page } from '@playwright/test'
const dev = 'http://127.0.0.1:5193' + (process.env.BASE_PATH || '/')
test.skip(!!process.env.SITE_URL, 'Development camera fixture is excluded from release')
export const act = (page: Page, id: string) => page.locator('[data-act="' + id + '"]')
export async function walk(page: Page, pose: string) {
  await page.goto(dev + '?pose=' + pose)
  await act(page, 'new').click()
  await act(page, 'enter').click()
  await act(page, 'skip').click()
}
test('cast, reel and keep a fish', async ({ page }) => {
  await walk(page, '3,35,0,-0.45')
  await expect(act(page, 'use')).toContainText('Câu cá')
  await act(page, 'use').click()
  await act(page, 'reel').click({ timeout: 55000 })
  await expect(page.locator('.activity')).toContainText('cm')
  await act(page, 'back').click()
  await act(page, 'bag').click()
  await act(page, 'cat:fish').click()
  await expect(page.locator('.list')).toContainText('× 1')
})
