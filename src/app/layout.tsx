import type { Metadata } from 'next'
import { Sora, IBM_Plex_Sans_KR } from 'next/font/google'
import './globals.css'
import Providers from './providers'

const display = Sora({
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  subsets: ['latin'],
})

const sans = IBM_Plex_Sans_KR({
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: '체인파인드 | 블록체인 분실물 센터',
  description: '블록체인 기반 학내 분실물 등록 및 소유권 확인 시스템',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className={`${display.variable} ${sans.variable} h-full`}>
      <body className="min-h-full bg-stone-50 text-stone-900 antialiased font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
