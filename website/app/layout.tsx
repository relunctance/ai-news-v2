import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Daily - Global AI News in Minutes',
  description: 'Daily AI news digest: crawl global sources, AI-powered summaries, delivered to your inbox and Feishu.',
  keywords: ['AI', 'artificial intelligence', 'news', 'newsletter', 'daily digest'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 antialiased">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>
                <span className="font-semibold text-xl text-gray-900">AI Daily</span>
              </div>
              <nav className="flex items-center gap-6">
                <a href="#subscribe" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                  Subscribe
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 hover:text-gray-900 transition-colors"
                >
                  GitHub
                </a>
              </nav>
            </div>
          </div>
        </header>
        {children}
        <footer className="bg-white border-t border-gray-200 mt-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <p className="text-center text-sm text-gray-500">
              AI Daily - Powered by crawl4ai + MiniMax + Next.js
            </p>
          </div>
        </footer>
      </body>
    </html>
  )
}
