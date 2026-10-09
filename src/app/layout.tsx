import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'FckPowerPoint — Moderní HTML/CSS Prezentační Systém',
  description: 'Konec nudným prezentacím. Tvořte a promítejte úchvatné HTML/CSS prezentace poháněné Gemini API a synchronizované přes Supabase.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="cs" className={`${jakarta.variable} font-sans dark`}>
      <body className="bg-zinc-950 text-zinc-100 antialiased selection:bg-violet-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
