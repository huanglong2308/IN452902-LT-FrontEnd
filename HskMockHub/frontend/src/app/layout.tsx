import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { SiteFooter } from "@/components/SiteFooter";
import { getSessionUser } from "@/lib/server-api";

const roboto = Roboto({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "HskMockHub — Học tiếng Trung & Thi thử HSK trực tuyến",
  description:
    "Nền tảng học tiếng Trung bài bản theo chuẩn HSK 1–6 với ô chữ điền 田字格, Pinyin màu thanh điệu, hội thoại có phát âm và phòng thi thử cấp phiếu điểm QR.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  return (
    <html lang="vi" className={roboto.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700;900&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col pb-16 antialiased md:pb-0">
        <Navbar user={user} />
        <main className="w-full flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
