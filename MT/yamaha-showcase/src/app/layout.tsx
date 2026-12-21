import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'YAMAHA // Revs Your Heart — Blue Square Showcase',
  description:
    'Walk into Yamaha Blue Square. Explore the YZF-R15 V4, R15M, MT-15 V2, YZF-R3, MT-03, FZ-S FI V4, and Aerox 155 in 3D, compare specs, toggle color variants, and book a test ride.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0A0E17',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Saira:wdth,wght@50..125,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
