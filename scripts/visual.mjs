import { chromium } from '@playwright/test'
import { mkdirSync, writeFileSync, appendFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const scenarios = [
  ['porch', [0, 3.28, 2.33, 6, 2.1, 31], 6.47, 'clear', 65],
  ['exterior', [-8, 3.15, 21, 0, 4, 0], 17.93, 'clear', 39],
  ['rain', [-0.23, 3.17, -0.91, -3.95, 2.64, -2.4], 22.21, 'rain', 66],
  ['trail', [-8.8, 2.22, -6.52, -7.27, 2.74, -13], 8.4, 'clear', 64],
  ['lake', [2.36, 2.07, 29, 4, 1.1, 48], 17.15, 'clouds', 63],
  ['moon', [-2.87, 2.96, 1.96, 1.4, 5.19, 17], 22, 'clear', 77],
  ['coffee', [2.91, 3.14, -2.93, 4.44, 2.99, -3.54], 8.6, 'clouds', 55],
  ['garden', [6.88, 2.27, 1.01, 10, 1.91, -2.2], 9.5, 'clear', 64],
]
const bench = process.argv.includes('--bench'),
  base = process.env.DEV_URL || 'http://127.0.0.1:5193/',
  out = process.env.OUTPUT || 'artifacts/visual'
const duration = Number(process.env.DURATION || 30000)
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--force_high_performance_gpu', '--enable-unsafe-swiftshader', '--enable-webgl'],
})
const width = bench ? 1920 : Number(process.env.WIDTH || 1280),
  height = (width * 9) / 16
mkdirSync(out, { recursive: true })
const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD']).toString().trim()
const issues = []
try {
  const page = await browser.newPage({ viewport: { width, height } })
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text())
  })
  await page.goto(base)
  await page.click('[data-act=new]')
  await page.click('[data-act=enter]')
  await page.click('[data-act=skip]')
  const gpu = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  })
  const report = {
    date: new Date().toISOString(),
    commit,
    gpu,
    browser: browser.version(),
    width,
    height,
    duration: bench ? duration : 0,
    seed: 727,
  }
  const log = out + (bench ? '/bench.jsonl' : '/views.jsonl')
  writeFileSync(log, JSON.stringify(report) + '\n')
  console.log(report)
  const act = async (id) => page.click('[data-act="' + id + '"]')
  const shot = async (name) => {
    await page.waitForTimeout(450)
    await page.screenshot({ path: out + '/' + name + '.jpg', type: 'jpeg', quality: 87 })
  }
  if (!bench && !process.env.ONLY) {
    await act('bag')
    await shot('inventory')
    await act('back')
    await act('photo')
    await shot('photo')
    await act('back')
    await act('pause')
    await act('settings')
    await shot('settings')
    await act('back')
    await act('menu')
    await page.waitForSelector('[data-act=new]')
    await shot('menu')
    await page.setViewportSize({ width: 390, height: 844 })
    await shot('mobile')
    await page.setViewportSize({ width, height })
    await act('continue')
  }
  const selected = bench ? [1, 3, 2, 4, 6] : scenarios.map((_, i) => i)
  for (const i of selected) {
    const [name, cam, hour, sky, fov] = scenarios[i]
    if (process.env.ONLY && !process.env.ONLY.includes(name)) continue
    const detail = {
      name,
      cam,
      hour,
      sky,
      fov,
      preset: process.env.PRESET || 'balanced',
      photo: bench && i === 6,
    }
    await page.evaluate((data) => {
      history.replaceState(null, '', '?cam=' + data.cam.join(','))
      window.measurement = { ...data, frames: [] }
      document.dispatchEvent(new CustomEvent('scenario', { detail: window.measurement }))
    }, detail)
    await page.waitForFunction(() => window.measurement.frames.length >= 10)
    await page.waitForTimeout(bench ? 1800 : 400)
    if (!bench) await shot(name)
    else {
      await page.evaluate(() => (window.measurement.frames.length = 0))
      await page.waitForTimeout(duration)
    }
    const result = await page.evaluate(() => {
      const { stats, frames } = window.measurement
      const dt = frames
        .slice(1)
        .map((v, i) => v - frames[i])
        .sort((a, b) => a - b)
      const percentile = (q) => +dt[Math.floor(dt.length * q)].toFixed(2)
      return {
        ...stats,
        frames: dt.length,
        fps: +((1000 * dt.length) / (frames.at(-1) - frames[0])).toFixed(2),
        median: percentile(0.5),
        p95: percentile(0.95),
        p99: percentile(0.99),
      }
    })
    console.log(name, result.fps, result.p95, result.calls, result.triangles)
    appendFileSync(log, JSON.stringify({ ...detail, ...result }) + '\n')
  }
  if (issues.length) throw Error(issues.join('\n'))
} finally {
  await browser.close()
}
