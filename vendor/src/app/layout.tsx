import type { Metadata, Viewport } from 'next';
import './globals.css';
import { VendorAuthProvider } from '../context/VendorAuthContext';
import { ThemeProvider } from '../context/ThemeContext';

export const metadata: Metadata = {
  title: 'ShortEdge Vendor Portal | Local Partners & Highway Runners',
  description: 'Manage 24/7 SOS Dispatches, Itemized Quotations, Daily Subscriptions and Earnings',
  manifest: '/vendor/manifest.json',
  icons: {
    icon: '/vendor/icon.svg',
    apple: '/vendor/icon.svg'
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'SE Partner'
  }
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content'
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('shortedge_vendor_theme')||'dark';var d=t==='dark'||(t==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`
          }}
        />
        <link rel="manifest" href="/vendor/manifest.json" />
        <link rel="icon" href="/vendor/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/vendor/icon.svg" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className="antialiased selection:bg-sky-500 selection:text-white transition-colors duration-150">
        <ThemeProvider>
          <VendorAuthProvider>{children}</VendorAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
