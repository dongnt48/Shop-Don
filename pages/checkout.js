import { bag, save } from '../src/bag.js'
import { money, picture } from '../src/catalog.js'
import { quote } from '../src/order.js'
import { go } from '../src/router.js'
import { layout, summary } from './cart.js'

let lastTotal
export function checkout(root) {
  const order = quote(bag)
  if (!order.lines.length) return go('/gio-hang', true)
  const items = order.lines
    .map(
      ({ qty, item, amount }) =>
        `<div class="mini">
          ${picture(item)}
          <div>
            ${item.name}
            <p>${item.color} · Cỡ ${item.size} × ${qty}</p>
          </div>
          <strong>${money(amount)}</strong>
        </div>`,
    )
    .join('')
  layout(
    root,
    `<button data-path="/gio-hang" class="link">
        ← Sửa giỏ hàng
      </button>
      <h1>Xác nhận đơn hàng</h1>
      <form id="order" class="store-layout">
        <section>${items}</section>
        <aside>
          <h2>Tóm tắt đơn hàng</h2>
          ${summary(order, '<button class="primary" type="submit">Đặt hàng →</button>')}
          <p class="muted">Đơn hàng mô phỏng, không thu tiền.</p>
        </aside>
      </form>`,
  )
  root.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    lastTotal = order.total
    try {
      sessionStorage.setItem('don-demo-total', String(lastTotal))
    } catch {}
    for (const key of Object.keys(bag)) delete bag[key]
    save()
    go('/dat-hang-thanh-cong', true)
  }
}
export function receipt(root) {
  try {
    lastTotal ??= Number(sessionStorage.getItem('don-demo-total'))
  } catch {}
  if (!Number.isSafeInteger(lastTotal) || lastTotal <= 0) return go('/', true)
  layout(
    root,
    `<div class="empty">
      <div class="number">DON® · Đơn mô phỏng</div>
      <h1>Đặt hàng thành công</h1>
      <p>Tổng cộng <strong>${money(lastTotal)}</strong></p>
      <p class="muted">Không có giao dịch hay đơn giao hàng thật.</p>
      <button class="primary" data-path="/">Tiếp tục mua sắm →</button>
    </div>`,
  )
}
