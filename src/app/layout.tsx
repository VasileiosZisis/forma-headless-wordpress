import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Header, Wordmark } from '@/components/header';
import { siteUrl } from '@/lib/metadata';
import './globals.css';

const manrope = localFont({
  src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
  variable: '--font-manrope', weight: '200 800', display: 'swap',
});
const cormorant = localFont({
  src: '../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2',
  variable: '--font-cormorant', weight: '300 700', display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: 'FORMA — Architecture & Interiors', template: '%s | FORMA' },
  description: 'Spaces shaped around life. A fictional architecture and interiors studio based in Cyprus.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${manrope.variable} ${cormorant.variable}`}>
      <body id="top">
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <div className="frame footer-inner">
            <Wordmark />
            <p>Fictional portfolio demonstration.<br />Projects and imagery depict original design concepts.</p>
            <a className="text-link" href="#top" aria-label="Back to top" >Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </footer>
      </body>
    </html>
  );
}
