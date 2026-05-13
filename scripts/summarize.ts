import * as fs from 'fs'
import * as path from 'path'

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

interface SummaryItem {
  title: string
  url: string
  source: string
  summary: string
  keyPoints: string[]
}

interface SummariesResult {
  fetchedAt: string
  summarizedAt: string
  summaries: SummaryItem[]
}

async function summarizeWithMiniMax(item: NewsItem): Promise<SummaryItem> {
  const apiKey = process.env.MINIMAX_API_KEY
  const baseUrl = process.env.MINIMAX_BASE_URL || 'https://api.minimax.chat/v1'

  if (!apiKey) {
    throw new Error('MINIMAX_API_KEY is not set')
  }

  const prompt = `You are an AI news analyst. Analyze the following news article and provide a concise summary and key points.

Title: ${item.title}
Source: ${item.source}
URL: ${item.url}

Please respond in JSON format with this structure:
{
  "summary": "A 2-3 sentence summary of the article in English",
  "keyPoints": ["Point 1", "Point 2", "Point 3"]
}

Respond ONLY with valid JSON, no other text.`

  try {
    const response = await fetch(`${baseUrl}/text/chatcompletion_v2`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'MiniMax-Text-01',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`MiniMax API error: ${response.status} - ${errorText}`)
    }

    const data = (await response.json()) as { choices?: { message?: { content?: string } }[] }
    const content = data.choices?.[0]?.message?.content || '{"summary":"Error generating summary","keyPoints":[]}'

    // Parse JSON from response
    let parsed
    try {
      parsed = JSON.parse(content)
    } catch {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0])
      } else {
        parsed = { summary: content, keyPoints: [] }
      }
    }

    return {
      title: item.title,
      url: item.url,
      source: item.source,
      summary: parsed.summary || 'No summary available',
      keyPoints: parsed.keyPoints || [],
    }
  } catch (error) {
    console.error(`  Error summarizing "${item.title}":`, error instanceof Error ? error.message : 'Unknown error')
    return {
      title: item.title,
      url: item.url,
      source: item.source,
      summary: `Source: ${item.source}. ${item.title}`,
      keyPoints: [],
    }
  }
}

async function main() {
  console.log('Starting summarization...\n')

  const rawNewsPath = path.join(process.cwd(), 'public', 'data', 'raw-news.json')

  if (!fs.existsSync(rawNewsPath)) {
    console.error('Error: raw-news.json not found. Run crawl.ts first.')
    process.exit(1)
  }

  const crawlResult: CrawlResult = JSON.parse(fs.readFileSync(rawNewsPath, 'utf-8'))
  console.log(`Loaded ${crawlResult.items.length} items from raw-news.json\n`)

  const summaries: SummaryItem[] = []

  for (let i = 0; i < crawlResult.items.length; i++) {
    const item = crawlResult.items[i]
    console.log(`[${i + 1}/${crawlResult.items.length}] Summarizing: ${item.title.substring(0, 50)}...`)

    const summary = await summarizeWithMiniMax(item)
    summaries.push(summary)

    // Rate limiting - wait between requests
    await new Promise((resolve) => setTimeout(resolve, 500))
  }

  const result: SummariesResult = {
    fetchedAt: crawlResult.fetchedAt,
    summarizedAt: new Date().toISOString(),
    summaries,
  }

  const outputDir = path.join(process.cwd(), 'public', 'data')
  fs.mkdirSync(outputDir, { recursive: true })

  const outputPath = path.join(outputDir, 'summaries.json')
  fs.writeFileSync(outputPath, JSON.stringify(result, null, 2))

  console.log(`\nSummarization complete! Generated ${summaries.length} summaries.`)
  console.log(`Output: ${outputPath}`)
}

main().catch(console.error)
