import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false },
})
let b
try {
  await server.listen()
  b = await chromium.launch()
  for (const [width, height, name] of [
    [1280, 760, 'desk'],
    [390, 844, 'mobile'],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: name === 'mobile',
    })
    p.setDefaultTimeout(3500)
    const errors = []
    p.on('pageerror', (err) => errors.push(err.message))
    await p.goto(server.resolvedUrls.local[0])
    for (let i = 0; i < 5; i++) {
      if (i) {
        if (name === 'mobile') {
          await p.selectOption('#category', String(i))
          await p.locator('#category').blur()
        } else await p.locator('nav button').nth(i).click()
      }
      await p.waitForSelector('.outgoing', { state: 'detached' })
      await p.evaluate(() =>
        Promise.all([...document.images].map((img) => img.decode())),
      )
      assert.equal(await p.locator('main').getAttribute('data-room'), String(i))
      assert(
        await p.evaluate(() =>
          [...document.images].every((im) => im.naturalWidth),
        ),
      )
      assert(
        await p.evaluate(() =>
          [...document.querySelectorAll('#rail .piece')].every(
            (el) =>
              el.getBoundingClientRect().bottom <
              document.querySelector('footer').getBoundingClientRect().top,
          ),
        ),
      )
    }
    const item = p.locator('#rail .piece').nth(4)
    const box = await item.boundingBox()
    await p.mouse.move(box.x + box.width / 2, box.y + 80)
    await p.mouse.down()
    await p.mouse.move(width * 0.72, box.y + 80, { steps: 6 })
    await p.mouse.up()
    assert.equal(await p.locator('dialog').isVisible(), false)
    await p.waitForTimeout(800)
    if (name === 'mobile') await item.tap()
    else await item.click()
    await p.getByText('Mặt sau', { exact: true }).click()
    await p.waitForSelector('.faces button:last-child[aria-pressed="true"]')
    assert.equal(
      await p.locator('.faces button').last().getAttribute('aria-pressed'),
      'true',
    )
    await p.locator('.add').click()
    assert.equal(await p.locator('#bag span').innerText(), '1')
    await p.getByLabel('Giảm số lượng').click()
    assert.equal(await p.locator('#bag span').innerText(), '0')
    await p.click('#continue')
    await p.click('#search')
    await p.fill('input', 'so mi')
    await p.locator('.tile').first().click()
    assert.equal(await p.locator('main').getAttribute('data-room'), '1')
    await p.click('#close')
    await p.waitForSelector('.outgoing', { state: 'detached' })
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.locator('main').getAttribute('data-room'), '2')
    await p.evaluate(() => {
      const tabs = document.querySelectorAll('nav button')
      for (const i of [3, 1, 0, 4]) tabs[i].click()
    })
    await p.waitForSelector('.outgoing', { state: 'detached' })
    assert.equal(await p.locator('main').getAttribute('data-room'), '4')
    assert.equal(await p.locator('.wall').count(), 1)
    assert.equal(await p.locator('.rod').count(), 1)
    await p.keyboard.press('ArrowRight')
    await p.waitForSelector('.outgoing', { state: 'detached' })
    assert.equal(await p.locator('main').getAttribute('data-room'), '0')
    await p.click('#mix')
    await p.waitForSelector('#studio')
    assert.equal(await p.innerText('#total'), '780.000 ₫')
    const pick = async (room, index) => {
      await p
        .locator('.pick')
        .nth(Number(room >= 3))
        .click()
      await p.locator(`[data-item="${room}-${index}"]`).click()
    }
    const tab = async (room) => {
      await p.locator('.kinds button').nth(room).click()
      assert.equal(await p.locator('dialog').isVisible(), false)
      assert.equal(
        await p.locator('.kinds button').nth(room).getAttribute('aria-pressed'),
        'true',
      )
    }
    await pick(0, 7)
    await tab(1)
    await p.locator('.next').first().click()
    await tab(3)
    await p.locator('.previous').last().click()
    await tab(2)
    await tab(4)
    await tab(0)
    await tab(3)
    await p.waitForSelector('#model .upper[data-variant="0-7"]')
    await p.waitForSelector('#model .lower[data-variant="3-2"]')
    await tab(1)
    await p.waitForSelector('#model .upper[data-variant="1-5"]')
    await p.waitForSelector('#model [aria-hidden]', { state: 'detached' })
    await pick(0, 4)
    await tab(4)
    for (const layer of [0, 1]) {
      const names = await p.locator('.chosen').allTextContents()
      await p.locator('.next').nth(layer).click()
      const changed = await p.locator('.chosen').allTextContents()
      assert.notEqual(changed[layer], names[layer])
      assert.equal(changed[1 - layer], names[1 - layer])
      await p.locator('.previous').nth(layer).click()
      assert.deepEqual(await p.locator('.chosen').allTextContents(), names)
    }
    for (const [layer, count] of [27, 16].entries()) {
      await p.locator('.pick').nth(layer).click()
      assert.equal(await p.locator('.wardrobe .tile').count(), count)
      assert.equal(
        await p.locator('.wardrobe .tile[aria-pressed=true]').count(),
        1,
      )
      await p.locator('.filters button').last().click()
      assert.equal(await p.locator('.wardrobe .tile').count(), 9)
      await p.locator('.wardrobe .tile').last().click()
      assert.equal(
        await p.innerText('#total'),
        layer ? '1.140.000 ₫' : '1.080.000 ₫',
      )
    }
    for (const [room, count] of [9, 9, 9, 7, 9].entries()) {
      const layer = Number(room >= 3)
      for (let j = 0; j < count; j++) {
        await pick(room, j)
        const variant = room + '-' + j
        await p.waitForFunction(
          ({ layer, variant }) => {
            const c = document.querySelectorAll('#model canvas')[layer]
            return (
              c.dataset.variant === variant &&
              c.getContext('2d').getImageData(95, 220, 1, 1).data[3] > 0
            )
          },
          { layer, variant },
        )
      }
    }
    for (const [index, x] of [
      [1, 80],
      [5, 80],
    ]) {
      await pick(4, index)
      await p.waitForFunction((x) => {
        const ctx = document
          .querySelector('#model canvas.lower')
          .getContext('2d')
        const pixel = (y) => ctx.getImageData(x, y, 1, 1).data
        return pixel(777)[0] > 100 && pixel(825)[2] > 160
      }, x)
    }
    await pick(1, 4)
    await pick(3, 3)
    assert.equal(await p.innerText('#total'), '770.000 ₫')
    await p.getByLabel('Cỡ áo L', { exact: true }).click()
    await p.getByLabel('Cỡ quần 32').click()
    await p.click('#heart')
    const rack = p.locator('#model')
    await p.waitForFunction(() =>
      [...document.querySelectorAll('#model canvas')].every(
        (c) => c.height > 400,
      ),
    )
    const bounds = await rack.boundingBox()
    const x = bounds.x + bounds.width / 2,
      y = bounds.y + 70
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x - 70, y, { steps: 5 })
    await p.mouse.up()
    assert.equal(
      await p.locator('#heart').getAttribute('aria-pressed'),
      'false',
    )
    await p.reload()
    assert(p.url().endsWith('/phoi-do'))
    await p.click('#saved')
    await p.getByText('Mặc thử', { exact: true }).click()
    assert.equal(await p.innerText('#total'), '770.000 ₫')
    await p.click('#addPair')
    assert(p.url().endsWith('/phoi-do'))
    assert.equal(await p.innerText('#bag span'), '2')
    assert.equal(await p.locator('.flying-item').count(), 2)
    await p.waitForSelector('.flying-item', { state: 'detached' })
    assert.equal(await p.innerText('#total'), '770.000 ₫')
    await p.click('#bag')
    assert.equal(await p.locator('.cart-line').count(), 2)
    assert((await p.innerText('#store')).includes('Cỡ'))
    assert.deepEqual(
      await p
        .locator('.adjust select')
        .evaluateAll((els) => els.map((el) => el.value)),
      ['L', '32'],
    )
    await p.click('#continue')
    await p.click('#collection')
    assert(await p.locator('nav').isVisible())
    await p.click('#bag')
    await p.locator('.cart-line select').first().selectOption('XL')
    await p.getByLabel('Tăng số lượng').first().click()
    await p.reload()
    assert.equal(
      await p.locator('.cart-line select').first().inputValue(),
      'XL',
    )
    assert.equal(await p.innerText('.grand strong'), '1.220.000 ₫')
    await p.click('#pay')
    await p.goBack()
    await p.waitForSelector('.cart-line')
    await p.goForward()
    await p.waitForSelector('#order')
    assert(p.url().endsWith('/thanh-toan'))
    {
      await p.reload()
      assert.equal(await p.innerText('.grand strong'), '1.220.000 ₫')
      assert(!/COD|Phí giao hàng|Miễn phí/.test(await p.innerText('#store')))
      const posts = []
      p.on('request', (r) => {
        if (r.method() === 'POST') posts.push(r.url())
      })
      await p.click('[type=submit]')
      await p.waitForURL('**/dat-hang-thanh-cong')
      assert.equal(await p.innerText('#store h1'), 'Đặt hàng thành công')
      assert.deepEqual(posts, [])
      await p.reload()
      await p.waitForSelector('.empty')
      assert.equal(
        await p.evaluate(() => localStorage.getItem('don-bag')),
        '{}',
      )
    }
    assert.deepEqual(errors, [])
    console.log(name, 'OK')
  }
} finally {
  await b?.close()
  await server.close()
}
