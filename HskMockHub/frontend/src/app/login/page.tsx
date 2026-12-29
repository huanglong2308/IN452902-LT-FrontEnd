"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CheckCircle2, LogIn } from "lucide-react";
import { TianZiGe } from "@/components/TianZiGe";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/session/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || "Email hoặc mật khẩu không đúng.");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="paper-card grid overflow-hidden rounded-3xl md:grid-cols-[0.92fr_1.08fr]">
        <div className="bg-lattice-dark hidden flex-col justify-between bg-[#1c1917] p-9 text-white md:flex">
          <div className="space-y-5">
            <div className="flex gap-2">
              <TianZiGe char="学" size="sm" className="!border-amber-300/40 !bg-white/10 !text-amber-200" />
              <TianZiGe char="习" size="sm" className="!border-amber-300/40 !bg-white/10 !text-amber-200" />
            </div>
            <h2 className="text-2xl font-extrabold leading-snug">
              Học tiếng Trung bài bản, thi thử chuẩn HSK
            </h2>
            <p className="text-sm leading-relaxed text-stone-300">
              Đăng nhập để vào phòng thi bấm giờ, xem lịch sử làm bài và tải phiếu điểm xác thực bằng mã QR.
            </p>
          </div>
          <ul className="space-y-2.5 text-xs font-medium text-stone-200">
            {[
              "Bảo mật JWT + Refresh Token trong cookie httpOnly",
              "Chấm điểm tự động kèm giải thích từng câu",
              "Mã QR tra cứu công khai kết quả",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6 p-7 sm:p-10">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-wider text-[#b83227] uppercase">Tài khoản · 登录</p>
            <h1 className="text-2xl font-extrabold text-stone-900">Đăng nhập</h1>
            <p className="text-sm text-stone-500">Chào mừng bạn quay lại với HskMockHub</p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b83227]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@hsk.local"
                className="w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-[#b83227] focus:bg-white focus:ring-2 focus:ring-[#b83227]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">Mật khẩu</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-[#b83227] focus:bg-white focus:ring-2 focus:ring-[#b83227]/15"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-lacquer flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <div className="space-y-2 rounded-2xl border border-[#e7e1d8] bg-[#faf8f5] p-4 text-xs">
            <p className="font-bold text-stone-700">Điền nhanh tài khoản dùng thử:</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo("student@hsk.local", "Student@123")}
                className="rounded-lg border border-[#e7e1d8] bg-white px-3 py-1.5 font-semibold text-stone-700 hover:border-[#b83227] hover:text-[#b83227]"
              >
                Học viên
              </button>
              <button
                type="button"
                onClick={() => fillDemo("teacher@hsk.local", "Teacher@123")}
                className="rounded-lg border border-[#e7e1d8] bg-white px-3 py-1.5 font-semibold text-stone-700 hover:border-[#b83227] hover:text-[#b83227]"
              >
                Giảng viên
              </button>
              <button
                type="button"
                onClick={() => fillDemo("admin@hsk.local", "Admin@123")}
                className="rounded-lg border border-[#e7e1d8] bg-white px-3 py-1.5 font-semibold text-stone-700 hover:border-[#b83227] hover:text-[#b83227]"
              >
                Admin
              </button>
            </div>
          </div>

          <p className="text-center text-sm text-stone-600">
            Chưa có tài khoản?{" "}
            <Link href="/register" className="font-bold text-[#b83227] hover:underline">
              Đăng ký học viên
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-stone-500">Đang tải...</div>}>
      <LoginForm />
    </Suspense>
  );
}
