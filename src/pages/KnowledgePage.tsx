import { Search } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { knowledgeArticles } from '../data/mockData'

export function KnowledgePage() {
  return (
    <div>
      <PageHeader title="Knowledge Base" subtitle="SOPs, guides, role-gated articles." />

      <div className="bg-white dark:bg-[#161b22] rounded-2xl p-4 border border-gray-100 dark:border-gray-800 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full pl-11 pr-4 py-3 text-sm bg-transparent focus:outline-none text-gray-900 dark:text-white placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {knowledgeArticles.map((article) => (
          <div
            key={article.id}
            className="bg-white dark:bg-[#161b22] rounded-2xl p-6 border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow cursor-pointer"
          >
            <span className="inline-block px-2.5 py-0.5 mb-3 text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-800 rounded-full">
              {article.tag}
            </span>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{article.title}</h3>
            <p className="text-xs text-gray-400 mb-3">Updated {article.updated}</p>
            <p className="text-sm text-gray-500 line-clamp-2 font-mono">{article.preview}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
