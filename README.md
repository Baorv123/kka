# Vercel Auto API Key

API tạo key ngẫu nhiên trên Vercel Serverless, lưu bằng Upstash Redis với TTL 3 ngày (tự xóa khi hết hạn).

## Endpoints
- `POST /api/keys/create` — Tạo key mới (hạn 3 ngày).
- `GET /api/keys/verify?key=<key>` — Kiểm tra key còn hạn và TTL.
- `GET /api/keys/list` — Liệt kê key còn sống (header `x-admin-secret`).

## Env vars trên Vercel
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `ADMIN_SECRET` (tùy chọn)
