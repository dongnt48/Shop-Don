import { bag, save, changeSize } from '../src/bag.js'
import { picture, money, sizeOptions } from '../src/catalog.js'
import { quote } from '../src/order.js'
import { go } from '../src/router.js'

export function layout(root, body) {
  root.innerHTML = `<div class="store-head">
      <button class="logo" data-path="/">DON<sup>®</sup></button>
      <button data-path="/">Bộ sưu tập</button
      ><button data-path="/phoi-do">Phối đồ</button>
      <button data-path="/gio-hang">
        Giỏ hàng (${Object.values(bag).reduce((n, q) => n + q, 0)})
      </button>
    </div>
    <div class="wrap">${body}</div>`
  root
    .querySelectorAll('[data-path]')
    .forEach((b) => (b.onclick = () => go(b.dataset.path)))
}
export function summary(order, action) {
  return `<div class="bill">
    <p class="grand">
      <span>Tổng cộng</span><strong>${money(order.total)}</strong>
    </p>
    ${action}
  </div>`
}
export function cart(root, origin) {
  const order = quote(bag)
  if (!order.lines.length)
    return layout(
      root,
      `<div class="empty">
        <h1>Giỏ hàng đang trống</h1>
        <button class="primary" id="continue" data-path="${origin}">
          Tiếp tục xem sản phẩm →
        </button>
      </div>`,
    )
  const rows = order.lines
    .map(
      ({ item, key, qty, amount }) =>
        ` <article class="cart-line" data-key="${key}">
          <div class="photo">${picture(item)}</div>
          <div>
            <h3>${item.name}</h3>
            <p>${item.color} · ${money(item.price)}</p>
            <div class="adjust">
              <label
                >Cỡ
                <select aria-label="Cỡ ${item.name}">
                  ${sizeOptions[Number(item.room >= 3)].map((s) => `<option ${s === item.size ? 'selected' : ''}>${s}</option>`).join('')}
                </select></label
              >
              <div class="qty">
                <button aria-label="Giảm số lượng">−</button>${qty}<button
                  aria-label="Tăng số lượng"
                  ${qty >= 99 ? 'disabled' : ''}
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <div class="line-cost">
            <strong>${money(amount)}</strong><button class="link">Xóa</button>
          </div>
        </article>`,
    )
    .join('')
  layout(
    root,
    `<h1>Giỏ hàng</h1>
      <div class="store-layout">
        <section>
          ${rows}
          <button class="link" id="continue" data-path="${origin}">
            ← Tiếp tục mua sắm
          </button>
        </section>
        <aside>
          <h2>Tóm tắt đơn hàng</h2>
          ${summary(order, '<button id="pay" class="primary" data-path="/thanh-toan">Xác nhận đơn hàng →</button>')}
          <p class="muted">Đặt hàng mô phỏng</p>
        </aside>
      </div>`,
  )
  function commit() {
    save()
    cart(root, origin)
  }
  root.querySelectorAll('.cart-line').forEach((row) => {
    const key = row.dataset.key
    const [minus, plus, remove] = row.querySelectorAll('button')
    remove.onclick = () => {
      delete bag[key]
      commit()
    }
    minus.onclick = () => {
      if (--bag[key] === 0) delete bag[key]
      commit()
    }
    plus.onclick = () => {
      bag[key]++
      commit()
    }
    row.querySelector('select').onchange = (e) => {
      const newKey = key.replace(/[^-]+$/, e.target.value)
      if (newKey === key) return
      const qty = bag[key] + (bag[newKey] || 0)
      if (qty > 99) {
        e.target.value = key.split('-')[2]
        return alert('Tối đa 99 sản phẩm cùng mẫu và cỡ.')
      }
      changeSize(key, newKey, qty)
      commit()
    }
  })
}
