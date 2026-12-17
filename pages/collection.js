import { $, rail, modal, studio, clamp, reduced } from '../src/ui.js'
import { catalog, rooms, types, picture, money, asset } from '../src/catalog.js'

export function mountCollection(detail) {
  let current = -1,
    selected,
    drag,
    width,
    height,
    step,
    full,
    slim,
    pieces = [],
    last = 0,
    frame
  const menu = rooms.map(([title], i) => {
    const btn = document.createElement('button')
    btn.textContent = title
    btn.onclick = () => change(i)
    $('nav').append(btn)
    $('#category').add(new Option(title, i))
    return btn
  })
  $('#category').onchange = (e) => change(Number(e.target.value))
  let destination = 0,
    transition = null
  const indicator = document.createElement('span')
  indicator.className = 'indicator'
  $('nav').append(indicator)
  function pointTo(room) {
    $('#category').value = room
    const btn = menu[room]
    const nav = btn.parentElement
    if (nav.clientWidth && nav.scrollWidth > nav.clientWidth) {
      nav.scrollTo({
        left: btn.offsetLeft + (btn.offsetWidth - nav.clientWidth) / 2,
        behavior: reduced ? 'instant' : 'smooth',
      })
    }
    indicator.style.transform = `translateX(${btn.offsetLeft}px) scaleX(${btn.offsetWidth})`
  }
  function change(index, focus) {
    if (drag) return
    const room = (index + rooms.length) % rooms.length
    const direction = index > destination ? 1 : -1
    destination = room
    if (transition) {
      transition.pending = { room, direction, focus }
      for (const effect of transition.effects) effect.updatePlaybackRate(1.45)
      return
    }
    enter(room, direction, focus)
  }
  function enter(room, direction, focus) {
    if (room === current) {
      if (focus !== undefined) select(focus)
      return
    }
    const moving = current !== -1 && !reduced && !modal.open
    let outgoing, previousWall
    if (moving) {
      outgoing = document.createElement('div')
      outgoing.className = 'outgoing'
      outgoing.inert = true
      outgoing.dataset.theme = current
      outgoing.style.top = rail.offsetTop + 'px'
      outgoing.append(...rail.children)
      rail.before(outgoing)
      previousWall = $('.wall')
      const wall = document.createElement('div')
      wall.className = 'wall'
      previousWall.before(wall)
    } else {
      rail.replaceChildren()
    }
    rail.append(
      Object.assign(document.createElement('div'), { className: 'rod' }),
    )
    rail.dataset.theme = room
    $('.wall').dataset.theme = room
    current = room
    $('main').dataset.room = room
    menu.forEach((btn, i) =>
      btn.setAttribute('aria-current', String(i === room)),
    )
    $('#count').textContent = '0' + (room + 1) + ' / 05'
    $('#label').textContent = rooms[room][0].toUpperCase()

    pieces = catalog[room].map((item, i) => {
      const el = document.createElement('button')
      el.className = 'piece'
      if (item.id === 0) el.classList.add('embroidered')
      el.setAttribute(
        'aria-label',
        item.name + ' · ' + item.color + ' · ' + money(item.price),
      )
      el.innerHTML = `<div class="fabric">
          ${picture(item, 'side')}
        </div>
        <div class="fabric">${picture(item)}</div>`
      el.onfocus = () => {
        if (el.matches(':focus-visible')) select(i)
      }
      el.onclick = (e) => {
        if (e.detail === 0) detail(item)
      }
      rail.append(el)
      return {
        el,
        side: el.children[0],
        front: el.children[1],
        x: 0,
        v: 0,
        angle: 0,
        spin: 0,
        turn: 0,
      }
    })
    select(focus ?? Math.floor(pieces.length / 2))
    resize()
    if (moving) {
      const options = { duration: 860, easing: 'cubic-bezier(.36,0,.32,1)' }
      const shift = (x) => 'translate3d(' + x + '%,0,0)'
      const incoming = rail.animate(
        { transform: [shift(direction * 100), shift(0)] },
        options,
      )
      const effects = [
        incoming,
        outgoing.animate(
          { transform: [shift(0), shift(-direction * 100)] },
          options,
        ),
        previousWall.animate(
          { opacity: [1, 0] },
          { ...options, fill: 'forwards' },
        ),
        ...['#caption', '#label', '#count'].map((selector) =>
          $(selector).animate(
            { opacity: [0, 1], transform: [shift(direction * 8), shift(0)] },
            {
              duration: 530,
              delay: 185,
              easing: 'ease-out',
              fill: 'backwards',
            },
          ),
        ),
      ]
      for (const { el } of pieces) {
        effects.push(
          el.animate(
            [
              { rotate: '0deg' },
              { rotate: direction * 1.8 + 'deg', offset: 0.43 },
              { rotate: -direction * 0.85 + 'deg', offset: 0.76 },
              { rotate: '0deg' },
            ],
            { duration: options.duration, easing: 'ease-in-out' },
          ),
        )
      }
      transition = { effects }
      incoming.onfinish = () => {
        outgoing.remove()
        previousWall.remove()
        const { pending } = transition
        transition = null
        if (pending) enter(pending.room, pending.direction, pending.focus)
      }
    }
  }
  function select(i) {
    selected = i
    if (i >= 0) {
      const item = catalog[current][i]
      $('#caption').innerHTML = `<div>${item.name}</div>
        ${money(item.price)}`
    }
    pieces.forEach(
      ({ el }, j) => (el.style.zIndex = i === j ? 20 : 10 - Math.abs(i - j)),
    )
    wake()
  }
  function resize() {
    if ($('main').hidden) return
    pointTo(current)
    width = rail.clientWidth
    const mobile = matchMedia('(max-aspect-ratio:1/1)').matches
    const available = $('footer').offsetTop - rail.offsetTop - 16
    height = Math.min(
      available,
      rail.clientHeight,
      width * [0.61, 0.65, 0.61, 0.54, 0.92][current],
    )
    full = height * [0.81, 0.76, 0.83, 0.9, 0.48][current]
    step = Math.min(
      (width * (mobile ? 0.91 : 0.81) - full) / (pieces.length - 1),
      height * 0.42,
    )
    slim = Math.min(
      step * 0.97,
      height * [0.22, 0.23, 0.26, 0.31, 0.19][current],
    )
    pieces.forEach(({ el }) => (el.style.height = height + 'px'))
    animate(0, true)
  }
  function target(i) {
    const extra = selected < 0 ? 0 : (full - step) * 0.5 + slim * 0.38
    const center =
      width / 2 +
      (i - (pieces.length - 1) / 2) * step +
      Math.sign(i - selected) * extra
    if (!drag?.moving) return center
    const gap = slim * 0.55
    return i === drag.i
      ? drag.x
      : i < drag.i
        ? Math.min(center, drag.x - (drag.i - i) * gap)
        : Math.max(center, drag.x + (i - drag.i) * gap)
  }
  function animate(now, reset = false) {
    cancelAnimationFrame(frame)
    const dt = clamp((now - last) / 16.67, 0.1, 2)
    last = now
    let moving = false
    pieces.forEach((p, i) => {
      const goal = target(i),
        open = +(i === selected)
      if (reset || reduced) {
        p.x = goal
        p.turn = open
        p.v = p.spin = p.angle = 0
      } else {
        for (let j = 0; j < 4; j++) {
          const t = dt / 4
          const accel = (goal - p.x) * 0.105 - p.v * 0.54
          p.v += accel * t
          p.x += p.v * t
          p.spin +=
            ((accel * 55) / height - p.angle * 0.052 - p.spin * 0.14) * t
          p.angle = clamp(p.angle + p.spin * t, -14, 14)
          p.turn += (open - p.turn) * 0.22 * t
        }
      }
      if (
        Math.abs(goal - p.x) +
          Math.abs(p.angle) +
          Math.abs(p.v) +
          Math.abs(p.spin) +
          Math.abs(open - p.turn) * 100 >
        0.012
      )
        moving = true
      const w = slim + (full - slim) * p.turn
      p.el.style.width = w + 'px'
      p.el.style.transform = `translate3d(${p.x - w / 2}px,0,0) rotate(${p.angle}deg)`
      const blend = clamp((p.turn - 0.07) * 3.5, 0, 1)
      p.side.style.opacity = 1 - blend
      p.front.style.opacity = blend
      p.front.style.fontSize = w * 0.044 + 'px'
    })
    if (moving) wake()
  }
  function wake() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(animate)
  }
  window.addEventListener('resize', resize)
  const indexAt = (e) => pieces.findIndex((p) => p.el.contains(e.target))
  rail.onpointerdown = (e) => {
    if (transition) return
    const i = indexAt(e)
    if (i < 0 || drag || e.button !== 0) return
    rail.setPointerCapture(e.pointerId)
    drag = { i, id: e.pointerId, start: e.clientX, origin: pieces[i].x }
  }
  rail.onpointermove = (e) => {
    if (drag) {
      if (e.pointerId !== drag.id) return
      const dx = e.clientX - drag.start
      if (!drag.moving && Math.abs(dx) < 5) return
      if (!drag.moving) {
        drag.moving = true
        select(-1)
        rail.classList.add('dragging')
      }
      drag.x = clamp(
        drag.origin + dx,
        $('.rod').offsetLeft + slim * (0.6 * drag.i + 0.3),
        width -
          $('.rod').offsetLeft -
          slim * (0.6 * (pieces.length - 1 - drag.i) + 0.3),
      )
    } else if (!transition && e.pointerType === 'mouse') {
      const i = indexAt(e)
      if (i < 0 || i === selected) return
      select(i)
    }
    wake()
  }
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return
    const { i, moving } = drag
    drag = null
    rail.classList.remove('dragging')
    if (e.type === 'pointerup') {
      select(i)
      if (!moving) detail(catalog[current][i])
    }
    wake()
  }
  rail.onpointerup = rail.onpointercancel = rail.onlostpointercapture = release
  let swipe
  $('main').addEventListener('pointerdown', (e) => {
    if (studio.hidden && !e.target.closest('header,button') && !drag)
      swipe = { x: e.clientX, y: e.clientY, id: e.pointerId }
  })
  window.addEventListener('pointerup', (e) => {
    if (swipe?.id !== e.pointerId) return
    const dx = e.clientX - swipe.x
    if (Math.abs(dx) > Math.max(45, Math.abs(e.clientY - swipe.y) * 1.3))
      change(destination - Math.sign(dx))
    swipe = null
  })
  $('#shop').onclick = () => {
    if (selected >= 0) detail(catalog[current][selected])
  }
  document.addEventListener('keydown', (e) => {
    if (
      $('main').hidden ||
      modal.open ||
      !studio.hidden ||
      e.target === $('#category')
    )
      return
    if (e.key === 'ArrowLeft') change(destination - 1)
    if (e.key === 'ArrowRight') change(destination + 1)
  })
  change(0)
  document.fonts?.ready.then(() => {
    if (current >= 0) pointTo(current)
  })

  window.addEventListener('load', () => {
    for (const id of types.keys()) {
      for (const view of ['side', 'front']) {
        const img = new Image()
        img.src = asset(id, view)
        img.decode().catch(() => {})
      }
    }
  })

  return { change, resize, selectedItem: () => catalog[current][selected] }
}
