import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { PageHeader } from '../../components/common/PageHeader'
import { SAMPLE_STUDENTS } from '../../data/workspaceData'

export function StudentManagementPage() {
  const [students, setStudents] = useState(SAMPLE_STUDENTS)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students.filter((s) => {
      if (statusFilter !== 'All' && s.status !== statusFilter) return false
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.email.toLowerCase().includes(q) &&
        !s.department.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [students, query, statusFilter])

  function cycleStatus(id) {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        const next =
          s.status === 'Active'
            ? 'Suspended'
            : s.status === 'Pending'
              ? 'Active'
              : 'Active'
        return { ...s, status: next }
      }),
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Admin Directory · Sample Data"
        title="Student Management"
        description="Search enrolled student accounts, filter verification status, and manage access."
      />

      <Card variant="secondary" className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students by name, email, or department..."
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', 'Active', 'Pending', 'Suspended'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === st
                    ? 'border-[#8B7CF6]/45 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                    : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-400/12 bg-[#141C2B] text-[#76839B]">
                <th className="px-5 py-3.5 font-medium">Student</th>
                <th className="px-5 py-3.5 font-medium">ID</th>
                <th className="px-5 py-3.5 font-medium">Department</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {filtered.map((student) => (
                <tr key={student.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-[#F1F3F8]">{student.name}</div>
                    <div className="font-mono text-[11px] text-[#A3AEC2]">
                      {student.email}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-[#A3AEC2]">
                    {student.id}
                  </td>
                  <td className="px-5 py-3.5 text-[#A3AEC2]">
                    {student.department} · {student.year}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      tone={
                        student.status === 'Active'
                          ? 'cyan'
                          : student.status === 'Pending'
                            ? 'violet'
                            : 'pink'
                      }
                    >
                      {student.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => cycleStatus(student.id)}
                      className="cursor-pointer rounded-lg border border-slate-400/15 bg-[#141C2B] px-3 py-1.5 text-xs text-[#A3AEC2] hover:border-[#8B7CF6]/35 hover:text-[#F1F3F8]"
                    >
                      {student.status === 'Active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
