import { chromium, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const site = process.env.SITE_URL || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--force_high_performance_gpu'],
})
const p = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.log(m.text().slice(0, 600))
    errors.push(m.text())
  }
})
const act = (id) => p.locator('[data-act="' + id + '"]')
const click = (id) => act(id).click()
const shot = (name) => p.screenshot({ path: 'artifacts/aquarium/' + name + '.jpg', quality: 93 })
const output = async () => {
  await click('pause')
  await click('data')
  const file = p.waitForEvent('download')
  p.once('dialog', (d) => d.accept())
  await click('export')
  return JSON.parse(await readFile(await (await file).path(), 'utf8'))
}
const input = async (s) => {
  p.once('dialog', (d) => d.accept())
  await p.locator('input[type=file]').setInputFiles({
    name: 'fish.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(s)),
  })
  await expect(act('use')).toContainText('Bể cá')
}
try {
  // Measure the game's output through a parallel tap with only Effects audible.
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (...args) {
      if (args[0] instanceof AudioDestinationNode && !window.meter) {
        const a = (window.meter = this.context.createAnalyser())
        a.fftSize = 32768
        connect.call(this, a)
      }
      return connect.apply(this, args)
    }
  })
  const level = async (label, delay = 390) => {
    await p.waitForTimeout(delay)
    const peak = await p.evaluate(() => {
      const a = window.meter,
        samples = new Float32Array(a.fftSize)
      a.getFloatTimeDomainData(samples)
      return samples.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
    })
    console.log(label, peak)
    return peak
  }
  await p.goto(site)
  await click('settings')
  await click('tab:sound')
  for (const key of ['ui', 'music', 'ambience', 'weather']) {
    await p.locator('[name=' + key + ']').evaluate((el) => {
      el.value = '0'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  await click('back')
  await click('new')
  await click('enter')
  await click('skip')
  // A controlled collection includes two lengths of the same species.
  const s = await output()
  s.player = { x: 2.35, yaw: 0, z: -3.55, pitch: -0.11 }
  const roster = [
    ['carp', 54],
    ['trout', 46],
    ['glowfin', 39],
    ['perch', 30],
    ['silver', 15],
    ['carp', 37],
  ]
  s.fishBag = roster.map(([id, size]) => {
    s.bag[id] = (s.bag[id] || 0) + 1
    s.journal.fish[id] = Math.max(s.journal.fish[id] || 0, size)
    return { id, size, estimated: false, count: 1 }
  })
  await input(s)
  await p.waitForTimeout(2150)
  await shot('cabin-empty')
  await click('use')
  assert((await level('open tank')) > 0.0001)
  await shot('empty')
  for (let i = 0; i < roster.length; i++) {
    await click('stock')
    await click('transfer')
    if (!i) assert((await level('stock')) > 0.0001)
  }
  await expect(act('stock')).toBeDisabled()
  await p.waitForTimeout(3400)
  await shot('school')
  assert((await level('quiet', 600)) < 0.00001)
  await click('feedFish')
  assert((await level('feed')) > 0.0001)
  await shot('feed')
  await p.waitForTimeout(4550)
  await p.setViewportSize({ width: 390, height: 844 })
  await shot('phone')
  await click('retrieve')
  await p.selectOption('[name=specimen]', { index: 5 })
  await shot('select')
  await click('transfer')
  assert((await level('retrieve')) > 0.0001)
  await p.setViewportSize({ width: 1280, height: 720 })
  await click('back')
  await p.waitForTimeout(2100)
  await shot('cabin')
  await click('pause')
  await click('save')
  await expect(p.locator('output')).toContainText('Đã lưu')
  await p.reload()
  await click('continue')
  await expect(act('use')).toContainText('Bể cá')
  const data = await output()
  assert.equal(data.bag.carp, 1)
  assert.deepEqual(
    data.fishBag.map(({ care, ...f }) => f),
    [{ id: 'carp', size: 37, estimated: false, count: 1 }],
  )
  assert(
    data.fishBag[0].care.minutes > 0 &&
      data.tank.every((f) => f.care.minutes >= data.fishBag[0].care.minutes),
  )
  assert.deepEqual(
    data.tank.map((f) => [f.id, f.size]),
    roster.slice(0, -1),
  )
  assert.equal(data.journal.fish.carp, 54)
  await input(data)
  await click('use')
  await p.waitForTimeout(3300)
  await shot('reload')
  await p.keyboard.press('h')
  await p.waitForTimeout(500)
  await shot('watch')
  await p.keyboard.press('h')
  await click('back')
  await click('pause')
  await click('settings')
  await click('tab:sound')
  await p.locator('[name=sfx]').evaluate((el) => {
    el.value = '0'
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  await click('back')
  await click('resume')
  await click('use')
  await p.waitForTimeout(2600)
  await click('feedFish')
  assert((await level('effects off')) < 0.00001)
  assert.deepEqual(errors, [])
  console.log(site, 'tank, stock, feed, retrieval, restore, effects passed')
} catch (err) {
  await shot('failure')
  throw err
} finally {
  await browser.close()
}
