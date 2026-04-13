import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mid Valley Lunch Wheel",
  description: "一个给 Mid Valley 午餐选择用的轮盘小游戏。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
