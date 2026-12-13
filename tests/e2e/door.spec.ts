import { test, expect } from '@playwright/test'
test('porch light, door, bag and pause', async ({ page }) => {
  await page.goto('./')
  const act = (id: string) => page.locator('[data-act="' + id + '"]')
  await act('new').click()
  await act('enter').click()
  await act('skip').click()
  const turn = async (dx: number) => {
    await page.mouse.move(820, 400)
    await page.mouse.down()
    await page.mouse.move(820 - dx, 400, { steps: 3 })
    await page.mouse.up()
  }
  await turn(350)
  await expect(act('use')).toContainText('Đèn hiên')
  await act('use').click()
  await expect(act('use')).toContainText('Bật')
  await turn(456)
  await turn(383)
  await expect(act('use')).toContainText('Mở cửa')
  await page.waitForTimeout(270)
  await page.keyboard.press('e')
  await expect(act('use')).toContainText('Đóng cửa')
  await page.waitForTimeout(275)
  await page.keyboard.press('e')
  await expect(act('use')).toContainText('Mở cửa')
  await act('bag').click()
  await expect(page.locator('.list')).toContainText('Bạc hà')
  await page.keyboard.press('Escape')
  await expect(act('pause')).toBeVisible()
  // The door unlocks a seed absent from a new save. Wait for the debounced autosave.
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const req = indexedDB.open('little-cabin')
            req.onsuccess = () => resolve(req.result)
            req.onerror = () => reject(req.error)
          })
          const read = db.transaction('world').objectStore('world').get('main')
          db.close()
          return new Promise<boolean>((resolve) => {
            read.onsuccess = () =>
              resolve(read.result?.bag?.['seed-berry'] === 1 && !read.result.house.open)
          })
        }),
      { intervals: [100, 300, 500], timeout: process.env.CI ? 90000 : 12000 },
    )
    .toBe(true)
  await page.reload()
  await act('continue').click()
  await expect(act('use')).toContainText('Mở cửa')
  await act('bag').click()
  await expect(page.locator('.list')).toContainText('Hạt · Dâu tây')
})
