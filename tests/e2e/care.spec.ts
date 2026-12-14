import { test, expect } from '@playwright/test'
import { newSave } from '../../src/game/state'

test('raise and release one of two identical aquarium fish after upgrading a save', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const act = (id: string) => page.locator('[data-act="' + id + '"]')
  const click = (id: string) => act(id).click()
  const old = newSave()
  old.schemaVersion = 3
  old.gameVersion = '1.2.0'
  old.tutorial = false
  old.player = { x: 2.35, z: -3.55, yaw: 0, pitch: -0.11 }
  old.journal.fish.carp = 54
  old.tank = Array.from({ length: 2 }, () => ({ id: 'carp', size: 54, estimated: false }))
  await page.goto('./')
  await click('data')
  page.once('dialog', (d) => d.accept())
  await page
    .locator('input[type=file]')
    .setInputFiles({
      name: 'old.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(old)),
    })
  await expect(act('use')).toContainText('Bể cá')
  await click('use')
  await click('resident:1')
  await click('rename')
  const input = page.locator('[name=fishName]')
  await input.fill('Mây')
  await input.press('Enter')
  await expect(page.locator('.fish-pin')).toHaveText('Mây')
  await click('rename')
  await input.fill('Mây & Mơ')
  await click('saveName')
  await click('feedFish')
  await expect(page.locator('.tank-care')).toContainText('Đang lớn')
  await expect(act('resident:1')).toHaveText(/Mây & Mơ · Cá chép · 5(4\.[1-9]|[5-7])/, {
    timeout: process.env.CI ? 90000 : 20000,
  })
  await click('toLake')
  await expect(page.getByRole('dialog')).toContainText('Mây & Mơ')
  await page.keyboard.press('Escape')
  await expect(page.locator('.tank-label button')).toHaveCount(2)
  await click('back')
  await click('pause')
  await click('save')
  await expect(page.locator('output')).toContainText('Đã lưu')
  await page.reload()
  await click('continue')
  await click('use')
  await expect(act('resident:1')).toContainText('Mây & Mơ')
  await click('resident:1')
  await click('toLake')
  await click('releaseResident')
  await expect(page.locator('.fishing .activity')).toContainText('Mây & Mơ')
  await expect(page.locator('.tank-label button')).toHaveCount(1, {
    timeout: process.env.CI ? 90000 : 20000,
  })
  await expect(page.locator('.tank-label')).not.toContainText('Mây')
  await click('back')
  await expect(act('use')).toContainText('Bể cá')
  await click('pause')
  await click('save')
  await expect(page.locator('output')).toContainText('Đã lưu')
  await page.reload()
  await click('continue')
  await click('journal')
  await expect(page.locator('section')).toContainText('Cá chép · 54 cm')
  await click('back')
  await click('use')
  await expect(page.locator('.tank-label button')).toHaveCount(1)
  await expect(act('stock')).toBeDisabled()
  expect(errors).toEqual([])
})
