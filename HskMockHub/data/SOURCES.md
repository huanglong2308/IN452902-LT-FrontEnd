# Nguồn dữ liệu mở & Bản quyền (`data/`)

Tất cả dữ liệu từ điển HSK, Hán-Việt, nghĩa tiếng Việt, bộ thủ Khang Hy và dữ liệu nét viết Hán tự trong `HskMockHub` đều sử dụng **giấy phép mở (MIT)**, KHÔNG sao chép giáo trình PDF có bản quyền:

1. **Từ vựng HSK 1–6 (2.0) & ánh xạ HSK 3.0** (`hsk-complete.min.json`)
   - Nguồn: [`drkameleon/complete-hsk-vocabulary`](https://github.com/drkameleon/complete-hsk-vocabulary)
   - Giấy phép: **MIT License**
   - Ghi nhận: Chữ giản thể, phồn thể, Pinyin (có dấu & dạng số), bộ thủ, tần suất sử dụng, nghĩa tiếng Anh, nhãn cấp độ HSK 2.0 & 3.0.

2. **Nghĩa tiếng Việt, âm Hán-Việt & 214 Bộ thủ Khang Hy** (`vocab-vi.json`, `hanviet.json`, `radicals.json`)
   - Nguồn: [`khanhnhanbk/han-ngu-studio`](https://github.com/khanhnhanbk/han-ngu-studio)
   - Giấy phép: **MIT License** (`Copyright (c) 2026 Nguyễn Văn Khánh Nhân`)
   - Ghi nhận: Dùng để ghép nghĩa tiếng Việt (`meaningVi`), loại từ, lượng từ, âm Hán-Việt (`hanViet`) và danh mục 214 bộ thủ (`hsk-radicals.json`).

3. **Dữ liệu nét viết Hán tự (bút thuận / stroke order)**
   - Thư viện: [`hanzi-writer`](https://hanziwriter.org/) (`v3.7.3`) & `hanzi-writer-data`
   - Giấy phép: **MIT License**

4. **Nội dung bài học mẫu (`curriculum.ts`) & câu hỏi đề thi thử (`DatabaseSeeder.cs`)**
   - Do tác giả dự án tự biên soạn mới (hội thoại đời sống, từ vựng trọng tâm, mẫu ngữ pháp và giải thích tiếng Việt) dựa trên danh mục từ vựng mở HSK 1–6.

## Tạo lại dữ liệu đã gộp

```powershell
node D:\HskMockHub\data\build-dictionary.mjs
```
