import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'PDF Manager - Select & Extract Specific PDF Pages Online',
  description:
    'Free client-side PDF page selector and splitter. Select, reorder, and export custom pages from large PDFs up to 600+ pages instantly in your browser without uploading files to any server.',
  keywords: ['pdf manager', 'pdf splitter', 'extract pdf pages', 'select pdf pages', 'client side pdf', 'pdf tools'],
  authors: [{ name: 'Huzaifa Inshal' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0b0f17] text-slate-100 font-sans selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
