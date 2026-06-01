# Hướng dẫn thanh toán tự động (SePay + Webhook)

Tài liệu này mô tả cách bật **tự kích hoạt VIP** khi khách chuyển khoản thật vào tài khoản ngân hàng của bạn — không cần admin duyệt từng đơn (admin vẫn có thể duyệt tay khi lỗi).

---

## 1. Luồng hoạt động

```
Khách tạo đơn VIP trên web
    → Trang thanh toán hiện VietQR + STK + mã đơn ORD-...
    → Khách CK đúng số tiền + nội dung (nên quét QR)
    → Tiền vào TK ngân hàng đã liên kết SePay
    → SePay gửi HTTP POST (webhook) tới server của bạn
    → Server khớp mã ORD + số tiền → đơn "Hoàn tất" + bật VIP
    → Trang thanh toán tự cập nhật (poll ~5 giây)
```

**Lưu ý:** Webhook **200 OK** chỉ có nghĩa server **đã nhận** request. VIP chỉ bật khi **khớp đơn** (mã `ORD-...` + đúng số tiền).

---

## 2. Điều kiện cần có

| Thành phần | Mô tả |
|------------|--------|
| Tài khoản [SePay](https://sepay.vn) | Gói có hỗ trợ Webhook (kể cả FREE) |
| TK ngân hàng liên kết SePay | VD: MB Bank — **cùng STK** hiển thị trên web |
| Server API (NestJS) | Chạy cổng `3000` (hoặc `PORT` trong `.env`) |
| URL công khai HTTPS | Production: domain thật. **Local:** [ngrok](https://ngrok.com) |
| File `api/.env` | `SEPAY_ENABLED=true` + API Key + STK |

---

## 3. Cấu hình SePay (một lần)

### 3.1. Đăng ký & liên kết ngân hàng

1. Đăng ký tại [https://sepay.vn](https://sepay.vn)
2. Chọn **«Chỉ cần chia sẻ biến động số dư»** (theo dõi CK vào TK)
3. **Mở mới TK nhận giao dịch** → liên kết ngân hàng (VD: **MB**)
4. Hoàn tất các bước xác thực / đồng ý điều khoản
5. Test CK nhỏ trên SePay nếu được hướng dẫn

### 3.2. Tạo Webhook

**Menu trái:** `Tích hợp WebHooks` → `Thêm webhook`

#### Bước 1 — Cơ bản

| Ô | Điền |
|---|------|
| **Tên webhook** | VD: `VIP - xác nhận CK` |
| **URL nhận webhook** | Xem mục [4. URL webhook](#4-url-webhook) bên dưới |
| **Loại giao dịch** | **Tiền vào** |
| **Định dạng** | **JSON** (`application/json`) |
| **Tự động gửi lại** | Nên **bật** |

**URL phải đủ path**, ví dụ:

```text
https://your-domain.com/payment/webhook/sepay
```

**Không** chỉ ghi domain (`https://xxx.ngrok-free.app`) — sẽ lỗi **404**.

URL thay thế (cùng chức năng):

```text
https://your-domain.com/hooks/sepay-payment
```

#### Bước 2 — Tài khoản

- Chọn **TK ngân hàng** vừa liên kết (VD: MB)

#### Bước 3 — Bảo mật

- Chọn **API Key**
- Tạo chuỗi bí mật dài (VD: `movie-vip-sepay-local-2026-xK9mP2`)
- **Copy** — dán vào `api/.env` (mục 5)

SePay gửi header:

```http
Authorization: Apikey <API_KEY_CUA_BAN>
```

#### Bước 4 — Cảnh báo

- Có thể bỏ qua khi dev

**Lưu webhook** → bấm **Gửi thử** → phải **Thành công (200)**.

---

## 4. URL webhook

### Production (đã deploy server)

```text
https://<domain-api-của-bạn>/payment/webhook/sepay
```

Ví dụ API chạy tại `https://api.phimcuaban.com`:

```text
https://api.phimcuaban.com/payment/webhook/sepay
```

### Local (máy dev) — bắt buộc dùng ngrok

SePay **không** gọi được `http://localhost:3000`.

1. Cài [ngrok](https://ngrok.com), đăng ký, thêm authtoken:

```powershell
ngrok config add-authtoken <AUTHTOKEN>
```

2. Chạy API trước (`npm run start:dev` trong thư mục `api`)
3. Terminal **khác**, chạy:

```powershell
ngrok http 3000
```

4. Copy dòng **Forwarding**, ví dụ:

```text
https://da2b-xxxx.ngrok-free.app -> http://localhost:3000
```

5. URL webhook trên SePay:

```text
https://da2b-xxxx.ngrok-free.app/payment/webhook/sepay
```

**Mỗi lần tắt/mở lại ngrok**, subdomain thường **đổi** → vào SePay **sửa lại URL webhook**.

### Kiểm tra URL trước khi Gửi thử

Mở trình duyệt (bấm **Visit Site** nếu ngrok hiện trang cảnh báo):

```text
https://<ngrok-hoặc-domain>/payment/webhook/sepay
```

Thấy JSON kiểu `{"ok":true,...}` → path đúng.

```text
https://<ngrok-hoặc-domain>/payment/config
```

Thấy `{"success":true,"sepay_auto_confirm":true}` → API + SePay env đúng.

---

## 5. Cấu hình `api/.env`

Mở `api/.env` (copy từ `api/.env.example` nếu chưa có):

```env
SEPAY_ENABLED=true
SEPAY_WEBHOOK_API_KEY=<cùng API Key đã đặt trên SePay>
SEPAY_BANK_ACCOUNT_NUMBER=<số TK nhận tiền, chỉ chữ số>
```

| Biến | Ý nghĩa |
|------|---------|
| `SEPAY_ENABLED` | `true` = bật xử lý webhook + UI «tự xác nhận» |
| `SEPAY_WEBHOOK_API_KEY` | Trùng API Key webhook SePay |
| `SEPAY_BANK_ACCOUNT_NUMBER` | STK MB (hoặc ngân hàng bạn liên kết), VD: `86480366778899` |

**Sau khi sửa `.env` → restart API** (`Ctrl+C` rồi `npm run start:dev`).

---

## 6. Cấu hình STK trên website (Frontend)

File: `fe/src/constants/payment.constants.ts` — object `BANK_TRANSFER_CONFIG`:

```ts
export const BANK_TRANSFER_CONFIG = {
  bankName: "MB Bank (Ngân hàng Quân đội)",
  bankId: "MB",
  accountNumber: "<STK trùng SePay>",
  accountName: "<Tên chủ TK>",
  branch: "",
};
```

**STK + ngân hàng trên web** phải trùng TK đã liên kết SePay, không thì khách CK nhầm hoặc webhook không khớp.

---

## 7. Khởi động mỗi ngày (dev local)

Mở **3 terminal** (hoặc tối thiểu 2):

### Terminal 1 — API

```powershell
cd d:\project-movie-website\api
npm run start:dev
```

Đợi log: `Nest application successfully started`.

### Terminal 2 — ngrok (giữ cửa sổ mở)

```powershell
ngrok http 3000
```

- Copy URL `https://....ngrok-free.app`
- Nếu URL **đổi** so với hôm qua → sửa webhook trên SePay
- Bấm **Gửi thử** trên SePay để xác nhận

### Terminal 3 — Frontend (tuỳ chọn)

```powershell
cd d:\project-movie-website\fe
npm run dev
```

Mở web: `http://localhost:5173`

---

## 8. Khởi động Production

1. Deploy API có HTTPS (VPS, Railway, Render, …)
2. `api/.env` trên server: `SEPAY_ENABLED=true` + Key + STK
3. SePay webhook URL: `https://<domain>/payment/webhook/sepay` (**không** dùng ngrok)
4. Chạy FE trỏ đúng `VITE_API_URL` (hoặc proxy) tới API
5. **Gửi thử** webhook trên SePay → 200

---

## 9. Cách khách thanh toán

1. Đăng nhập → Hồ sơ → **Nâng cấp / Gia hạn VIP**
2. Chọn gói → chuyển tới trang thanh toán
3. **Quét VietQR** (khuyến nghị) — app ngân hàng tự điền **đúng tiền + mã ORD-...**
4. Hoặc CK thủ công: copy **số tiền** và **nội dung = mã đơn** `ORD-YYYYMMDD-XXXXXX`
5. Đợi 1–2 phút — trang tự chuyển **Hoàn tất** (nếu SePay + webhook OK)
6. Có thể bấm **«Tôi đã chuyển khoản»** (không bắt buộc khi bật SePay)

---

## 10. Server khớp đơn như thế nào?

| Kiểm tra | Mô tả |
|----------|--------|
| Tiền vào | Chỉ xử lý `transferType: in` |
| STK | `SEPAY_BANK_ACCOUNT_NUMBER` khớp `accountNumber` trong webhook (nếu đã cấu hình) |
| Mã đơn | Tìm `ORD-YYYYMMDD-XXXXXX` trong `content` / `description` / `code` |
| Số tiền | `transferAmount` **bằng đúng** `amount` trên đơn (từng đồng) |
| Trùng webhook | `sepay_transaction_id` — không xử lý 2 lần cùng giao dịch SePay |

**Fallback:** Nếu ngân hàng không gửi `ORD` trong nội dung, server có thể chọn **đơn awaiting/pending mới nhất** cùng số tiền (rủi ro nếu nhiều đơn trùng giá).

---

## 11. Xem log & xử lý lỗi

### Trên SePay

**Tích hợp WebHooks** → tab **Lịch sử gửi**

| Mã | Nguyên nhân thường gặp |
|----|-------------------------|
| **404** | URL thiếu `/payment/webhook/sepay` hoặc API không chạy |
| **offline** (ngrok) | Tắt ngrok / URL cũ — mở lại `ngrok http 3000`, sửa URL |
| **401** | API Key SePay ≠ `SEPAY_WEBHOOK_API_KEY` |
| **200** nhưng VIP chưa bật | Xem Request: thiếu `ORD-...` hoặc sai `transferAmount` |

Bấm vào dòng log → tab **Request** (xem `content`, `transferAmount`).

### Trên terminal API

- Thành công: `SePay #12345 → hoàn tất đơn ORD-...`
- Chưa khớp: `SePay #12345: chưa kích hoạt VIP — amount_mismatch:...` hoặc `no_order_code_in_content:...`

### Trên web

- **Lịch sử thanh toán** (`/payment-history`) — tự làm mới khi SePay bật
- **Hồ sơ** — F5 để cập nhật trạng thái VIP

### Admin dự phòng

**Admin → Quản lý thanh toán** — duyệt đơn `awaiting_confirmation` nếu khách đã CK nhưng webhook lỗi.

---

## 12. Tắt thanh toán tự động

Trong `api/.env`:

```env
SEPAY_ENABLED=false
```

Restart API. Luồng cũ: khách bấm «Đã chuyển khoản» → admin duyệt tay.

---

## 13. API liên quan (tham khảo)

| Method | Path | Mô tả |
|--------|------|--------|
| `POST` | `/payment/create` | Tạo đơn VIP |
| `GET` | `/payment/order-status?order_code=...` | Poll trạng thái đơn |
| `GET` | `/payment/config` | `sepay_auto_confirm: true/false` |
| `POST` | `/payment/verify` | Khách báo đã CK |
| `POST` | `/payment/webhook/sepay` | **SePay gọi** (không gọi tay) |
| `POST` | `/hooks/sepay-payment` | Alias webhook |

---

## 14. Checklist nhanh

- [ ] SePay đã liên kết đúng ngân hàng + TK
- [ ] Webhook URL **đủ path** `/payment/webhook/sepay`
- [ ] API Key trùng `.env` và SePay
- [ ] `SEPAY_ENABLED=true`, STK đúng trong `.env`
- [ ] `BANK_TRANSFER_CONFIG` trùng STK trên SePay
- [ ] Dev: API + **ngrok** cùng chạy
- [ ] **Gửi thử** SePay = 200
- [ ] Test CK: **đúng tiền đơn** + có `ORD-...` (nên quét QR)

---

## 15. Tài liệu thêm

- SePay: [Tích hợp webhook](https://developer.sepay.vn/vi/sepay-webhooks/tich-hop-webhook)
- SePay: [Xác thực API Key](https://developer.sepay.vn/vi/sepay-webhooks/xac-thuc)
- File ngắn gọn kỹ thuật: [`SEPAY_SETUP.md`](./SEPAY_SETUP.md)
