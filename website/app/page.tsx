'use client'

import { useState, useEffect } from 'react'
import NewsCard from '@/components/NewsCard'

interface SummaryItem {
  title: string
  url: string
  source: string
  summary: string
  keyPoints: string[]
}

interface SummariesData {
  fetchedAt: string
  summarizedAt: string
  summaries: SummaryItem[]
}

export default function Home() {
  const [data, setData] = useState<SummariesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/data/summaries.json')
        if (!response.ok) {
          throw new Error('Failed to load news data')
        }
        const json = await response.json()
        setData(json)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">AI Daily</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Global AI news, crawled and summarized daily. Stay informed with curated insights from the AI world.
        </p>
        <p className="text-sm text-gray-500 mt-2">
          {data ? `Last updated: ${formatDate(data.summarizedAt)}` : 'Loading...'}
        </p>
      </div>

      {loading && (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      )}

      {error && (
        <div className="text-center py-20">
          <p className="text-red-600 mb-4">Error: {error}</p>
          <p className="text-gray-500">No news data available at the moment.</p>
        </div>
      )}

      {data && !loading && !error && (
        <div className="space-y-6">
          {data.summaries.map((item, index) => (
            <NewsCard key={`${item.url}-${index}`} item={item} index={index + 1} />
          ))}
        </div>
      )}

      <div id="subscribe" className="mt-16 bg-primary-50 rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Subscribe to AI Daily</h2>
        <p className="text-gray-600 mb-6">
          Get daily AI news delivered to your inbox every morning.
        </p>
        <form className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <input
            type="email"
            placeholder="your@email.com"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Subscribe
          </button>
        </form>
      </div>
    </main>
  )
}
