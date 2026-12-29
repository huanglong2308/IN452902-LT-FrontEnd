# Thiết kế ban đầu — HskMockHub

> Tài liệu này bám sát **Chương 1 & Chương 2** của mẫu báo cáo Word (`IN4211-mau-bao-cao-bai-tap-lon-v1.2-2026-11-14.docx`), dùng làm kim chỉ nam trước khi bắt đầu code.

---

## 1. Vai trò người dùng

| STT | Vai trò (`Role`) | Quyền chính |
| --- | --- | --- |
| 1 | `Admin` | Quản lý tài khoản người dùng, cấp độ HSK, xem thống kê tổng quan |
| 2 | `Teacher` | Quản lý ngân hàng câu hỏi HSK, tạo/phát hành đề thi, mở đợt thi & cấp mã vào phòng thi, xem điểm |
| 3 | `Student` | Ôn luyện tự do theo cấp độ HSK, nhập mã vào phòng thi, làm/nộp bài, xem điểm & giải thích |
| 4 | Khách (không cần đăng nhập) | Tra cứu phiếu kết quả thi qua mã QR công khai |

---

## 2. Phạm vi chức năng (MVP cho 1 sinh viên)

### 2.1. Chức năng cốt lõi
- Xác thực & phân quyền: đăng ký, đăng nhập (`JWT` + `Refresh Token`, băm mật khẩu `Argon2id`).
- Quản lý cấp độ HSK (`HSK 1` – `HSK 6`) và ngân hàng câu hỏi (`Hanzi`, `Pinyin`, `Explanation`, kỹ năng `Vocabulary` / `Grammar` / `Reading`).
- Tạo đề thi từ ngân hàng câu hỏi, phát hành (`Publish`) và khoá (`Lock`) đề.
- Mở đợt thi (`ExamSession`) có khung giờ `[StartTime, EndTime]` và mã vào phòng thi (`AccessCode`).
- Làm bài thi thử có giới hạn thời gian, tự động chấm điểm và xét Đạt/Chưa đạt.
- **Chức năng đặc thù:** Phiếu kết quả có **mã QR xác thực** (token có chữ ký/ngẫu nhiên, tra cứu công khai chỉ trả thông tin cần thiết).

### 2.2. Chức năng mở rộng đã chọn
- **Ôn luyện tự do (`PracticeMode`):** Học viên luyện câu hỏi ngẫu nhiên theo cấp độ HSK và kỹ năng, có tuỳ chọn ẩn/hiện Pinyin, xem đáp án và giải thích ngay (không tính giờ, không ghi điểm thi).

### 2.3. Để dành cho hướng phát triển
- Tải file nghe (Listening / audio), nhập câu hỏi hàng loạt từ Excel, sinh đề theo ma trận phức tạp.

---

## 3. Quy tắc nghiệp vụ (`QT01`–`QT08`)

> Mỗi quy tắc sẽ có **unit test riêng** để kiểm chứng hành vi thật.

| Mã | Quy tắc | Dự kiến cài đặt tại |
| --- | --- | --- |
| QT01 | Email tài khoản phải duy nhất; mật khẩu không được lưu dạng chữ thường (dùng `Argon2id`). | `Domain/Entities/User.cs`, `Application/Auth/` |
| QT02 | Mỗi câu hỏi trắc nghiệm phải có ít nhất 2 phương án và **đúng 1** đáp án đúng. | `Domain/Entities/Question.cs` |
| QT03 | Đề thi phải có ít nhất 1 câu hỏi mới được phát hành (`Publish`). | `Domain/Entities/Exam.cs` |
| QT04 | Đề thi đã ở trạng thái `Locked` (đã có thí sinh làm bài) thì **không được sửa hoặc xoá** câu hỏi. | `Domain/Entities/Exam.cs` |
| QT05 | Mã vào phòng thi (`AccessCode`) chỉ hợp lệ trong khoảng `[StartTime, EndTime]`. | `Domain/Entities/ExamSession.cs` |
| QT06 | Mỗi học viên không được vượt quá `MaxAttempts` lượt thi trong cùng một đợt thi. | `Application/Attempts/` |
| QT07 | Nộp bài sau `DeadlineAt` hoặc sau `EndTime` của phòng thi phải bị **từ chối** (`409 Conflict`). | `Domain/Entities/Attempt.cs` |
| QT08 | Lượt làm bài chỉ đi đúng thứ tự trạng thái `InProgress -> Submitted -> Graded`; đã nộp thì không sửa được đáp án. | `Domain/Entities/Attempt.cs` |

---

## 4. Các thực thể chính tầng Domain

1. `User` — Tài khoản người dùng (`Admin` / `Teacher` / `Student`)
2. `RefreshToken` — Phiên làm mới token đăng nhập
3. `HskLevel` — Cấp độ HSK 1–6 (kèm ngưỡng điểm đạt mặc định)
4. `Question` & `QuestionOption` — Câu hỏi Hán tự/Pinyin và các đáp án
5. `Exam` & `ExamQuestion` — Đề thi và danh sách câu hỏi kèm điểm
6. `ExamSession` — Đợt thi/phòng thi (có `StartTime`, `EndTime`, `AccessCode`, `MaxAttempts`)
7. `Attempt` & `AttemptAnswer` — Lượt làm bài của học viên, điểm, trạng thái và `VerificationToken` cho mã QR

---

## 5. Danh sách API chính (dự kiến)

| Nhóm | Phương thức | Đường dẫn | Chức năng | Vai trò |
| --- | --- | --- | --- | --- |
| Auth | `POST` | `/api/auth/register` | Đăng ký tài khoản học viên | Tất cả |
| Auth | `POST` | `/api/auth/login` | Đăng nhập (trả access/refresh token) | Tất cả |
| Auth | `POST` | `/api/auth/refresh` | Làm mới access token | Đã đăng nhập |
| Auth | `POST` | `/api/auth/logout` | Đăng xuất (thu hồi refresh token) | Đã đăng nhập |
| HSK | `GET` | `/api/hsk-levels` | Danh sách cấp độ HSK | Tất cả |
| Questions | `GET` | `/api/questions` | Lọc & phân trang câu hỏi | `Teacher`, `Admin` |
| Questions | `POST` | `/api/questions` | Tạo câu hỏi mới | `Teacher`, `Admin` |
| Questions | `PUT` | `/api/questions/{id}` | Cập nhật câu hỏi | `Teacher`, `Admin` |
| Questions | `DELETE` | `/api/questions/{id}` | Xoá/ẩn câu hỏi | `Teacher`, `Admin` |
| Exams | `GET` | `/api/exams` | Danh sách đề thi (phân trang) | `Teacher`, `Admin` |
| Exams | `POST` | `/api/exams` | Tạo đề thi | `Teacher`, `Admin` |
| Exams | `POST` | `/api/exams/{id}/publish` | Phát hành đề thi | `Teacher`, `Admin` |
| Sessions | `POST` | `/api/exam-sessions` | Mở đợt thi & tạo mã vào phòng | `Teacher`, `Admin` |
| Attempts | `POST` | `/api/attempts/join` | Nhập `AccessCode` để bắt đầu làm bài | `Student` |
| Attempts | `PUT` | `/api/attempts/{id}/answers` | Lưu đáp án khi đang làm | `Student` |
| Attempts | `POST` | `/api/attempts/{id}/submit` | Nộp bài & tự chấm điểm | `Student` |
| Attempts | `GET` | `/api/attempts/me` | Lịch sử các lượt thi của mình | `Student` |
| Results | `GET` | `/api/results/{attemptId}/qr` | Trả ảnh mã QR phiếu kết quả | Chủ bài, `Teacher`, `Admin` |
| Results | `GET` | `/api/results/verify/{token}` | Tra cứu công khai kết quả qua QR | Công khai |
| Practice | `GET` | `/api/practice/questions` | Lấy câu hỏi ôn luyện theo HSK/kỹ năng | `Student` |
| Health | `GET` | `/healthz` | Kiểm tra tình trạng API | Công khai |

> Ghi chú cho 3 môn học:
> - **IN4211 (PTPMHĐT):** Bám Clean Architecture 4 lớp, `QT01`–`QT08`, `Argon2id`, QR, xUnit + Moq, Docker, CI.
> - **IN4533 (Back End):** Có thể bổ sung cache **Redis** cho các API ít đổi (`GET /api/hsk-levels`, `GET /api/exams`) và collection Postman.
> - **IN4529 (Front End):** Next.js 16 gọi các endpoint này qua BFF (`app/api/[...path]/route.ts`) + cookie `httpOnly` + Playwright e2e + deploy Vercel.
