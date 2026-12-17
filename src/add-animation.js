import { $, reduced } from './ui.js'

let reset
export function animateAddition(images) {
  const button = $('#addPair')
  const bag = $('#bag')
  clearTimeout(reset)
  button.textContent = '✓ Đã thêm cả bộ vào giỏ'
  reset = setTimeout(() => {
    button.textContent = 'Thêm cả bộ vào giỏ ↗'
  }, 1700)
  if (reduced) return

  const target = bag.getBoundingClientRect()
  images.forEach((image, i) => {
    const rect = image.getBoundingClientRect()
    const dx = target.left + target.width / 2 - rect.left - rect.width / 2
    const dy = target.top + target.height / 2 - rect.top - rect.height / 2
    const ghost = image.cloneNode()
    ghost.className = 'flying-item'
    ghost.setAttribute('aria-hidden', 'true')
    Object.assign(ghost.style, {
      position: 'fixed',
      pointerEvents: 'none',
      objectFit: 'contain',
      zIndex: 10,
      left: rect.left + 'px',
      top: rect.top + 'px',
      width: rect.width + 'px',
      height: rect.height + 'px',
    })
    document.body.append(ghost)
    const flight = ghost.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        {
          transform: `translate(${dx * 0.65}px,${dy * 0.32 - 24}px) scale(.85)`,
          opacity: 0.95,
          offset: 0.44,
        },
        { transform: `translate(${dx}px,${dy}px) scale(.17)`, opacity: 0 },
      ],
      {
        duration: 620,
        delay: i * 110,
        fill: 'both',
        easing: 'cubic-bezier(.3,0,.3,1)',
      },
    )
    flight.onfinish = flight.oncancel = () => ghost.remove()
  })
  bag.animate(
    { transform: ['scale(1)', 'scale(1.25)', 'scale(1)'] },
    { delay: 570, duration: 320 },
  )
}
