using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HskMockHub.Infrastructure.Persistence;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(AppDbContext db, IPasswordHasher passwordHasher, CancellationToken cancellationToken = default)
    {
        await db.Database.EnsureCreatedAsync(cancellationToken);

        if (await db.Users.AnyAsync(cancellationToken))
            return;

        // 1. Seed demo users (Admin, Teacher, Student) with Argon2id hashed passwords
        var admin = new User("Quản trị viên", "admin@hsk.local", passwordHasher.Hash("Admin@123"), UserRole.Admin);
        var teacher = new User("Giảng viên HSK", "teacher@hsk.local", passwordHasher.Hash("Teacher@123"), UserRole.Teacher);
        var student = new User("Bùi Huỳnh Nhãn", "student@hsk.local", passwordHasher.Hash("Student@123"), UserRole.Student);
        db.Users.AddRange(admin, teacher, student);

        // 2. Seed HSK Levels 1–6
        var hsk1 = new HskLevel(1, "HSK 1", "Sơ cấp 1 — 150 từ vựng cơ bản", 60);
        var hsk2 = new HskLevel(2, "HSK 2", "Sơ cấp 2 — 300 từ vựng giao tiếp", 60);
        var hsk3 = new HskLevel(3, "HSK 3", "Trung cấp 1 — 600 từ vựng", 60);
        var hsk4 = new HskLevel(4, "HSK 4", "Trung cấp 2 — 1.200 từ vựng", 60);
        var hsk5 = new HskLevel(5, "HSK 5", "Cao cấp 1 — 2.500 từ vựng", 60);
        var hsk6 = new HskLevel(6, "HSK 6", "Cao cấp 2 — 5.000+ từ vựng", 60);
        db.HskLevels.AddRange(hsk1, hsk2, hsk3, hsk4, hsk5, hsk6);

        // 3. Seed 42 curated questions covering ALL 6 HSK levels (1–6) and all 3 skills
        var hsk1Qs = new[]
        {
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Vocabulary,
                "你好", "nǐ hǎo", "“你好” là lời chào thông dụng nhất trong tiếng Trung (Xin chào).",
                [("Xin chào", true), ("Tạm biệt", false), ("Cảm ơn", false), ("Xin lỗi", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Vocabulary,
                "谢谢", "xiè xie", "“谢谢” nghĩa là cảm ơn ai đó.",
                [("Không có gì", false), ("Cảm ơn", true), ("Hẹn gặp lại", false), ("Đúng rồi", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Vocabulary,
                "水", "shuǐ", "“水” (thủy) nghĩa là nước uống / nước.",
                [("Cơm", false), ("Trà", false), ("Nước", true), ("Sữa", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Grammar,
                "我 ___ 越南人。", "wǒ ___ Yuènán rén.", "Dùng động từ “是” (shì) để biểu thị “là” giữa chủ ngữ và danh từ.",
                [("在", false), ("是", true), ("有", false), ("去", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Grammar,
                "他今天不 ___ 学校。", "tā jīntiān bù ___ xuéxiào.", "“去” (qù) nghĩa là đi đến một địa điểm.",
                [("去", true), ("吃", false), ("喝", false), ("听", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Reading,
                "A: 你想喝什么？ B: 我想喝热茶。Câu hỏi: B muốn uống gì?",
                "A: Nǐ xiǎng hē shénme? B: Wǒ xiǎng hē rè chá.",
                "“热茶” (rè chá) nghĩa là trà nóng.",
                [("Nước lạnh", false), ("Cà phê", false), ("Trà nóng", true), ("Sữa tươi", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Reading,
                "现在是上午九点。Câu này nói về thời gian nào?",
                "Xiànzài shì shàngwǔ jiǔ diǎn.",
                "“上午九点” là 9 giờ sáng.",
                [("9 giờ sáng", true), ("9 giờ tối", false), ("10 giờ sáng", false), ("8 giờ tối", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Vocabulary,
                "学校", "xué xiào", "“学校” nghĩa là trường học.",
                [("Bệnh viện", false), ("Trường học", true), ("Cửa hàng", false), ("Sân bay", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Vocabulary,
                "朋友", "péng you", "“朋友” nghĩa là bạn bè.",
                [("Bạn bè", true), ("Thầy giáo", false), ("Bố mẹ", false), ("Bác sĩ", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Grammar,
                "这是谁 ___ 书？", "zhè shì shéi ___ shū?", "Dùng trợ từ kết cấu “的” (de) để biểu thị sở hữu.",
                [("吗", false), ("的", true), ("了", false), ("呢", false)]),
            new Question(hsk1.Id, teacher.Id, QuestionSkill.Reading,
                "我家有三口人：爸爸、妈妈和我。Câu hỏi: Gia đình có mấy người?",
                "Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.",
                "“三口人” nghĩa là 3 người trong gia đình.",
                [("2 người", false), ("3 người", true), ("4 người", false), ("5 người", false)])
        };

        var hsk2Qs = new[]
        {
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Vocabulary,
                "已经", "yǐ jīng", "“已经” nghĩa là đã (diễn tả hành động đã hoàn thành).",
                [("Vẫn chưa", false), ("Đã rồi", true), ("Ngày mai", false), ("Thường xuyên", false)]),
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Grammar,
                "这本书比那本书 ___ 便宜。", "zhè běn shū bǐ nà běn shū ___ piányi.", "Trong câu so sánh chữ 比, dùng “更” (gèng) trước tính từ để nhấn mạnh “hơn nữa”.",
                [("更", true), ("很", false), ("太", false), ("非常", false)]),
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Reading,
                "我每天早上七点起床，八点去公司上班。Câu hỏi: Người này đi làm lúc mấy giờ?",
                "Wǒ měitiān zǎoshang qī diǎn qǐchuáng, bā diǎn qù gōngsī shàngbān.",
                "“八点去公司上班” nghĩa là 8 giờ đi công ty làm việc.",
                [("6 giờ", false), ("7 giờ", false), ("8 giờ", true), ("9 giờ", false)]),
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Vocabulary,
                "准备", "zhǔn bèi", "“准备” nghĩa là chuẩn bị.",
                [("Chuẩn bị", true), ("Kết thúc", false), ("Du lịch", false), ("Giới thiệu", false)]),
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Vocabulary,
                "便宜", "pián yi", "“便宜” nghĩa là rẻ (giá cả phải chăng).",
                [("Đắt", false), ("Rẻ", true), ("Xa", false), ("Gần", false)]),
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Grammar,
                "你 ___ 喜欢打篮球吗？", "nǐ ___ xǐhuan dǎ lánqiú ma?", "“也” (yě) nghĩa là 'cũng', đặt trước động từ.",
                [("也", true), ("和", false), ("的", false), ("吧", false)]),
            new Question(hsk2.Id, teacher.Id, QuestionSkill.Reading,
                "外边下雪了，今天比昨天冷得多。Câu hỏi: Thời tiết hôm nay thế nào?",
                "Wàibian xiàxuě le, jīntiān bǐ zuótiān lěng de duō.",
                "“冷得多” nghĩa là lạnh hơn nhiều so với hôm qua.",
                [("Nóng hơn hôm qua", false), ("Lạnh hơn nhiều", true), ("Ấm áp", false), ("Không thay đổi", false)])
        };

        var hsk3Qs = new[]
        {
            new Question(hsk3.Id, teacher.Id, QuestionSkill.Vocabulary,
                "决定", "jué dìng", "“决定” nghĩa là quyết định.",
                [("Giải thích", false), ("Lo lắng", false), ("Quyết định", true), ("Chú ý", false)]),
            new Question(hsk3.Id, teacher.Id, QuestionSkill.Grammar,
                "他把作业写 ___ 了。", "tā bǎ zuòyè xiě ___ le.", "Bổ ngữ kết quả “完” (wán) diễn tả đã hoàn thành việc làm bài tập.",
                [("完", true), ("开", false), ("去", false), ("上", false)]),
            new Question(hsk3.Id, teacher.Id, QuestionSkill.Reading,
                "虽然今天下雨，但是我们还是去公园散步了。Câu hỏi: Hôm nay họ có đi công viên không?",
                "Suīrán jīntiān xiàyǔ, dànshì wǒmen háishì qù gōngyuán sànbù le.",
                "Cấu trúc “虽然...但是...” (tuy... nhưng...): dù trời mưa họ vẫn đi dạo ở công viên.",
                [("Có đi", true), ("Không đi", false), ("Chưa quyết định", false), ("Để ngày mai", false)]),
            new Question(hsk3.Id, teacher.Id, QuestionSkill.Vocabulary,
                "习惯", "xí guàn", "“习惯” vừa là danh từ (thói quen) vừa là động từ (quen với).",
                [("Thời tiết", false), ("Thói quen", true), ("Sức khoẻ", false), ("Sở thích", false)]),
            new Question(hsk3.Id, teacher.Id, QuestionSkill.Grammar,
                "除了汉语以外，他 ___ 会说英语。", "chúle Hànyǔ yǐwài, tā ___ huì shuō Yīngyǔ.", "Cấu trúc “除了……以外，还……” diễn tả 'ngoài ... ra, còn ...'.",
                [("还", true), ("但是", false), ("因为", false), ("所以", false)]),
            new Question(hsk3.Id, teacher.Id, QuestionSkill.Reading,
                "如果明天天气好，我们就去爬山。Câu hỏi: Khi nào họ đi leo núi?",
                "Rúguǒ míngtiān tiānqì hǎo, wǒmen jiù qù páshān.",
                "“如果……就……” diễn tả điều kiện: nếu ngày mai thời tiết đẹp.",
                [("Khi trời mưa", false), ("Nếu thời tiết đẹp", true), ("Tối nay", false), ("Cuối tháng sau", false)])
        };

        var hsk4Qs = new[]
        {
            new Question(hsk4.Id, teacher.Id, QuestionSkill.Vocabulary,
                "经验", "jīng yàn", "“经验” (kinh nghiệm) thường dùng cho học tập, công việc.",
                [("Kinh nghiệm", true), ("Cơ hội", false), ("Kế hoạch", false), ("Mục đích", false)]),
            new Question(hsk4.Id, teacher.Id, QuestionSkill.Grammar,
                "___ 遇到什么困难，我们都不要放弃。", "___ yùdào shénme kùnnan, wǒmen dōu bú yào fàngqì.", "Cấu trúc “无论……都……” (bất kể... đều...).",
                [("无论", true), ("虽然", false), ("因为", false), ("即使", false)]),
            new Question(hsk4.Id, teacher.Id, QuestionSkill.Vocabulary,
                "坚持", "jiān chí", "“坚持” (kiên trì) nghĩa là giữ vững, không bỏ cuộc.",
                [("Từ bỏ", false), ("Kiên trì", true), ("Thay đổi", false), ("Lo ngại", false)]),
            new Question(hsk4.Id, teacher.Id, QuestionSkill.Grammar,
                "这件事对我 ___ 非常重要。", "zhè jiàn shì duì wǒ ___ fēicháng zhòngyào.", "Cấu trúc “对……来说” nghĩa là 'đối với... mà nói'.",
                [("来说", true), ("来看", false), ("而言", false), ("以前", false)]),
            new Question(hsk4.Id, teacher.Id, QuestionSkill.Reading,
                "保护环境不仅是为了自己，也是为了下一代。Câu hỏi: Câu này nhấn mạnh điều gì?",
                "Bǎohù huánjìng bùjǐn shì wèile zìjǐ, yě shì wèile xià yí dài.",
                "“不仅……也……” (không chỉ... mà còn...) nhấn mạnh lợi ích cho thế hệ tương lai.",
                [("Chỉ vì kinh tế", false), ("Bảo vệ môi trường cho cả tương lai", true), ("Nên ngừng đi du lịch", false), ("Tiết kiệm thời gian", false)]),
            new Question(hsk4.Id, teacher.Id, QuestionSkill.Vocabulary,
                "效果", "xiào guǒ", "“效果” (hiệu quả) là kết quả tác dụng đạt được.",
                [("Nguyên nhân", false), ("Hiệu quả", true), ("Điều kiện", false), ("Thái độ", false)])
        };

        var hsk5Qs = new[]
        {
            new Question(hsk5.Id, teacher.Id, QuestionSkill.Vocabulary,
                "忽视", "hū shì", "“忽视” (hốt thị) nghĩa là xem nhẹ, lơ là, không coi trọng.",
                [("Coi trọng", false), ("Xem nhẹ / lơ là", true), ("Ủng hộ", false), ("Phân tích", false)]),
            new Question(hsk5.Id, teacher.Id, QuestionSkill.Grammar,
                "这项工作 ___ 复杂，必须仔细检查。", "zhè xiàng gōngzuò ___ fùzá, bìxū zǐxì jiǎnchá.", "“相当” (xiāngdāng) = khá là / tương đối (biểu thị mức độ cao).",
                [("相当", true), ("稍微", false), ("曾经", false), ("恰好", false)]),
            new Question(hsk5.Id, teacher.Id, QuestionSkill.Vocabulary,
                "趋势", "qū shì", "“趋势” (xu thế) là chiều hướng phát triển của sự việc.",
                [("Xu thế", true), ("Sự cố", false), ("Bí quyết", false), ("Trách nhiệm", false)]),
            new Question(hsk5.Id, teacher.Id, QuestionSkill.Grammar,
                "由于交通堵塞，会议不得不 ___ 举行。", "yóuyú jiāotōng dǔsè, huìyì bùdébù ___ jǔxíng.", "“推迟” (tuīchí) = hoãn lại / dời thời gian.",
                [("推迟", true), ("提前", false), ("取消", false), ("扩大", false)]),
            new Question(hsk5.Id, teacher.Id, QuestionSkill.Reading,
                "面对压力，与其焦虑不安，不如冷静下来寻找解决办法。Câu hỏi: Lời khuyên của câu là gì?",
                "Miànduì yālì, yǔqí jiāolǜ bù'ān, bùrú lěngjìng xiàlai xúnzhǎo jiějué bànfǎ.",
                "Cấu trúc “与其……不如……” (thà... còn hơn...): bình tĩnh tìm cách giải quyết.",
                [("Lo lắng càng nhiều càng tốt", false), ("Bình tĩnh tìm cách giải quyết", true), ("Tránh né mọi áp lực", false), ("Dừng làm việc ngay", false)]),
            new Question(hsk5.Id, teacher.Id, QuestionSkill.Vocabulary,
                "克服", "kè fú", "“克服” (khắc phục) nghĩa là vượt qua khó khăn/nhược điểm.",
                [("Khắc phục", true), ("Tạo ra", false), ("Trình bày", false), ("Phản đối", false)])
        };

        var hsk6Qs = new[]
        {
            new Question(hsk6.Id, teacher.Id, QuestionSkill.Vocabulary,
                "一举两得", "yì jǔ liǎng dé", "Thành ngữ “一举两得” (nhất cử lưỡng đắc): một công đôi việc.",
                [("Một công đôi việc", true), ("Tiến thoái lưỡng nan", false), ("Nước đến chân mới nhảy", false), ("Bỏ dở giữa chừng", false)]),
            new Question(hsk6.Id, teacher.Id, QuestionSkill.Grammar,
                "对于这种说法，专家们 ___ 不同的看法。", "duìyú zhè zhǒng shuōfǎ, zhuānjiāmen ___ bùtóng de kànfǎ.", "“持有” (chíyǒu) thường đi kèm danh từ trừu tượng như 看法, 态度 (giữ quan điểm/thái độ).",
                [("持有", true), ("执行", false), ("普及", false), ("涉及", false)]),
            new Question(hsk6.Id, teacher.Id, QuestionSkill.Vocabulary,
                "精益求精", "jīng yì qiú jīng", "“精益求精” nghĩa là đã tốt lại muốn tốt hơn nữa, luôn hoàn thiện.",
                [("Đứng yên một chỗ", false), ("Đã tốt lại cầu tốt hơn", true), ("Sợ sệt trước khó khăn", false), ("Nóng vội hấp tấp", false)]),
            new Question(hsk6.Id, teacher.Id, QuestionSkill.Grammar,
                "该方案尚未通过审核，___ 暂不具备实施条件。", "gāi fāng'àn shàngwèi tōngguò shěnhé, ___ zàn bù jùbèi shíshī tiáojiàn.", "“因而” (yīn'ér) là liên từ trang trọng chỉ kết quả ('do đó / vì vậy').",
                [("因而", true), ("然而", false), ("况且", false), ("宁可", false)]),
            new Question(hsk6.Id, teacher.Id, QuestionSkill.Reading,
                "科技的发展固然带来了便利，但我们也不应忽略人文精神的培养。Câu hỏi: Quan điểm tác giả là gì?",
                "Kējì de fāzhǎn gùrán dàilái le biànlì, dàn wǒmen yě bù yīng hūlüè rénwén jīngshén de péiyǎng.",
                "“固然……但……” (dĩ nhiên là... nhưng...): cần cân bằng giữa công nghệ và tinh thần nhân văn.",
                [("Chỉ cần công nghệ", false), ("Cần cân bằng công nghệ và nhân văn", true), ("Công nghệ không tiện lợi", false), ("Không nên phát triển khoa học", false)]),
            new Question(hsk6.Id, teacher.Id, QuestionSkill.Vocabulary,
                "潜移默化", "qián yí mò huà", "“潜移默化” (tiềm di mặc hoá): ảnh hưởng âm thầm, từng chút một theo thời gian.",
                [("Ảnh hưởng âm thầm dần dần", true), ("Thay đổi đột ngột", false), ("Tranh cãi gay gắt", false), ("Phá vỡ quy tắc", false)])
        };

        db.Questions.AddRange(hsk1Qs);
        db.Questions.AddRange(hsk2Qs);
        db.Questions.AddRange(hsk3Qs);
        db.Questions.AddRange(hsk4Qs);
        db.Questions.AddRange(hsk5Qs);
        db.Questions.AddRange(hsk6Qs);

        // 4. Seed 6 Published Mock Exams (one for each HSK level 1–6) + 6 Open Demo Sessions
        var now = DateTime.UtcNow;
        var examBlueprints = new[]
        {
            (Level: hsk1, Title: "Đề thi thử HSK 1 — Đề mẫu số 01", Code: "HSK1-DEMO", Duration: 15, Questions: hsk1Qs.Take(5).ToArray()),
            (Level: hsk2, Title: "Đề thi thử HSK 2 — Đề mẫu số 01", Code: "HSK2-DEMO", Duration: 20, Questions: hsk2Qs.Take(5).ToArray()),
            (Level: hsk3, Title: "Đề thi thử HSK 3 — Đề mẫu số 01", Code: "HSK3-DEMO", Duration: 25, Questions: hsk3Qs.Take(5).ToArray()),
            (Level: hsk4, Title: "Đề thi thử HSK 4 — Đề mẫu số 01", Code: "HSK4-DEMO", Duration: 30, Questions: hsk4Qs.Take(5).ToArray()),
            (Level: hsk5, Title: "Đề thi thử HSK 5 — Đề mẫu số 01", Code: "HSK5-DEMO", Duration: 35, Questions: hsk5Qs.Take(5).ToArray()),
            (Level: hsk6, Title: "Đề thi thử HSK 6 — Đề mẫu số 01", Code: "HSK6-DEMO", Duration: 40, Questions: hsk6Qs.Take(5).ToArray())
        };

        foreach (var bp in examBlueprints)
        {
            var exam = new Exam(bp.Title, bp.Level.Id, teacher.Id, bp.Duration, passScore: 30);
            foreach (var q in bp.Questions)
                exam.AddQuestion(q.Id, 10);
            exam.Publish();
            db.Exams.Add(exam);

            var session = new ExamSession(exam.Id, bp.Code, now.AddDays(-1), now.AddDays(90), maxAttempts: 5);
            db.ExamSessions.Add(session);
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}
