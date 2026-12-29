"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookMarked,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  History,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { loadProgress } from "@/lib/progress";
import type { User } from "@/lib/schemas";

export function Navbar({ user }: { user: User | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const sync = () => {
      const p = loadProgress();
      setStreak(p.completedUnitIds.length > 0 ? p.streak : 0);
    };
    sync();
    window.addEventListener("hsk-progress-updated", sync);
    return () => window.removeEventListener("hsk-progress-updated", sync);
  }, []);

  if (pathname.startsWith("/learn/")) return null;

  async function handleLogout() {
    await fetch("/api/session/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    { href: "/", label: "Trang chủ", icon: Compass },
    { href: "/dictionary", label: "Từ điển", icon: BookMarked },
    { href: "/practice", label: "Ôn luyện", icon: BookOpen },
    { href: "/exam", label: "Thi thử HSK", icon: GraduationCap },
    ...(user ? [{ href: "/attempts", label: "Lịch sử", icon: History }] : []),
    ...(user && (user.role === "Teacher" || user.role === "Admin")
      ? [{ href: "/teacher", label: "Giảng viên", icon: ShieldCheck }]
      : []),
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#e7e1d8] bg-[#faf8f5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Authentic Chinese Stamp Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#b83227] text-lg font-bold text-white shadow-xs ring-1 ring-[#94251c]/30 hanzi-serif">
              汉
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[17px] font-extrabold tracking-tight text-stone-900">
                Hsk<span className="text-[#b83227]">MockHub</span>
              </span>
              <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-stone-400 uppercase">
                汉语 · Thi thử HSK
              </span>
            </span>
          </Link>

          {/* Center Navigation */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition ${
                    active
                      ? "bg-[#fdf2f0] text-[#b83227]"
                      : "text-stone-600 hover:bg-stone-200/50 hover:text-stone-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Auth Area (Clean & Calm!) */}
          <div className="flex shrink-0 items-center gap-2.5">
            {streak > 0 && (
              <span
                title="Chuỗi bài học hoàn thành"
                className="hidden items-center gap-1 rounded-full border border-amber-200 bg-[#fef9ee] px-2.5 py-1 text-xs font-bold text-amber-700 sm:inline-flex"
              >
                <Flame className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                {streak}
              </span>
            )}

            {user ? (
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 lg:flex">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1c1917] text-xs font-bold text-amber-100">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <p className="max-w-[115px] truncate text-xs font-bold text-stone-900">{user.fullName}</p>
                    <p className="text-[10px] font-semibold text-[#b83227]">{user.role}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e7e1d8] bg-white px-3 text-xs font-semibold text-stone-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-200/50"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/register"
                  className="btn-lacquer rounded-lg px-4 py-2 text-sm font-bold whitespace-nowrap"
                >
                  Bắt đầu học
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-[#e7e1d8] bg-[#faf8f5]/95 py-2 backdrop-blur md:hidden">
        {navLinks.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[11px] font-semibold ${
                active ? "text-[#b83227]" : "text-stone-500"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
