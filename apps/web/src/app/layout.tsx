import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Salatimus — Centralized Salat Times, Qibla & Quran',
  description: 'Accurate prayer times for Turkey (Diyanet), Malaysia (JAKIM), Indonesia (Kemenag), and global GPS. Features Qibla compass, Quran reader, Hijri calendar, and digital Tasbih.',
  applicationName: 'Salatimus',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Salatimus',
  },
};

export const viewport: Viewport = {
  themeColor: '#881337',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="islamic-bg antialiased selection:bg-rose-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
