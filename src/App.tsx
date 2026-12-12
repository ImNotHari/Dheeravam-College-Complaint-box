import { useEffect, useRef, useState } from 'react'
import { ComplaintBoxIllustration } from './components/ComplaintBoxIllustration'
import { SubmissionForm } from './components/SubmissionForm'
import { CheckNoteModal } from './components/CheckNoteModal'
import { AdminDashboard } from './components/AdminDashboard'
import { AdminLogin } from './components/AdminLogin'
import { supabase } from './lib/supabase'
import { signOutAdmin } from './lib/notesStore'
import dheeravanLogo from './assets/dheeravan-logo.png'

type AppView = 'landing' | 'form' | 'login' | 'admin'

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'landing'
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === '/admin') return 'admin'
  if (path === '/login') return 'login'
  return 'landing'
}

export function App() {
  const [view, setView] = useState<AppView>(getInitialView)
  const [isAdminAuthed, setIsAdminAuthed] = useState<boolean>(false)
  const [transitionState, setTransitionState] = useState<'idle' | 'exiting'>('idle')
  const [isCheckOpen, setIsCheckOpen] = useState(false)
  const [checkCode, setCheckCode] = useState('')
  const navTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setIsAdminAuthed(Boolean(data.session))
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdminAuthed(Boolean(session))
    })

    const handlePopState = () => {
      setView(getInitialView())
    }
    window.addEventListener('popstate', handlePopState)
    return () => {
      active = false
      subscription.unsubscribe()
      window.removeEventListener('popstate', handlePopState)
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current)
      }
    }
  }, [])

  const navigateTo = (nextView: AppView) => {
    if (nextView === view || transitionState === 'exiting') return
    setTransitionState('exiting')
    navTimeoutRef.current = window.setTimeout(() => {
      const targetPath =
        nextView === 'admin' ? '/admin' : nextView === 'login' ? '/login' : '/'
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath)
      }
      setView(nextView)
      setTransitionState('idle')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 230)
  }

  const handleLoginSuccess = () => {
    setIsAdminAuthed(true)
    navigateTo('admin')
  }

  const handleLogout = async () => {
    await signOutAdmin()
    setIsAdminAuthed(false)
    navigateTo('landing')
  }

  const handleOpenCheckWithCode = (code: string) => {
    setCheckCode(code)
    setIsCheckOpen(true)
  }

  return (
    <div className="paper-grain min-h-screen bg-[#F6F3EC] text-[#141312] flex flex-col">
      {/* Top Navigation Header — Full Width */}
      <header className="w-full border-b-[1.75px] border-[#1A1918] px-6 py-4 sm:px-10 sm:py-5 md:px-14 lg:px-16">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => navigateTo('landing')}
              className="group inline-flex items-center cursor-pointer focus:outline-none"
              aria-label="Dheeravam GECI Home"
            >
              <img
                src={dheeravanLogo}
                alt="Dheeravam"
                className="h-9 sm:h-11 w-auto object-contain mix-blend-multiply transition-opacity duration-200 group-hover:opacity-80"
              />
            </button>

            <div className="hidden sm:flex flex-col border-l border-[#141312]/25 pl-3.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#141312]">
                DHEERAVAM COLLEGE STUDENT UNION
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4A453F]">
                {view === 'admin' || view === 'login' ? 'ADMIN DESK' : 'COMPLAINTBOX'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            {view === 'form' && (
              <button
                type="button"
                onClick={() => navigateTo('landing')}
                className="text-[13px] sm:text-[14px] font-bold text-[#4A453F] transition-colors hover:text-[#141312] cursor-pointer"
              >
                ← Back
              </button>
            )}
            {view === 'admin' && isAdminAuthed && (
              <button
                type="button"
                onClick={handleLogout}
                className="text-[13px] sm:text-[14px] font-bold text-[#4A453F] transition-colors hover:text-[#141312] cursor-pointer"
              >
                Log Out →
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 md:px-14 lg:px-16">

        {/* Main Content: Landing Hero OR Dynamic Progressive Submission Form */}
        {view === 'landing' ? (
          <main
            key="landing-view"
            className={`grid flex-1 grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12 lg:gap-4 lg:py-4 ${
              transitionState === 'exiting' ? 'animate-page-exit' : 'animate-page-enter'
            }`}
          >
            {/* Left Copy Column */}
            <div className="lg:col-span-7 flex flex-col items-start">
              {/* Bold Editorial Headline */}
              <h1 className="animate-hero-1 font-editorial text-[48px] sm:text-[64px] lg:text-[74px] font-black leading-[1.03] tracking-[-0.035em] text-[#141312]">
                Speak up, GECI.
                <br />
                Drop it in the box.
              </h1>

              {/* Subtitle */}
              <p className="animate-hero-2 mt-5 sm:mt-6 max-w-[460px] text-[16.5px] sm:text-[18.5px] font-medium leading-[1.55] text-[#282624]">
                The official Dheeravam Union complaint &amp; idea box. No forms from 1998. Just real
                action.
              </p>

              {/* Hero Actions: Drop a Note + Check a Note */}
              <div className="animate-hero-3 mt-8 sm:mt-9 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => navigateTo('form')}
                  className="group inline-flex items-center gap-3 border-2 border-[#141312] bg-[#EA3B28] px-7 py-3.5 text-[16px] sm:text-[17px] font-bold text-white shadow-[4px_4px_0px_#141312] transition-all duration-150 hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[2.5px_2.5px_0px_#141312] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none cursor-pointer"
                >
                  <span>Drop a Note</span>
                  <svg
                    viewBox="0 0 20 14"
                    fill="none"
                    className="h-3.5 w-4.5 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    <path
                      d="M1.5 7 H17.5 M12.5 2 L18 7 L12.5 12"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCheckCode('')
                    setIsCheckOpen(true)
                  }}
                  className="group inline-flex items-center gap-2 text-[15.5px] sm:text-[16.5px] font-bold text-[#141312] cursor-pointer focus:outline-none"
                >
                  <span className="relative inline-block pb-1">
                    Check status
                    {/* Hand-drawn slightly curved underline */}
                    <svg
                      viewBox="0 0 110 8"
                      fill="none"
                      preserveAspectRatio="none"
                      className="absolute left-0 -bottom-0.5 h-[6px] w-full text-[#141312] transition-transform duration-200 group-hover:scale-x-105"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 5.5 C32 2.5, 76 2.2, 109 4.8"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <svg
                    viewBox="0 0 20 14"
                    fill="none"
                    className="h-3.5 w-4.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  >
                    <path
                      d="M1.5 7 H17.5 M12.5 2 L18 7 L12.5 12"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Right Illustration Column */}
            <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
              <ComplaintBoxIllustration className="w-full max-w-[330px] sm:max-w-[390px] lg:max-w-[435px] h-auto" />
            </div>
          </main>
        ) : view === 'form' ? (
          <main
            key="form-view"
            className={`flex-1 ${
              transitionState === 'exiting' ? 'animate-page-exit' : 'animate-page-enter'
            }`}
          >
            <SubmissionForm
              onBack={() => navigateTo('landing')}
              onCheckCode={handleOpenCheckWithCode}
            />
          </main>
        ) : view === 'login' || (view === 'admin' && !isAdminAuthed) ? (
          <div
            key="login-view"
            className={`flex-1 flex flex-col ${
              transitionState === 'exiting' ? 'animate-page-exit' : 'animate-page-enter'
            }`}
          >
            <AdminLogin
              onSuccess={handleLoginSuccess}
              onBack={() => navigateTo('landing')}
            />
          </div>
        ) : (
          <div
            key="admin-view"
            className={`flex-1 flex flex-col ${
              transitionState === 'exiting' ? 'animate-page-exit' : 'animate-page-enter'
            }`}
          >
            <AdminDashboard />
          </div>
        )}

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 pt-6 pb-1">
          <p className="text-[10.5px] sm:text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#3A3734]">
            DHEERAVAM STUDENT UNION
            <span className="mx-1.5">•</span>
            GOVERNMENT ENGINEERING COLLEGE IDUKKI
            <span className="mx-1.5">•</span>
            EST. 1995
          </p>

          {view === 'landing' && (
            <button
              type="button"
              onClick={() => navigateTo(isAdminAuthed ? 'admin' : 'login')}
              className="text-[11px] font-medium text-[#78726B]/80 transition-colors hover:text-[#141312] cursor-pointer"
            >
              Union Login
            </button>
          )}
        </footer>
      </div>

      {/* Status Tracker Modal */}
      <CheckNoteModal
        isOpen={isCheckOpen}
        initialCode={checkCode}
        onClose={() => setIsCheckOpen(false)}
      />
    </div>
  )
}

export default App
