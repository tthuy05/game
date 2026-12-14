import { test, expect } from '@playwright/test'
test('preferences change resolution, persist and switch language', async ({ page }) => {
  await page.goto('./')
  const a = (id: string) => page.locator('[data-act="' + id + '"]').click()
  await a('settings')
  await page.selectOption('[name=preset]', 'low')
  await expect(page.locator('canvas')).toHaveAttribute('width', '643')
  await a('tab:sound')
  await page.check('[name=muted]')
  await a('tab:controls')
  await page.selectOption('[name=lang]', 'en')
  await page.reload()
  await expect(page.locator('[data-act=new]')).toContainText('New game')
  await a('settings')
  await expect(page.locator('[name=preset]')).toHaveValue('low')
  await a('tab:sound')
  await expect(page.locator('[name=muted]')).toBeChecked()
})
test('WebGL recovery and retry', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('lost')) {
      sessionStorage.setItem('lost', '1')
      const get = HTMLCanvasElement.prototype.getContext
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: function (this: HTMLCanvasElement, ...args: unknown[]) {
          return args[0] === 'webgl2' ? null : Reflect.apply(get, this, args)
        },
      })
    }
  })
  await page.goto('./')
  await page.getByText('Thử lại').click()
  await expect(page.locator('[data-act=new]')).toBeVisible()
})
test('portrait touch and rotation', async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    baseURL,
  })
  await page.goto('./')
  for (const id of ['new', 'enter', 'skip']) await page.locator('[data-act="' + id + '"]').tap()
  await expect(page.locator('.stick')).toBeVisible()
  const dev = await page.context().newCDPSession(page)
  const point = (x: number, y: number, id: number) => ({ x, y, id })
  await dev.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [point(68, 650, 1), point(297, 381, 2)],
  })
  await dev.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [point(68, 580, 1), point(160, 362, 2)],
  })
  await page.waitForTimeout(460)
  await dev.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.setViewportSize({ width: 844, height: 390 })
  await page.locator('[data-act=pause]').tap()
  await page.locator('[data-act=resume]').tap()
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(844)
  await page.close()
})

test('independent chill music toggle survives reload and responds to M', async ({ page }) => {
  await page.goto('./')
  const music = page.locator('[data-act=chill]')
  await expect(music).toHaveAttribute('aria-pressed', 'true')
  await music.click()
  await expect(music).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await expect(music).toHaveAttribute('aria-pressed', 'false')
  await page.click('[data-act=settings]')
  await page.click('[data-act="tab:sound"]')
  await expect(page.locator('[name=chill]')).not.toBeChecked()
  await expect(page.locator('[name=muted]')).not.toBeChecked()
  await page.click('[data-act=back]')
  await page.keyboard.press('m')
  await expect(music).toHaveAttribute('aria-pressed', 'true')
})
