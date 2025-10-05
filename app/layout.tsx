import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'QuickCook Coach',
  description: 'Lightweight cooking chatbot for simple, tasty recipes',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900 antialiased">{children}</body>
    </html>
  )
}


