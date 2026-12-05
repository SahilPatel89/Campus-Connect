import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-slate-400/12 bg-[#101522]/85">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#8B7CF6]/30 bg-[#1B2433] text-[#8B7CF6]">
              <Compass className="h-4 w-4" />
            </span>
            <span className="font-display text-sm font-semibold text-[#F1F3F8]">
              Campus Connect
            </span>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#A3AEC2]">
            A unified operating layer for university clubs, academic notices,
            student events, and campus support.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#A3AEC2]">
          <a href="/#features" className="transition-colors hover:text-[#F1F3F8]">
            Modules
          </a>
          <a href="/#preview" className="transition-colors hover:text-[#F1F3F8]">
            Telemetry
          </a>
          <Link to="/dashboard" className="transition-colors hover:text-[#F1F3F8]">
            Dashboard Preview
          </Link>
          <Link to="/login" className="transition-colors hover:text-[#F1F3F8]">
            Sign in
          </Link>
          <span className="font-mono text-[11px] text-[#76839B]">
            v0.1 · Local Preview Mode
          </span>
        </div>
      </div>
    </footer>
  )
}
