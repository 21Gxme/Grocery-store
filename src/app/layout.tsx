import type { Metadata, Viewport } from 'next'
import './globals.css'
import PinGuard from '@/components/PinGuard'

export const metadata: Metadata = {
  title: 'Grocery POS',
  description: 'Simple POS for grocery store',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="th">
      <body className="antialiased">
        <PinGuard>{children}</PinGuard>
      </body>
    </html>
  )
}
