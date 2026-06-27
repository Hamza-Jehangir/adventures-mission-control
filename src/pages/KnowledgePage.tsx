import { useMemo, useState } from 'react'
import { Search, FileText, ExternalLink, BookOpen, ChevronDown } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { linkTypeConfig } from '../components/knowledge/linkTypeConfig'

export function KnowledgePage() {
  const { knowledgeCategories } = useAppData()
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return knowledgeCategories
    return knowledgeCategories
      .map((category) => {
        const nameMatch = category.name.toLowerCase().includes(q)
          || category.description.toLowerCase().includes(q)
        const matchingLinks = category.links.filter(
          (link) => link.title.toLowerCase().includes(q) || linkTypeConfig[link.type].label.toLowerCase().includes(q),
        )
        if (nameMatch) return category
        if (matchingLinks.length > 0) return { ...category, links: matchingLinks }
        return null
      })
      .filter(Boolean) as typeof knowledgeCategories
  }, [knowledgeCategories, query])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Knowledge Base"
        subtitle="Curated resources by subject — videos, talks, and articles from your program leads."
      />

      <div className="dashboard-card p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subjects or resources..."
            className="w-full pl-11 pr-4 py-3 text-sm bg-transparent focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
          />
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="dashboard-card p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No resources match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCategories.map((category) => {
            const isExpanded = expandedId === category.id
            return (
              <div key={category.id} className="dashboard-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : category.id)}
                  className="w-full p-5 text-left flex items-start gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors"
                >
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${category.accent} flex items-center justify-center shrink-0 shadow-sm`}>
                    <FileText className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-semibold text-slate-900 dark:text-white">{category.name}</h3>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{category.description}</p>
                    <p className="text-[10px] text-teal-600 dark:text-teal-400 font-semibold mt-2">
                      {category.links.length} resource{category.links.length === 1 ? '' : 's'} · {isExpanded ? 'Hide' : 'View links'}
                    </p>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
                    {category.links.length === 0 ? (
                      <p className="text-sm text-slate-400 italic py-2">No resources added yet.</p>
                    ) : (
                      category.links.map((link) => {
                        const cfg = linkTypeConfig[link.type]
                        const Icon = cfg.icon
                        return (
                          <a
                            key={link.id}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 hover:bg-teal-50/30 dark:hover:bg-teal-900/10 transition-colors group"
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                              style={{ backgroundColor: `${cfg.color}18` }}
                            >
                              <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{link.title}</p>
                              <p className="text-[10px] text-slate-400 uppercase tracking-wide">{cfg.label}</p>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-500 shrink-0" />
                          </a>
                        )
                      })
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
