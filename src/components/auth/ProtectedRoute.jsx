import { Navigate, useLocation } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { AuroraBackdrop } from '../common/AuroraBackdrop'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { useAuth } from '../../context/useAuth'

function AuthLoadingScreen({ label = 'Verifying campus session...' }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#101522] px-4 text-[#F1F3F8]">
      <AuroraBackdrop />
      <div className="relative z-10 flex flex-col items-center gap-4">
        <span className="flex h-11 w-11 animate-pulse items-center justify-center rounded-xl border border-[#8B7CF6]/40 bg-[#1B2433] text-[#8B7CF6]">
          <Compass className="h-5 w-5" />
        </span>
        <p className="font-mono text-xs tracking-wider text-[#A3AEC2]">
          {label}
        </p>
      </div>
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return children
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen label="Verifying admin session..." />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  // UX route guard only; actual data/table authorization is enforced by Supabase RLS.
  if (!isAdmin) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#101522] px-4 text-[#F1F3F8]">
        <AuroraBackdrop />
        <Card variant="glass" className="relative z-10 w-full max-w-md p-6 text-center sm:p-8">
          <h1 className="font-display text-xl font-bold text-[#F1F3F8]">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-[#A3AEC2]">
            Your account does not have administrator privileges for the Admin
            Console.
          </p>
          <div className="mt-6 flex justify-center">
            <Button variant="primary" size="md" to="/dashboard">
              Return to Student Workspace
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return children
}
