import type { Metadata } from 'next';
import { Geist, Bricolage_Grotesque } from 'next/font/google';
import './globals.css';

// Body sans. Geist replaces Inter (Inter is the LLM-default sans).
const geist = Geist({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
});

// Display grotesk. Replaces Fraunces (a banned default display serif); a warm
// premium grotesk keeps the editorial character without the serif cliché.
const bricolage = Bricolage_Grotesque({
  variable: '--font-display',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Lumen · Radio in studio quality',
  description:
    'Lossless, 24-bit radio. Human-curated stations streamed bit-perfect to every device you own.',
  openGraph: {
    title: 'Lumen · Radio in studio quality',
    description: 'Lossless, 24-bit radio. Human-curated, bit-perfect.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
