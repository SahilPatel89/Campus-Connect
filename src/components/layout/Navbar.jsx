import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Compass } from 'lucide-react'
import { Button } from '../common/Button'
import { useAuth } from '../../context/useAuth'

const NAV_LINKS = [
  { label: 'Platform', href: '/#features' },
  { label: 'Telemetry', href: '/#preview' },
  { label: 'Workflow', href: '/#workflow' },
  { label: 'Workspace', to: '/dashboard' },
]

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin, signOut } = useAuth()

  const workspacePath = isAdmin ? '/admin' : '/dashboard'

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
      setMobileOpen(false)
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-400/12 bg-[#101522]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#F1F3F8] focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#8B7CF6]/35 bg-[#1B2433] text-[#8B7CF6] shadow-[0_0_20px_-6px_rgba(139,124,246,0.45)]">
            <Compass className="h-4.5 w-4.5" />
          </span>
          <div className="flex flex-col">
            <span className="font-display text-sm font-bold tracking-tight text-[#F1F3F8] sm:text-base">
              Campus Connect
            </span>
            <span className="hidden font-mono text-[10px] tracking-widest text-[#A3AEC2] uppercase sm:block">
              Midnight Aurora
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_LINKS.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className={`rounded-lg px-3.5 py-2 text-sm transition-colors ${
                  location.pathname === item.to
                    ? 'bg-[#8B7CF6]/14 text-[#F1F3F8]'
                    : 'text-[#A3AEC2] hover:bg-white/[0.04] hover:text-[#F1F3F8]'
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm text-[#A3AEC2] transition-colors hover:bg-white/[0.04] hover:text-[#F1F3F8]"
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              <Button variant="ghost" size="sm" onClick={handleSignOut} disabled={signingOut}>
                {signingOut ? 'Signing out...' : 'Sign out'}
              </Button>
              <Button variant="primary" size="sm" to={workspacePath}>
                Open Workspace
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" to="/login">
                Sign in
              </Button>
              <Button variant="primary" size="sm" to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-400/15 bg-[#1B2433] p-2 text-[#A3AEC2] hover:text-[#F1F3F8] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-400/12 bg-[#141C2B]/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-[#A3AEC2] hover:bg-white/[0.04] hover:text-[#F1F3F8]"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-[#A3AEC2] hover:bg-white/[0.04] hover:text-[#F1F3F8]"
                >
                  {item.label}
                </a>
              ),
            )}
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-400/12 pt-3">
              {isAuthenticated ? (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleSignOut}
                    disabled={signingOut}
                  >
                    {signingOut ? 'Signing out...' : 'Sign out'}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    to={workspacePath}
                    onClick={() => setMobileOpen(false)}
                  >
                    Workspace
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign in
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                  >
                    Get started
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
