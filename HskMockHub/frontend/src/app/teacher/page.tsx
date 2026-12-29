import Link from "next/link";
import { TeacherClient, type TeacherExamDto } from "@/components/TeacherClient";
import { getSessionUser, serverFetchJson } from "@/lib/server-api";
import type { ExamSession, HskLevel, QuestionDto } from "@/lib/schemas";

interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export default async function TeacherPage() {
  const user = await getSessionUser();
  if (!user || (user.role !== "Teacher" && user.role !== "Admin")) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="paper-card rounded-2xl p-8 text-center">
          <h1 className="text-xl font-bold text-stone-900">Chỉ dành cho Giảng viên / Admin</h1>
          <p className="mt-2 text-sm text-stone-600">
            Vui lòng đăng nhập bằng tài khoản{" "}
            <code className="rounded bg-[#fdf2f0] px-1.5 py-0.5 font-mono text-[#b83227]">teacher@hsk.local</code>{" "}
            để quản lý ngân hàng câu hỏi và phòng thi.
          </p>
          <Link href="/login" className="btn-lacquer mt-5 inline-block rounded-xl px-5 py-2.5 text-sm font-bold">
            Đăng nhập
          </Link>
        </div>
      </div>
    );
  }

  const [levels, pagedQuestions, pagedExams, sessions] = await Promise.all([
    serverFetchJson<HskLevel[]>("/api/hsk-levels"),
    serverFetchJson<PagedResult<QuestionDto>>("/api/questions?page=1&pageSize=50", { requireAuth: true }),
    serverFetchJson<PagedResult<TeacherExamDto>>("/api/exams?page=1&pageSize=50", { requireAuth: true }),
    serverFetchJson<ExamSession[]>("/api/exam-sessions", { requireAuth: true }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-9 sm:px-6">
      <div>
        <p className="text-xs font-bold tracking-wider text-[#b83227] uppercase">Quản trị học liệu · 教师端</p>
        <h1 className="text-2xl font-extrabold text-stone-900">Khu vực Giảng viên</h1>
        <p className="text-sm text-stone-600">
          Quản lý ngân hàng câu hỏi HSK, tạo/phát hành đề thi và cấp mã phòng thi cho học viên.
        </p>
      </div>
      <TeacherClient
        levels={levels ?? []}
        initialQuestions={pagedQuestions?.items ?? []}
        initialExams={pagedExams?.items ?? []}
        initialSessions={sessions ?? []}
      />
    </div>
  );
}
