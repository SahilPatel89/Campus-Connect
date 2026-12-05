import { useMemo, useState } from 'react'
import { BookOpen, Eye, Search, X } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_RESOURCES } from '../../data/workspaceData'

const DEPARTMENTS = ['All', 'Computer Science', 'Electronics', 'Mathematics', 'Mechanical']

export function StudyResourcesPage() {
  const [query, setQuery] = useState('')
  const [dept, setDept] = useState('All')
  const [previewItem, setPreviewItem] = useState(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return INITIAL_RESOURCES.filter((res) => {
      if (dept !== 'All' && res.department !== dept) return false
      if (
        q &&
        !res.title.toLowerCase().includes(q) &&
        !res.author.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [query, dept])

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Academic Vault · Preview"
        title="Study Resources"
        description="Access department lecture notes, past exam archives, and lab manuals."
      />

      <Card variant="secondary" className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, notes, or authors..."
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDept(d)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  dept === d
                    ? 'border-[#8B7CF6]/45 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                    : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((res) => (
          <Card key={res.id} className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone="violet">{res.type}</Badge>
                <Badge tone={res.status === 'Verified' ? 'cyan' : 'pink'}>
                  {res.status}
                </Badge>
              </div>
              <h2 className="mt-3.5 font-display text-base font-semibold text-[#F1F3F8]">
                {res.title}
              </h2>
              <div className="mt-1.5 font-mono text-xs text-[#A3AEC2]">
                {res.department} · {res.semester} · {res.author}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-400/12 pt-3">
              <span className="font-mono text-[11px] text-[#76839B]">
                Updated {res.updated}
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPreviewItem(res)}
              >
                <Eye className="h-3.5 w-3.5 text-[#55B8C9]" />
                Preview Info
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B14]/75 p-4 backdrop-blur-sm">
          <Card variant="glass" className="w-full max-w-md p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B7CF6]/18 text-[#8B7CF6]">
                  <BookOpen className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#F1F3F8]">
                    {previewItem.title}
                  </h2>
                  <p className="text-xs text-[#A3AEC2]">{previewItem.author}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="cursor-pointer rounded-lg p-1 text-[#A3AEC2] hover:text-[#F1F3F8]"
                aria-label="Close resource preview"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-[#55B8C9]/25 bg-[#55B8C9]/10 p-3.5 text-xs leading-relaxed text-[#A3AEC2]">
              Placeholder state: file downloads will connect to Supabase Storage
              in the backend phase. Metadata and verification badges are sample
              data.
            </div>

            <div className="mt-5 flex justify-end">
              <Button
                variant="primary"
                size="sm"
                onClick={() => setPreviewItem(null)}
              >
                Done
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
