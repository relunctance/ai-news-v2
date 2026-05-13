import * as fs from 'fs'
import * as path from 'path'
import axios from 'axios'
import * as cheerio from 'cheerio'

interface NewsItem {
  title: string
  url: string
  source: string
  fetchedAt: string
}

interface CrawlResult {
  fetchedAt: string
  items: NewsItem[]
}

const NEWS_SOURCES = [
  { name: 'Hacker News AI', url: 'https://news.ycombinator.com/' },
  { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/' },
  { name: 'VentureBeat AI', url: 'https://venturebeat.com/category/ai/' },
  { name: 'Anthropic News', url: 'https://anthropic.com/news' },
  { name: 'Vercel Blog', url: 'https://vercel.com/blog' },
]

async function crawlPage(source: { name: string; url: string }): Promise<NewsItem[]> {
  const { name, url } = source
  console.log(`Crawling: ${name} (${url})`)

  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AI-News-Bot/1.0; +https://ai-news.com)',
      },
    })

    const html = response.data
    const $ = cheerio.load(html)
    const items: NewsItem[] = []

    if (name === 'Hacker News AI') {
      // HN specific parsing
      $('tr.athing').each((_, el) => {
        const titleEl = $(el).find('.titleline > a')
        const title = titleEl.text().trim()
        const itemUrl = titleEl.attr('href') || ''

        if (title && itemUrl) {
          items.push({
            title,
            url: itemUrl.startsWith('http') ? itemUrl : `https://news.ycombinator.com/${itemUrl}`,
            source: name,
            fetchedAt: new Date().toISOString(),
          })
        }
      })
    } else {
      // Generic link extraction
      $('a[href]').each((_, el) => {
        const link = $(el)
        const title = link.text().trim()
        const itemUrl = link.attr('href') || ''

        // Filter for valid news URLs
        if (
          title &&
          title.length > 10 &&
          title.length < 200 &&
          itemUrl.startsWith('http') &&
          !itemUrl.includes('javascript') &&
          !itemUrl.includes('#') &&
          !itemUrl.includes('twitter.com') &&
          !itemUrl.includes('facebook.com') &&
          !itemUrl.includes('linkedin.com')
        ) {
          items.push({
            title,
            url: itemUrl,
            source: name,
            fetchedAt: new Date().toISOString(),
          })
        }
      })
    }

    // Deduplicate
    const seen = new Set<string>()
    const unique = items.filter((item) => {
      if (seen.has(item.url)) return false
      seen.add(item.url)
      return true
    })

    console.log(`  Found ${unique.length} items from ${name}`)
    return unique
  } catch (error) {
    console.error(`  Error crawling ${name}:`, error instanceof Error ? error.message : 'Unknown error')
    return []
  }
}

async function main() {
  console.log('Starting crawl...\n')

  const allItems: NewsItem[] = []

  for (const source of NEWS_SOURCES) {
    const items = await crawlPage(source)
    allItems.push(...items)

    // Rate limiting
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  // Deduplicate by URL
  const seen = new Set<string>()
  const uniqueItems = allItems.filter((item) => {
    if (seen.has(item.url)) return false
    seen.add(item.url)
    return true
  })

  // Limit to top 20 items
  const topItems = uniqueItems.slice(0, 20)

  const result: CrawlResult = {
    fetchedAt: new Date().toISOString(),
    items: topItems,
  }

  const outputDir = path.join(process.cwd(), 'public', 'data')
  fs.mkdirSync(outputDir, { recursive: true })

  const outputPath = path.join(outputDir, 'raw-news.json')
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2))

  console.log(`\nCrawl complete! Found ${topItems.length} unique items.`)
  console.log(`Output: ${outputPath}`)
}

main().catch(console.error)
