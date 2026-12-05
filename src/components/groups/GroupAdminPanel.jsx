import { useState } from 'react'
import { Check, Globe, Lock, ShieldCheck } from 'lucide-react'
import { GROUP_CATEGORIES } from '../../data/groupsData'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'

/**
 * Group administration & info panel.
 * Allows group admins to update group metadata and documents RLS enforcement.
 */
export function GroupAdminPanel({ group, isAdmin, onUpdateGroup }) {
  const [name, setName] = useState(group.name)
  const [description, setDescription] = useState(group.description)
  const [category, setCategory] = useState(group.category)
  const [visibility, setVisibility] = useState(group.visibility)
  const [imageUrl, setImageUrl] = useState(group.imageUrl || '')
  const [saved, setSaved] = useState(false)

  function handleSave(e) {
    e.preventDefault()
    if (!isAdmin || !name.trim()) return

    onUpdateGroup({
      name: name.trim(),
      description: description.trim(),
      category,
      visibility,
      imageUrl: imageUrl.trim(),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="p-6 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-400/12 pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Group Details &amp; Visibility
            </h2>
            <p className="mt-0.5 text-xs text-[#A3AEC2]">
              {isAdmin
                ? 'Update group metadata in local preview state.'
                : 'Read-only view — only group administrators can modify group settings.'}
            </p>
          </div>
          <Badge tone={isAdmin ? 'violet' : 'neutral'}>
            {isAdmin ? 'Admin Editable' : 'Read Only'}
          </Badge>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3AEC2]">
              Group Name
            </label>
            <input
              type="text"
              disabled={!isAdmin}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] disabled:opacity-60 focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3AEC2]">
              Description
            </label>
            <textarea
              rows={3}
              disabled={!isAdmin}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] disabled:opacity-60 focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#A3AEC2]">
                Category
              </label>
              <select
                disabled={!isAdmin}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3 py-2.5 text-sm text-[#F1F3F8] disabled:opacity-60 focus:border-[#8B7CF6] focus:outline-none"
              >
                {GROUP_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#A3AEC2]">
                Visibility
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'public', label: 'Public', icon: Globe },
                  { id: 'private', label: 'Private', icon: Lock },
                ].map((opt) => {
                  const Icon = opt.icon
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => setVisibility(opt.id)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-60 ${
                        visibility === opt.id
                          ? 'border-[#8B7CF6]/50 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                          : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#A3AEC2]">
              Cover Image URL (optional)
            </label>
            <input
              type="url"
              disabled={!isAdmin}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] disabled:opacity-60 focus:border-[#8B7CF6] focus:outline-none"
            />
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-[#55B8C9]">
                {saved && (
                  <span className="inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> Group details updated
                  </span>
                )}
              </span>
              <Button type="submit" variant="primary" size="sm">
                Save Changes
              </Button>
            </div>
          )}
        </form>
      </Card>

      <Card variant="secondary" className="p-6 lg:col-span-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-[#55B8C9]" />
          <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
            Backend Security Plan
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#A3AEC2]">
          When Supabase is connected, frontend checks are supplemented by
          Postgres Row-Level Security policies defined in the canonical schema{' '}
          <code className="rounded bg-[#101522] px-1.5 py-0.5 font-mono text-[#F1F3F8]">
            supabase/campus_connect_schema.sql
          </code>
          :
        </p>

        <ul className="mt-4 space-y-2.5 text-xs text-[#A3AEC2]">
          <li className="rounded-xl border border-slate-400/12 bg-[#101522] p-3">
            <span className="font-mono text-[#8B7CF6]">groups</span> — Public
            groups readable by authenticated users; private groups and updates
            restricted via <code className="font-mono">is_group_member</code> /{' '}
            <code className="font-mono">is_group_admin</code>.
          </li>
          <li className="rounded-xl border border-slate-400/12 bg-[#101522] p-3">
            <span className="font-mono text-[#55B8C9]">group_members</span> —
            Only group admins can promote, demote, or remove other members.
          </li>
          <li className="rounded-xl border border-slate-400/12 bg-[#101522] p-3">
            <span className="font-mono text-[#D28BB9]">messages</span> — Only
            verified members can query, insert, or receive Supabase Realtime
            events. Client uses public anon key only.
          </li>
        </ul>
      </Card>
    </div>
  )
}
