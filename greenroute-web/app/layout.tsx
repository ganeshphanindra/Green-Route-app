import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'GreenRoute | Eco-Friendly Route Planner & Navigation',
    template: '%s | GreenRoute',
  },
  description:
    'Plan eco-friendly journeys, track carbon emissions saved, visualize travel statistics, and commute sustainably with GreenRoute.',
  keywords: [
    'GreenRoute',
    'eco route planner',
    'carbon emission tracker',
    'green travel',
    'sustainability',
    'eco friendly navigation',
    'fuel saving navigation',
  ],
  authors: [{ name: 'GreenRoute Development Team' }],
  creator: 'GreenRoute',
  publisher: 'GreenRoute Inc.',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'GreenRoute - Eco-Friendly Route Planner & Carbon Tracker',
    description:
      'Optimize your commuting routes for minimal carbon footprint. Live sync across Android & Web.',
    url: 'https://greenroute-web.vercel.app',
    siteName: 'GreenRoute',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GreenRoute - Eco-Friendly Route Planner',
    description:
      'Calculate eco-friendly routes, track carbon saved, and view real-time travel analytics.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#059669',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('greenroute_theme') || 'dark';
                  var isDark = saved === 'dark' || (saved === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-slate-50 dark:bg-zinc-950 text-gray-900 dark:text-white transition-colors duration-300 selection:bg-emerald-500 selection:text-white"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
