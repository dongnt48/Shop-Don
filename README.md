# DON Gallery

Showroom thời trang với giá treo tương tác, phối đồ và giỏ hàng. Toàn bộ quá trình đặt hàng được mô phỏng trong trình duyệt. Website không thu tiền, không gửi đơn đến máy chủ và không tính phí giao hàng.

## Chạy thử

Dùng Node.js 22 trở lên. Chạy `npm ci`, sau đó `npm run dev` và mở URL Vite hiển thị.

| URL                                     | Mã nguồn              |
| --------------------------------------- | --------------------- |
| `/`                                     | `pages/collection.js` |
| `/phoi-do`                              | `pages/studio.js`     |
| `/gio-hang`                             | `pages/cart.js`       |
| `/thanh-toan` và `/dat-hang-thanh-cong` | `pages/checkout.js`   |

`src/router.js` quản lý URL và lịch sử trình duyệt. Giỏ hàng và các bộ đồ đã lưu dùng localStorage. Khi đặt hàng thành công, giỏ hàng được xóa và tổng tiền minh họa được lưu trong phiên trình duyệt.

## Kiểm thử và build

- Cài Chromium bằng `npx playwright install chromium`, chạy `npm test`.
- `npm run build` tạo website tĩnh trong `dist/`. Dùng `npm run preview` để chạy thử.
- `vercel.json` khai báo các đường dẫn để tải lại trực tiếp trên Vercel.
