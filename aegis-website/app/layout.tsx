import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Aegis Cyber Defense Platform | AI-Powered Security Operations',
  description: 'Enterprise-grade cybersecurity platform with AI-powered threat detection, forensics, and automated security operations.',
  keywords: ['cybersecurity', 'threat detection', 'forensics', 'AI security', 'penetration testing', 'security operations'],
  authors: [{ name: 'Aegis Security' }],
  openGraph: {
    title: 'Aegis Cyber Defense Platform',
    description: 'AI-Powered Cyber Defense & Forensics Platform',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <Navbar />
        <main className="min-h-screen">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}

