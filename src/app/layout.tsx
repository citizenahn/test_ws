import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "대학생 스트레스 자기점검 웹서비스",
  description: "대학생 자기점검 및 심리 연구 데이터 수집 웹서비스 (참고용)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
          {children}
        </main>
        <footer className="no-print border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
          본 서비스는 자기점검 및 연구 참고용이며 의학적 진단이나 치료를 대신하지
          않습니다. 위기 시 109(자살예방 상담전화) 또는 1577-0199로 연락하세요.
        </footer>
      </body>
    </html>
  );
}
