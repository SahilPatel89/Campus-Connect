import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pencil,
  Pin,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { useAuth } from '../../context/useAuth'
import { getUserDisplayInfo } from '../../lib/userDisplay'
import {
  ANNOUNCEMENT_CATEGORIES,
  createAnnouncement,
  deleteAnnouncement,
  updateAnnouncement,
  validateAnnouncementInput,
} from '../../lib/announcementsApi'
import { useAnnouncements } from '../../lib/useAnnouncements'

export function AnnouncementsManagementPage() {
  const { user, profile, isAdmin } = useAuth()
  const { fullName } = getUserDisplayInfo({
    user,
    profile,
    fallbackName: 'Campus Admin',
  })

  const {
    announcements: items,
    setAnnouncements: setItems,
    loading,
    errorMessage,
    setErrorMessage,
    refresh: loadAnnouncements,
  } = useAnnouncements({ userId: user?.id, includeUnpublished: true })
  const [successMessage, setSuccessMessage] = useState('')

  // Create form state
  const [title, setTitle] = useState('')
  const [department, setDepartment] = useState('Office of Academic Affairs')
  const [category, setCategory] = useState('Academic')
  const [summary, setSummary] = useState('')
  const [content, setContent] = useState('')
  const [isPinned, setIsPinned] = useState(true)
  const [publishing, setPublishing] = useState(false)

  // Inline edit state
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({
    title: '',
    department: '',
    category: 'Academic',
    summary: '',
    content: '',
    isPinned: false,
  })
  const [busyId, setBusyId] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  async function handlePublish(e) {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const validationError = validateAnnouncementInput({
      title,
      summary,
      department,
      category,
    })
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    setPublishing(true)
    try {
      const { data, error } = await createAnnouncement({
        title,
        summary,
        content,
        department,
        category,
        isPinned,
        createdBy: user?.id,
        authorFallbackName: fullName,
      })

      if (error) {
        setErrorMessage(error.message || 'Unable to publish announcement.')
        return
      }

      setItems((prev) => [data, ...prev])
      setTitle('')
      setSummary('')
      setContent('')
      setSuccessMessage('Announcement published to Supabase.')
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unexpected error while publishing announcement.',
      )
    } finally {
      setPublishing(false)
    }
  }

  function startEditing(item) {
    setConfirmDeleteId(null)
    setErrorMessage('')
    setSuccessMessage('')
    setEditingId(item.id)
    setEditForm({
      title: item.title ?? '',
      department: item.department ?? '',
      category: item.category ?? 'Academic',
      summary: item.summary ?? '',
      content: item.content ?? '',
      isPinned: Boolean(item.is_pinned),
    })
  }

  function cancelEditing() {
    setEditingId(null)
  }

  async function handleSaveEdit(e, id) {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const validationError = validateAnnouncementInput({
      title: editForm.title,
      summary: editForm.summary,
      department: editForm.department,
      category: editForm.category,
    })
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    setBusyId(id)
    try {
      const { data, error } = await updateAnnouncement(
        id,
        {
          title: editForm.title,
          summary: editForm.summary,
          content: editForm.content.trim() || editForm.summary.trim(),
          department: editForm.department,
          category: editForm.category,
          isPinned: editForm.isPinned,
        },
        fullName,
      )

      if (error) {
        setErrorMessage(error.message || 'Unable to update announcement.')
        return
      }

      setItems((prev) => prev.map((a) => (a.id === id ? data : a)))
      setEditingId(null)
      setSuccessMessage('Announcement updated.')
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unexpected error while updating announcement.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function togglePin(item) {
    setErrorMessage('')
    setSuccessMessage('')
    setBusyId(item.id)
    try {
      const { data, error } = await updateAnnouncement(
        item.id,
        { isPinned: !item.is_pinned },
        fullName,
      )
      if (error) {
        setErrorMessage(error.message || 'Unable to update pin state.')
        return
      }
      setItems((prev) => prev.map((a) => (a.id === item.id ? data : a)))
      setSuccessMessage(
        data.is_pinned ? 'Announcement pinned.' : 'Announcement unpinned.',
      )
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unexpected error while updating pin state.',
      )
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(id) {
    setErrorMessage('')
    setSuccessMessage('')
    setBusyId(id)
    try {
      const { error } = await deleteAnnouncement(id)
      if (error) {
        setErrorMessage(error.message || 'Unable to delete announcement.')
        return
      }
      setItems((prev) => prev.filter((a) => a.id !== id))
      setConfirmDeleteId(null)
      if (editingId === id) {
        setEditingId(null)
      }
      setSuccessMessage('Announcement deleted.')
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unexpected error while deleting announcement.',
      )
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Official Broadcasts · Supabase"
        title="Announcements Management"
        description="Draft official circulars, pin urgent notices, and manage department broadcasts."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={loadAnnouncements}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      <Card variant="glass" className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#F1F3F8]">
            Publish New Announcement
          </h2>
          {!isAdmin && (
            <Badge tone="pink">Admin role required by RLS</Badge>
          )}
        </div>

        <form onSubmit={handlePublish} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Circular title..."
              required
              minLength={3}
              maxLength={200}
              disabled={publishing}
              className="rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60 sm:col-span-2"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={publishing}
              aria-label="Announcement category"
              className="rounded-xl border border-slate-400/18 bg-[#101522] px-3 py-2 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
            >
              {ANNOUNCEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Issuing department"
            required
            disabled={publishing}
            className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
          />
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Announcement summary..."
            required
            disabled={publishing}
            className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
          />
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Full circular content (optional — defaults to summary if left blank)..."
            disabled={publishing}
            className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#A3AEC2]">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                disabled={publishing}
                className="h-4 w-4 rounded border-slate-400/30 bg-[#101522] accent-[#8B7CF6]"
              />
              Pin to top of announcements
            </label>
            <Button type="submit" variant="primary" size="sm" disabled={publishing}>
              <Plus className="h-3.5 w-3.5" />
              {publishing ? 'Publishing...' : 'Publish Circular'}
            </Button>
          </div>
        </form>
      </Card>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#F87171]/35 bg-[#F87171]/10 px-4 py-3 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-[#55B8C9]/35 bg-[#55B8C9]/10 px-4 py-3 text-xs text-[#A3AEC2]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#55B8C9]" />
          <span className="text-[#F1F3F8]">{successMessage}</span>
        </div>
      )}

      {loading ? (
        <Card className="flex items-center justify-center gap-2.5 p-10 text-sm text-[#A3AEC2]">
          <Loader2 className="h-4 w-4 animate-spin text-[#55B8C9]" />
          <span>Loading announcements...</span>
        </Card>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#A3AEC2]">
          No announcements found. Publish your first official circular above.
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isEditing = editingId === item.id
            const isBusy = busyId === item.id
            const hasExtendedContent =
              item.content && item.content.trim() !== item.summary.trim()

            if (isEditing) {
              return (
                <Card key={item.id} className="p-5">
                  <form
                    onSubmit={(e) => handleSaveEdit(e, item.id)}
                    className="space-y-3"
                  >
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        required
                        minLength={3}
                        maxLength={200}
                        disabled={isBusy}
                        className="rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none sm:col-span-2"
                      />
                      <select
                        value={editForm.category}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            category: e.target.value,
                          }))
                        }
                        disabled={isBusy}
                        className="rounded-xl border border-slate-400/18 bg-[#101522] px-3 py-2 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none"
                      >
                        {ANNOUNCEMENT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={editForm.department}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          department: e.target.value,
                        }))
                      }
                      required
                      disabled={isBusy}
                      className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={editForm.summary}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          summary: e.target.value,
                        }))
                      }
                      required
                      disabled={isBusy}
                      className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      value={editForm.content}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      placeholder="Full circular content..."
                      disabled={isBusy}
                      className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#A3AEC2]">
                        <input
                          type="checkbox"
                          checked={editForm.isPinned}
                          onChange={(e) =>
                            setEditForm((prev) => ({
                              ...prev,
                              isPinned: e.target.checked,
                            }))
                          }
                          disabled={isBusy}
                          className="h-4 w-4 rounded border-slate-400/30 bg-[#101522] accent-[#8B7CF6]"
                        />
                        Pinned
                      </label>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={cancelEditing}
                          disabled={isBusy}
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          disabled={isBusy}
                        >
                          <Save className="h-3.5 w-3.5" />
                          {isBusy ? 'Saving...' : 'Save'}
                        </Button>
                      </div>
                    </div>
                  </form>
                </Card>
              )
            }

            return (
              <Card
                key={item.id}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="violet">{item.category}</Badge>
                    {item.is_pinned && <Badge tone="pink">Pinned</Badge>}
                    <span className="font-mono text-[11px] text-[#76839B]">
                      {item.department} · {item.formattedDate} · By {item.authorName}
                    </span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-[#F1F3F8]">
                    {item.title}
                  </div>
                  <p className="mt-1 text-xs text-[#A3AEC2]">{item.summary}</p>
                  {hasExtendedContent && (
                    <p className="mt-2 whitespace-pre-line text-xs text-[#CBD5E1]">
                      {item.content}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => togglePin(item)}
                    disabled={isBusy}
                  >
                    <Pin className="h-3.5 w-3.5 text-[#D28BB9]" />
                    {item.is_pinned ? 'Unpin' : 'Pin'}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => startEditing(item)}
                    disabled={isBusy}
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#55B8C9]" />
                    Edit
                  </Button>
                  {confirmDeleteId === item.id ? (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={isBusy}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
                        disabled={isBusy}
                        className="border-[#F87171]/40 text-[#FCA5A5] hover:bg-[#F87171]/15"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {isBusy ? 'Deleting...' : 'Confirm'}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmDeleteId(item.id)}
                      disabled={isBusy}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#FCA5A5]" />
                      Delete
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
