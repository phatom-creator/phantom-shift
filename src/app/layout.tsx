import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { BottomDock } from '@/components/BottomDock';
import { ToastContainer } from '@/components/Toast';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ShiftPWA - Câmbio Cripto Rápido & Sem Custódia',
  description:
    'Trocas instantâneas de criptomoedas sem custódia com comissão de 2%. Mais de 200 moedas suportadas com liquidação direta em carteira.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.png',
    apple: '/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ShiftPWA',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#FAF7F2',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-phantom-bg text-phantom-charcoal antialiased min-h-screen flex flex-col">
        <ToastContainer />
        <Header />
        <main className="flex-1 w-full max-w-[480px] mx-auto px-4 pb-28 pt-2">
          {children}
        </main>
        <BottomDock />
      </body>
    </html>
  );
}
