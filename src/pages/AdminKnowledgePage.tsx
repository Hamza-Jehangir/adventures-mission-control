import { useState, type FormEvent } from 'react'
import { FileText, Plus, ExternalLink, Trash2 } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import type { KnowledgeLinkType } from '../data/adminContent'
import { linkTypeConfig } from '../components/knowledge/linkTypeConfig'

export function AdminKnowledgePage() {
  const { knowledgeCategories, addKnowledgeLink, deleteKnowledgeLink } = useAppData()
  const [expandedId, setExpandedId] = useState<string | null>(knowledgeCategories[0]?.id ?? null)
  const [linkType, setLinkType] = useState<KnowledgeLinkType>('youtube')
  const [linkTitle, setLinkTitle] = useState('')
  const [linkUrl, setLinkUrl] = useState('')

  function handleAddLink(e: FormEvent, categoryId: string) {
    e.preventDefault()
    if (!linkTitle.trim() || !linkUrl.trim()) return
    addKnowledgeLink(categoryId, linkType, linkTitle.trim(), linkUrl.trim())
    setLinkTitle('')
    setLinkUrl('')
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Knowledge Base"
        subtitle="Curated resources for interns — videos, talks, and articles by subject."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {knowledgeCategories.map((category) => {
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
                  <h3 className="font-display font-semibold text-slate-900 dark:text-white">{category.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{category.description}</p>
                  <p className="text-[10px] text-slate-400 mt-2">{category.links.length} resources</p>
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                  {category.links.map((link) => {
                    const cfg = linkTypeConfig[link.type]
                    const Icon = cfg.icon
                    return (
                      <div
                        key={link.id}
                        className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-700 transition-colors group"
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
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-slate-400 hover:text-teal-500 hover:bg-teal-50 dark:hover:bg-teal-900/20 shrink-0"
                          title="Open link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => deleteKnowledgeLink(category.id, link.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 shrink-0"
                          title="Delete link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )
                  })}

                  <form onSubmit={(e) => handleAddLink(e, category.id)} className="pt-3 space-y-3 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase flex items-center gap-1">
                      <Plus className="w-3 h-3" /> Add resource
                    </p>
                    <div className="flex gap-2 flex-wrap">
                      {(['youtube', 'ted', 'article'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setLinkType(t)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                            linkType === t
                              ? 'border-teal-400 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500'
                          }`}
                        >
                          {linkTypeConfig[t].label}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={linkTitle}
                      onChange={(e) => setLinkTitle(e.target.value)}
                      placeholder="Resource title"
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
                    />
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
                    />
                    <button type="submit" className="px-4 py-2 text-xs font-bold text-slate-900 rounded-lg gradient-btn">
                      Add link
                    </button>
                  </form>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
