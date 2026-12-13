import { chromium, firefox, webkit } from '@playwright/test'
const site = process.env.SITE_URL || 'http://127.0.0.1:4173/'
for (const [name, browser, config] of [
  ['Edge', chromium, { channel: 'msedge' }],
  ['Firefox', firefox, {}],
  ['WebKit', webkit, {}],
]) {
  let run
  try {
    run = await browser.launch(config)
    const page = await run.newPage({ viewport: { width: 1024, height: 640 } })
    const problems = []
    page.on('pageerror', (e) => problems.push(e.message))
    await page.goto(site)
    await page.waitForSelector('[data-act=new],main section')
    const game = page.locator('[data-act=new]')
    if (!(await game.count())) {
      console.log(
        name,
        run.version(),
        'WebGL2 capability',
        await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2')),
        'recovery:',
        await page.locator('main').innerText(),
        problems,
      )
      continue
    }
    await game.click()
    await page.click('[data-act=enter]')
    await page.waitForSelector('#clock')
    await page.keyboard.down('w')
    await page.waitForTimeout(600)
    await page.keyboard.up('w')
    await page.keyboard.press('Escape')
    await page.click('[data-act=save]')
    await page.waitForFunction(() => document.querySelector('output').textContent.includes('Đã lưu'))
    await page.reload()
    await page.click('[data-act=continue]')
    await page.waitForSelector('#clock')
    console.log(
      name,
      run.version(),
      'Load, new game, movement input, pause, save, reload and continue',
      problems.length ? problems : 'PASS',
    )
  } catch (e) {
    console.error(name, String(e).slice(0, 450))
  } finally {
    await run?.close()
  }
}
