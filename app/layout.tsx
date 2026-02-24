import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "뻥 고스톱 점수판",
  description: "6판 1게임 · 판별 점수 합산",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "뻥 고스톱",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#f9fafb",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="touch-manipulation">
      <body className="antialiased bg-gray-50 min-h-[100dvh] overscroll-none">
        {children}
      </body>
    </html>
  );
}
