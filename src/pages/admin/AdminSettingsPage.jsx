import { useState } from 'react'
import { Check } from 'lucide-react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { PageHeader } from '../../components/common/PageHeader'

export function AdminSettingsPage() {
  const [requireEduDomain, setRequireEduDomain] = useState(true)
  const [autoApproveClubEvents, setAutoApproveClubEvents] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Governance · Local Preview"
        title="Admin Settings"
        description="Configure campus-wide registration policies and inspect backend integration readiness."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
            Campus Governance Policies
          </h2>
          <div className="mt-4 space-y-4">
            {[
              {
                label: 'Enforce University Domain (@university.edu)',
                desc: 'Restrict self-registration to verified institutional email domains.',
                checked: requireEduDomain,
                toggle: () => setRequireEduDomain((p) => !p),
              },
              {
                label: 'Auto-Approve Verified Club Events',
                desc: 'Bypass manual review queue for Tier-1 student organizations.',
                checked: autoApproveClubEvents,
                toggle: () => setAutoApproveClubEvents((p) => !p),
              },
            ].map((policy) => (
              <div
                key={policy.label}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-400/12 bg-[#141C2B] p-4"
              >
                <div>
                  <div className="text-sm font-medium text-[#F1F3F8]">
                    {policy.label}
                  </div>
                  <div className="mt-0.5 text-xs text-[#A3AEC2]">
                    {policy.desc}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={policy.checked}
                  onClick={policy.toggle}
                  className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                    policy.checked
                      ? 'border-[#8B7CF6] bg-[#8B7CF6]'
                      : 'border-slate-400/25 bg-[#101522]'
                  }`}
                >
                  <span
                    className={`block h-4.5 w-4.5 rounded-full bg-[#F1F3F8] transition-transform ${
                      policy.checked ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs text-[#55B8C9]">
              {saved ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Saved to preview state
                </span>
              ) : (
                'Local preview only'
              )}
            </span>
            <Button variant="primary" size="sm" onClick={handleSave}>
              Save Policies
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Supabase Integration Readiness
            </h2>
            <Badge tone="pink">Not Connected</Badge>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#A3AEC2]">
            <code className="rounded bg-[#141C2B] px-1.5 py-0.5 font-mono text-[#F1F3F8]">
              @supabase/supabase-js
            </code>{' '}
            is installed and stubbed in{' '}
            <code className="rounded bg-[#141C2B] px-1.5 py-0.5 font-mono text-[#F1F3F8]">
              src/lib/supabaseClient.js
            </code>
            . Row-Level Security policies, auth roles, and live Postgres queries
            can be attached when ready.
          </p>
        </Card>
      </div>
    </div>
  )
}
