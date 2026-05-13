interface SummaryItem {
  title: string
  url: string
  source: string
  summary: string
  keyPoints: string[]
}

interface NewsCardProps {
  item: SummaryItem
  index: number
}

export default function NewsCard({ item, index }: NewsCardProps) {
  return (
    <article className="bg-white rounded-xl border border-gray-200 p-6 hover:border-primary-200 hover:shadow-md transition-all">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
          <span className="text-primary-600 font-semibold text-sm">{index}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-1 rounded">
              {item.source}
            </span>
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary-600 transition-colors"
            >
              {item.title}
            </a>
          </h2>
          <p className="text-gray-600 mb-3 leading-relaxed">{item.summary}</p>
          {item.keyPoints.length > 0 && (
            <ul className="space-y-1">
              {item.keyPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-500">
                  <span className="text-primary-500 mt-1">•</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              Read full article
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}
