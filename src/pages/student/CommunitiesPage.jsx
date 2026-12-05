import { useMemo, useState } from 'react'
import { Check, Search, Users } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_COMMUNITIES } from '../../data/workspaceData'

export function CommunitiesPage() {
  const [communities, setCommunities] = useState(INITIAL_COMMUNITIES)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return communities
    return communities.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q),
    )
  }, [communities, query])

  function toggleJoin(id) {
    setCommunities((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              joined: !c.joined,
              members: c.joined ? c.members - 1 : c.members + 1,
            }
          : c,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Student Clubs · Sample Directory"
        title="Communities"
        description="Explore verified student societies, labs, and special interest groups."
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search clubs or interests..."
          className="w-full rounded-xl border border-slate-400/18 bg-[#141C2B] py-2 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((club) => (
          <Card key={club.id} interactive className="flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge tone="cyan">{club.category}</Badge>
                <span className="font-mono text-[11px] text-[#76839B]">
                  {club.nextMeet}
                </span>
              </div>
              <h2 className="mt-4 font-display text-lg font-semibold text-[#F1F3F8]">
                {club.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A3AEC2]">
                {club.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-400/12 pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A3AEC2]">
                <Users className="h-3.5 w-3.5 text-[#8B7CF6]" />
                {club.members} members
              </span>
              <Button
                variant={club.joined ? 'cyan' : 'primary'}
                size="sm"
                onClick={() => toggleJoin(club.id)}
              >
                {club.joined ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Joined
                  </>
                ) : (
                  'Join Club'
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
