import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Loader2, Radio, Send } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Card } from '../common/Card'

/**
 * Real-time group chat panel backed by Supabase `messages` and Realtime.
 */
export function GroupChatPanel({
  group,
  messages,
  currentUserId,
  isMember,
  isPrivate = false,
  loading = false,
  sending = false,
  joinPending = false,
  errorMessage = '',
  realtimeStatus = 'IDLE',
  onJoin,
  onSendMessage,
}) {
  const [draft, setDraft] = useState('')
  const bottomRef = useRef(null)

  const adminIds = new Set(
    group.members.filter((m) => m.role === 'admin').map((m) => m.userId),
  )

  useEffect(() => {
    if (messages.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!draft.trim() || sending) return
    const result = await onSendMessage(draft)
    if (!result?.error) {
      setDraft('')
    }
  }

  const realtimeLabel = !isMember
    ? 'Group membership required to read or send messages'
    : realtimeStatus === 'SUBSCRIBED'
      ? 'Supabase Realtime connected'
      : realtimeStatus === 'CHANNEL_ERROR' || realtimeStatus === 'TIMED_OUT'
        ? 'Realtime reconnecting...'
        : 'Connecting to Supabase Realtime...'

  return (
    <Card className="flex flex-col overflow-hidden">
      {/* Connection & Message Count Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-400/12 bg-[#141C2B] px-5 py-3">
        <div className="flex items-center gap-2 text-xs text-[#A3AEC2]">
          <Radio
            className={`h-3.5 w-3.5 ${
              isMember && realtimeStatus === 'SUBSCRIBED'
                ? 'text-[#55B8C9]'
                : 'text-[#76839B]'
            }`}
          />
          <span>{realtimeLabel}</span>
        </div>
        <Badge tone="neutral">
          {messages.length} message{messages.length === 1 ? '' : 's'}
        </Badge>
      </div>

      {/* Message History */}
      <div className="max-h-[430px] min-h-[300px] space-y-4 overflow-y-auto p-5">
        {!isMember ? (
          <div className="py-12 text-center text-sm text-[#A3AEC2]">
            {isPrivate
              ? 'This is a private group. Only approved members can view messages.'
              : 'Join this public group to view and participate in group messages.'}
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-[#A3AEC2]">
            <Loader2 className="h-4 w-4 animate-spin text-[#55B8C9]" />
            <span>Loading messages...</span>
          </div>
        ) : messages.length > 0 ? (
          <>
            {messages.map((msg) => {
              const isMine = msg.senderId === currentUserId
              const senderIsAdmin = adminIds.has(msg.senderId)

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isMine ? 'flex-row-reverse' : ''}`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#8B7CF6]/30 bg-[#141C2B] font-mono text-[11px] font-semibold text-[#BEB5FA]">
                    {msg.senderInitials}
                  </span>

                  <div
                    className={`max-w-[82%] space-y-1 sm:max-w-[70%] ${
                      isMine ? 'items-end text-right' : ''
                    }`}
                  >
                    <div
                      className={`flex flex-wrap items-center gap-2 text-xs ${
                        isMine ? 'justify-end' : ''
                      }`}
                    >
                      <span className="font-medium text-[#F1F3F8]">
                        {msg.senderName}
                      </span>
                      {senderIsAdmin && <Badge tone="violet">Admin</Badge>}
                      <span className="font-mono text-[10px] text-[#76839B]">
                        {msg.timestamp}
                      </span>
                    </div>

                    <div
                      className={`rounded-2xl border px-4 py-2.5 text-left text-sm leading-relaxed break-words ${
                        isMine
                          ? 'border-[#8B7CF6]/35 bg-[#8B7CF6]/16 text-[#F1F3F8]'
                          : 'border-slate-400/14 bg-[#141C2B] text-[#F1F3F8]'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </>
        ) : (
          <div className="py-12 text-center text-sm text-[#A3AEC2]">
            No messages in this group yet. Start the conversation below.
          </div>
        )}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-t border-[#F87171]/30 bg-[#F87171]/10 px-5 py-2.5 text-xs text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Composer or Membership Gate */}
      <div className="border-t border-slate-400/12 bg-[#141C2B] p-4">
        {isMember ? (
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              maxLength={4000}
              disabled={sending}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${group.name}...`}
              className="min-w-0 flex-1 rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={sending || !draft.trim()}
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">
                {sending ? 'Sending...' : 'Send'}
              </span>
            </Button>
          </form>
        ) : (
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <span className="text-xs text-[#A3AEC2]">
              {isPrivate
                ? 'Only approved members can read or send messages in private groups.'
                : 'Join this group to send messages. Postgres RLS enforces group membership.'}
            </span>
            {!isPrivate && (
              <Button
                variant="primary"
                size="sm"
                disabled={joinPending}
                onClick={onJoin}
              >
                {joinPending ? 'Joining...' : 'Join Group to Chat'}
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
