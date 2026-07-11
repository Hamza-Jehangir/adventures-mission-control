import { useState, type FormEvent } from 'react'
import { Plus, FolderKanban, Trash2 } from 'lucide-react'
import { PageHeader } from '../components/TopBar'
import { useAppData } from '../context/AppDataContext'
import { PROJECT_DEPARTMENTS, type ProjectDepartment } from '../data/adminContent'
import { taskStatusLabel } from '../data/projects'

export function AdminProjectsPage() {
  const { adminProjects, adminAllTasks, createAdminProject, deleteAdminProject } = useAppData()
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [departments, setDepartments] = useState<ProjectDepartment[]>([])
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)

  function toggleDept(dept: ProjectDepartment) {
    setDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept],
    )
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    createAdminProject(title.trim(), description.trim(), departments)
    setTitle('')
    setDescription('')
    setDepartments([])
    setShowForm(false)
  }

  const deptColors: Record<ProjectDepartment, string> = {
    'Tech Pod': '#6366F1',
    'BD Pod': '#3B82F6',
    'Ops Pod': '#F97316',
    'Social Pod': '#EC4899',
    'Finance Pod': '#10B981',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <PageHeader title="Projects" subtitle="Create project templates with pod assignments." />
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-gray-900 rounded-full gradient-btn shrink-0"
        >
          <Plus className="w-4 h-4" />
          New project
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="dashboard-card p-6 space-y-4" data-accent="teal">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">Project template</h3>
          <div>
            <label className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
              Project title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mission Control v2"
              required
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this project aims to achieve..."
              rows={3}
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-400/50 resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400 uppercase mb-3">
              Departments working on project
            </label>
            <div className="flex flex-wrap gap-2">
              {PROJECT_DEPARTMENTS.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => toggleDept(dept)}
                  className={`px-3.5 py-2 text-sm font-medium rounded-full border-2 transition-all ${
                    departments.includes(dept) ? 'text-white shadow-sm' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={
                    departments.includes(dept)
                      ? { backgroundColor: deptColors[dept], borderColor: deptColors[dept] }
                      : { borderColor: deptColors[dept], color: deptColors[dept], backgroundColor: `${deptColors[dept]}18` }
                  }
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="px-6 py-3 text-sm font-bold text-slate-900 rounded-xl gradient-btn">
            Save project template
          </button>
        </form>
      )}

      {adminProjects.length === 0 ? (
        <div className="dashboard-card p-12 text-center">
          <FolderKanban className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">No projects yet. Create your first template above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adminProjects.map((project) => {
            const isActive = activeProjectId === project.id
            // Filter tasks that explicitly match this project's title.
            // Note: optimistic tasks built while adminProjects was still loading
            // may have fallen back to 'General' — those will appear under 'General'
            // until the DB row is confirmed and the real project title is resolved.
            const projectTasks = adminAllTasks.filter(
              (t) => t.project === project.title,
            )
            return (
              <div 
                key={project.id} 
                className={`dashboard-card p-6 cursor-pointer transition-all ${isActive ? 'ring-2 ring-teal-500' : 'hover:shadow-lg'}`}
                onClick={() => setActiveProjectId(isActive ? null : project.id)}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{project.title}</h3>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); deleteAdminProject(project.id); }}
                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    aria-label="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {project.description && (
                  <p className="text-sm text-slate-500 mb-4 leading-relaxed">{project.description}</p>
                )}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.departments.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">No pods assigned</span>
                  ) : (
                    project.departments.map((dept) => (
                      <span
                        key={dept}
                        className="px-2.5 py-1 text-xs font-semibold rounded-full text-white"
                        style={{ backgroundColor: deptColors[dept] }}
                      >
                        {dept}
                      </span>
                    ))
                  )}
                </div>

                {isActive && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800" onClick={e => e.stopPropagation()}>
                    <h4 className="text-xs font-bold tracking-widest text-slate-400 uppercase mb-3">Sub-Tasks ({projectTasks.length})</h4>
                    {projectTasks.length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No tasks linked to this project yet.</p>
                    ) : (
                      <ul className="space-y-2">
                        {projectTasks.map(task => (
                          <li key={task.id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                            <div className="min-w-0 pr-3">
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{task.title}</p>
                              <p className="text-xs text-slate-500 truncate">{task.assignee}</p>
                            </div>
                            <span className="shrink-0 px-2.5 py-1 text-[10px] font-bold tracking-wide uppercase rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {taskStatusLabel(task.status)}
                            </span>
                          </li>
                        ))}
                      </ul>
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
