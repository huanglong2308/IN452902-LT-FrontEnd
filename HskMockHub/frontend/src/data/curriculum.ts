export interface DialogueLine {
  speaker: "A" | "B";
  name: string;
  hanzi: string;
  pinyin: string;
  vi: string;
}

export interface VocabItem {
  hanzi: string;
  pinyin: string;
  vi: string;
  partOfSpeech: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleVi: string;
}

export interface GrammarPoint {
  title: string;
  pattern: string;
  explanation: string;
  exampleHanzi: string;
  examplePinyin: string;
  exampleVi: string;
}

export type LessonExercise =
  | {
      type: "choice";
      prompt: string;
      hanzi?: string;
      pinyin?: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    }
  | {
      type: "order";
      prompt: string;
      viMeaning: string;
      tokens: string[];
      correctOrder: string[];
      pinyin: string;
      explanation: string;
    };

export interface CurriculumUnit {
  id: string;
  levelNumber: number;
  unitNumber: number;
  title: string;
  hanziTitle: string;
  subtitle: string;
  xpReward: number;
  durationMin: number;
  dialogue: DialogueLine[];
  vocabulary: VocabItem[];
  grammar: GrammarPoint;
  exercises: LessonExercise[];
}

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: "hsk1-u1",
    levelNumber: 1,
    unitNumber: 1,
    title: "Chào hỏi cơ bản",
    hanziTitle: "你好！",
    subtitle: "Cách chào, cảm ơn và tạm biệt tự nhiên",
    xpReward: 20,
    durationMin: 8,
    dialogue: [
      { speaker: "A", name: "Minh", hanzi: "你好！", pinyin: "Nǐ hǎo!", vi: "Xin chào!" },
      { speaker: "B", name: "Lan", hanzi: "你好！请问你叫什么名字？", pinyin: "Nǐ hǎo! Qǐngwèn nǐ jiào shénme míngzi?", vi: "Chào bạn! Cho hỏi bạn tên là gì?" },
      { speaker: "A", name: "Minh", hanzi: "我叫阿明。谢谢你！", pinyin: "Wǒ jiào Ā Míng. Xièxie nǐ!", vi: "Mình tên là A Minh. Cảm ơn bạn!" },
      { speaker: "B", name: "Lan", hanzi: "不客气！再见！", pinyin: "Bú kèqi! Zàijiàn!", vi: "Không có gì! Tạm biệt!" },
    ],
    vocabulary: [
      { hanzi: "你好", pinyin: "nǐ hǎo", vi: "Xin chào", partOfSpeech: "Thán từ", exampleHanzi: "你好，我是学生。", examplePinyin: "Nǐ hǎo, wǒ shì xuéshēng.", exampleVi: "Xin chào, tôi là học sinh." },
      { hanzi: "谢谢", pinyin: "xièxie", vi: "Cảm ơn", partOfSpeech: "Động từ", exampleHanzi: "谢谢你！", examplePinyin: "Xièxie nǐ!", exampleVi: "Cảm ơn bạn!" },
      { hanzi: "不客气", pinyin: "bú kèqi", vi: "Không có gì / Đừng khách sáo", partOfSpeech: "Cụm từ", exampleHanzi: "A: 谢谢！ B: 不客气。", examplePinyin: "A: Xièxie! B: Bú kèqi.", exampleVi: "A: Cảm ơn! B: Không có gì." },
      { hanzi: "再见", pinyin: "zàijiàn", vi: "Tạm biệt", partOfSpeech: "Động từ", exampleHanzi: "老师，再见！", examplePinyin: "Lǎoshī, zàijiàn!", exampleVi: "Tạm biệt cô/thầy giáo!" },
    ],
    grammar: {
      title: "Hỏi tên với 叫什么名字",
      pattern: "Chủ ngữ + 叫 + Tên / 什么名字？",
      explanation: "Dùng động từ 叫 (jiào - gọi là) để giới thiệu tên của mình hoặc hỏi tên người đối diện một cách lịch sự.",
      exampleHanzi: "你叫什么名字？— 我叫小兰。",
      examplePinyin: "Nǐ jiào shénme míngzi? — Wǒ jiào Xiǎolán.",
      exampleVi: "Bạn tên gì? — Mình tên Tiểu Lan.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn nghĩa đúng của từ sau",
        hanzi: "谢谢",
        pinyin: "xièxie",
        options: ["Cảm ơn", "Xin chào", "Tạm biệt", "Xin lỗi"],
        correctIndex: 0,
        explanation: "谢谢 (xièxie) nghĩa là cảm ơn. Người đáp thường nói 不客气 (bú kèqi).",
      },
      {
        type: "order",
        prompt: "Ghép các từ thành câu đúng",
        viMeaning: "Xin chào, tôi tên là A Minh.",
        tokens: ["我", "你好，", "阿明。", "叫"],
        correctOrder: ["你好，", "我", "叫", "阿明。"],
        pinyin: "Nǐ hǎo, wǒ jiào Ā Míng.",
        explanation: "Cấu trúc chuẩn: Lời chào + Chủ ngữ (我) + 叫 + Tên.",
      },
      {
        type: "choice",
        prompt: "Khi ai đó nói “谢谢你！”, bạn đáp lại thế nào?",
        hanzi: "谢谢你！",
        pinyin: "Xièxie nǐ!",
        options: ["再见！", "不客气！", "你好！", "对不起！"],
        correctIndex: 1,
        explanation: "不客气 (bú kèqi) nghĩa là 'Không có gì / Đừng khách sáo'.",
      },
    ],
  },
  {
    id: "hsk1-u2",
    levelNumber: 1,
    unitNumber: 2,
    title: "Quốc tịch & Nghề nghiệp",
    hanziTitle: "我是越南人",
    subtitle: "Giới thiệu bản thân bằng câu chữ 是",
    xpReward: 25,
    durationMin: 10,
    dialogue: [
      { speaker: "A", name: "Lan", hanzi: "你是哪国人？", pinyin: "Nǐ shì nǎ guó rén?", vi: "Bạn là người nước nào?" },
      { speaker: "B", name: "Hùng", hanzi: "我是越南人。", pinyin: "Wǒ shì Yuènán rén.", vi: "Tôi là người Việt Nam." },
      { speaker: "A", name: "Lan", hanzi: "你是老师吗？", pinyin: "Nǐ shì lǎoshī ma?", vi: "Bạn là giáo viên phải không?" },
      { speaker: "B", name: "Hùng", hanzi: "我不是老师，我是学生。", pinyin: "Wǒ bú shì lǎoshī, wǒ shì xuéshēng.", vi: "Tôi không phải giáo viên, tôi là sinh viên." },
    ],
    vocabulary: [
      { hanzi: "是", pinyin: "shì", vi: "là", partOfSpeech: "Động từ", exampleHanzi: "她是老师。", examplePinyin: "Tā shì lǎoshī.", exampleVi: "Cô ấy là giáo viên." },
      { hanzi: "越南人", pinyin: "Yuènán rén", vi: "người Việt Nam", partOfSpeech: "Danh từ", exampleHanzi: "我们都是越南人。", examplePinyin: "Wǒmen dōu shì Yuènán rén.", exampleVi: "Chúng tôi đều là người Việt Nam." },
      { hanzi: "老师", pinyin: "lǎoshī", vi: "giáo viên", partOfSpeech: "Danh từ", exampleHanzi: "王老师很好。", examplePinyin: "Wáng lǎoshī hěn hǎo.", exampleVi: "Thầy Vương rất tốt." },
      { hanzi: "学生", pinyin: "xuéshēng", vi: "học sinh / sinh viên", partOfSpeech: "Danh từ", exampleHanzi: "我不是学生。", examplePinyin: "Wǒ bú shì xuéshēng.", exampleVi: "Tôi không phải học sinh." },
    ],
    grammar: {
      title: "Câu khẳng định / phủ định với 是",
      pattern: "A + 是 / 不是 + B",
      explanation: "Lưu ý biến điệu: 不 đọc là bú khi đứng trước thanh 4 (是 shì) → 不是 (bú shì).",
      exampleHanzi: "我是学生，不是医生。",
      examplePinyin: "Wǒ shì xuéshēng, bú shì yīshēng.",
      exampleVi: "Tôi là sinh viên, không phải bác sĩ.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Điền từ thích hợp vào chỗ trống",
        hanzi: "我 ___ 越南人。",
        pinyin: "wǒ ___ Yuènán rén.",
        options: ["在", "是", "去", "喝"],
        correctIndex: 1,
        explanation: "Dùng 是 (shì) để nối chủ ngữ và danh từ chỉ quốc tịch / nghề nghiệp.",
      },
      {
        type: "order",
        prompt: "Xếp thành câu hỏi đúng",
        viMeaning: "Bạn là giáo viên phải không?",
        tokens: ["吗？", "老师", "是", "你"],
        correctOrder: ["你", "是", "老师", "吗？"],
        pinyin: "Nǐ shì lǎoshī ma?",
        explanation: "Chỉ cần thêm trợ từ nghi vấn 吗 (ma) vào cuối câu trần thuật để tạo câu hỏi Có/Không.",
      },
      {
        type: "choice",
        prompt: "Nghĩa của từ 学生 là gì?",
        hanzi: "学生",
        pinyin: "xuéshēng",
        options: ["Bác sĩ", "Bạn bè", "Học sinh / Sinh viên", "Giáo viên"],
        correctIndex: 2,
        explanation: "学生 (xuéshēng) nghĩa là học sinh / sinh viên.",
      },
    ],
  },
  {
    id: "hsk1-u3",
    levelNumber: 1,
    unitNumber: 3,
    title: "Gia đình của tôi",
    hanziTitle: "我家有三口人",
    subtitle: "Đếm số người và sở hữu với 的",
    xpReward: 25,
    durationMin: 10,
    dialogue: [
      { speaker: "A", name: "An", hanzi: "你家有几口人？", pinyin: "Nǐ jiā yǒu jǐ kǒu rén?", vi: "Gia đình bạn có mấy người?" },
      { speaker: "B", name: "Bình", hanzi: "我家有三口人：爸爸、妈妈和我。", pinyin: "Wǒ jiā yǒu sān kǒu rén: bàba, māma hé wǒ.", vi: "Nhà tôi có 3 người: bố, mẹ và tôi." },
      { speaker: "A", name: "An", hanzi: "这是你的书吗？", pinyin: "Zhè shì nǐ de shū ma?", vi: "Đây là sách của bạn phải không?" },
      { speaker: "B", name: "Bình", hanzi: "是的，这是我爸爸的书。", pinyin: "Shì de, zhè shì wǒ bàba de shū.", vi: "Đúng rồi, đây là sách của bố tôi." },
    ],
    vocabulary: [
      { hanzi: "家", pinyin: "jiā", vi: "nhà / gia đình", partOfSpeech: "Danh từ", exampleHanzi: "我在家。", examplePinyin: "Wǒ zài jiā.", exampleVi: "Tôi đang ở nhà." },
      { hanzi: "爸爸", pinyin: "bàba", vi: "bố / ba", partOfSpeech: "Danh từ", exampleHanzi: "爸爸去公司。", examplePinyin: "Bàba qù gōngsī.", exampleVi: "Bố đi công ty." },
      { hanzi: "妈妈", pinyin: "māma", vi: "mẹ", partOfSpeech: "Danh từ", exampleHanzi: "妈妈很忙。", examplePinyin: "Māma hěn máng.", exampleVi: "Mẹ rất bận." },
      { hanzi: "朋友", pinyin: "péngyou", vi: "bạn bè", partOfSpeech: "Danh từ", exampleHanzi: "他是我的好朋友。", examplePinyin: "Tā shì wǒ de hǎo péngyou.", exampleVi: "Anh ấy là bạn tốt của tôi." },
    ],
    grammar: {
      title: "Trợ từ sở hữu 的 (de)",
      pattern: "Chủ sở hữu + 的 + Danh từ",
      explanation: "Dùng 的 để biểu thị sự sở hữu, dịch là 'của'. Ví dụ: 我的书 (sách của tôi), 谁的书 (sách của ai).",
      exampleHanzi: "这是谁的书？— 这是我的书。",
      examplePinyin: "Zhè shì shéi de shū? — Zhè shì wǒ de shū.",
      exampleVi: "Đây là sách của ai? — Đây là sách của tôi.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Điền trợ từ sở hữu thích hợp",
        hanzi: "这是谁 ___ 书？",
        pinyin: "zhè shì shéi ___ shū?",
        options: ["吗", "的", "了", "呢"],
        correctIndex: 1,
        explanation: "的 (de) đứng giữa chủ sở hữu và danh từ được sở hữu.",
      },
      {
        type: "order",
        prompt: "Sắp xếp thành câu hoàn chỉnh",
        viMeaning: "Nhà tôi có 3 người.",
        tokens: ["人。", "我家", "三口", "有"],
        correctOrder: ["我家", "有", "三口", "人。"],
        pinyin: "Wǒ jiā yǒu sān kǒu rén.",
        explanation: "Lượng từ 口 (kǒu) được dùng riêng để đếm số thành viên trong gia đình.",
      },
    ],
  },
  {
    id: "hsk1-u4",
    levelNumber: 1,
    unitNumber: 4,
    title: "Đồ uống & Gọi món",
    hanziTitle: "你想喝什么？",
    subtitle: "Gọi đồ uống và diễn đạt mong muốn với 想",
    xpReward: 30,
    durationMin: 12,
    dialogue: [
      { speaker: "A", name: "Nhân viên", hanzi: "请问，你想喝什么？", pinyin: "Qǐngwèn, nǐ xiǎng hē shénme?", vi: "Xin hỏi bạn muốn uống gì?" },
      { speaker: "B", name: "Khách", hanzi: "我想喝一杯热茶。", pinyin: "Wǒ xiǎng hē yì bēi rè chá.", vi: "Tôi muốn uống một cốc trà nóng." },
      { speaker: "A", name: "Nhân viên", hanzi: "好的，要水吗？", pinyin: "Hǎo de, yào shuǐ ma?", vi: "Vâng ạ, có lấy nước không?" },
      { speaker: "B", name: "Khách", hanzi: "不用，谢谢。", pinyin: "Bú yòng, xièxie.", vi: "Không cần đâu, cảm ơn." },
    ],
    vocabulary: [
      { hanzi: "水", pinyin: "shuǐ", vi: "nước", partOfSpeech: "Danh từ", exampleHanzi: "请喝水。", examplePinyin: "Qǐng hē shuǐ.", exampleVi: "Mời uống nước." },
      { hanzi: "茶", pinyin: "chá", vi: "trà", partOfSpeech: "Danh từ", exampleHanzi: "我爱喝热茶。", examplePinyin: "Wǒ ài hē rè chá.", exampleVi: "Tôi thích uống trà nóng." },
      { hanzi: "喝", pinyin: "hē", vi: "uống", partOfSpeech: "Động từ", exampleHanzi: "你想喝什么？", examplePinyin: "Nǐ xiǎng hē shénme?", exampleVi: "Bạn muốn uống gì?" },
      { hanzi: "想", pinyin: "xiǎng", vi: "muốn", partOfSpeech: "Động từ năng nguyện", exampleHanzi: "我想去中国。", examplePinyin: "Wǒ xiǎng qù Zhōngguó.", exampleVi: "Tôi muốn đi Trung Quốc." },
    ],
    grammar: {
      title: "Diễn đạt mong muốn với 想",
      pattern: "Chủ ngữ + 想 + Động từ + Tân ngữ",
      explanation: "Dùng 想 trước động từ để nói một cách nhẹ nhàng rằng mình muốn làm gì đó.",
      exampleHanzi: "我想喝热茶。",
      examplePinyin: "Wǒ xiǎng hē rè chá.",
      exampleVi: "Tôi muốn uống trà nóng.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Đọc câu và trả lời: B muốn uống gì?",
        hanzi: "A: 你想喝什么？ B: 我想喝热茶。",
        pinyin: "A: Nǐ xiǎng hē shénme? B: Wǒ xiǎng hē rè chá.",
        options: ["Nước lạnh", "Cà phê", "Trà nóng", "Sữa tươi"],
        correctIndex: 2,
        explanation: "热茶 (rè chá) nghĩa là trà nóng.",
      },
      {
        type: "order",
        prompt: "Ghép thành câu đặt đồ uống",
        viMeaning: "Tôi muốn uống trà nóng.",
        tokens: ["喝", "我", "热茶。", "想"],
        correctOrder: ["我", "想", "喝", "热茶。"],
        pinyin: "Wǒ xiǎng hē rè chá.",
        explanation: "Cấu trúc: 主语 (我) + 想 + 动词 (喝) + 宾语 (热茶).",
      },
    ],
  },
  {
    id: "hsk1-u5",
    levelNumber: 1,
    unitNumber: 5,
    title: "Thời gian & Lịch hẹn",
    hanziTitle: "现在几点？",
    subtitle: "Hỏi giờ và nói buổi sáng/chiều/tối",
    xpReward: 30,
    durationMin: 12,
    dialogue: [
      { speaker: "A", name: "Minh", hanzi: "现在几点了？", pinyin: "Xiànzài jǐ diǎn le?", vi: "Bây giờ mấy giờ rồi?" },
      { speaker: "B", name: "Lan", hanzi: "现在是上午九点。", pinyin: "Xiànzài shì shàngwǔ jiǔ diǎn.", vi: "Bây giờ là 9 giờ sáng." },
      { speaker: "A", name: "Minh", hanzi: "他今天去学校吗？", pinyin: "Tā jīntiān qù xuéxiào ma?", vi: "Hôm nay anh ấy có đi trường không?" },
      { speaker: "B", name: "Lan", hanzi: "他今天不去学校。", pinyin: "Tā jīntiān bú qù xuéxiào.", vi: "Hôm nay anh ấy không đi trường." },
    ],
    vocabulary: [
      { hanzi: "现在", pinyin: "xiànzài", vi: "bây giờ", partOfSpeech: "Danh từ", exampleHanzi: "现在八点。", examplePinyin: "Xiànzài bā diǎn.", exampleVi: "Bây giờ là 8 giờ." },
      { hanzi: "上午", pinyin: "shàngwǔ", vi: "buổi sáng", partOfSpeech: "Danh từ", exampleHanzi: "上午九点上课。", examplePinyin: "Shàngwǔ jiǔ diǎn shàngkè.", exampleVi: "9 giờ sáng vào học." },
      { hanzi: "今天", pinyin: "jīntiān", vi: "hôm nay", partOfSpeech: "Danh từ", exampleHanzi: "今天很热。", examplePinyin: "Jīntiān hěn rè.", exampleVi: "Hôm nay rất nóng." },
      { hanzi: "学校", pinyin: "xuéxiào", vi: "trường học", partOfSpeech: "Danh từ", exampleHanzi: "我去学校。", examplePinyin: "Wǒ qù xuéxiào.", exampleVi: "Tôi đi đến trường." },
    ],
    grammar: {
      title: "Thứ tự thời gian trong tiếng Trung",
      pattern: "Buổi (上午/下午) + Giờ (点) + Phút (分)",
      explanation: "Tiếng Trung luôn sắp xếp từ đơn vị lớn tới đơn vị nhỏ: Năm → Tháng → Ngày → Buổi → Giờ → Phút.",
      exampleHanzi: "今天上午九点。",
      examplePinyin: "Jīntiān shàngwǔ jiǔ diǎn.",
      exampleVi: "9 giờ sáng hôm nay.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Câu này nói về thời gian nào?",
        hanzi: "现在是上午九点。",
        pinyin: "Xiànzài shì shàngwǔ jiǔ diǎn.",
        options: ["9 giờ sáng", "9 giờ tối", "10 giờ sáng", "8 giờ tối"],
        correctIndex: 0,
        explanation: "上午 (shàngwǔ) là buổi sáng, 九点 (jiǔ diǎn) là 9 giờ.",
      },
      {
        type: "order",
        prompt: "Sắp xếp câu nói kế hoạch hôm nay",
        viMeaning: "Hôm nay anh ấy không đi trường.",
        tokens: ["学校。", "今天", "他", "不去"],
        correctOrder: ["他", "今天", "不去", "学校。"],
        pinyin: "Tā jīntiān bú qù xuéxiào.",
        explanation: "Từ chỉ thời gian (今天) đứng ngay sau chủ ngữ (他) và trước động từ.",
      },
    ],
  },
  {
    id: "hsk2-u1",
    levelNumber: 2,
    unitNumber: 1,
    title: "Mua sắm & So sánh giá",
    hanziTitle: "这本书更便宜",
    subtitle: "So sánh với 比 và phó từ 更",
    xpReward: 35,
    durationMin: 12,
    dialogue: [
      { speaker: "A", name: "Khách", hanzi: "这本书多少钱？", pinyin: "Zhè běn shū duōshao qián?", vi: "Quyển sách này bao nhiêu tiền?" },
      { speaker: "B", name: "Chủ tiệm", hanzi: "三十块。那本书五十块。", pinyin: "Sānshí kuài. Nà běn shū wǔshí kuài.", vi: "30 tệ. Quyển kia 50 tệ." },
      { speaker: "A", name: "Khách", hanzi: "这本书比那本书更便宜！", pinyin: "Zhè běn shū bǐ nà běn shū gèng piányi!", vi: "Quyển này còn rẻ hơn quyển kia!" },
    ],
    vocabulary: [
      { hanzi: "便宜", pinyin: "piányi", vi: "rẻ", partOfSpeech: "Tính từ", exampleHanzi: "这个很便宜。", examplePinyin: "Zhège hěn piányi.", exampleVi: "Cái này rất rẻ." },
      { hanzi: "已经", pinyin: "yǐjīng", vi: "đã rồi", partOfSpeech: "Phó từ", exampleHanzi: "我已经到了。", examplePinyin: "Wǒ yǐjīng dào le.", exampleVi: "Tôi đã đến nơi rồi." },
      { hanzi: "准备", pinyin: "zhǔnbèi", vi: "chuẩn bị", partOfSpeech: "Động từ", exampleHanzi: "我准备考试。", examplePinyin: "Wǒ zhǔnbèi kǎoshì.", exampleVi: "Tôi chuẩn bị thi." },
    ],
    grammar: {
      title: "Câu so sánh chữ 比",
      pattern: "A + 比 + B + (更) + Tính từ",
      explanation: "Không dùng 很 / 非常 trực tiếp sau 比; hãy dùng 更 (gèng) để nhấn mạnh mức độ '...hơn nữa'.",
      exampleHanzi: "今天比昨天更冷。",
      examplePinyin: "Jīntiān bǐ zuótiān gèng lěng.",
      exampleVi: "Hôm nay lạnh hơn hôm qua.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn từ đúng cho câu so sánh chữ 比",
        hanzi: "这本书比那本书 ___ 便宜。",
        pinyin: "zhè běn shū bǐ nà běn shū ___ piányi.",
        options: ["更", "很", "太", "非常"],
        correctIndex: 0,
        explanation: "Trong câu so sánh chữ 比, chỉ dùng 更 (gèng) chứ không dùng 很 hay 非常.",
      },
      {
        type: "choice",
        prompt: "Nghĩa của 已经 là gì?",
        hanzi: "已经",
        pinyin: "yǐjīng",
        options: ["Vẫn chưa", "Đã rồi", "Thường xuyên", "Ngày mai"],
        correctIndex: 1,
        explanation: "已经 (yǐjīng) biểu thị hành động đã xảy ra / hoàn tất.",
      },
    ],
  },
  {
    id: "hsk3-u1",
    levelNumber: 3,
    unitNumber: 1,
    title: "Kế hoạch & Thói quen",
    hanziTitle: "虽然下雨，还是去",
    subtitle: "Liên từ 虽然…但是… và bổ ngữ kết quả 完",
    xpReward: 40,
    durationMin: 15,
    dialogue: [
      { speaker: "A", name: "Minh", hanzi: "你作业写完了吗？", pinyin: "Nǐ zuòyè xiě wán le ma?", vi: "Bạn làm xong bài tập chưa?" },
      { speaker: "B", name: "An", hanzi: "写完了！虽然今天下雨，但是我们还是去散步吧。", pinyin: "Xiě wán le! Suīrán jīntiān xiàyǔ, dànshì wǒmen háishì qù sànbù ba.", vi: "Xong rồi! Tuy hôm nay mưa nhưng chúng ta vẫn đi dạo nhé." },
    ],
    vocabulary: [
      { hanzi: "决定", pinyin: "juédìng", vi: "quyết định", partOfSpeech: "Động từ", exampleHanzi: "我决定去北京。", examplePinyin: "Wǒ juédìng qù Běijīng.", exampleVi: "Tôi quyết định đi Bắc Kinh." },
      { hanzi: "习惯", pinyin: "xíguàn", vi: "thói quen / quen với", partOfSpeech: "Danh từ / Động từ", exampleHanzi: "这是好习惯。", examplePinyin: "Zhè shì hǎo xíguàn.", exampleVi: "Đây là thói quen tốt." },
    ],
    grammar: {
      title: "Cấu trúc nhượng bộ 虽然…但是…",
      pattern: "虽然 + Mệnh đề 1，但是 + Mệnh đề 2",
      explanation: "Dùng để diễn đạt 'Tuy... nhưng...'. Hai vế thể hiện sự tương phản về ý nghĩa.",
      exampleHanzi: "虽然很累，但是我很开心。",
      examplePinyin: "Suīrán hěn lèi, dànshì wǒ hěn kāixīn.",
      exampleVi: "Tuy rất mệt nhưng tôi rất vui.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn bổ ngữ kết quả thích hợp",
        hanzi: "他把作业写 ___ 了。",
        pinyin: "tā bǎ zuòyè xiě ___ le.",
        options: ["完", "开", "去", "上"],
        correctIndex: 0,
        explanation: "写完 (xiě wán) nghĩa là viết/làm xong.",
      },
      {
        type: "choice",
        prompt: "Đọc hiểu: Hôm nay họ có đi công viên không?",
        hanzi: "虽然今天下雨，但是我们还是去公园散步了。",
        pinyin: "Suīrán jīntiān xiàyǔ, dànshì wǒmen háishì qù gōngyuán sànbù le.",
        options: ["Có đi", "Không đi", "Chưa quyết định", "Để ngày mai"],
        correctIndex: 0,
        explanation: "“还是去公园散步了” xác nhận dù trời mưa họ vẫn đi dạo ở công viên.",
      },
    ],
  },
  {
    id: "hsk2-u2",
    levelNumber: 2,
    unitNumber: 2,
    title: "Sinh hoạt & Thói quen hằng ngày",
    hanziTitle: "每天七点起床",
    subtitle: "Kể lịch trình sáng–tối và dùng 从…到…",
    xpReward: 35,
    durationMin: 12,
    dialogue: [
      { speaker: "A", name: "Minh", hanzi: "你每天几点起床？", pinyin: "Nǐ měitiān jǐ diǎn qǐchuáng?", vi: "Mỗi ngày bạn thức dậy lúc mấy giờ?" },
      { speaker: "B", name: "Hà", hanzi: "我每天七点起床，八点去公司上班。", pinyin: "Wǒ měitiān qī diǎn qǐchuáng, bā diǎn qù gōngsī shàngbān.", vi: "Mỗi ngày tôi dậy lúc 7 giờ, 8 giờ đi làm." },
      { speaker: "A", name: "Minh", hanzi: "晚上你也运动吗？", pinyin: "Wǎnshang nǐ yě yùndòng ma?", vi: "Buổi tối bạn cũng tập thể dục à?" },
      { speaker: "B", name: "Hà", hanzi: "对，我从六点到七点跑步。", pinyin: "Duì, wǒ cóng liù diǎn dào qī diǎn pǎobù.", vi: "Đúng rồi, tôi chạy bộ từ 6 giờ đến 7 giờ." },
    ],
    vocabulary: [
      { hanzi: "起床", pinyin: "qǐchuáng", vi: "thức dậy", partOfSpeech: "Động từ", exampleHanzi: "我七点起床。", examplePinyin: "Wǒ qī diǎn qǐchuáng.", exampleVi: "Tôi thức dậy lúc 7 giờ." },
      { hanzi: "上班", pinyin: "shàngbān", vi: "đi làm", partOfSpeech: "Động từ", exampleHanzi: "他去公司上班。", examplePinyin: "Tā qù gōngsī shàngbān.", exampleVi: "Anh ấy đến công ty làm việc." },
      { hanzi: "跑步", pinyin: "pǎobù", vi: "chạy bộ", partOfSpeech: "Động từ", exampleHanzi: "我喜欢晚上跑步。", examplePinyin: "Wǒ xǐhuan wǎnshang pǎobù.", exampleVi: "Tôi thích chạy bộ buổi tối." },
      { hanzi: "运动", pinyin: "yùndòng", vi: "thể thao / vận động", partOfSpeech: "Động từ / Danh từ", exampleHanzi: "每天运动身体好。", examplePinyin: "Měitiān yùndòng shēntǐ hǎo.", exampleVi: "Vận động mỗi ngày tốt cho sức khoẻ." },
    ],
    grammar: {
      title: "Khoảng thời gian với 从……到……",
      pattern: "从 + Mốc bắt đầu + 到 + Mốc kết thúc",
      explanation: "Dùng để diễn tả 'từ... đến...' cho cả thời gian lẫn địa điểm.",
      exampleHanzi: "从星期一到星期五上班。",
      examplePinyin: "Cóng xīngqīyī dào xīngqīwǔ shàngbān.",
      exampleVi: "Đi làm từ thứ Hai đến thứ Sáu.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn từ đúng biểu thị 'cũng'",
        hanzi: "你 ___ 喜欢打篮球吗？",
        pinyin: "nǐ ___ xǐhuan dǎ lánqiú ma?",
        options: ["也", "和", "的", "吧"],
        correctIndex: 0,
        explanation: "Phó từ 也 (yě - cũng) đứng trước động từ.",
      },
      {
        type: "order",
        prompt: "Ghép thành câu nói khoảng thời gian",
        viMeaning: "Tôi chạy bộ từ 6 giờ đến 7 giờ.",
        tokens: ["跑步。", "到七点", "我", "从六点"],
        correctOrder: ["我", "从六点", "到七点", "跑步。"],
        pinyin: "Wǒ cóng liù diǎn dào qī diǎn pǎobù.",
        explanation: "Từ chỉ khoảng thời gian 从……到…… đặt trước động từ 跑步.",
      },
    ],
  },
  {
    id: "hsk3-u2",
    levelNumber: 3,
    unitNumber: 2,
    title: "Kỹ năng & Điều kiện",
    hanziTitle: "除了汉语，还会英语",
    subtitle: "Cấu trúc 除了……以外，还…… và 如果……就……",
    xpReward: 40,
    durationMin: 14,
    dialogue: [
      { speaker: "A", name: "Lan", hanzi: "你会说哪些语言？", pinyin: "Nǐ huì shuō nǎxiē yǔyán?", vi: "Bạn biết nói những ngôn ngữ nào?" },
      { speaker: "B", name: "Tuấn", hanzi: "除了汉语以外，我还会说英语。", pinyin: "Chúle Hànyǔ yǐwài, wǒ hái huì shuō Yīngyǔ.", vi: "Ngoài tiếng Trung ra, tôi còn biết nói tiếng Anh." },
      { speaker: "A", name: "Lan", hanzi: "如果明天天气好，我们去爬山吧。", pinyin: "Rúguǒ míngtiān tiānqì hǎo, wǒmen qù páshān ba.", vi: "Nếu ngày mai trời đẹp, chúng ta đi leo núi nhé." },
    ],
    vocabulary: [
      { hanzi: "除了", pinyin: "chúle", vi: "ngoài... ra", partOfSpeech: "Giới từ", exampleHanzi: "除了他，别人都来了。", examplePinyin: "Chúle tā, biérén dōu lái le.", exampleVi: "Ngoài anh ấy ra, mọi người đều đến rồi." },
      { hanzi: "如果", pinyin: "rúguǒ", vi: "nếu như", partOfSpeech: "Liên từ", exampleHanzi: "如果你有空，给我打电话。", examplePinyin: "Rúguǒ nǐ yǒu kòng, gěi wǒ dǎ diànhuà.", exampleVi: "Nếu bạn rảnh thì gọi cho tôi." },
      { hanzi: "爬山", pinyin: "páshān", vi: "leo núi", partOfSpeech: "Động từ", exampleHanzi: "周末我们去爬山。", examplePinyin: "Zhōumò wǒmen qù páshān.", exampleVi: "Cuối tuần chúng tôi đi leo núi." },
    ],
    grammar: {
      title: "Mở rộng ý với 除了……以外，还……",
      pattern: "除了 + A (+ 以外)，主语 + 还 + B",
      explanation: "Dùng khi muốn bổ sung thêm một ý cùng chiều: 'Ngoài A ra, còn B nữa'.",
      exampleHanzi: "除了咖啡以外，我还喜欢喝茶。",
      examplePinyin: "Chúle kāfēi yǐwài, wǒ hái xǐhuan hē chá.",
      exampleVi: "Ngoài cà phê ra, tôi còn thích uống trà.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn từ hoàn thành cấu trúc 除了……以外",
        hanzi: "除了汉语以外，他 ___ 会说英语。",
        pinyin: "chúle Hànyǔ yǐwài, tā ___ huì shuō Yīngyǔ.",
        options: ["还", "但是", "因为", "所以"],
        correctIndex: 0,
        explanation: "还 (hái) mang nghĩa bổ sung 'còn ... nữa'.",
      },
      {
        type: "order",
        prompt: "Ghép thành câu điều kiện đúng",
        viMeaning: "Nếu ngày mai trời đẹp, chúng ta đi leo núi.",
        tokens: ["我们就去爬山。", "天气好，", "如果", "明天"],
        correctOrder: ["如果", "明天", "天气好，", "我们就去爬山。"],
        pinyin: "Rúguǒ míngtiān tiānqì hǎo, wǒmen jiù qù páshān.",
        explanation: "Mệnh đề điều kiện bắt đầu bằng 如果, vế kết quả đi kèm 就.",
      },
    ],
  },
  {
    id: "hsk4-u1",
    levelNumber: 4,
    unitNumber: 1,
    title: "Kinh nghiệm & Kiên trì",
    hanziTitle: "无论多难都要坚持",
    subtitle: "Cấu trúc 无论……都…… và từ vựng công sở HSK 4",
    xpReward: 45,
    durationMin: 15,
    dialogue: [
      { speaker: "A", name: "Quản lý", hanzi: "这次项目对你来说是个好机会。", pinyin: "Zhè cì xiàngmù duì nǐ lái shuō shì gè hǎo jīhuì.", vi: "Dự án lần này đối với bạn là một cơ hội tốt." },
      { speaker: "B", name: "Minh", hanzi: "是的，我虽然经验不多，但一定会坚持做好。", pinyin: "Shì de, wǒ suīrán jīngyàn bù duō, dàn yídìng huì jiānchí zuò hǎo.", vi: "Vâng, tuy em chưa nhiều kinh nghiệm nhưng nhất định sẽ kiên trì làm tốt." },
      { speaker: "A", name: "Quản lý", hanzi: "很好，无论遇到什么困难，我们都不要放弃。", pinyin: "Hěn hǎo, wúlùn yùdào shénme kùnnan, wǒmen dōu bú yào fàngqì.", vi: "Tốt lắm, bất kể gặp khó khăn gì chúng ta cũng đừng bỏ cuộc." },
    ],
    vocabulary: [
      { hanzi: "经验", pinyin: "jīngyàn", vi: "kinh nghiệm", partOfSpeech: "Danh từ", exampleHanzi: "他有丰富的教学经验。", examplePinyin: "Tā yǒu fēngfù de jiàoxué jīngyàn.", exampleVi: "Anh ấy có kinh nghiệm giảng dạy phong phú." },
      { hanzi: "坚持", pinyin: "jiānchí", vi: "kiên trì", partOfSpeech: "Động từ", exampleHanzi: "坚持每天练习听力。", examplePinyin: "Jiānchí měitiān liànxí tīnglì.", exampleVi: "Kiên trì luyện nghe mỗi ngày." },
      { hanzi: "放弃", pinyin: "fàngqì", vi: "từ bỏ", partOfSpeech: "Động từ", exampleHanzi: "不要轻易放弃梦想。", examplePinyin: "Bú yào qīngyì fàngqì mèngxiǎng.", exampleVi: "Đừng dễ dàng từ bỏ ước mơ." },
      { hanzi: "困难", pinyin: "kùnnan", vi: "khó khăn", partOfSpeech: "Danh từ / Tính từ", exampleHanzi: "这个方法能解决困难。", examplePinyin: "Zhège fāngfǎ néng jiějué kùnnan.", exampleVi: "Cách này giải quyết được khó khăn." },
    ],
    grammar: {
      title: "Điều kiện không giới hạn: 无论……都……",
      pattern: "无论 + Câu hỏi / A 还是 B + 都 + Kết quả",
      explanation: "Dùng để nhấn mạnh kết quả không đổi trong mọi tình huống ('bất kể... đều...').",
      exampleHanzi: "无论下雨还是刮风，他都按时上班。",
      examplePinyin: "Wúlùn xiàyǔ háishì guāfēng, tā dōu ànshí shàngbān.",
      exampleVi: "Bất kể mưa hay gió, anh ấy đều đi làm đúng giờ.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Điền liên từ chuẩn HSK 4",
        hanzi: "___ 遇到什么困难，我们都不要放弃。",
        pinyin: "___ yùdào shénme kùnnan, wǒmen dōu bú yào fàngqì.",
        options: ["无论", "虽然", "因为", "即使"],
        correctIndex: 0,
        explanation: "无论 đi cặp với 都 và từ để hỏi 什么 trong vế đầu.",
      },
      {
        type: "choice",
        prompt: "Chọn nghĩa đúng của từ 坚持",
        hanzi: "坚持",
        pinyin: "jiānchí",
        options: ["Từ bỏ", "Kiên trì", "Thay đổi", "Nghi ngờ"],
        correctIndex: 1,
        explanation: "坚持 (kiên trì) nghĩa là giữ vững nỗ lực tới cùng.",
      },
    ],
  },
  {
    id: "hsk4-u2",
    levelNumber: 4,
    unitNumber: 2,
    title: "Môi trường & Tương lai",
    hanziTitle: "保护环境很重要",
    subtitle: "Cấu trúc 不仅……而且/也…… và 对……来说",
    xpReward: 45,
    durationMin: 15,
    dialogue: [
      { speaker: "A", name: "Lan", hanzi: "现在越来越多人关心环保问题了。", pinyin: "Xiànzài yuè lái yuè duō rén guānxīn huánbǎo wèntí le.", vi: "Hiện nay ngày càng nhiều người quan tâm đến môi trường." },
      { speaker: "B", name: "Nam", hanzi: "是的，保护环境不仅是为了自己，也是为了下一代。", pinyin: "Shì de, bǎohù huánjìng bùjǐn shì wèile zìjǐ, yě shì wèile xià yí dài.", vi: "Đúng vậy, bảo vệ môi trường không chỉ vì bản thân mà còn vì thế hệ sau." },
    ],
    vocabulary: [
      { hanzi: "环境", pinyin: "huánjìng", vi: "môi trường", partOfSpeech: "Danh từ", exampleHanzi: "这里的环境很安静。", examplePinyin: "Zhèlǐ de huánjìng hěn ānjìng.", exampleVi: "Môi trường ở đây rất yên tĩnh." },
      { hanzi: "效果", pinyin: "xiàoguǒ", vi: "hiệu quả", partOfSpeech: "Danh từ", exampleHanzi: "这个办法很有效果。", examplePinyin: "Zhège bànfǎ hěn yǒu xiàoguǒ.", exampleVi: "Cách này rất có hiệu quả." },
      { hanzi: "下一代", pinyin: "xià yí dài", vi: "thế hệ sau", partOfSpeech: "Danh từ", exampleHanzi: "我们要为下一代负责。", examplePinyin: "Wǒmen yào wèi xià yí dài fùzé.", exampleVi: "Chúng ta cần có trách nhiệm với thế hệ sau." },
    ],
    grammar: {
      title: "Tăng tiến với 不仅……也/而且……",
      pattern: "主语 + 不仅 + A，也 / 而且 + B",
      explanation: "Biểu thị mức độ tăng tiến: 'không những A, mà còn B'.",
      exampleHanzi: "她不仅聪明，而且很努力。",
      examplePinyin: "Tā bùjǐn cōngming, érqiě hěn nǔlì.",
      exampleVi: "Cô ấy không những thông minh mà còn rất chăm chỉ.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn cụm từ đúng trong câu HSK 4",
        hanzi: "这件事对我 ___ 非常重要。",
        pinyin: "zhè jiàn shì duì wǒ ___ fēicháng zhòngyào.",
        options: ["来说", "来看", "而言", "以前"],
        correctIndex: 0,
        explanation: "对……来说 là cụm cố định nghĩa là 'đối với... mà nói'.",
      },
    ],
  },
  {
    id: "hsk5-u1",
    levelNumber: 5,
    unitNumber: 1,
    title: "Áp lực & Xu thế hiện đại",
    hanziTitle: "与其焦虑，不如冷静",
    subtitle: "Cấu trúc 与其……不如…… và từ vựng báo chí HSK 5",
    xpReward: 50,
    durationMin: 18,
    dialogue: [
      { speaker: "A", name: "An", hanzi: "最近工作压力太大，我总担心做不好。", pinyin: "Zuìjìn gōngzuò yālì tài dà, wǒ zǒng dānxīn zuò bù hǎo.", vi: "Dạo này áp lực công việc lớn quá, tôi cứ lo làm không tốt." },
      { speaker: "B", name: "Bình", hanzi: "与其焦虑不安，不如冷静下来寻找解决办法。", pinyin: "Yǔqí jiāolǜ bù'ān, bùrú lěngjìng xiàlai xúnzhǎo jiějué bànfǎ.", vi: "Thay vì lo âu bất an, chi bằng bình tĩnh tìm cách giải quyết." },
    ],
    vocabulary: [
      { hanzi: "忽视", pinyin: "hūshì", vi: "xem nhẹ / lơ là", partOfSpeech: "Động từ", exampleHanzi: "不要忽视细节。", examplePinyin: "Bú yào hūshì xìjié.", exampleVi: "Đừng xem nhẹ chi tiết nhỏ." },
      { hanzi: "趋势", pinyin: "qūshì", vi: "xu thế", partOfSpeech: "Danh từ", exampleHanzi: "绿色能源是未来的趋势。", examplePinyin: "Lǜsè néngyuán shì wèilái de qūshì.", exampleVi: "Năng lượng xanh là xu thế tương lai." },
      { hanzi: "克服", pinyin: "kèfú", vi: "khắc phục", partOfSpeech: "Động từ", exampleHanzi: "我们要克服这个弱点。", examplePinyin: "Wǒmen yào kèfú zhège ruòdiǎn.", exampleVi: "Chúng ta cần khắc phục nhược điểm này." },
      { hanzi: "推迟", pinyin: "tuīchí", vi: "hoãn lại / dời lại", partOfSpeech: "Động từ", exampleHanzi: "航班因天气推迟了。", examplePinyin: "Hángbān yīn tiānqì tuīchí le.", exampleVi: "Chuyến bay bị hoãn do thời tiết." },
    ],
    grammar: {
      title: "So sánh lựa chọn: 与其……不如……",
      pattern: "与其 + Phương án kém, 不如 + Phương án tốt hơn",
      explanation: "Dùng để khuyên nhủ hoặc bày tỏ sự ưu tiên: 'thay vì làm A, chi bằng làm B'.",
      exampleHanzi: "与其抱怨，不如马上行动。",
      examplePinyin: "Yǔqí bàoyuàn, bùrú mǎshàng xíngdòng.",
      exampleVi: "Thay vì phàn nàn, chi bằng hành động ngay.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn từ chỉ mức độ cao thích hợp",
        hanzi: "这项工作 ___ 复杂，必须仔细检查。",
        pinyin: "zhè xiàng gōngzuò ___ fùzá, bìxū zǐxì jiǎnchá.",
        options: ["相当", "稍微", "曾经", "恰好"],
        correctIndex: 0,
        explanation: "相当 (xiāngdāng) = khá là / tương đối, phù hợp ngữ cảnh nhấn mạnh độ phức tạp.",
      },
      {
        type: "choice",
        prompt: "Từ 忽视 có nghĩa là gì?",
        hanzi: "忽视",
        pinyin: "hūshì",
        options: ["Coi trọng", "Xem nhẹ / lơ là", "Ủng hộ", "Khen ngợi"],
        correctIndex: 1,
        explanation: "忽视 (hốt thị) nghĩa là xem nhẹ, không chú ý tới.",
      },
    ],
  },
  {
    id: "hsk6-u1",
    levelNumber: 6,
    unitNumber: 1,
    title: "Thành ngữ & Văn phong học thuật",
    hanziTitle: "科技与人文精神",
    subtitle: "Thành ngữ 4 chữ và liên từ nghị luận 固然……但…… / 因而",
    xpReward: 60,
    durationMin: 20,
    dialogue: [
      { speaker: "A", name: "Giáo sư", hanzi: "科技的发展固然带来了便利，但我们也不应忽略人文精神。", pinyin: "Kējì de fāzhǎn gùrán dàilái le biànlì, dàn wǒmen yě bù yīng hūlüè rénwén jīngshén.", vi: "Sự phát triển công nghệ dĩ nhiên mang lại tiện lợi, nhưng ta không nên bỏ quên tinh thần nhân văn." },
      { speaker: "B", name: "Học viên", hanzi: "明白，做研究也应精益求精，才能一举两得。", pinyin: "Míngbai, zuò yánjiū yě yīng jīngyì qiújīng, cái néng yì jǔ liǎng dé.", vi: "Em hiểu, làm nghiên cứu cũng cần luôn cầu tiến để một công đôi việc." },
    ],
    vocabulary: [
      { hanzi: "一举两得", pinyin: "yì jǔ liǎng dé", vi: "một công đôi việc", partOfSpeech: "Thành ngữ", exampleHanzi: "骑车既环保又锻炼身体，一举两得。", examplePinyin: "Qíchē jì huánbǎo yòu duànliàn shēntǐ, yì jǔ liǎng dé.", exampleVi: "Đi xe đạp vừa bảo vệ môi trường vừa rèn sức khoẻ, một công đôi việc." },
      { hanzi: "精益求精", pinyin: "jīng yì qiú jīng", vi: "đã tốt lại cầu tốt hơn", partOfSpeech: "Thành ngữ", exampleHanzi: "工匠们对产品精益求精。", examplePinyin: "Gōngjiàngmen duì chǎnpǐn jīng yì qiú jīng.", exampleVi: "Các nghệ nhân luôn trau chuốt sản phẩm tới mức hoàn hảo." },
      { hanzi: "潜移默化", pinyin: "qián yí mò huà", vi: "ảnh hưởng âm thầm dần dần", partOfSpeech: "Thành ngữ", exampleHanzi: "家庭教育对孩子产生潜移默化的影响。", examplePinyin: "Jiātíng jiàoyù duì háizi chǎnshēng qián yí mò huà de yǐngxiǎng.", exampleVi: "Giáo dục gia đình ảnh hưởng âm thầm tới trẻ nhỏ." },
      { hanzi: "因而", pinyin: "yīn'ér", vi: "do đó / vì vậy (trang trọng)", partOfSpeech: "Liên từ", exampleHanzi: "方案未获批准，因而暂缓执行。", examplePinyin: "Fāng'àn wèi huò pīzhǔn, yīn'ér zànhuǎn zhíxíng.", exampleVi: "Phương án chưa được duyệt nên tạm hoãn thi hành." },
    ],
    grammar: {
      title: "Nhượng bộ học thuật: 固然……但……",
      pattern: "A + 固然 + Đúng/Khách quan，但 + B (Quan điểm chính)",
      explanation: "Dùng trong văn nghị luận HSK 6 để thừa nhận một sự thật khách quan ở vế đầu rồi chuyển sang luận điểm trọng tâm ở vế sau.",
      exampleHanzi: "经验固然宝贵，但创新同样关键。",
      examplePinyin: "Jīngyàn gùrán bǎoguì, dàn chuàngxīn tóngyàng guānjiàn.",
      exampleVi: "Kinh nghiệm dĩ nhiên quý báu, nhưng đổi mới cũng quan trọng không kém.",
    },
    exercises: [
      {
        type: "choice",
        prompt: "Chọn liên từ trang trọng chỉ kết quả",
        hanzi: "该方案尚未通过审核，___ 暂不具备实施条件。",
        pinyin: "gāi fāng'àn shàngwèi tōngguò shěnhé, ___ zàn bù jùbèi shíshī tiáojiàn.",
        options: ["因而", "然而", "况且", "宁可"],
        correctIndex: 0,
        explanation: "因而 (yīn'ér) nối nguyên nhân và kết quả trong văn viết trang trọng.",
      },
      {
        type: "choice",
        prompt: "Thành ngữ 一举两得 có nghĩa là gì?",
        hanzi: "一举两得",
        pinyin: "yì jǔ liǎng dé",
        options: ["Một công đôi việc", "Tiến thoái lưỡng nan", "Nước đến chân mới nhảy", "Bỏ dở giữa chừng"],
        correctIndex: 0,
        explanation: "一举两得 (nhất cử lưỡng đắc): một hành động đạt hai lợi ích.",
      },
    ],
  },
];

export function getUnitById(id: string): CurriculumUnit | undefined {
  return CURRICULUM_UNITS.find((u) => u.id === id);
}

export function getUnitsByLevel(levelNumber: number): CurriculumUnit[] {
  return CURRICULUM_UNITS.filter((u) => u.levelNumber === levelNumber);
}
