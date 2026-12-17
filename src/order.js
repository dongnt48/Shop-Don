import { product } from './catalog.js'

export function quote(bag) {
  if (!bag || typeof bag !== 'object' || Array.isArray(bag))
    throw Error('Giỏ hàng không hợp lệ.')
  const lines = Object.entries(bag).map(([key, qty]) => {
    const item = product(key)
    if (!item || !Number.isSafeInteger(qty) || qty < 1 || qty > 99)
      throw Error('Kiểm tra lại sản phẩm và số lượng trong giỏ.')
    return { key, item, qty, amount: qty * item.price }
  })
  return { lines, total: lines.reduce((sum, line) => sum + line.amount, 0) }
}
