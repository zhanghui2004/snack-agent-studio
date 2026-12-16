import type { Metadata } from "next";
import { Noto_Sans_SC, Sora } from "next/font/google";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"]
});

const notoSansSc = Noto_Sans_SC({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "700"]
});

export const metadata: Metadata = {
  title: "SnackOps · 客服智能工作台",
  description: "Plan + Skill 可配置执行平台"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" className={`${sora.variable} ${notoSansSc.variable}`}>
      <body>{children}</body>
    </html>
  );
}
