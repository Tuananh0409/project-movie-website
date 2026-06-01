# SePay — tham chiếu nhanh

> **Hướng dẫn đầy đủ (khởi động webhook, ngrok, .env, xử lý lỗi):**  
> [`HUONG_DAN_THANH_TOAN_TU_DONG.md`](./HUONG_DAN_THANH_TOAN_TU_DONG.md)

## URL webhook

```text
https://<domain-hoặc-ngrok>/payment/webhook/sepay
```

## `.env` (api)

```env
SEPAY_ENABLED=true
SEPAY_WEBHOOK_API_KEY=<API Key trên SePay>
SEPAY_BANK_ACCOUNT_NUMBER=<STK nhận tiền>
```

## Local

```powershell
# Terminal 1
cd api && npm run start:dev

# Terminal 2
ngrok http 3000
# → dán https://xxxx.ngrok-free.app/payment/webhook/sepay vào SePay
```

## Tài liệu SePay

- https://developer.sepay.vn/vi/sepay-webhooks/tich-hop-webhook
- https://developer.sepay.vn/vi/sepay-webhooks/xac-thuc
