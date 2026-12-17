import { $, studio, content, reduced, show } from './ui.js'
import {
  catalog,
  rooms,
  asset,
  money,
  picture,
  sizeOptions,
} from './catalog.js'
import { addItem } from './bag.js'
import { go } from './router.js'

export function mountProducts(collection, look) {
  function detail(item, initialSize) {
    const { id, room, name, color, desc, price } = item
    const sizes = sizeOptions[Number(room >= 3)]
    let size = initialSize ?? sizes[1]
    content.innerHTML = `<div class="detail">
      <button class="display" aria-label="Lật sản phẩm">
        ${picture(item)}
      </button>
      <div class="info">
        <div class="number">DON® / ${rooms[room][0].toUpperCase()}</div>
        <div>
          <h2>${name}</h2>
          ${money(price)}
        </div>
        <p class="features">${desc} · Màu ${color}</p>
        <div class="faces">
          <button aria-pressed="true">Mặt trước</button
          ><button aria-pressed="false">Mặt sau</button>
        </div>
        <div class="sizes">
          Cỡ
          ${sizes.map((s) => `<button aria-pressed="${s === size}">${s}</button>`).join('')}
        </div>
        <button class="add">Thêm vào giỏ hàng ↗</button>
      </div>
    </div>`
    const display = $('.display'),
      img = display.firstElementChild
    const buttons = content.querySelectorAll('.faces button')
    const reverse = new Image()
    reverse.src = asset(id, 'back')
    let back = false,
      turning = false
    async function flip(next) {
      if (turning || next === back) return
      turning = true
      const time = reduced ? 0 : 200
      await img.animate(
        [{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }],
        { duration: time, easing: 'ease-in' },
      ).finished
      back = next
      img.src = back ? reverse.src : asset(id)
      buttons.forEach((b, j) =>
        b.setAttribute('aria-pressed', String(Boolean(j) === back)),
      )
      await img.animate(
        [{ transform: 'rotateY(-90deg)' }, { transform: 'rotateY(0)' }],
        { duration: time, easing: 'ease-out' },
      ).finished
      turning = false
    }
    display.onclick = () => flip(!back)
    buttons.forEach((b, j) => (b.onclick = () => flip(Boolean(j))))
    const choices = content.querySelectorAll('.sizes button')
    choices.forEach(
      (btn) =>
        (btn.onclick = () => {
          size = btn.textContent
          if (!studio.hidden) {
            look.fit[Number(room >= 3)] = size
            look.refreshLook()
          }
          choices.forEach((b) =>
            b.setAttribute('aria-pressed', String(b === btn)),
          )
        }),
    )
    $('.add').onclick = () => {
      addItem(item, size)
      go('/gio-hang')
    }
    show()
  }
  const normalize = (s) =>
    s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
  $('#search').onclick = () => {
    content.innerHTML = `<div class="panel">
      <h2>Tìm kiếm</h2>
      <input
        type="search"
        aria-label="Tên sản phẩm"
        placeholder="Tên sản phẩm, danh mục, màu sắc…"
      />
      <div class="grid"></div>
    </div>`
    const input = $('input')
    input.oninput = () => {
      const found = catalog
        .flat()
        .filter((p) =>
          normalize([p.name, p.color, ...rooms[p.room]].join(' ')).includes(
            normalize(input.value.trim()),
          ),
        )
      $('.grid').innerHTML =
        found
          .map(
            (p) =>
              `<button class="tile">
                ${picture(p)}${p.name}<small
                  >${p.color} · ${money(p.price)}</small
                >
              </button>`,
          )
          .join('') || 'Không tìm thấy sản phẩm.'
      content.querySelectorAll('.tile').forEach(
        (b, i) =>
          (b.onclick = () => {
            const p = found[i]
            if (studio.hidden) collection.change(p.room, p.i)
            else look.choose(Number(p.room >= 3), p)
            detail(p, studio.hidden ? undefined : look.fit[Number(p.room >= 3)])
          }),
      )
    }
    input.oninput()
    show()
    input.focus()
  }
  return detail
}
