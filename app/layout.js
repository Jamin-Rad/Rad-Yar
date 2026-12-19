import localFont from 'next/font/local'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'
import './font-ranges.css'
import { ThemeProvider } from '@/providers/ThemeProvider'
import { LanguageProvider } from '@/providers/LanguageProvider'
import RobotAssistantGate from '@/components/RobotAssistantGate'
import ActivityTracker from '@/components/ActivityTracker'
import AdminCopyMode from '@/components/AdminCopyMode'
import LehrMode from '@/components/LehrMode'
import LegalNotice from '@/components/LegalNotice'
import ImageLightbox from '@/components/ImageLightbox'
import LessonEnhancer from '@/components/LessonEnhancer'
import LessonPdfExport from '@/components/LessonPdfExport'
import HomeScene from '@/components/HomeScene'

const fraunces = localFont({
  preload: false,
  src: [
    { path: '../public/fonts/core/Fraunces-normal.woff2', weight: '100 900', style: 'normal' },
    { path: '../public/fonts/core/Fraunces-italic.woff2', weight: '100 900', style: 'italic' }
  ],
  variable: '--font-fraunces-core',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const manrope = localFont({
  src: [
    { path: '../public/fonts/Manrope-normal.woff2', weight: '200 800', style: 'normal' }
  ],
  variable: '--font-manrope',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

const newsreader = localFont({
  preload: false,
  src: [
    { path: '../public/fonts/core/Newsreader-normal.woff2', weight: '200 800', style: 'normal' },
    { path: '../public/fonts/core/Newsreader-italic.woff2', weight: '200 800', style: 'italic' }
  ],
  variable: '--font-newsreader-core',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const inter = localFont({
  preload: false,
  src: [
    { path: '../public/fonts/core/Inter-normal.woff2', weight: '100 900', style: 'normal' }
  ],
  variable: '--font-inter-core',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')

export const metadata = {
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  metadataBase: new URL(siteUrl),
  title: 'RadYar | Learn Radiology',
  description: 'Structured knowledge, clinical cases, and exam preparation for radiologists.',
  applicationName: 'RadYar',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    title: 'RadYar',
    statusBarStyle: 'default',
  },
  openGraph: {
    title: 'RadYar | Learn Radiology',
    description: 'Structured knowledge, clinical cases, and exam preparation for radiologists.',
    siteName: 'RadYar',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RadYar | Learn Radiology',
    description: 'Structured knowledge, clinical cases, and exam preparation for radiologists.',
  },
  // Nested calculator layouts override these defaults with their own identity.
  icons: {
    icon: [
      { url: '/radyar/radyar-galaxy-icon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/radyar/radyar-galaxy-icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/radyar/radyar-galaxy-icon-32.png',
    apple: [{ url: '/radyar/radyar-galaxy-icon-180.png', sizes: '180x180', type: 'image/png' }],
  },
}

export default function RootLayout({ children }) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
    >
      <html lang="de" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: `
            try {
              const key = 'radyar_exit_continuation';
              const batchId = sessionStorage.getItem(key);
              if (batchId) {
                sessionStorage.removeItem(key);
                if (navigator.serviceWorker) {
                  navigator.serviceWorker.getRegistration('/radyar-telemetry/').then(r =>
                    r?.active?.postMessage({type:'continued',batchId})).catch(() => {});
                }
              }
            } catch {}
          ` }} />
          {/*
            Blocking Script: läuft synchron VOR dem ersten Paint.
            - Liest ein gespeichertes Theme aus localStorage
            - Verwendet ohne gespeicherte Auswahl standardmäßig Dark
          */}
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function () {
                  try {
                    var stored = localStorage.getItem('radyar-theme');
                    var theme = (stored === 'dark' || stored === 'light') ? stored : 'dark';
                    document.documentElement.dataset.theme = theme;
                    document.documentElement.style.colorScheme = theme;
                  } catch (e) {
                    document.documentElement.dataset.theme = 'dark';
                  }
                })();
              `,
            }}
          />
        </head>
        <body className={`${fraunces.variable} ${manrope.variable} ${newsreader.variable} ${inter.variable}`}>
          <ThemeProvider>
            <LanguageProvider>
              <ActivityTracker />
              <AdminCopyMode />
              <LehrMode />
              <LessonEnhancer />
              <LessonPdfExport />
              <HomeScene />
              {children}
              <ImageLightbox />
              <RobotAssistantGate />
              <LegalNotice />
            </LanguageProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
