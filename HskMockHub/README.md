# HskMockHub

**Hệ thống học tiếng Trung & thi thử HSK 1–6 trực tuyến**

- **Sinh viên thực hiện:** Bùi Huỳnh Nhãn *(nhóm 01 sinh viên)*
- **Giảng viên hướng dẫn:** ThS. Nguyễn Tuấn Kiệt
- **Trường:** Đại học Đồng Tháp — Khoa Công nghệ và Kỹ thuật

## Các học phần áp dụng

- **IN4211** — Phát triển phần mềm hướng đối tượng (PTPMHĐT)
- **IN4533** — Lập trình Back End
- **IN4529** — Lập trình Front End

## Cấu trúc thư mục

```text
HskMockHub/
├── .github/workflows/ci.yml   # GitHub Actions CI (Backend .NET + Frontend Next.js)
├── data/                      # Dữ liệu HSK mở (MIT) + script build-dictionary.mjs + SOURCES.md
├── backend/                   # ASP.NET Core .NET 10 Web API (Clean Architecture 4 lớp)
│   ├── src/
│   │   ├── HskMockHub.Domain
│   │   ├── HskMockHub.Application
│   │   ├── HskMockHub.Infrastructure
│   │   └── HskMockHub.Api     # Bao gồm Data/hsk-dictionary.json & hsk-radicals.json
│   └── tests/
│       ├── HskMockHub.UnitTests          # 30 unit tests (xUnit + Moq)
│       └── HskMockHub.IntegrationTests   # 7 integration tests (WebApplicationFactory)
├── frontend/                  # Next.js 16 (App Router, React 19, TypeScript, Tailwind v4, Zod 4, hanzi-writer)
├── docs/                      # Thiết kế, hướng dẫn báo cáo Word & Postman collection
├── compose.yaml               # Docker Compose: PostgreSQL 17 + Redis 7 + API
└── .env.example
```

## Tính năng nổi bật

- **Từ điển HSK 1–6 (4.991 từ)** & **214 Bộ thủ Khang Hy** (dữ liệu MIT, **90% có nghĩa tiếng Việt + âm Hán-Việt**), tìm kiếm không dấu theo Pinyin/Hán-Việt/nghĩa Việt.
- **Ô chữ điền `田字格` & hoạt hoạ bút thuận tương tác (`hanzi-writer`)** kèm chế độ **tập viết theo nét**.
- **Pinyin phân màu theo 4 thanh điệu**, bật/tắt Pinyin & phát âm tiếng Trung (`zh-CN`).
- **Lộ trình 12 bài học tương tác phủ đủ HSK 1 → HSK 6** (Hội thoại, Từ vựng, Ngữ pháp, Trắc nghiệm & Ghép câu).
- **Ngân hàng 42 câu hỏi HSK 1–6** & **6 phòng thi thử mở sẵn** (`HSK1-DEMO` → `HSK6-DEMO`).
- **Bảo mật & kiểm soát phòng thi:** `Argon2id`, `JWT + Refresh Token` lưu cookie `httpOnly` qua BFF proxy, kiểm tra `QT01`–`QT08`, chặn nộp bài trễ.
- **Phiếu điểm chứng nhận đóng dấu `合格` / `加油`** kèm **mã QR xác thực công khai** (ẩn tên thí sinh).
- **Giao diện chuẩn tiếng Trung:** cặp font **`Roboto` (Latin/tiếng Việt) + `Noto Sans SC` (Hán tự)**.

## Tài khoản & Phòng thi mẫu (tự seed khi khởi động)

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| `Admin` | `admin@hsk.local` | `Admin@123` |
| `Teacher` | `teacher@hsk.local` | `Teacher@123` |
| `Student` | `student@hsk.local` | `Student@123` |

- **6 mã phòng thi mở sẵn:** `HSK1-DEMO`, `HSK2-DEMO`, `HSK3-DEMO`, `HSK4-DEMO`, `HSK5-DEMO`, `HSK6-DEMO`

## Cách chạy trên máy (không cần Docker)

**Terminal 1 — Backend API (SQLite tự tạo & seed sẵn):**
```powershell
cd D:\HskMockHub\backend\src\HskMockHub.Api
dotnet run
```
- Health check: `http://localhost:8080/healthz`
- Swagger UI: `http://localhost:8080/swagger`
- Từ điển HSK API: `http://localhost:8080/api/vocabulary?level=1&page=1&pageSize=24`

**Terminal 2 — Frontend Web (Next.js 16):**
```powershell
cd D:\HskMockHub\frontend
npm.cmd run dev
```
- Web UI: `http://localhost:3000`
- Từ điển & 214 Bộ thủ: `http://localhost:3000/dictionary`

## Chạy Backend bằng Docker Compose (PostgreSQL 17 + Redis 7 + API)

```powershell
cp .env.example .env
docker compose up -d --build
```

## Chạy kiểm thử tự động

```powershell
cd D:\HskMockHub\backend
dotnet test HskMockHub.sln --collect:"XPlat Code Coverage"
```

## Bản quyền dữ liệu mở

Xem chi tiết tại [data/SOURCES.md](data/SOURCES.md) — toàn bộ dữ liệu từ điển, âm Hán-Việt, bộ thủ và nét viết đều sử dụng giấy phép **MIT**.
