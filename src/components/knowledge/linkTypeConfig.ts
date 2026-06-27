import { Video, Mic, FileText } from 'lucide-react'
import type { KnowledgeLinkType } from '../../data/adminContent'

export const linkTypeConfig: Record<KnowledgeLinkType, { icon: typeof Video; label: string; color: string }> = {
  youtube: { icon: Video, label: 'YouTube', color: '#EF4444' },
  ted: { icon: Mic, label: 'TED Talk', color: '#E11D48' },
  article: { icon: FileText, label: 'Article', color: '#3B82F6' },
}
