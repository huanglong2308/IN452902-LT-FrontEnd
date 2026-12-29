# Hướng dẫn viết báo cáo Word — HskMockHub

> Tài liệu này ánh xạ trực tiếp vào mẫu `IN4211-mau-bao-cao-bai-tap-lon-v1.2-2026-11-14.docx` để bạn chỉ cần copy/điền vào file Word và chụp ảnh minh chứng.
> **Lưu ý:** Nhóm 01 sinh viên → tối đa **10 trang** (không tính bìa, mục lục, phụ lục).

---

## Cách dùng chung 1 file Word cho 3 môn

| Môn học | Mã HP | Nội dung đổi trên trang bìa | Điểm nhấn bổ sung nhẹ (1–2 đoạn + 1 ảnh) |
| --- | --- | --- | --- |
| Phát triển phần mềm hướng đối tượng | `IN4211` | `PHÁT TRIỂN PHẦN MỀM HƯỚNG ĐỐI TƯỢNG` | Sơ đồ Domain, Clean Architecture 4 lớp, `QT01`–`QT08`, `Argon2id`, QR, xUnit + Moq, Docker, CI |
| Lập trình Back End | `IN4533` | `LẬP TRÌNH BACK END` | Nhấn mạnh cache-aside `X-Cache: MISS/HIT` (Redis / Memory), `compose.yaml` (PostgreSQL 17 + Redis 7), `ProblemDetails`, Postman collection (`docs/HskMockHub.postman_collection.json`) |
| Lập trình Front End | `IN4529` | `LẬP TRÌNH FRONT END` | Nhấn mạnh Next.js 16 App Router, BFF `/api/proxy/[...path]`, cookie `httpOnly`, `src/proxy.ts`, Zod 4, ảnh các trang `/`, `/practice`, `/exam`, `/results/[id]`, `/verify/[token]` |

---

## Bìa báo cáo

- **Tên đề tài:** `HskMockHub – Hệ thống thi thử và ôn luyện HSK trực tuyến`
- **Mô tả ngắn:** Ứng dụng web quản lý ngân hàng câu hỏi tiếng Trung, tổ chức thi thử HSK có giới hạn thời gian và xác thực phiếu kết quả bằng mã QR.
- **Giảng viên hướng dẫn:** ThS. Nguyễn Tuấn Kiệt
- **Sinh viên thực hiện:** Bùi Huỳnh Nhãn (Nhóm 01 sinh viên)

---

## CHƯƠNG 1. TỔNG QUAN ĐỀ TÀI

- **1.1. Giới thiệu bài toán:** Nhu cầu tự ôn luyện và thi thử chứng chỉ tiếng Trung HSK (cấp 1–6) trực tuyến với kiểm soát thời gian nghiêm ngặt, tự chấm điểm, xem giải thích Hán tự/Pinyin và xác thực kết quả nhanh bằng mã QR.
- **1.2. Vai trò người dùng (Bảng 1.1):** Copy từ mục 1 trong `docs/design.md` (`Admin`, `Teacher`, `Student`, `Khách`).
- **1.3.1. Chức năng cốt lõi:** Auth (`JWT` + `Refresh Token` + `Argon2id`), Ngân hàng câu hỏi HSK, Đề thi & Phòng thi, Làm bài đếm ngược & Tự chấm, Chặn nộp bài trễ, Phiếu kết quả có mã QR tra cứu công khai.
- **1.3.2. Chức năng mở rộng đã chọn (Bảng 1.2):** Chế độ ôn luyện tự do (`PracticeMode`) — lọc theo cấp độ/kỹ năng, ẩn/hiện Pinyin, xem đáp án và giải thích ngay (Bùi Huỳnh Nhãn phụ trách).
- **1.4. Quy tắc nghiệp vụ (Bảng 1.3):** Copy đủ `QT01`–`QT08` từ `docs/design.md`.

---

## CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ

- **2.1. Sơ đồ lớp tầng Domain (Hình 2.1):** Vẽ lại hoặc chụp từ sơ đồ Mermaid các lớp `User`, `RefreshToken`, `HskLevel`, `Question`, `QuestionOption`, `Exam`, `ExamQuestion`, `ExamSession`, `Attempt`, `AttemptAnswer`.
- **2.2. Kiến trúc hệ thống (Hình 2.2):** Clean Architecture 4 lớp (`Domain` ← `Application` ← `Infrastructure` / `Api`), kèm tầng giao diện **Next.js 16 (BFF + cookie `httpOnly`)**.
- **2.3. Nguyên lý SOLID và mẫu thiết kế (Bảng 2.1):**

| Mẫu thiết kế / Nguyên lý | Áp dụng tại | Lý do chọn |
| --- | --- | --- |
| Repository + Unit of Work | `Application/Common/Interfaces/` & `Infrastructure/Persistence/` | Tách nghiệp vụ khỏi EF Core, dễ mock bằng Moq khi viết Unit Test |
| Dependency Inversion (DIP) | `IPasswordHasher`, `IJwtTokenGenerator`, `IQrCodeGenerator`, `ICacheService` | Lớp lõi `Application` không phụ thuộc thư viện bên ngoài |
| Cache-Aside | `Api/Controllers/HskLevelsController.cs` | Giảm truy vấn DB cho danh mục HSK 1–6 ít thay đổi (`X-Cache: MISS/HIT`) |
| BFF (Backend for Frontend) | `frontend/src/app/api/proxy/[...path]/route.ts` | Giấu JWT trong cookie `httpOnly`, tránh lưu token ở `localStorage` |

- **2.4. Thiết kế cơ sở dữ liệu (Hình 2.3):** 10 bảng trong `AppDbContext.cs` (`users`, `refresh_tokens`, `hsk_levels`, `questions`, `question_options`, `exams`, `exam_questions`, `exam_sessions`, `attempts`, `attempt_answers`).
- **2.5. Thiết kế API (Bảng 2.2):** Copy từ mục 5 trong `docs/design.md`.

---

## CHƯƠNG 3. CÀI ĐẶT

- **3.1. Xác thực và phân quyền:** Trích đoạn ngắn từ `Argon2PasswordHasher.cs`, `JwtTokenGenerator.cs`, `AuthService.cs` và cấu hình cookie `httpOnly` trong `frontend/src/app/api/session/login/route.ts`.
- **3.2. Chức năng đặc thù:** Trích đoạn `QrCodeGenerator.cs`, `ResultsController.cs` (`GET /api/results/{attemptId}/qr` và `GET /api/results/verify/{token}`) + chụp ảnh trang `/results/[attemptId]` và `/verify/[token]`.
- **3.3. Cài đặt quy tắc nghiệp vụ:** Trích đoạn `Question.SetOptions()` (`QT02`), `Exam.Publish()` / `Lock()` (`QT03`/`QT04`), `ExamSession.EnsureCanJoin()` (`QT05`), `Attempt.Submit()` / `Grade()` (`QT07`/`QT08`).
- **3.4. Chức năng mở rộng:** Trích đoạn `QuestionService.GetPracticeQuestionsAsync()` (`includePinyin`) + chụp ảnh trang `/practice` khi bật và tắt Pinyin.

---

## CHƯƠNG 4. KIỂM THỬ VÀ TRIỂN KHAI

- **4.1. Kiểm thử đơn vị (Bảng 4.1):** **30/30 Passed** (xUnit + Moq)

| Mã QT | Tệp / Ca kiểm thử chính | Kết quả |
| --- | --- | --- |
| QT01 | `AuthServiceTests.RegisterAsync_WithDuplicateEmail_ThrowsQT01Conflict` | Đạt |
| QT02 | `QuestionTests.CreateQuestion_WithLessThanTwoOptions_ThrowsQT02` | Đạt |
| QT03 | `ExamTests.Publish_WithoutQuestions_ThrowsQT03` | Đạt |
| QT04 | `ExamTests.ModifyLockedExam_ThrowsQT04Conflict` | Đạt |
| QT05 | `ExamSessionTests.EnsureCanJoin_OutsideTimeWindow_ThrowsQT05Conflict` | Đạt |
| QT06 | `AttemptServiceTests.JoinAsync_WhenMaxAttemptsReached_ThrowsQT06Conflict` | Đạt |
| QT07 | `AttemptTests.Submit_AfterDeadline_ThrowsQT07Conflict` | Đạt |
| QT08 | `AttemptTests.SaveAnswer_AfterSubmit_ThrowsQT08Conflict` | Đạt |

- **4.2. Kiểm thử tích hợp (Bảng 4.2):** **6/6 Passed** (`HskMockHubApiTests.cs`)
  1. `GET /healthz` → `200 OK`
  2. `GET /api/hsk-levels` lần 1 → `X-Cache: MISS`, lần 2 → `X-Cache: HIT`
  3. `POST /api/auth/login` sai mật khẩu → `401 Unauthorized`
  4. `GET /api/practice/questions?includePinyin=false` → `pinyin: null`
  5. `GET /api/questions` (khách → `401`, Student → `403`, Teacher → `200`)
  6. Luồng đầy đủ `HSK1-DEMO`: tham gia → lưu đáp án → nộp bài → lấy ảnh QR PNG → tra cứu công khai ẩn tên (`B. H. Nhãn`)
- **4.3. Độ bao phủ mã (Hình 4.1 — số đo thực tế):**
  - **Unit Tests (`HskMockHub.UnitTests`):** Line coverage **55.87%** (`Domain`: **81.79%**, `Application`: **43.08%**)
  - **Integration Tests (`HskMockHub.IntegrationTests`):** Line coverage **67.56%** (`Infrastructure`: **88.13%**, `Domain`: **76.01%**, `Api`: **63.22%**, `Application`: **52.78%**)
- **4.4. Đóng gói Docker:** `backend/Dockerfile` (multi-stage `.NET 10`) và `compose.yaml` (3 service `db` PostgreSQL 17, `redis` Redis 7, `api` có healthcheck).
- **4.5. Tích hợp liên tục (CI — Hình 4.2):** `.github/workflows/ci.yml` gồm 2 job tự động chạy khi push/PR lên `main`: Backend (`restore → build Release → test + coverage`) và Frontend (`npm ci → typecheck → next build`).

---

## CHƯƠNG 5. LÀM VIỆC NHÓM

- **5.1. Quy trình làm việc:** Sử dụng Git với chuẩn **Conventional Commits** (`feat:`, `test:`, `build:`, `docs:`, `chore:`), commit tách bạch theo từng tầng/chức năng (`git log --oneline`).
- **5.2. Bảng phân công nhiệm vụ (Bảng 5.1):**

| STT | MSSV | Họ và tên | Nhiệm vụ phụ trách | Ký tên |
| --- | --- | --- | --- | --- |
| 1 | *(điền MSSV)* | Bùi Huỳnh Nhãn | Toàn bộ hệ thống `HskMockHub`: thiết kế `QT01`–`QT08` (`docs/design.md`), Backend Clean Architecture 4 lớp (`Domain`, `Application`, `Infrastructure`, `Api`), 30 Unit Tests + 6 Integration Tests, Postman collection, Docker Compose & GitHub Actions CI, Frontend Next.js 16 (BFF + cookie `httpOnly`, các trang `/`, `/practice`, `/login`, `/register`, `/exam`, `/attempts`, `/results/[attemptId]`, `/verify/[token]`, `/teacher`). | |

---

## Danh sách ảnh nên chụp để gắn vào báo cáo & slide

1. Sơ đồ Swagger UI (`http://localhost:8080/swagger`)
2. Kết quả `dotnet test` (30 Unit + 6 Integration Passed) và tab GitHub Actions xanh
3. Giao diện trang chủ `/`, trang ôn luyện `/practice` (bật/tắt Pinyin), phòng thi `/exam`
4. Phiếu kết quả kèm **mã QR** `/results/[attemptId]` và trang xác thực công khai `/verify/[token]`
5. Giao diện giảng viên `/teacher`
6. Danh sách commit Git (`git log --oneline`)
