const money = (price) => (price * 1000).toLocaleString('vi-VN') + ' ₫'
const asset = (id, view = 'front') => '/don/' + view + id + '.webp'
const types = [
  ['Áo thun Basic Oversize', 290, 'Cotton 100% · Dáng rộng'],
  ['Áo Polo Classic', 350, 'Cotton piqué · Dáng tiêu chuẩn'],
  ['Áo sơ mi Oxford', 450, 'Cotton Oxford · Cổ cài nút'],
  ['Áo sơ mi sọc', 420, 'Cotton dệt sọc · Tay dài'],
  ['Áo khoác Bomber', 590, 'Vải dù · Bo gấu và cổ tay'],
  ['Áo khoác Denim', 650, 'Denim cotton · Hai túi ngực'],
  ['Quần short Kaki', 320, 'Kaki cotton · Dáng trên gối'],
  ['Quần short Cargo', 390, 'Cotton dày · Túi hộp'],
  ['Quần dài ống suông', 490, 'Vải tuyết mưa · Xếp ly'],
  ['Quần jeans Straight', 550, 'Denim · Ống đứng'],
]
const rooms = [
  [
    'Áo thun & Polo',
    'Tees & Polos',
    [
      [0, 'Trắng', 1],
      [1, 'Nâu', 2],
      [0, 'Xám', 3],
      [1, 'Olive', 4],
      [0, 'Kem'],
      [1, 'Navy', 5],
      [0, 'Be', 6],
      [1, 'Đỏ rượu'],
      [0, 'Đen', 13],
    ],
  ],
  [
    'Áo sơ mi',
    'Shirts',
    [
      [2, 'Trắng', 1],
      [3, 'Xanh sọc'],
      [2, 'Navy', 12],
      [3, 'Hồng sọc', 8],
      [2, 'Xanh trời'],
      [2, 'Hồng', 8],
      [3, 'Xám sọc', 3],
      [2, 'Đen', 13],
      [2, 'Be', 6],
    ],
  ],
  [
    'Áo khoác',
    'Outerwear',
    [
      [5, 'Nâu', 2],
      [4, 'Xám', 14],
      [4, 'Olive', 4],
      [5, 'Xanh denim'],
      [4, 'Đen'],
      [5, 'Xám', 9],
      [4, 'Nâu', 2],
      [5, 'Đen', 7],
      [4, 'Xanh than', 5],
    ],
  ],
  [
    'Quần short',
    'Shorts',
    [
      [7, 'Olive'],
      [6, 'Trắng', 1],
      [7, 'Xanh than', 5],
      [6, 'Be'],
      [6, 'Xám', 3],
      [7, 'Nâu', 2],
      [6, 'Đen', 13],
    ],
  ],
  [
    'Quần dài',
    'Trousers',
    [
      [8, 'Olive', 4],
      [8, 'Be', 10],
      [9, 'Đen', 7],
      [8, 'Nâu', 2],
      [8, 'Xám than'],
      [9, 'Xám', 11],
      [8, 'Xanh than', 5],
      [8, 'Đen', 7],
      [9, 'Xanh denim'],
    ],
  ],
]
const filters = [
  'none',
  'grayscale(1) brightness(1.14)',
  'sepia(1) saturate(1.1) hue-rotate(-14deg) brightness(1.05)',
  'grayscale(1) brightness(.78)',
  'sepia(.8) hue-rotate(25deg) saturate(.9) brightness(.92)',
  'grayscale(1) sepia(1) hue-rotate(175deg) saturate(2) brightness(.72)',
  'sepia(.6) brightness(.94)',
  'grayscale(1) brightness(.44)',
  'hue-rotate(118deg) saturate(.85)',
  'grayscale(1) brightness(1.5)',
  'grayscale(1) contrast(.60) brightness(1.85) sepia(.42)',
  'grayscale(1) contrast(.7) brightness(1.95)',
  'grayscale(1) sepia(1) hue-rotate(175deg) saturate(2.2) brightness(.28)',
  'grayscale(1) brightness(.24)',
  'grayscale(1) contrast(.8) brightness(1.7)',
]
const fallbackSwatches = [
  [
    [229, 229, 229],
    [90, 73, 59],
    [156, 156, 156],
    [69, 63, 46],
    [207, 200, 189],
    [35, 49, 68],
    [231, 211, 177],
    [101, 41, 49],
    [48, 48, 48],
  ],
  [
    [193, 193, 193],
    [164, 172, 195],
    [41, 59, 71],
    [193, 166, 168],
    [158, 171, 197],
    [195, 163, 168],
    [134, 134, 134],
    [40, 40, 40],
    [189, 180, 164],
  ],
  [
    [120, 98, 79],
    [108, 108, 108],
    [52, 53, 42],
    [68, 83, 98],
    [49, 49, 49],
    [120, 120, 120],
    [73, 59, 48],
    [35, 35, 35],
    [31, 43, 61],
  ],
  [
    [82, 83, 62],
    [207, 207, 207],
    [52, 73, 101],
    [194, 180, 161],
    [141, 141, 141],
    [119, 98, 79],
    [43, 43, 43],
  ],
  [
    [72, 73, 58],
    [192, 182, 163],
    [20, 20, 20],
    [100, 82, 67],
    [67, 67, 69],
    [138, 138, 138],
    [42, 60, 84],
    [29, 29, 29],
    [39, 47, 61],
  ],
]
const catalog = rooms.map(([, , items], room) =>
  items.map(([id, color, tone = 0], i) => {
    const [name, price, desc] = types[id]
    return {
      room,
      i,
      name,
      price,
      desc,
      color,
      id,
      filter: filters[tone],
      swatch: fallbackSwatches[room][i],
    }
  }),
)
function picture(item, view = 'front') {
  return `<img
    draggable="false"
    style="filter:${item.filter}"
    src="${asset(item.id, view)}"
    alt=""
  />`
}
const sizeOptions = [
  ['S', 'M', 'L', 'XL'],
  ['28', '30', '32', '34'],
]

export { asset, money, catalog, rooms, types, picture, sizeOptions }
export function product(key) {
  if (!/^[0-4]-[0-8]-(S|M|L|XL|28|30|32|34)$/.test(key)) return
  const [room, i, size] = key.split('-')
  const item = catalog[room]?.[i]
  if (item && sizeOptions[Number(room >= 3)].includes(size))
    return { ...item, size }
}
