import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Color Guess",
  description: "表示された色のカラーコードを当てよう",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
