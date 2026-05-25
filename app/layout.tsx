import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LocalVault',
  description: '오프라인 로컬 비밀번호 볼트',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-950 text-gray-100 min-h-screen">{children}</body>
    </html>
  )
}
