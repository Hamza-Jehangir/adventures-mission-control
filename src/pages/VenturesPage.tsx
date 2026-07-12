import { useState, useMemo } from 'react'
import { Plus, Sparkles, Rocket, Flag, Target, User, Calendar, CheckCircle2, ChevronRight, PlayCircle, PauseCircle, Trash2, X } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import type { Venture } from '../services/backendData'

const filters = ['All', 'Mine', 'Active', 'Shipped', 'Paused'] as const
type FilterType = typeof filters[number]

export function VenturesPage() {
  const { ventures, createVenture, updateVentureStatus, updateVentureKpi, toggleVentureMilestone, deleteVenture, peopleRegistry } = useAppData()
  const { user } = useAuth()
  
  const [filter, setFilter] = useState<FilterType>('All')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedVentureId, setSelectedVentureId] = useState<string | null>(null)

  const activeVenturesCount = ventures.filter((v) => v.status === 'active').length
  const shippedVenturesCount = ventures.filter((v) => v.status === 'shipped').length

  const filteredVentures = useMemo(() => {
    let list = [...ventures]
    if (filter === 'Mine') list = list.filter((v) => v.ownerId === user?.id)
    else if (filter === 'Active') list = list.filter((v) => v.status === 'active')
    else if (filter === 'Shipped') list = list.filter((v) => v.status === 'shipped')
    else if (filter === 'Paused') list = list.filter((v) => v.status === 'paused')
    return list
  }, [ventures, filter, user?.id])

  const selectedVenture = ventures.find(v => v.id === selectedVentureId)

  // Create Form State
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [kpiTarget, setKpiTarget] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [milestonesInput, setMilestonesInput] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !kpiTarget.trim()) return
    setIsSubmitting(true)
    const tags = tagsInput.split(',').map(s => s.trim()).filter(Boolean)
    const milestones = milestonesInput.split('\n').map(s => s.trim()).filter(Boolean)
    
    await createVenture({
      title,
      description,
      kpiTarget,
      tags,
      milestones
    })
    
    setTitle('')
    setDescription('')
    setKpiTarget('')
    setTagsInput('')
    setMilestonesInput('')
    setIsSubmitting(false)
    setShowCreateModal(false)
  }

  // Update KPI State
  const [kpiEditValue, setKpiEditValue] = useState('')

  return (
    <div className="relative">
      <div className="flex items-start justify-between mb-6">
        <PageHeader
          title="Ventures"
          subtitle="Personal initiatives trainees and team members own end-to-end, with their own KPIs, targets, and milestones."
        />
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-gray-900 dark:text-white rounded-full gradient-btn shrink-0"
        >
          <Plus className="w-4 h-4" />
          New venture
        </button>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        {[
          { label: 'Total', value: ventures.length, icon: Sparkles },
          { label: 'Active', value: activeVenturesCount, icon: Rocket },
          { label: 'Shipped', value: shippedVenturesCount, icon: Flag },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#161b22] rounded-full border border-gray-200 dark:border-gray-700 text-sm shadow-sm"
          >
            <Icon className="w-4 h-4 text-teal-500" />
            <span className="text-gray-500">{label}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-sm rounded-full border transition-all duration-200 ${
              filter === f
                ? 'border-teal-400 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 font-semibold shadow-sm'
                : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filteredVentures.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-[#161b22]/50 p-16 text-center backdrop-blur-sm">
          <div className="w-20 h-20 bg-teal-50 dark:bg-teal-900/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Sparkles className="h-10 w-10 text-teal-500" />
          </div>
          <h3 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-2">No ventures found</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
            {filter === 'All' 
              ? "Start your first internal venture. Pitch an idea, set a target, and ship it."
              : `No ventures match the "${filter}" filter.`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVentures.map((v) => {
            const milestoneProgress = v.milestones.length > 0 
              ? Math.round((v.milestones.filter(m => m.done).length / v.milestones.length) * 100) 
              : 0

            return (
              <button
                key={v.id}
                type="button"
                onClick={() => { setSelectedVentureId(v.id); setKpiEditValue(v.kpiCurrent); }}
                className="group relative flex flex-col items-start p-6 text-left rounded-3xl bg-white dark:bg-[#161b22] border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-teal-300/50 dark:hover:border-teal-700/50 transition-all duration-300 overflow-hidden"
              >
                <div className={`absolute top-0 left-0 w-full h-1 ${
                  v.status === 'shipped' ? 'bg-emerald-500' :
                  v.status === 'paused' ? 'bg-amber-400' :
                  'bg-teal-500'
                }`} />
                
                <div className="flex justify-between w-full items-start mb-4">
                  <div className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${
                    v.status === 'shipped' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800/50' :
                    v.status === 'paused' ? 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800/50' :
                    'bg-teal-50 text-teal-600 border-teal-100 dark:bg-teal-900/20 dark:border-teal-800/50'
                  }`}>
                    {v.status}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium bg-gray-50 dark:bg-gray-900/50 px-2 py-1 rounded-md">
                    <User className="w-3 h-3" />
                    <span className="truncate max-w-[100px]">{v.ownerName || 'Unknown'}</span>
                  </div>
                </div>

                <h3 className="font-display font-bold text-xl text-gray-900 dark:text-white mb-2 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-1">{v.title}</h3>
                
                <div className="flex items-center gap-2 mb-4 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-800/50 px-3 py-1.5 rounded-lg w-full">
                  <Target className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                  <span className="truncate">Target: <span className="text-gray-700 dark:text-gray-300">{v.kpiTarget}</span></span>
                </div>

                <div className="w-full mt-auto">
                  <div className="flex justify-between text-xs mb-1.5 text-gray-500 font-medium">
                    <span>Milestones</span>
                    <span>{milestoneProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all duration-700 ease-out"
                      style={{ width: `${milestoneProgress}%` }}
                    />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      {selectedVenture && (
        <>
          <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40 transition-opacity" onClick={() => setSelectedVentureId(null)} />
          <aside className="fixed top-0 right-0 h-full w-full max-w-xl bg-white dark:bg-[#0d1117] border-l border-slate-200 dark:border-gray-800 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-start justify-between p-6 lg:p-8 border-b border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-[#161b22]">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border ${
                    selectedVenture.status === 'shipped' ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800/50' :
                    selectedVenture.status === 'paused' ? 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800/50' :
                    'bg-teal-50 text-teal-600 border-teal-100 dark:bg-teal-900/20 dark:border-teal-800/50'
                  }`}>
                    {selectedVenture.status}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">Owned by {selectedVenture.ownerName}</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl lg:text-3xl text-slate-900 dark:text-white leading-tight">{selectedVenture.title}</h2>
              </div>
              <button type="button" onClick={() => setSelectedVentureId(null)} className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-8">
              {selectedVenture.description && (
                <div className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
                  {selectedVenture.description}
                </div>
              )}

              {/* KPI Box */}
              <div className="p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30">
                <div className="flex items-center gap-2 mb-4">
                  <Target className="w-5 h-5 text-indigo-500" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">KPI Tracking</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Target</label>
                    <div className="font-medium text-slate-800 dark:text-slate-200">{selectedVenture.kpiTarget}</div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Current</label>
                    {user?.id === selectedVenture.ownerId ? (
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={kpiEditValue} 
                          onChange={e => setKpiEditValue(e.target.value)}
                          className="flex-1 px-3 py-1.5 text-sm bg-white dark:bg-black rounded-lg border border-slate-200 dark:border-slate-700"
                        />
                        <button 
                          onClick={() => updateVentureKpi(selectedVenture.id, kpiEditValue)}
                          disabled={kpiEditValue === selectedVenture.kpiCurrent}
                          className="px-3 py-1.5 text-xs font-bold bg-indigo-500 text-white rounded-lg disabled:opacity-50"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="font-medium text-slate-800 dark:text-slate-200">{selectedVenture.kpiCurrent || '—'}</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Milestones */}
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center justify-between">
                  Milestones
                  <span className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-500">
                    {selectedVenture.milestones.filter(m => m.done).length} / {selectedVenture.milestones.length}
                  </span>
                </h3>
                <div className="space-y-2">
                  {selectedVenture.milestones.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">No milestones defined.</p>
                  ) : (
                    selectedVenture.milestones.map((m) => (
                      <label key={m.id} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-[#161b22] hover:border-teal-200 dark:hover:border-teal-900 transition-colors cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={m.done}
                          onChange={(e) => toggleVentureMilestone(m.id, e.target.checked)}
                          disabled={user?.id !== selectedVenture.ownerId && !peopleRegistry.find(p => p.id === user?.id)?.role.includes('admin')}
                          className="mt-1 w-4 h-4 rounded text-teal-500 focus:ring-teal-500 border-slate-300 bg-slate-50 dark:bg-black disabled:opacity-50 cursor-pointer"
                        />
                        <span className={`text-sm flex-1 pt-0.5 transition-all ${m.done ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white'}`}>
                          {m.title}
                        </span>
                      </label>
                    ))
                  )}
                </div>
              </div>
            </div>
            
            {/* Owner Actions */}
            {(user?.id === selectedVenture.ownerId || peopleRegistry.find(p => p.id === user?.id)?.role === 'Super Admin') && (
              <div className="p-6 border-t border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-[#161b22] flex flex-wrap gap-3">
                {selectedVenture.status !== 'shipped' && (
                  <button 
                    onClick={() => updateVentureStatus(selectedVenture.id, 'shipped')}
                    className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
                  >
                    <Flag className="w-4 h-4" /> Ship Venture
                  </button>
                )}
                
                {selectedVenture.status === 'paused' ? (
                  <button 
                    onClick={() => updateVentureStatus(selectedVenture.id, 'active')}
                    className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 dark:bg-slate-100 hover:bg-black dark:hover:bg-white text-white dark:text-black text-sm font-semibold rounded-xl transition-colors"
                  >
                    <PlayCircle className="w-4 h-4" /> Resume
                  </button>
                ) : selectedVenture.status === 'active' ? (
                  <button 
                    onClick={() => updateVentureStatus(selectedVenture.id, 'paused')}
                    className="flex items-center gap-2 px-4 py-2.5 bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 text-amber-700 dark:text-amber-400 text-sm font-semibold rounded-xl transition-colors border border-amber-200/50 dark:border-amber-800/50"
                  >
                    <PauseCircle className="w-4 h-4" /> Pause
                  </button>
                ) : null}

                <div className="flex-1" />

                <button 
                  onClick={async () => {
                    if (confirm('Are you sure you want to delete this venture?')) {
                      await deleteVenture(selectedVenture.id)
                      setSelectedVentureId(null)
                    }
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium rounded-xl transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </aside>
        </>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => !isSubmitting && setShowCreateModal(false)} />
          <div className="relative bg-white dark:bg-[#0d1117] w-full max-w-xl rounded-3xl shadow-2xl border border-slate-100 dark:border-gray-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-[#161b22]">
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">Start a new Venture</h2>
              <p className="text-sm text-slate-500 mt-1">Pitch your initiative. You will be the owner.</p>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Venture Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required 
                  placeholder="e.g. Next-gen Onboarding Flow"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Pitch / Description</label>
                <textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 resize-none"
                  placeholder="What is the goal? Why does it matter?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Primary KPI Target</label>
                <input 
                  type="text" 
                  value={kpiTarget}
                  onChange={e => setKpiTarget(e.target.value)}
                  required 
                  placeholder="e.g. 100 pilot users, 50% faster loads"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Tags (comma-separated)</label>
                  <input 
                    type="text" 
                    value={tagsInput}
                    onChange={e => setTagsInput(e.target.value)}
                    placeholder="marketing, research"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Initial Milestones (one per line)</label>
                  <textarea 
                    value={milestonesInput}
                    onChange={e => setMilestonesInput(e.target.value)}
                    rows={4}
                    placeholder="Phase 1 design&#10;Internal review&#10;Public launch"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 resize-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(false)}
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || !title.trim() || !kpiTarget.trim()}
                  className="px-6 py-2.5 text-sm font-bold text-gray-900 rounded-xl gradient-btn disabled:opacity-50 shadow-md flex items-center gap-2"
                >
                  {isSubmitting ? 'Creating...' : (
                    <>
                      <Rocket className="w-4 h-4" /> Start Venture
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
