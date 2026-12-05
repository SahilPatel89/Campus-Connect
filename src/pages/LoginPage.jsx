import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Lock, Mail, ArrowRight, Compass, AlertCircle } from 'lucide-react'
import { Card } from '../components/common/Card'
import { Button } from '../components/common/Button'
import { Badge } from '../components/common/Badge'
import { AuroraBackdrop } from '../components/common/AuroraBackdrop'
import { useAuth } from '../context/useAuth'

function getPostLoginTarget(fromLocation, isAdmin) {
  const fromPath = fromLocation?.pathname
  if (
    fromPath &&
    fromPath !== '/login' &&
    fromPath !== '/register' &&
    (isAdmin || !fromPath.startsWith('/admin'))
  ) {
    return `${fromPath}${fromLocation?.search || ''}`
  }
  return isAdmin ? '/admin' : '/dashboard'
}

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const { signIn, isAuthenticated, isAdmin, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate(getPostLoginTarget(location.state?.from, isAdmin), {
        replace: true,
      })
    }
  }, [loading, isAuthenticated, isAdmin, location.state, navigate])

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMessage('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your university email and password.')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await signIn({ email: trimmedEmail, password })
      if (error) {
        setErrorMessage(error.message || 'Unable to sign in. Please try again.')
        return
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Unexpected error while signing in.')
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
          <Badge tone="cyan" className="mb-3">
            Campus Authentication
          </Badge>
          <h1 className="font-display text-2xl font-bold text-[#F1F3F8]">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-[#A3AEC2]">
            Sign in with your university credentials to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              Campus Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full rounded-xl border border-slate-400/18 bg-[#101522] py-2.5 pr-4 pl-10 text-sm text-[#F1F3F8] placeholder-[#76839B] focus:border-[#8B7CF6] focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-medium text-[#A3AEC2]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#76839B]" />
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                disabled={submitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign in'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 border-t border-slate-400/12 pt-5 text-center text-xs text-[#A3AEC2]">
          New to Campus Connect?{' '}
          <Link to="/register" className="font-medium text-[#8B7CF6] hover:underline">
            Create an account
          </Link>
        </div>
      </Card>
    </div>
  )
}
