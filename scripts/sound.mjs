import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const site = process.env.SITE_URL || 'http://127.0.0.1:4173/'
const b = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--force_high_performance_gpu'],
})
try {
  const p = await b.newPage({ viewport: { width: 960, height: 600 } })
  const errors = []
  p.on('pageerror', (error) => errors.push(error.message))
  // Tap the real master output, leaving the original connection and samples intact.
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (...args) {
      if (args[0] instanceof AudioDestinationNode && !window.meter) {
        window.meter = this.context.createAnalyser()
        window.meter.fftSize = 8192
        connect.call(this, window.meter)
      }
      return connect.apply(this, args)
    }
  })
  const level = async (name, delay) => {
    await p.waitForTimeout(delay)
    const sample = await p.evaluate(() => {
      const a = window.meter
      const values = new Float32Array(a.fftSize)
      a.getFloatTimeDomainData(values)
      return {
        state: a.context.state,
        rms: Math.sqrt(values.reduce((s, v) => s + v * v, 0) / values.length),
        peak: Math.max(...values.map(Math.abs)),
      }
    })
    console.log(name, sample)
    assert.equal(sample.state, 'running')
    assert(sample.peak < 1)
    return sample.rms
  }
  const click = (id) => p.click('[data-act="' + id + '"]')
  await p.goto(site)
  await p.waitForSelector('[data-act=new]')
  assert(await p.evaluate(() => !window.meter))
  await click('new')
  await click('enter')
  await click('skip')
  assert((await level('porch', 1700)) > 0.0001)
  await click('pause')
  await click('relax')
  await p.selectOption('[name=seat]', 'jetty')
  await p.selectOption('[name=weather]', 'rain')
  await p.selectOption('[name=time]', 'night')
  assert((await level('rain on jetty', 4800)) > 0.0001)
  await p.selectOption('[name=seat]', 'reading')
  assert((await level('rain inside', 2400)) > 0.0001)
  await click('back')
  await click('pause')
  await click('settings')
  await click('tab:sound')
  await p.check('[name=muted]')
  await click('back')
  await click('resume')
  assert((await level('muted', 1700)) < 0.00001)
  // Isolate music at the output to verify the switch changes real audio.
  await click('pause')
  await click('settings')
  await click('tab:sound')
  for (const key of ['ambience', 'weather', 'sfx', 'ui']) {
    await p.locator('[name=' + key + ']').evaluate((el) => {
      el.value = '0'
      el.dispatchEvent(new Event('input', { bubbles: true }))
    })
  }
  await p.uncheck('[name=muted]')
  assert(await p.isChecked('[name=chill]'))
  await click('back')
  await click('resume')
  assert((await level('music only', 2300)) > 0.0001)
  await click('chill')
  assert((await level('music off', 2200)) < 0.00001)
  await p.keyboard.press('m')
  assert((await level('music via M', 1900)) > 0.0001)
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
