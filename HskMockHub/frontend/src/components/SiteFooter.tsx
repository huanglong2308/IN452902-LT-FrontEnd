"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/learn/")) return null;

  return (
    <footer className="mt-16 border-t border-[#e7e1d8] bg-[#f4f0ea]/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-xs text-stone-600 sm:grid-cols-3 sm:px-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#b83227] text-sm font-bold text-white hanzi-serif">
              汉
            </span>
            <span className="text-sm font-extrabold text-stone-900">
              Hsk<span className="text-[#b83227]">MockHub</span>
            </span>
          </div>
          <p className="max-w-xs leading-relaxed text-stone-500">
            Hệ thống học tiếng Trung theo bài học HSK và thi thử trực tuyến có kiểm soát thời gian, tự động chấm điểm và phiếu điểm QR xác thực.
          </p>
        </div>

        <div className="space-y-2.5">
          <p className="font-bold tracking-wider text-stone-800 uppercase">Chuyên mục</p>
          <ul className="grid grid-cols-2 gap-1.5 font-medium">
            <li><Link href="/" className="hover:text-[#b83227]">Lộ trình HSK</Link></li>
            <li><Link href="/dictionary" className="hover:text-[#b83227]">Từ điển &amp; 214 Bộ thủ</Link></li>
            <li><Link href="/practice" className="hover:text-[#b83227]">Ôn luyện trắc nghiệm</Link></li>
            <li><Link href="/practice?mode=flashcard" className="hover:text-[#b83227]">Flashcard ô chữ</Link></li>
            <li><Link href="/exam" className="hover:text-[#b83227]">Phòng thi thử</Link></li>
            <li><Link href="/teacher" className="hover:text-[#b83227]">Giảng viên</Link></li>
          </ul>
        </div>

        <div className="space-y-1.5 text-stone-500">
          <p className="font-bold tracking-wider text-stone-800 uppercase">Thông tin đồ án</p>
          <p>Trường Đại học Đồng Tháp — Khoa Công nghệ &amp; Kỹ thuật</p>
          <p>Học phần: IN4211 · IN4533 · IN4529</p>
          <p>GVHD: ThS. Nguyễn Tuấn Kiệt · SV: Bùi Huỳnh Nhãn</p>
        </div>
      </div>
    </footer>
  );
}
