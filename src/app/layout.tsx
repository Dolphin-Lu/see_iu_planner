import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Inter, Playfair_Display } from 'next/font/google';
import { AppShell } from '~/frontend/layouts/AppShell';
import '~/frontend/styles/globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
});

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'SEE-IU Curriculum Planner (Handbook 2024)',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Tiện ích trình duyệt hay chèn class vào <html> trước khi React chạy; bỏ qua cảnh báo lệch ở riêng thẻ này.
    <html lang="vi" suppressHydrationWarning className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans bg-bg text-text min-h-screen flex flex-col">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
