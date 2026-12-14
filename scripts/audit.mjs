import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
const site = process.env.SITE_URL || 'http://127.0.0.1:4173/'
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--force_high_performance_gpu', '--enable-webgl', '--enable-unsafe-swiftshader'],
})
const ctx = await browser.newContext({ viewport: { width: 1152, height: 720 }, acceptDownloads: true })
const p = await ctx.newPage()
const errors = []
const watch = (page) => {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
}
watch(p)
const act = (id, page = p) => page.locator('[data-act="' + id + '"]')
const click = (id, page = p) => act(id, page).click()
const pause = () => click('pause')
const saved = () =>
  p.waitForFunction(() => document.querySelector('output').textContent.includes('Đã lưu'))
const dbAction = async (op) =>
  p.evaluate(
    (op) =>
      new Promise((yes, no) => {
        const req = indexedDB.open('little-cabin')
        req.onerror = () => no(req.error)
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction('world', 'readwrite'),
            s = tx.objectStore('world')
          const get = s.get('main')
          if (op === 'corrupt') s.put({ schemaVersion: 99 }, 'main')
          tx.oncomplete = () => {
            db.close()
            yes(get.result)
          }
          tx.onabort = () => no(tx.error)
        }
      }),
    op,
  )
try {
  const response = await p.goto(site)
  assert.equal(response.status(), 200)
  await act('new').waitFor()
  console.log('Loaded', p.url(), await p.title())
  mkdirSync('artifacts', { recursive: true })
  await p.screenshot({ path: 'artifacts/verified-menu.jpg' })
  await click('new')
  await click('enter')
  await click('skip')
  const gl = await p.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  console.log('WebGL2', gl)
  await p.keyboard.down('w')
  await p.waitForTimeout(1450)
  await p.keyboard.up('w')
  await pause()
  await click('save')
  await saved()
  const before = await dbAction('get')
  assert(before.player.z > 3, 'Movement did not reach the steps')
  await p.waitForTimeout(1100)
  await click('save')
  await p.waitForTimeout(220)
  const after = await dbAction('get')
  assert.equal(before.clock.minute, after.clock.minute)
  await click('home')
  await click('lock')
  await p.waitForTimeout(420)
  const locked = await p.evaluate(() => !!document.pointerLockElement)
  console.log('Pointer lock', locked ? 'granted' : 'unavailable')
  if (locked) {
    await p.evaluate(() => document.exitPointerLock())
    await act('resume').waitFor()
    await click('resume')
  }
  await p.keyboard.press('b')
  await click('slot:tabletop')
  await click('pick:pot')
  await click('rotate')
  await click('place')
  await click('back')
  await pause()
  await click('save')
  await p.waitForTimeout(400)
  const stored = await dbAction('get')
  assert.equal(stored.decor.tabletop.item, 'pot')
  assert.equal(stored.decor.tabletop.rotation, 1)
  await click('menu')
  await act('continue').waitFor()
  await p.reload()
  await click('continue')
  await p.keyboard.press('b')
  await click('slot:tabletop')
  assert.match(await act('place').textContent(), /Thay món/)
  await click('back')
  await click('photo')
  await click('take')
  await p.waitForFunction(() => document.querySelector('output').textContent.includes('album'))
  await click('album')
  await click('view:0')
  const size = await p.locator('.gallery img').evaluate(async (img) => {
    await img.decode()
    return [img.naturalWidth, img.naturalHeight]
  })
  assert(size[0] > 300)
  assert(size[1] > 200)
  console.log('Motion, pause, decor reload and album', size)
  await click('back')
  await click('back')
  await pause()
  await click('save')
  await p.waitForTimeout(600)
  const other = await ctx.newPage()
  watch(other)
  await other.goto(site)
  await click('continue', other)
  await p.bringToFront()
  if (await act('pause').isVisible()) await pause()
  await click('save')
  await p.waitForTimeout(540)
  await other.bringToFront()
  if (await act('pause', other).isVisible()) await click('pause', other)
  await click('save', other)
  await other.waitForFunction(() => document.querySelector('output').textContent.includes('Tab khác'))
  await other.close()
  await p.bringToFront()
  console.log('Conflicting write rejected')
  await dbAction('corrupt')
  await p.reload()
  await click('data')
  p.once('dialog', (d) => d.accept())
  await click('restore')
  await act('pause').waitFor()
  await saved()
  assert.equal((await dbAction('get')).schemaVersion, 3)
  console.log('Backup restored')
  await pause()
  await click('settings')
  for (const preset of ['low', 'high', 'ultra', 'print', 'balanced', 'low', 'balanced']) {
    await p.selectOption('[name=preset]', preset)
    await p.waitForTimeout(380)
  }
  await click('back')
  await click('resume')
  for (let i = 0; i < 3; i++) {
    await pause()
    await click('menu')
    await click('new')
    p.once('dialog', (d) => d.accept())
    await click('enter')
    await act('pause').waitFor()
    assert.equal(await p.locator('canvas').count(), 1)
  }
  console.log('Preset changes and three restarts passed')
  await p.evaluate(() => {
    const orig = IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction = function (...args) {
      const tx = orig.apply(this, args)
      if (args[1] === 'readwrite') throw new DOMException('Simulated quota', 'QuotaExceededError')
      return tx
    }
  })
  await pause()
  await click('save')
  await p.waitForFunction(() => document.querySelector('output').textContent.includes('Chưa lưu'))
  await click('resume')
  await click('photo')
  await click('take')
  await p.waitForFunction(() =>
    document.querySelector('output').textContent.includes('Không lưu được ảnh'),
  )
  console.log('Simulated save and album quota errors reported')
  await p.reload()
  await click('continue')
  const supported = await p.evaluate(() => {
    const lose = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context')
    lose?.loseContext()
    return !!lose
  })
  if (supported) {
    await p.getByText('Thử lại').click()
    await act('continue').waitFor()
    console.log('Context loss, reload and save recovery passed')
  }
  assert.deepEqual(errors, [])
  console.log('No HTTP or runtime errors')
} catch (error) {
  await p.screenshot({ path: 'artifacts/audit-failed.jpg' })
  console.error(errors)
  throw error
} finally {
  await browser.close()
}
