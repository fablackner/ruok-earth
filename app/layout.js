import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata = {
  metadataBase: new URL('https://ruok.earth'),
  title: "ruok.earth — Ask Earth how it's doing",
  description: "Ask Earth how it's doing.",
  openGraph: {
    title: "ruok.earth — Ask Earth how it's doing",
    description: "Ask Earth how it's doing.",
    url: 'https://ruok.earth',
    siteName: 'ruok.earth',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: "ruok.earth — Ask Earth how it's doing",
    description: "Ask Earth how it's doing.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
