import { $ } from './src/ui.js'
import { mountRouter, go } from './src/router.js'
import { mountCollection } from './pages/collection.js'
import { mountStudio } from './pages/studio.js'
import { mountProducts } from './src/products.js'
import { loadBag } from './src/bag.js'
import { cart } from './pages/cart.js'
import { checkout, receipt } from './pages/checkout.js'

loadBag()
const openProduct = (...args) => detail(...args)
const collection = mountCollection(openProduct)
const look = mountStudio(collection, openProduct)
const detail = mountProducts(collection, look)
const shop = $('#store')
let origin = '/'
function gallery(mix) {
  origin = mix ? '/phoi-do' : '/'
  shop.hidden = true
  $('main').hidden = false
  look.setMode(mix)
  if (!mix) collection.resize()
}
function store(page) {
  $('main').hidden = true
  shop.hidden = false
  page(shop, origin)
}
$('#mix').onclick = () => go('/phoi-do')
$('#collection').onclick = () => go('/')
$('#brand').onclick = () => {
  go('/')
  collection.change(0)
}
$('#bag').onclick = () => go('/gio-hang')
mountRouter({
  '/': { title: 'Bộ sưu tập', show: () => gallery(false) },
  '/phoi-do': { title: 'Phối đồ', show: () => gallery(true) },
  '/gio-hang': { title: 'Giỏ hàng', show: () => store(cart) },
  '/thanh-toan': { title: 'Xác nhận đơn hàng', show: () => store(checkout) },
  '/dat-hang-thanh-cong': {
    title: 'Đặt hàng thành công',
    show: () => store(receipt),
  },
})
