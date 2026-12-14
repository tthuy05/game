import { chromium, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const site = process.env.SITE_URL || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--force_high_performance_gpu'],
})
const ctx = await browser.newContext({ viewport: { width: 1080, height: 690 } })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url())
})
const act = (id) => page.locator('[data-act="' + id + '"]')
const click = (id) => act(id).click()
const exportFile = async () => {
  await click('pause')
  await click('data')
  const done = page.waitForEvent('download')
  page.once('dialog', (d) => d.accept())
  await click('export')
  return JSON.parse(await readFile(await (await done).path(), 'utf8'))
}
// Reposition through the public JSON importer. Keep all earned progress and
// use only player-facing actions for game transactions.
const visit = async (x, z, yaw, pitch, hint) => {
  const s = await exportFile()
  s.player = { x, z, yaw, pitch }
  page.once('dialog', (d) => d.accept())
  await page.locator('input[type=file]').setInputFiles({
    name: 'journey.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(s)),
  })
  await expect(act('use')).toContainText(hint, { timeout: 25000 })
  await click('use')
}
try {
  await page.goto(site)
  await click('settings')
  await page.selectOption('[name=preset]', 'low')
  await click('back')
  await click('new')
  await page.fill('#pet', 'Mây')
  await click('enter')
  await click('skip')
  await visit(3, 35, 0, -0.45, 'Câu cá')
  await act('reel').waitFor({ timeout: 90000 })
  await page.keyboard.press('e')
  await expect(page.locator('.activity')).toContainText('cm', { timeout: 20000 })
  await page.screenshot({ path: 'artifacts/verified-catch.jpg', quality: 92 })
  const landed = await page.locator('.activity strong').innerText()
  await click('back')
  console.log('Kept a fish', landed)
  await visit(-15, 22.4, 0, -0.46, 'Câu cá')
  await act('reel').waitFor({ timeout: 90000 })
  await click('reel')
  await act('release').waitFor({ timeout: 20000 })
  const released = await page.locator('.activity strong').innerText()
  await page.screenshot({ path: 'artifacts/verified-bank.jpg', quality: 92 })
  await click('release')
  await expect(act('pause')).toBeVisible({ timeout: 20000 })
  await click('journal')
  await expect(page.locator('section')).toContainText(released.split('·')[0].trim())
  await click('back')
  console.log('Released a fish', released)
  await visit(8, 0.9, 3.14, -0.59, 'Gieo')
  await click('sow:daisy')
  await expect(act('use')).toContainText('Tưới')
  await page.waitForTimeout(280)
  await click('use')
  await visit(-1.28, -5.09, -1.8, -0.4, 'Ngủ')
  await click('sleep')
  await visit(8, 0.9, 3.14, -0.59, 'Thu hoạch')
  console.log('Grew and harvested daisies')
  await visit(2.6, -3.5, 1.57, -0.26, 'Pha')
  await click('make:coffee')
  await click('next')
  await page.waitForTimeout(920)
  await click('next')
  await page.keyboard.press('b')
  await click('variant')
  await click('place')
  await click('back')
  await click('photo')
  await click('take')
  await expect(page.locator('output')).toContainText('album', { timeout: 20000 })
  await click('back')
  await click('pause')
  await click('save')
  await expect(page.locator('output')).toContainText('Đã lưu')
  await page.reload()
  await click('continue')
  const s = await exportFile()
  const records = Object.keys(s.journal.fish)
  assert.equal(
    records.reduce((sum, id) => sum + (s.bag[id] || 0), 0),
    1,
  )
  assert.equal(records.length, landed.split('·')[0] === released.split('·')[0] ? 1 : 2)
  const kept = records.find((id) => s.bag[id] === 1)
  assert(kept)
  assert(s.journal.fish[kept] >= parseInt(landed.split('·')[1]))
  assert.equal(s.bag.daisy, 2)
  assert.equal(s.bag.coffee, 1)
  assert.equal(s.bag.beans, 4) // Four at spawn, one from sleep, one used in coffee.
  assert.equal(s.bag.rug, 0)
  assert.equal(s.decor.mat.variant, 1)
  assert.equal(s.pet.name, 'Mây')
  assert.equal(s.clock.day, 2)
  assert.equal(s.garden[0].seed, '')
  assert.deepEqual(s.journal.plants, ['daisy'])
  assert.equal(s.journal.moments.length, 1)
  for (const id of ['catch', 'sow', 'sleep', 'harvest', 'brew', 'decorate', 'photo'])
    assert(s.unlocks.includes(id), id)
  assert.deepEqual(errors, [])
  console.log(site, 'combined reload and export passed', s.journal, s.unlocks)
} finally {
  await browser.close()
}
