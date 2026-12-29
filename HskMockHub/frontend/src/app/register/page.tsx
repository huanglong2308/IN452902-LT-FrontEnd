"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, UserPlus } from "lucide-react";
import { TianZiGe } from "@/components/TianZiGe";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/session/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.message || "Đăng ký không thành công.");
        return;
      }
      router.push("/exam");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="paper-card grid overflow-hidden rounded-3xl md:grid-cols-[0.92fr_1.08fr]">
        <div className="bg-lattice-dark hidden flex-col justify-between bg-[#7f2018] p-9 text-white md:flex">
          <div className="space-y-5">
            <div className="flex gap-2">
              <TianZiGe char="汉" size="sm" className="!border-amber-200/40 !bg-white/10 !text-amber-100" />
              <TianZiGe char="语" size="sm" className="!border-amber-200/40 !bg-white/10 !text-amber-100" />
            </div>
            <h2 className="text-2xl font-extrabold leading-snug">
              Bắt đầu hành trình chinh phục HSK miễn phí
            </h2>
            <p className="text-sm leading-relaxed text-red-100">
              Tạo tài khoản học viên để lưu lịch sử thi thử và nhận phiếu kết quả xác thực bằng mã QR.
            </p>
          </div>
          <ul className="space-y-2.5 text-xs font-medium text-red-50">
            {[
              "Học bài theo giáo trình có ô chữ điền 田字格",
              "Vào phòng thi thử với mã HSK1-DEMO",
              "Mật khẩu băm Argon2id an toàn",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-6 p-7 sm:p-10">
          <div className="space-y-1">
            <p className="text-[11px] font-bold tracking-wider text-[#b83227] uppercase">Học viên mới · 注册</p>
            <h1 className="text-2xl font-extrabold text-stone-900">Đăng ký tài khoản</h1>
            <p className="text-sm text-stone-500">Tạo tài khoản học viên chỉ trong 15 giây</p>
          </div>

          {error && (
            <div className="rounded-xl border border-[#f2c6c1] bg-[#fdf2f0] px-4 py-3 text-sm text-[#b83227]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">Họ và tên</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-[#b83227] focus:bg-white focus:ring-2 focus:ring-[#b83227]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="w-full rounded-xl border border-[#e7e1d8] bg-[#faf8f5] px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-[#b83227] focus:bg-white focus:ring-2 focus:ring-[#b83227]/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-stone-700">Mật khẩu (≥ 8 ký tự)</label>
              <input
                type="password"
                required
                minLength={8}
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
              <UserPlus className="h-4 w-4" />
              {loading ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
            </button>
          </form>

          <p className="text-center text-sm text-stone-600">
            Đã có tài khoản?{" "}
            <Link href="/login" className="font-bold text-[#b83227] hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
