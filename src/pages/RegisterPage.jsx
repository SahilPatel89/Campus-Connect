import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  Mail,
  Lock,
  ArrowRight,
  Compass,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { Card } from '../components/common/Card'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { AuroraBackdrop } from '../components/common/AuroraBackdrop'
import { useAuth } from '../context/useAuth'

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('student')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [confirmationMessage, setConfirmationMessage] = useState('')

  const { signUp, isAuthenticated, isAdmin, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(isAdmin ? '/admin' : '/dashboard', { replace: true })
    }
  }, [loading, isAuthenticated, isAdmin, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')
    setConfirmationMessage('')

    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setErrorMessage('Please enter your full name.')
      return
    }
    if (trimmedName.length > 120) {
      setErrorMessage('Full name must be 120 characters or fewer.')
      return
    }
    if (!trimmedEmail) {
      setErrorMessage('Please enter a valid university email address.')
      return
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.')
      return
    }

    setSubmitting(true)
    try {
      const { data, error } = await signUp({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        role,
      })

      if (error) {
        setErrorMessage(error.message || 'Unable to create account. Please try again.')
        return
      }

      // Supabase returns empty identities when an account with this email already exists and confirmation is enabled.
      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setErrorMessage(
          'An account with this email already exists. Please sign in instead.',
        )
        return
      }

      if (data?.user && !data?.session) {
        setConfirmationMessage(
          `Account created for ${trimmedEmail}. Please check your inbox and confirm your email address before signing in.`,
        )
        setPassword('')
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Unexpected error during registration.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <AuroraBackdrop />

      <Link
        to="/"
        className="mb-8 flex items-center gap-2.5 text-[#F1F3F8] transition-opacity hover:opacity-90"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8B7CF6]/35 bg-[#1B2433] text-[#8B7CF6]">
          <Compass className="h-4.5 w-4.5" />
        </span>
        <span className="font-display text-lg font-bold">Campus Connect</span>
      </Link>

      <Card variant="glass" className="w-full max-w-md p-6 sm:p-8">
        <div className="mb-6">
          <Badge tone="violet" className="mb-3">
            Campus Registration
          </Badge>
          <h1 className="font-display text-2xl font-bold text-[#F1F3F8]">
            Create your campus ID
          </h1>
          <p className="mt-1.5 text-sm text-[#A3AEC2]">
            Join clubs, track department circulars, and RSVP in seconds.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
              <input
                id="reg-name"
                type="text"
                required
                autoComplete="name"
                disabled={submitting}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2.5 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              University Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2.5 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#A3AEC2]">
              Role
            </span>
            <div className="grid grid-cols-2 gap-2">
              {['student', 'club-lead'].map((option) => (
                <button
                  key={option}
                  type="button"
                  disabled={submitting}
                  onClick={() => setRole(option)}
                  className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-medium capitalize transition-colors disabled:opacity-60 ${
                    role === option
                      ? 'border-[#8B7CF6]/50 bg-[#8B7CF6]/15 text-[#F1F3F8]'
                      : 'border-slate-400/15 bg-[#101522] text-[#A3AEC2] hover:text-[#F1F3F8]'
                  }`}
                >
                  {option.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={submitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2.5 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
              />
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

          {confirmationMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#55B8C9]/35 bg-[#55B8C9]/10 px-3.5 py-2.5 text-xs text-[#A3AEC2]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#55B8C9]" />
              <div>
                <p className="text-[#F1F3F8]">{confirmationMessage}</p>
                <Link
                  to="/login"
                  className="mt-1.5 inline-block font-medium text-[#55B8C9] underline"
                >
                  Go to Sign in
                </Link>
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Continue'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-400/12 pt-5 text-center text-xs text-[#A3AEC2]">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-[#8B7CF6] hover:underline">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  )
}
