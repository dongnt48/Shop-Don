const $ = (s) => document.querySelector(s)
const rail = $('#rail'),
  modal = $('dialog'),
  content = $('#content')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function show() {
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  $('#close').focus()
}
$('#close').onclick = () => modal.close()

const studio = $('#studio')
export { $, rail, modal, content, studio, clamp, reduced, show }
