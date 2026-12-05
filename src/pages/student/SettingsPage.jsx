import { useState } from 'react'
import { Check } from 'lucide-react'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { PageHeader } from '../../components/common/PageHeader'

export function SettingsPage() {
  const [emailDigest, setEmailDigest] = useState(true)
  const [eventReminders, setEventReminders] = useState(true)
  const [publicProfile, setPublicProfile] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  function handleSave() {
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2500)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Preferences · Local Preview"
        title="Settings"
        description="Configure notification channels, privacy visibility, and theme inspection."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
            Notification &amp; Privacy Controls
          </h2>
          <div className="mt-4 space-y-4">
            {[
              {
                label: 'Daily Announcement Digest',
                desc: 'Receive pinned academic circulars in a single morning summary.',
                checked: emailDigest,
                toggle: () => setEmailDigest((p) => !p),
              },
              {
                label: 'Event RSVP Reminders',
                desc: 'Notify 30 minutes before registered workshops and colloquiums.',
                checked: eventReminders,
                toggle: () => setEventReminders((p) => !p),
              },
              {
                label: 'Show Joined Clubs on Public Profile',
                desc: 'Allow peers in your department to view your club badges.',
                checked: publicProfile,
                toggle: () => setPublicProfile((p) => !p),
              },
            ].map((pref) => (
              <div
                key={pref.label}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-400/12 bg-[#141C2B] p-4"
              >
                <div>
                  <div className="text-sm font-medium text-[#F1F3F8]">
                    {pref.label}
                  </div>
                  <div className="mt-0.5 text-xs text-[#A3AEC2]">
                    {pref.desc}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pref.checked}
                  onClick={pref.toggle}
                  className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors ${
                    pref.checked
                      ? 'border-[#8B7CF6] bg-[#8B7CF6]'
                      : 'border-slate-400/25 bg-[#101522]'
                  }`}
                >
                  <span
                    className={`block h-4.5 w-4.5 rounded-full bg-[#F1F3F8] transition-transform ${
                      pref.checked ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs text-[#55B8C9]">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" /> Preferences updated locally
                </span>
              ) : (
                'Preview state only (not persisted to database)'
              )}
            </span>
            <Button variant="primary" size="sm" onClick={handleSave}>
              Save Preferences
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
              Interface &amp; Backend Status
            </h2>
            <Badge tone="violet">Midnight Aurora</Badge>
          </div>
          <div className="mt-4 space-y-3 text-xs text-[#A3AEC2]">
            <div className="rounded-xl border border-slate-400/12 bg-[#141C2B] p-4">
              <div className="font-medium text-[#F1F3F8]">Active Design Theme</div>
              <p className="mt-1">
                Midnight Navy (<code className="font-mono text-[#F1F3F8]">#101522</code>), Slate Cards (<code className="font-mono text-[#F1F3F8]">#1B2433</code>), Soft Violet (<code className="font-mono text-[#F1F3F8]">#8B7CF6</code>), and Muted Cyan (<code className="font-mono text-[#F1F3F8]">#55B8C9</code>).
              </p>
            </div>
            <div className="rounded-xl border border-slate-400/12 bg-[#141C2B] p-4">
              <div className="font-medium text-[#F1F3F8]">Supabase Connection</div>
              <p className="mt-1">
                Status: <span className="font-mono text-[#55B8C9]">Disconnected (Mock Preview)</span>.
                Environment variables will be wired in the backend integration phase.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
