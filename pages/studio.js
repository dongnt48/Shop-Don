import {
  $,
  rail,
  studio,
  modal,
  content,
  clamp,
  reduced,
  show,
} from '../src/ui.js'
import {
  catalog,
  rooms,
  sizeOptions,
  picture,
  money,
  asset,
} from '../src/catalog.js'
import { addItem } from '../src/bag.js'
import { animateAddition } from '../src/add-animation.js'

export function mountStudio(collection, detail) {
  const pairs = [...studio.querySelectorAll('.pair')]
  const outfit = [catalog[0][4], catalog[4][4]]
  const fit = ['M', '30']
  const lastByCategory = catalog.map(
    (items) => items[Math.floor(items.length / 2)],
  )
  let saved = [],
    lastCollectionItem
  const outfitKey = () =>
    outfit.map((p, k) => [p.room, p.i, fit[k]].join('-')).join('/')
  function parseLook(key) {
    if (
      typeof key !== 'string' ||
      !/^([0-2]-[0-8]-(S|M|L|XL))\/([34]-[0-8]-(28|30|32|34))$/.test(key)
    )
      return
    const items = key.split('/').map((part) => {
      const [r, i, size] = part.split('-')
      return { item: catalog[r][i], size }
    })
    if (items.every((p) => p.item)) return items
  }
  try {
    const data = JSON.parse(localStorage.getItem('don-looks'))
    if (Array.isArray(data)) saved = data.filter(parseLook)
  } catch {}
  function setMode(active) {
    if (active === !studio.hidden) return
    studio.hidden = !active
    $('main').classList.toggle('mixing', active)
    if (active) {
      const item = collection.selectedItem()
      if (item && item !== lastCollectionItem)
        outfit[Number(item.room >= 3)] = item
      lastCollectionItem = item
      outfit.forEach((p, k) => choose(k, p))
      if (!reduced) model.animate({ opacity: [0, 1] }, { duration: 420 })
    } else {
      if (!reduced) rail.animate({ opacity: [0, 1] }, { duration: 480 })
    }
  }

  const model = $('#model')
  const modelAsset = (id) => '/model/' + id + '.webp'
  const swatches = new WeakMap()
  async function sampleFabric(item) {
    const canvas = document.createElement('canvas')
    canvas.width = 160
    canvas.height = 200
    const ctx = canvas.getContext('2d')
    if (!('filter' in ctx)) return item.swatch
    const product = new Image()
    product.src = asset(item.id)
    await product.decode()
    ctx.filter = item.filter
    ctx.drawImage(product, 0, 0, 160, 200)
    const px = ctx.getImageData(0, 55, 160, 121).data
    const bins = Array.from({ length: 3 }, () => new Uint32Array(256))
    let count = 0
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] <= 230) continue
      for (let c = 0; c < 3; c++) bins[c][px[i + c]]++
      count++
    }
    if (!count) return item.swatch
    return bins.map((channel) => {
      let seen = 0
      return channel.findIndex((n) => (seen += n) > count / 2)
    })
  }
  function fabricColor(item) {
    if (!swatches.has(item)) swatches.set(item, sampleFabric(item))
    return swatches.get(item)
  }
  const photos = new Map()
  function getPhoto(id) {
    if (!photos.has(id)) {
      const img = new Image()
      img.src = modelAsset(id)
      photos.set(id, img)
    }
    return photos.get(id)
  }
  const exposed = {
    0: 'M110 128H190L188 162C183 190 120 191 110 162Z M20 333Q42 311 120 319C148 322 195 304 220 309L223 330Q254 320 286 334L275 385L254 382Q207 397 118 377Q77 383 38 376Z',
    1: 'M106 126H174L175 160Q169 183 158 187L152 190L143 201L135 190Q116 190 106 160Z M3 311Q20 286 66 299L72 304L70 316Q129 322 164 312Q190 306 213 309L214 305Q250 292 285 311L264 383Q210 397 108 375L22 379Z',
    2: 'M106 130H175V152Q170 166 150 178L143 193Q121 172 107 153Z M43 286Q63 276 89 315L48 311Z M183 310L212 308L216 325L190 337Z',
    3: 'M109 130H178V152Q171 166 154 178L147 193Q115 165 110 153Z M44 287Q60 279 89 314L50 310Z M186 310L216 308L218 326L193 337Z',
    4: 'M113 130H183V151L159 191H142L113 151Z M53 287Q63 279 95 313L62 309Z M192 311L221 309L224 323L200 338Z',
    5: 'M110 131H177V151L163 180L147 190L129 182L110 149Z M51 290Q62 279 92 312L60 309Z M188 310L217 309L219 325L195 337Z',
    6: 'M0 336L38 341Q102 349 148 341L196 341Q249 348 310 340L338 337V857H0Z',
    7: 'M0 375Q104 385 158 378L185 376Q254 382 348 372V858H0Z',
    8: 'M0 808H40Q52 787 65 786L98 783Q115 783 122 806L131 807L218 807L225 805Q235 783 251 783L281 785Q298 786 307 807H351V857H0Z',
    9: 'M0 803H32Q47 781 54 782L84 779Q102 780 118 803H126L220 804L227 804Q248 778 268 780L291 781Q304 781 314 803H341V857H0Z',
  }
  function tint(ctx, item, target) {
    const { id } = item
    const { width, height } = ctx.canvas
    const frame = ctx.getImageData(0, 0, width, height)
    const px = frame.data
    const mid = [212, 36, 187, 194, 40, 78, 159, 78, 51, 31][id]
    const value = 0.3 * target[0] + 0.59 * target[1] + 0.11 * target[2]
    const contrast = clamp(Math.sqrt(value / mid), 0.52, 1.35)
    const start = id < 6 ? Math.floor(height * 0.275) : 0
    for (let y = start; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const n = 4 * (y * width + x)
        if (!px[n + 3]) continue
        const r = px[n],
          g = px[n + 1],
          b = px[n + 2]
        const lum = 0.3 * r + 0.59 * g + 0.11 * b
        let amount = id >= 4 && id !== 6 ? clamp((190 - lum) / 55, 0, 1) : 1
        if (id >= 2 && id < 6 && y < 390) {
          const skin = clamp((r - g - 6) / 14, 0, 1)
          amount *= 1 - skin
        }
        if (id === 6 && y > 335) amount *= 1 - clamp((r - g - 30) / 10, 0, 1)
        const delta = (lum - mid) * contrast
        for (let c = 0; c < 3; c++)
          px[n + c] += amount * (target[c] + delta - px[n + c])
      }
    }
    ctx.putImageData(frame, 0, 0)
    if (exposed[id]) {
      ctx.save()
      ctx.clip(new Path2D(exposed[id]))
      ctx.drawImage(getPhoto(id), 0, 0)
      ctx.restore()
    }
  }
  const layers = [...model.querySelectorAll('canvas')]
  const fades = []
  async function dress(k, item) {
    const photo = getPhoto(item.id)
    const [, target] = await Promise.all([photo.decode(), fabricColor(item)])
    if (outfit[k] !== item) return
    const previous = layers[k]
    const variant = item.room + '-' + item.i
    if (previous.dataset.variant === variant) return
    const canvas = document.createElement('canvas')
    canvas.className = previous.className
    canvas.width = photo.naturalWidth
    canvas.height = photo.naturalHeight
    const ctx = canvas.getContext('2d')
    ctx.drawImage(photo, 0, 0)
    tint(ctx, item, target)
    if (item.id === 0) {
      ctx.font = 'bold 12px Georgia, serif'
      ctx.fillStyle = '#651020'
      ctx.fillText('DON®', 184, 257)
    }
    canvas.dataset.variant = variant
    fades[k]?.cancel()
    previous.replaceWith(canvas)
    layers[k] = canvas
    if (!reduced && previous.dataset.variant && !studio.hidden) {
      previous.setAttribute('aria-hidden', 'true')
      model.append(previous)
      const fade = previous.animate(
        { opacity: [1, 0] },
        { duration: 400, easing: 'ease-in-out', fill: 'forwards' },
      )
      fades[k] = fade
      fade.onfinish = fade.oncancel = () => {
        previous.remove()
        if (fades[k] === fade) fades[k] = null
      }
    }
    model.setAttribute(
      'aria-label',
      outfit.map((p) => p.name + ' ' + p.color).join(', '),
    )
  }
  let gesture
  model.onpointerdown = (e) => {
    if (e.button !== 0 || gesture) return
    const bounds = model.getBoundingClientRect()
    gesture = {
      x: e.clientX,
      y: e.clientY,
      k: Number(e.clientY > bounds.top + bounds.height * 0.49),
      id: e.pointerId,
    }
    model.setPointerCapture(e.pointerId)
  }
  model.onpointercancel = model.onlostpointercapture = () => (gesture = null)
  model.onpointerup = (e) => {
    if (gesture?.id !== e.pointerId) return
    const { x, y, k } = gesture
    gesture = null
    const dx = e.clientX - x
    if (Math.abs(dx) > Math.max(24, Math.abs(y - e.clientY)))
      shiftLook(k, -Math.sign(dx))
    else if (Math.abs(dx) + Math.abs(y - e.clientY) < 9) shiftLook(k, 0)
  }

  const groups = [
    [0, 1, 2],
    [3, 4],
  ]
  function pickGarment(k) {
    const categories = groups[k]
    const options = [null, ...categories]
    content.innerHTML = `<section class="panel wardrobe">
      <div class="shelf">
        <h2>Chọn ${k ? 'quần' : 'áo'}</h2>
        <div class="filters">
          ${options.map((r) => `<button>${r === null ? 'Tất cả' : rooms[r][0]}</button>`).join('')}
        </div>
      </div>
      <div class="grid"></div>
    </section>`
    const filters = content.querySelectorAll('.filters button')
    const grid = content.querySelector('.grid')
    function display(r) {
      filters.forEach((btn, i) =>
        btn.setAttribute('aria-pressed', options[i] === r),
      )
      const items =
        r === null ? categories.flatMap((index) => catalog[index]) : catalog[r]
      grid.innerHTML = items
        .map(
          (p) =>
            `<button
              class="tile"
              aria-pressed="${p === outfit[k]}"
              data-item="${p.room}-${p.i}"
            >
              ${picture(p)}${p.name}<small
                >${p.color} · ${money(p.price)}</small
              >
            </button>`,
        )
        .join('')
      grid.querySelectorAll('button').forEach(
        (btn, i) =>
          (btn.onclick = () => {
            modal.close()
            choose(k, items[i], 1)
          }),
      )
      modal.scrollTop = 0
    }
    filters.forEach((btn, i) => (btn.onclick = () => display(options[i])))
    display(null)
    show()
  }

  pairs.forEach((pair, k) => {
    const group = k ? 'quần' : 'áo'
    const categories = groups[k]
    pair.innerHTML = `<div class="kinds">
        ${categories.map((r) => `<button>${rooms[r][0]}</button>`).join('')}
      </div>
      <div class="picker">
        <button class="previous" aria-label="Mẫu ${group} trước">‹</button>
        <button class="chosen" aria-live="polite"></button>
        <button class="next" aria-label="Mẫu ${group} sau">›</button>
      </div>
      <div class="pick-controls">
        <div class="fit">
          Cỡ
          ${sizeOptions[k].map((s) => `<button aria-label="Cỡ ${group} ${s}">${s}</button>`).join('')}
        </div>
        <button class="pick" aria-haspopup="dialog">Chọn ${group}</button>
      </div>`
    pair.querySelectorAll('.kinds button').forEach((btn, i) => {
      btn.onclick = () => {
        const room = categories[i]
        if (outfit[k].room !== room)
          choose(k, lastByCategory[room], Math.sign(room - outfit[k].room))
      }
    })
    pair.querySelectorAll('.fit button').forEach(
      (btn) =>
        (btn.onclick = () => {
          fit[k] = btn.textContent
          refreshLook()
        }),
    )
    pair.querySelector('.previous').onclick = () => shiftLook(k, -1)
    pair.querySelector('.next').onclick = () => shiftLook(k, 1)
    pair.querySelector('.pick').onclick = () => pickGarment(k)
    pair.querySelector('.chosen').onclick = () => shiftLook(k, 0)
    pair.onkeydown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        shiftLook(k, e.key === 'ArrowRight' ? 1 : -1)
      }
    }
  })
  function shiftLook(k, step) {
    const item = outfit[k],
      list = catalog[item.room]
    if (!step) return detail(item, fit[k])
    choose(
      k,
      list[(item.i + step + list.length) % list.length],
      Math.sign(step),
    )
  }
  function choose(k, item, direction = 0) {
    outfit[k] = item
    lastByCategory[item.room] = item
    const pair = pairs[k]
    pair
      .querySelectorAll('.kinds button')
      .forEach((btn, i) =>
        btn.setAttribute('aria-pressed', item.room === i + (k ? 3 : 0)),
      )
    const title = pair.querySelector('.chosen')
    title.innerHTML = `${picture(item)}<span><strong>${item.name}</strong><span>${item.color} · ${money(item.price)}</span></span>`
    if (direction && !reduced)
      title.animate(
        {
          opacity: [0.25, 1],
          transform: ['translateX(' + direction * 10 + 'px)', 'none'],
        },
        { duration: 340 },
      )
    dress(k, item)
    refreshLook()
  }
  function refreshLook() {
    pairs.forEach((pair, k) =>
      pair
        .querySelectorAll('.fit button')
        .forEach((btn) =>
          btn.setAttribute('aria-pressed', btn.textContent === fit[k]),
        ),
    )
    $('#total').textContent = money(outfit[0].price + outfit[1].price)
    const liked = saved.includes(outfitKey())
    $('#heart').textContent = liked ? '♥ Đã lưu' : '♡ Lưu bộ đồ'
    $('#heart').setAttribute('aria-pressed', liked)
    $('#saved span').textContent = 'Đã lưu (' + saved.length + ')'
    $('#saved').setAttribute('aria-label', 'Bộ đã lưu (' + saved.length + ')')
  }
  function storeLooks() {
    try {
      localStorage.setItem('don-looks', JSON.stringify(saved))
    } catch {}
    refreshLook()
  }
  $('#heart').onclick = () => {
    const key = outfitKey()
    saved = saved.includes(key)
      ? saved.filter((s) => s !== key)
      : [key, ...saved]
    storeLooks()
  }
  $('#saved').onclick = function listLooks() {
    content.innerHTML = `<div class="panel">
      <h2>Bộ đã lưu</h2>
      ${saved.length ? '' : '<p>Nhấn ♡ Lưu bộ đồ để xem lại tại đây.</p>'}
    </div>`
    saved.forEach((key, i) => {
      const look = parseLook(key),
        row = document.createElement('div')
      row.className = 'row look-row'
      row.innerHTML =
        look.map((p) => picture(p.item)).join('') +
        `<div>
            ${look.map((p) => `<p>${p.item.name} · ${p.item.color} · ${p.size}</p>`).join('')}
          </div>
          <button>Mặc thử</button><button>Xóa</button>`
      const [open, remove] = row.querySelectorAll('button')
      open.onclick = () => {
        look.forEach(({ item, size }, k) => {
          fit[k] = size
          choose(k, item)
        })
        modal.close()
      }
      remove.onclick = () => {
        saved.splice(i, 1)
        storeLooks()
        listLooks()
      }
      $('.panel').append(row)
    })
    show()
  }
  $('#addPair').onclick = () => {
    outfit.forEach((item, k) => addItem(item, fit[k]))
    animateAddition(pairs.map((pair) => pair.querySelector('.chosen img')))
  }

  return { setMode, choose, fit, refreshLook }
}
