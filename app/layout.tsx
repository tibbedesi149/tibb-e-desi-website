import type { Metadata, Viewport } from 'next';
import { Noto_Nastaliq_Urdu, Plus_Jakarta_Sans } from 'next/font/google';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { PAY_ONLINE } from '@/lib/pay';
import { deliveryText, getSettings } from '@/lib/store';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta' });
const nastaliq = Noto_Nastaliq_Urdu({
  weight: '400',
  subsets: ['arabic'],
  variable: '--font-nastaliq',
  preload: false,
});

// Changes made in the admin panel reach the website within a minute.
export const revalidate = 60;

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: {
    default: 'Tibb-e-Desi | Ayurvedic and Unani herbal remedies',
    template: '%s | Tibb-e-Desi',
  },
  description:
    `Hair oils, shikakai shampoo and massage oils from Tibb-e-Desi. ${PAY_ONLINE ? 'Pay online or in cash' : 'Cash'} on delivery across India.`,
  openGraph: { siteName: 'Tibb-e-Desi', type: 'website', images: ['/images/hair_oil.jpg'] },
};

export const viewport: Viewport = { themeColor: '#0c2620' };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();

  return (
    <html lang="en-IN" className={`${jakarta.variable} ${nastaliq.variable}`}>
      <body className="font-sans antialiased pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <clipPath id="mehrab" clipPathUnits="objectBoundingBox">
            <path d="M0 1V.36C0 .29.03.25.08.24 .08.17.13.13.2.13 .22.07.29.05.36.05 .42.045.47.025.5 0 .53.025.58.045.64.05 .71.05.78.07.8.13 .87.13.92.17.92.24 .97.25 1 .29 1 .36V1Z" />
          </clipPath>
        </svg>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-md focus:bg-haldi focus:px-4 focus:py-2 focus:font-semibold"
        >
          Skip to content
        </a>
        <Navbar phone={settings.phone} delivery={deliveryText(settings)} />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <BottomNav />
      </body>
    </html>
  );
}
