import { product } from './catalog.js'
import { $ } from './ui.js'
export let bag = {}
export function loadBag() {
  try {
    const data = JSON.parse(localStorage.getItem('don-bag'))
    bag = Object.fromEntries(
      Object.entries(data || {}).filter(
        ([key, n]) =>
          product(key) && Number.isSafeInteger(n) && n > 0 && n <= 99,
      ),
    )
  } catch {}
  updateCount()
}
function updateCount() {
  const count = Object.values(bag).reduce((a, b) => a + b, 0)
  $('#bag span').textContent = count
  $('#bag span').hidden = !count
  $('#bag').setAttribute('aria-label', 'Giỏ hàng (' + count + ')')
}
export function save() {
  updateCount()
  try {
    localStorage.setItem('don-bag', JSON.stringify(bag))
  } catch {}
}
export function addItem(item, size) {
  const key = [item.room, item.i, size].join('-')
  bag[key] = Math.min(99, (bag[key] || 0) + 1)
  save()
}
export function changeSize(key, newKey, qty) {
  const entries = Object.entries(bag).filter(([id]) => id !== newKey)
  bag = Object.fromEntries(
    entries.map((entry) => (entry[0] === key ? [newKey, qty] : entry)),
  )
}
