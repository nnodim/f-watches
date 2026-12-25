import type { ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { FooterReveal } from '@/components/reveal-footer'
import { Providers } from '@/providers'
import { MotionProvider } from '@/providers/Motion'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { EB_Garamond, Instrument_Sans, Montserrat, Roboto } from 'next/font/google'
import localFont from 'next/font/local'
import { headers } from 'next/headers'
import './globals.css'

/* const { SITE_NAME, TWITTER_CREATOR, TWITTER_SITE } = process.env
const baseUrl = process.env.NEXT_PUBLIC_VERCEL_URL
  ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
  : 'http://localhost:3000'
const twitterCreator = TWITTER_CREATOR ? ensureStartsWith(TWITTER_CREATOR, '@') : undefined
const twitterSite = TWITTER_SITE ? ensureStartsWith(TWITTER_SITE, 'https://') : undefined
 */
/* export const metadata = {
  metadataBase: new URL(baseUrl),
  robots: {
    follow: true,
    index: true,
  },
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  ...(twitterCreator &&
    twitterSite && {
      twitter: {
        card: 'summary_large_image',
        creator: twitterCreator,
        site: twitterSite,
      },
    }),
} */

const myFont = localFont({
  variable: '--font-bitcount-grid',
  src: './fonts/BitcountGridSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf',
})

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument-sans',
})

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
})

const roboto = Roboto({
  subsets: ['latin'],
  variable: '--font-roboto',
})

const ebGaramond = EB_Garamond({
  subsets: ['latin'],
  variable: '--font-eb-garamond',
})

export default async function RootLayout({ children }: { children: ReactNode }) {
  await headers()
  return (
    <html
      className={[
        GeistSans.variable,
        GeistMono.variable,
        instrumentSans.variable,
        montserrat.variable,
        roboto.variable,
        ebGaramond.variable,
        myFont.variable,
      ]
        .filter(Boolean)
        .join(' ')}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <meta
          name="google-site-verification"
          content="1OgTlNa3KYnjaXBB_w6NM6g5ttLIiuRNRfr4KccSrOY"
        />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        {/* <link href="/favicon.svg" rel="icon" type="image/svg+xml" /> */}
      </head>
      <body>
        <Providers>
          <LivePreviewListener />
          <Header />
          {/* <CursorRing /> */}
          <FooterReveal footer={<Footer />}>
            <main className="font-instrument-sans">
              <MotionProvider>{children}</MotionProvider>
              <Analytics />
              <SpeedInsights />
            </main>
          </FooterReveal>
        </Providers>
      </body>
    </html>
  )
}
