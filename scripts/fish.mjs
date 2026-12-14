import assert from 'node:assert/strict'
import { chromium, expect } from '@playwright/test'
import { createServer } from 'vite'

// Development-only visual fixtures. Control just the catch selection so rare
// species and specific lengths are reproducible. journey.mjs uses natural rolls.
const server = await createServer({
  base: '/',
  server: { port: 5243, strictPort: true, host: '127.0.0.1' },
})
await server.listen()
let browser
try {
  browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-unsafe-swiftshader', '--force_high_performance_gpu'],
  })
  const page = await browser.newPage({ viewport: { width: 1200, height: 684 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  const act = (id) => page.locator('[data-act="' + id + '"]')
  const click = (id) => act(id).click()
  const shot = (name) => page.screenshot({ path: 'artifacts/fishing/' + name + '.jpg', quality: 93 })
  await page.goto('http://127.0.0.1:5243/?pose=3,35,0,-0.5')
  for (const id of ['new', 'enter', 'skip']) await click(id)
  await page.evaluate(async () => {
    const { Fishing } = await import('/src/game/fishing.ts')
    const { Tackle } = await import('/src/world/tackle.ts')
    const start = Fishing.prototype.start,
      update = Tackle.prototype.update
    Fishing.prototype.start = function (...args) {
      start.apply(this, args)
      this.fish = window.kind
      this.size = window.cm
      this.wait = 1.2
    }
    Tackle.prototype.update = function (...args) {
      update.apply(this, args)
      const [f, cam] = args
      window.phase = f.phase
      window.elapsed = f.elapsed
      if (f.phase === 'idle' || f.phase === 'cast') return
      const visible = [...this.catchModels.values()].filter((m) => m.visible)
      const fish = visible[0]
      if (
        visible.length !== 1 ||
        fish.name !== window.kind ||
        Math.abs(fish.scale.x * 100 - window.cm) > 1e-6
      )
        throw Error('Catch identity or length changed')
      if (f.phase === 'result') {
        cam.updateMatrixWorld()
        const pt = fish.position.clone().project(cam)
        if (Math.max(Math.abs(pt.x), Math.abs(pt.y)) > 0.5 || Math.abs(pt.z) > 1)
          throw Error('Catch is outside the view')
      }
      const tail = fish.children[1].morphTargetInfluences[0]
      const samples = (window.motion[f.phase] ??= new Set())
      samples.add(Math.round(tail * 1000))
    }
  })
  await page.waitForTimeout(600)
  await shot('swim')
  for (const [kind, cm, name] of [
    ['carp', 54, 'Cá chép'],
    ['perch', 28, 'Cá rô'],
    ['trout', 47, 'Cá hồi hồ'],
    ['glowfin', 36, 'Cá vây trăng'],
    ['silver', 12, 'Cá ánh bạc'],
  ]) {
    if (kind === 'silver') await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(([kind, cm]) => Object.assign(window, { kind, cm, motion: {} }), [kind, cm])
    await click('use')
    await act('reel').waitFor()
    await click('reel')
    if (kind === 'carp') {
      await page.waitForFunction(() => window.phase === 'reeling' && window.elapsed >= 0.65)
      await shot('haul')
    }
    await act('release').waitFor()
    await expect(page.locator('.activity strong')).toContainText(name + ' · ' + cm + ' cm')
    await page.waitForTimeout(460)
    await shot(kind)
    if (kind === 'carp') {
      await click('release')
      await page.waitForFunction(() => window.phase === 'releasing' && window.elapsed >= 0.42)
      await shot('return')
      await page.waitForFunction(() => window.phase === 'releasing' && window.elapsed >= 0.94)
      await shot('splash')
      await act('use').waitFor()
    } else await click('back')
    const motion = await page.evaluate(() =>
      Object.fromEntries(Object.entries(window.motion).map(([k, v]) => [k, v.size])),
    )
    console.log(kind, cm, motion)
    assert(motion.reeling > 1 && motion.result > 1)
    if (kind === 'carp') assert(motion.releasing > 1)
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
