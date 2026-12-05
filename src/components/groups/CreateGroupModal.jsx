import { useState } from 'react'
import { AlertCircle, Globe, ImagePlus, Lock, X } from 'lucide-react'
import { GROUP_CATEGORIES, GROUP_COVER_PRESETS } from '../../data/groupsData'
import { validateGroupInput } from '../../lib/groupsApi'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'

/**
 * Modal dialog to create a new Campus Group via Supabase `create_group` RPC.
 */
export function CreateGroupModal({
  open,
  submitting = false,
  onClose,
  onCreate,
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Study Pods')
  const [visibility, setVisibility] = useState('public')
  const [imageUrl, setImageUrl] = useState('')
  const [selectedPresetId, setSelectedPresetId] = useState(
    GROUP_COVER_PRESETS[0].id,
  )
  const [errorMessage, setErrorMessage] = useState('')

  if (!open) return null

  const activePreset =
    GROUP_COVER_PRESETS.find((p) => p.id === selectedPresetId) ??
    GROUP_COVER_PRESETS[0]

  function handleFilePreview(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const previewUrl = URL.createObjectURL(file)
    setImageUrl(previewUrl)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')

    const validationError = validateGroupInput({
      name,
      description,
      category,
      visibility,
      imageUrl,
    })
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    const result = await onCreate({
      name,
      description,
      category,
      visibility,
      imageUrl,
      coverGradient: activePreset.gradient,
    })

    if (result?.error) {
      setErrorMessage(
        result.error.message || 'Unable to create group. Please try again.',
      )
      return
    }

    setName('')
    setDescription('')
    setCategory('Study Pods')
    setVisibility('public')
    setImageUrl('')
    setSelectedPresetId(GROUP_COVER_PRESETS[0].id)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B14]/75 p-4 backdrop-blur-sm">
      <Card className="max-h-[90vh] w-full max-w-lg overflow-y-auto border-slate-400/20 bg-[#141C2B] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-400/12 pb-4">
          <div>
            <Badge tone="violet" className="mb-2">
              New Group · Supabase
            </Badge>
            <h2 className="font-display text-xl font-bold text-[#F1F3F8]">
              Create a Campus Group
            </h2>
            <p className="mt-1 text-xs text-[#A3AEC2]">
              You will be assigned as the initial group administrator.
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-[#A3AEC2] hover:bg-white/[0.05] hover:text-[#F1F3F8] disabled:opacity-60"
            aria-label="Close create group modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Group Name */}
          <div>
            <label
              htmlFor="group-name"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              Group Name
            </label>
            <input
              id="group-name"
              type="text"
              required
              minLength={3}
              maxLength={80}
              disabled={submitting}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., CS402 Distributed Labs Pod"
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="group-desc"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              Description
            </label>
            <textarea
              id="group-desc"
              rows={3}
              required
              maxLength={1000}
              disabled={submitting}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will members collaborate on in this group?"
              className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* Category + Visibility */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="group-category"
                className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
              >
                Category
              </label>
              <select
                id="group-category"
                disabled={submitting}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3 py-2.5 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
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
                      disabled={submitting}
                      onClick={() => setVisibility(opt.id)}
                      className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                        visibility === opt.id
                          ? 'border-[#8B7CF6]/50 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                          : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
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

          {/* Group Cover Image / Aurora Preset */}
          <div className="space-y-2.5 rounded-xl border border-slate-400/12 bg-[#101522] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#A3AEC2]">
                Group Cover Image
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#55B8C9] hover:underline">
                <ImagePlus className="h-3.5 w-3.5" />
                Local image preview
                <input
                  type="file"
                  accept="image/*"
                  disabled={submitting}
                  onChange={handleFilePreview}
                  className="hidden"
                />
              </label>
            </div>

            <input
              type="url"
              disabled={submitting}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Optional https:// image URL (or select an Aurora banner below)"
              className="w-full rounded-lg border border-slate-400/15 bg-[#141C2B] px-3 py-2 text-xs text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
            />

            <div className="grid grid-cols-3 gap-2">
              {GROUP_COVER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setSelectedPresetId(preset.id)
                    setImageUrl('')
                  }}
                  className={`cursor-pointer overflow-hidden rounded-lg border text-left transition-all disabled:opacity-60 ${
                    selectedPresetId === preset.id && !imageUrl
                      ? 'border-[#8B7CF6] ring-1 ring-[#8B7CF6]/50'
                      : 'border-slate-400/15 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div
                    className="h-8 w-full"
                    style={{ background: preset.gradient }}
                  />
                  <div className="bg-[#141C2B] px-2 py-1 text-[10px] text-[#A3AEC2]">
                    {preset.label}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 px-3.5 py-2.5 text-xs text-[#FCA5A5]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-400/12 pt-4">
            <Button
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Group'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
