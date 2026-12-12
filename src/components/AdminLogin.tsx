import React, { useState } from 'react'
import { signInAdmin } from '../lib/notesStore'

interface AdminLoginProps {
  onSuccess: () => void
  onBack: () => void
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onBack }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setError(null)
    try {
      await signInAdmin(username, password)
      onSuccess()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid union credentials. Please check your ID and password.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="animate-page-enter flex flex-1 items-center justify-center py-8 sm:py-12">
      <div className="w-full max-w-md border-2 border-[#141312] bg-[#FAF7F0] p-6 sm:p-8 shadow-[6px_6px_0px_#141312]">
        <div className="flex items-center justify-between gap-2">
          <span className="border border-[#141312] bg-[#F7D336] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#141312]">
            UNION ACCESS
          </span>
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-[#4A453F] hover:text-[#141312] transition-colors cursor-pointer"
          >
            ← Back to box
          </button>
        </div>

        <h1 className="mt-4 font-editorial text-3xl sm:text-[34px] font-black leading-[1.1] tracking-tight text-[#141312]">
          Admin Desk Login
        </h1>
        <p className="mt-1.5 text-sm text-[#4A453F]">
          Sign in with your Dheeravam Student Union credentials to review and update notes.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 border-2 border-[#141312] bg-[#FDE4E1] px-3.5 py-2.5 text-xs font-bold text-[#141312]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#4A453F]"
            >
              Union ID
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value)
                setError(null)
              }}
              placeholder="admin1234"
              className="mt-1.5 w-full border-2 border-[#141312] bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141312] placeholder:text-[#847E76] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#4A453F]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError(null)
              }}
              placeholder="••••••••"
              className="mt-1.5 w-full border-2 border-[#141312] bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141312] placeholder:text-[#847E76] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full border-2 border-[#141312] bg-[#EA3B28] px-5 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0px_#141312] transition-all duration-150 hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[2.5px_2.5px_0px_#141312] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In →'}
          </button>
        </form>

        <p className="mt-5 border-t border-[#141312]/15 pt-3 font-mono text-[11px] text-[#5A544D]">
          Demo access: <span className="font-bold text-[#141312]">admin1234</span> /{' '}
          <span className="font-bold text-[#141312]">pass1234</span>
        </p>
      </div>
    </main>
  )
}
