import { useMemo, useState } from 'react'
import { Heart, MessageSquare, Send, Sparkles } from 'lucide-react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { useAuth } from '../../context/useAuth'
import { INITIAL_FEED_POSTS } from '../../data/workspaceData'
import { getUserDisplayInfo } from '../../lib/userDisplay'

const FEED_CATEGORIES = [
  'All',
  'Tech & Projects',
  'Clubs',
  'Academics',
  'Lost & Found',
  'General',
]

export function CampusFeedPage() {
  const { user, profile } = useAuth()
  const { fullName, initials, department, academicYear } = getUserDisplayInfo({
    user,
    profile,
    fallbackName: 'Campus Student',
  })

  const [posts, setPosts] = useState(INITIAL_FEED_POSTS)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('recent')

  // Composer state
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newCategory, setNewCategory] = useState('General')

  // Comment state
  const [openCommentsId, setOpenCommentsId] = useState(null)
  const [commentDrafts, setCommentDrafts] = useState({})

  const visiblePosts = useMemo(() => {
    const filtered =
      selectedCategory === 'All'
        ? posts
        : posts.filter((p) => p.category === selectedCategory)

    return [...filtered].sort((a, b) =>
      sortBy === 'popular'
        ? b.likes - a.likes
        : b.createdAtOrder - a.createdAtOrder,
    )
  }, [posts, selectedCategory, sortBy])

  function handleCreatePost(e) {
    e.preventDefault()
    if (!newTitle.trim() || !newContent.trim()) return

    const created = {
      id: `post-${Date.now()}`,
      author: {
        name: fullName,
        handle: `${department} · ${academicYear}`,
        initials,
        accent: 'violet',
      },
      category: newCategory,
      timestamp: 'Just now',
      createdAtOrder: Math.max(...posts.map((p) => p.createdAtOrder), 0) + 1,
      title: newTitle.trim(),
      content: newContent.trim(),
      likes: 1,
      liked: true,
      comments: [],
    }

    setPosts((prev) => [created, ...prev])
    setNewTitle('')
    setNewContent('')
  }

  function toggleLike(postId) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
            }
          : post,
      ),
    )
  }

  function handleAddComment(e, postId) {
    e.preventDefault()
    const text = (commentDrafts[postId] ?? '').trim()
    if (!text) return

    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: `c-${Date.now()}`,
                  author: fullName,
                  time: 'Just now',
                  text,
                },
              ],
            }
          : post,
      ),
    )
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Sample Campus Feed · Local Preview"
        title="Campus Feed"
        description="Share project updates, club discussions, study notes, and campus threads with peers."
      />

      {/* Post Creation Composer */}
      <Card variant="glass" className="p-5 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-medium text-[#A3AEC2]">
            <Sparkles className="h-3.5 w-3.5 text-[#8B7CF6]" />
            Create a campus post (stored locally until Supabase integration)
          </div>
        </div>
        <form onSubmit={handleCreatePost} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Post headline..."
              required
              className="rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none sm:col-span-3"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              aria-label="Select post category"
              className="rounded-xl border border-slate-400/18 bg-[#101522] px-3 py-2.5 text-sm text-[#F1F3F8] focus:border-[#8B7CF6] focus:outline-none"
            >
              {FEED_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="Write an update for your department, club, or campus peers..."
            required
            className="w-full rounded-xl border border-slate-400/18 bg-[#101522] px-3.5 py-2.5 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
          />
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm">
              <Send className="h-3.5 w-3.5" />
              Publish Sample Post
            </Button>
          </div>
        </form>
      </Card>

      {/* Filter & Sort Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FEED_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === category
                  ? 'border-[#8B7CF6]/45 bg-[#8B7CF6]/18 text-[#F1F3F8]'
                  : 'border-slate-400/15 bg-[#141C2B] text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="inline-flex w-fit shrink-0 rounded-xl border border-slate-400/15 bg-[#141C2B] p-1">
          {[
            { id: 'recent', label: 'Recent' },
            { id: 'popular', label: 'Popular' },
          ].map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setSortBy(option.id)}
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                sortBy === option.id
                  ? 'bg-[#8B7CF6] text-[#101522]'
                  : 'text-[#A3AEC2] hover:text-[#F1F3F8]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Cards */}
      <div className="space-y-4">
        {visiblePosts.map((post) => {
          const commentsOpen = openCommentsId === post.id
          return (
            <Card key={post.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#8B7CF6]/30 bg-[#141C2B] font-mono text-xs font-semibold text-[#BEB5FA]">
                    {post.author.initials}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-[#F1F3F8]">
                      {post.author.name}
                    </div>
                    <div className="font-mono text-[11px] text-[#76839B]">
                      {post.author.handle} · {post.timestamp}
                    </div>
                  </div>
                </div>
                <Badge tone={post.author.accent}>{post.category}</Badge>
              </div>

              <h2 className="mt-4 font-display text-lg font-semibold text-[#F1F3F8]">
                {post.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A3AEC2]">
                {post.content}
              </p>

              <div className="mt-5 flex items-center gap-3 border-t border-slate-400/12 pt-4">
                <button
                  type="button"
                  onClick={() => toggleLike(post.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    post.liked
                      ? 'border-[#D28BB9]/40 bg-[#D28BB9]/14 text-[#E5B2D3]'
                      : 'border-slate-400/15 bg-[#141C2B] text-[#A3AEC2] hover:text-[#F1F3F8]'
                  }`}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${post.liked ? 'fill-current' : ''}`}
                  />
                  <span>{post.likes}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOpenCommentsId(commentsOpen ? null : post.id)
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-400/15 bg-[#141C2B] px-3 py-1.5 text-xs font-medium text-[#A3AEC2] transition-colors hover:text-[#F1F3F8]"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-[#55B8C9]" />
                  <span>{post.comments.length} Comments</span>
                </button>
              </div>

              {commentsOpen && (
                <div className="mt-4 space-y-3 rounded-xl border border-slate-400/12 bg-[#141C2B] p-4">
                  {post.comments.length > 0 ? (
                    <div className="space-y-2.5">
                      {post.comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="border-b border-slate-400/10 pb-2.5 last:border-b-0 last:pb-0"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#F1F3F8]">
                              {comment.author}
                            </span>
                            <span className="font-mono text-[10px] text-[#76839B]">
                              {comment.time}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#A3AEC2]">
                            {comment.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#76839B]">
                      No replies yet. Start the discussion below.
                    </p>
                  )}

                  <form
                    onSubmit={(e) => handleAddComment(e, post.id)}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={commentDrafts[post.id] ?? ''}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({
                          ...prev,
                          [post.id]: e.target.value,
                        }))
                      }
                      placeholder="Write a reply..."
                      className="flex-1 rounded-xl border border-slate-400/18 bg-[#101522] px-3 py-2 text-xs text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none"
                    />
                    <Button type="submit" variant="cyan" size="sm">
                      Reply
                    </Button>
                  </form>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}
