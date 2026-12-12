import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  getAllNotes,
  getEvidenceSignedUrl,
  updateNoteStatus,
  type ComplaintNote,
  type NoteStatus,
  type UploadedEvidence,
} from '../lib/notesStore'
import { CaseFileAnimation, type FileAnimMode } from './CaseFileAnimation'

type StatusFilter = 'All' | NoteStatus

const STATUS_FILTERS: StatusFilter[] = ['All', 'Received', 'Under Review', 'Action Taken']
const STATUS_OPTIONS: NoteStatus[] = ['Received', 'Under Review', 'Action Taken']
const PAGE_SIZE = 4

function getStatusBadgeClasses(status: NoteStatus): string {
  switch (status) {
    case 'Action Taken':
      return 'bg-[#D7F5D0] text-[#141312] border-[#141312]'
    case 'Under Review':
      return 'bg-[#F7D336] text-[#141312] border-[#141312]'
    case 'Received':
    default:
      return 'bg-[#EDE7DA] text-[#141312] border-[#141312]'
  }
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }
  return `${bytes} B`
}

function isImageAttachment(file: UploadedEvidence): boolean {
  if (file.type?.toLowerCase().startsWith('image/')) return true
  return /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(file.name)
}

export const AdminDashboard: React.FC = () => {
  const [notes, setNotes] = useState<ComplaintNote[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedCode, setSelectedCode] = useState<string>('')

  useEffect(() => {
    let active = true
    const load = async () => {
      setIsLoading(true)
      setLoadError(null)
      try {
        const fetched = await getAllNotes()
        if (!active) return
        setNotes(fetched)
        setSelectedCode(
          (prev) =>
            prev ||
            fetched.find((n) => n.status === 'Received')?.code ||
            fetched[0]?.code ||
            '',
        )
      } catch (err) {
        if (!active) return
        setLoadError(err instanceof Error ? err.message : 'Failed to load notes from Supabase.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  const [draftStatus, setDraftStatus] = useState<NoteStatus>('Received')
  const [draftReply, setDraftReply] = useState('')
  const [savedBanner, setSavedBanner] = useState<string | null>(null)
  const [fileAnimMode, setFileAnimMode] = useState<FileAnimMode>('pull')
  const [fileAnimKey, setFileAnimKey] = useState(1)
  const [sheetPullKey, setSheetPullKey] = useState(1)
  const [isPuttingAway, setIsPuttingAway] = useState(false)
  const [pendingCode, setPendingCode] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<{
    name: string
    size: number
    url: string | null
    isLoading: boolean
    error: string | null
  } | null>(null)
  const [previewZoom, setPreviewZoom] = useState(1)
  const switchTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    if (!previewImage) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewImage(null)
      } else if (e.key === '+' || e.key === '=') {
        setPreviewZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))
      } else if (e.key === '-') {
        setPreviewZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
      } else if (e.key === '0') {
        setPreviewZoom(1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [previewImage])

  useEffect(() => {
    return () => {
      if (switchTimeoutRef.current !== null) {
        window.clearTimeout(switchTimeoutRef.current)
      }
    }
  }, [])

  const counts = useMemo(() => {
    let received = 0
    let underReview = 0
    let actionTaken = 0
    for (const note of notes) {
      if (note.status === 'Received') received += 1
      else if (note.status === 'Under Review') underReview += 1
      else if (note.status === 'Action Taken') actionTaken += 1
    }
    return { received, underReview, actionTaken }
  }, [notes])

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return notes.filter((note) => {
      if (statusFilter !== 'All' && note.status !== statusFilter) return false
      if (!q) return true
      return (
        note.code.toLowerCase().includes(q) ||
        note.subject.toLowerCase().includes(q) ||
        note.description.toLowerCase().includes(q) ||
        note.category.toLowerCase().includes(q) ||
        (note.subcategory?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [notes, searchQuery, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredNotes.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedNotes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredNotes.slice(start, start + PAGE_SIZE)
  }, [filteredNotes, safePage])

  const selectedNote = useMemo(() => {
    return (
      filteredNotes.find((n) => n.code === selectedCode) ??
      notes.find((n) => n.code === selectedCode) ??
      filteredNotes[0] ??
      null
    )
  }, [filteredNotes, notes, selectedCode])

  useEffect(() => {
    if (selectedNote) {
      setDraftStatus(selectedNote.status)
      setDraftReply(selectedNote.unionReply ?? '')
      setSavedBanner(null)
    }
  }, [selectedNote?.code])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchQuery(searchInput)
    setCurrentPage(1)
  }

  const handleFilterChange = (nextFilter: StatusFilter) => {
    setStatusFilter(nextFilter)
    setCurrentPage(1)
  }

  const handleSelectNote = (code: string) => {
    if (code === selectedCode && !isPuttingAway) return

    if (switchTimeoutRef.current !== null) {
      window.clearTimeout(switchTimeoutRef.current)
    }

    setPendingCode(code)

    // If we're already mid-switch, just update the target and let it finish, or restart put-away cleanly
    if (!isPuttingAway) {
      setIsPuttingAway(true)
      setFileAnimMode('put')
      setFileAnimKey((k) => k + 1)
    }

    switchTimeoutRef.current = window.setTimeout(() => {
      setSelectedCode(code)
      setPendingCode(null)
      setIsPuttingAway(false)
      setFileAnimMode('pull')
      setFileAnimKey((k) => k + 1)
      setSheetPullKey((k) => k + 1)
      switchTimeoutRef.current = null
    }, 650)
  }

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedNote || isSaving) return
    setIsSaving(true)
    setSaveError(null)
    try {
      const updated = await updateNoteStatus(selectedNote.code, draftStatus, draftReply)
      if (!updated) return
      setNotes((prev) => prev.map((n) => (n.code === updated.code ? updated : n)))
      setFileAnimMode('put')
      setFileAnimKey((k) => k + 1)
      setSavedBanner(`Updated ${updated.code} to "${updated.status}"`)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to update note status.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleOpenEvidence = async (file: UploadedEvidence) => {
    if (!file.storagePath) return
    if (isImageAttachment(file)) {
      setPreviewZoom(1)
      setPreviewImage({
        name: file.name,
        size: file.size,
        url: null,
        isLoading: true,
        error: null,
      })
      const url = await getEvidenceSignedUrl(file.storagePath)
      setPreviewImage((prev) => {
        if (!prev || prev.name !== file.name) return prev
        if (!url) {
          return { ...prev, isLoading: false, error: 'Unable to load image preview.' }
        }
        return { ...prev, url, isLoading: false, error: null }
      })
      return
    }

    const url = await getEvidenceSignedUrl(file.storagePath)
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
  }

  const startItem = filteredNotes.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1
  const endItem = Math.min(safePage * PAGE_SIZE, filteredNotes.length)

  return (
    <main className="animate-page-enter flex-1 py-4 sm:py-6">
      <div className="mb-2 flex items-center justify-between gap-2">
        {loadError ? (
          <span className="font-mono text-[11px] font-bold text-[#EA3B28]">{loadError}</span>
        ) : (
          <span />
        )}
        <span className="font-mono text-[11px] font-semibold text-[#5A544D]">
          {isLoading
            ? 'Loading notes...'
            : `${notes.length} total ${notes.length === 1 ? 'note' : 'notes'}`}
        </span>
      </div>

      {/* Overview Stats Strip */}
      <section
        aria-label="Complaint status overview"
        className="grid grid-cols-3 border-2 border-[#141312] bg-[#FAF7F0] shadow-[4px_4px_0px_#141312]"
      >
        <button
          type="button"
          onClick={() => handleFilterChange(statusFilter === 'Received' ? 'All' : 'Received')}
          className={`group flex flex-col items-center justify-center border-r-2 border-[#141312]/15 px-3 py-4 sm:py-5 transition-colors cursor-pointer ${
            statusFilter === 'Received' ? 'bg-[#EDE7DA]' : 'hover:bg-[#F6F3EC]'
          }`}
        >
          <span className="font-editorial text-3xl sm:text-5xl font-black leading-none text-[#141312]">
            {counts.received}
          </span>
          <span className="mt-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4A453F]">
            Received
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            handleFilterChange(statusFilter === 'Under Review' ? 'All' : 'Under Review')
          }
          className={`group flex flex-col items-center justify-center border-r-2 border-[#141312]/15 px-3 py-4 sm:py-5 transition-colors cursor-pointer ${
            statusFilter === 'Under Review' ? 'bg-[#F7D336]/35' : 'hover:bg-[#F6F3EC]'
          }`}
        >
          <span className="font-editorial text-3xl sm:text-5xl font-black leading-none text-[#141312]">
            {counts.underReview}
          </span>
          <span className="mt-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4A453F]">
            Under Review
          </span>
        </button>

        <button
          type="button"
          onClick={() =>
            handleFilterChange(statusFilter === 'Action Taken' ? 'All' : 'Action Taken')
          }
          className={`group flex flex-col items-center justify-center px-3 py-4 sm:py-5 transition-colors cursor-pointer ${
            statusFilter === 'Action Taken' ? 'bg-[#D7F5D0]/70' : 'hover:bg-[#F6F3EC]'
          }`}
        >
          <span className="font-editorial text-3xl sm:text-5xl font-black leading-none text-[#141312]">
            {counts.actionTaken}
          </span>
          <span className="mt-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#4A453F]">
            Action Taken
          </span>
        </button>
      </section>

      {/* Two-Column Admin Workspace */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Search, Filters & Ticket List */}
        <section className="lg:col-span-5 flex flex-col gap-4" aria-label="Submitted notes list">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <svg
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A544D]"
              >
                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.8" />
                <path
                  d="M13.5 13.5L17.5 17.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => {
                  const val = e.target.value
                  setSearchInput(val)
                  setSearchQuery(val)
                  setCurrentPage(1)
                }}
                placeholder="Search tracking code, keyword..."
                className="w-full border-2 border-[#141312] bg-[#FAF7F0] py-2.5 pl-9 pr-3 text-sm text-[#141312] placeholder:text-[#78726B] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
              />
            </div>
            <button
              type="submit"
              className="border-2 border-[#141312] bg-[#FAF7F0] px-4 py-2.5 text-sm font-bold text-[#141312] shadow-[2px_2px_0px_#141312] transition-all hover:bg-[#F7D336] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((filter) => {
              const isActive = statusFilter === filter
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => handleFilterChange(filter)}
                  className={`border-2 border-[#141312] px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#F7D336] text-[#141312] shadow-[2px_2px_0px_#141312]'
                      : 'bg-[#FAF7F0] text-[#4A453F] hover:bg-[#EDE7DA] hover:text-[#141312]'
                  }`}
                >
                  {filter}
                </button>
              )
            })}
          </div>

          {/* List Cards */}
          <div className="flex flex-col gap-3.5 pt-1">
            {paginatedNotes.length === 0 ? (
              <div className="border-2 border-dashed border-[#141312]/40 bg-[#FAF7F0] p-6 text-center">
                <p className="text-sm font-bold text-[#141312]">No matching notes found</p>
                <p className="mt-1 text-xs text-[#5A544D]">
                  Try clearing your search or switching the status filter.
                </p>
              </div>
            ) : (
              paginatedNotes.map((note) => {
                const isSelected = (pendingCode ?? selectedNote?.code) === note.code
                return (
                  <button
                    key={note.code}
                    type="button"
                    onClick={() => handleSelectNote(note.code)}
                    className={`relative w-full text-left border-2 border-[#141312] bg-[#FAF7F0] p-4 transition-all cursor-pointer ${
                      isSelected
                        ? 'shadow-[4px_4px_0px_#141312] -translate-y-0.5'
                        : 'hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312]'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-2.5 left-1/2 h-3.5 w-14 -translate-x-1/2 -rotate-1 border border-[#141312]/45 bg-[#F7D336]"
                      />
                    )}

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#4A453F]">
                          {note.code}
                        </span>
                        <span className="border border-[#141312]/25 bg-[#F6F3EC] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#4A453F]">
                          {note.submissionType}
                        </span>
                      </div>
                      <span
                        className={`border px-2 py-0.5 text-[11px] font-bold ${getStatusBadgeClasses(
                          note.status,
                        )}`}
                      >
                        {note.status}
                      </span>
                    </div>

                    <h3 className="mt-2 text-[15px] font-bold leading-snug text-[#141312] line-clamp-2">
                      {note.subject}
                    </h3>

                    <p className="mt-2 text-xs font-medium text-[#5A544D]">
                      {note.createdAt} • {note.category} •{' '}
                      {note.privacy === 'anonymous' ? 'Anonymous' : 'Confidential'}
                    </p>
                  </button>
                )
              })
            )}
          </div>

          {/* Pagination */}
          {filteredNotes.length > 0 && (
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#4A453F]">
              <span>
                Showing {startItem}–{endItem} of {filteredNotes.length}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2 py-1 font-bold text-[#141312] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  ← Prev
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`h-7 min-w-7 border px-2 font-mono text-xs font-bold cursor-pointer ${
                      page === safePage
                        ? 'border-[#141312] bg-[#FAF7F0] text-[#141312] shadow-[2px_2px_0px_#141312]'
                        : 'border-transparent text-[#4A453F] hover:border-[#141312]/30'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2 py-1 font-bold text-[#141312] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Selected Note Detail & Action Form */}
        <section
          className="lg:col-span-7 border-2 border-[#141312] bg-[#FAF7F0] p-6 sm:p-7 shadow-[6px_6px_0px_#141312]"
          aria-label="Note details and status management"
        >
          {selectedNote ? (
            <div className="space-y-5">
              {/* Case File Animation Strip */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#141312]/12 pb-4">
                <CaseFileAnimation
                  mode={fileAnimMode}
                  animKey={fileAnimKey}
                  code={selectedNote.code}
                />

                <span
                  className={`border-2 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${getStatusBadgeClasses(
                    selectedNote.status,
                  )}`}
                >
                  {selectedNote.status}
                </span>
              </div>

              <div
                key={`${selectedNote.code}-${isPuttingAway ? 'put' : sheetPullKey}`}
                className={`${isPuttingAway ? 'animate-sheet-put' : 'animate-sheet-pull'} space-y-5`}
              >
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-bold text-[#4A453F]">
                    {selectedNote.code}
                  </span>
                  <span className="border border-[#141312]/30 bg-[#F6F3EC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#141312]">
                    {selectedNote.submissionType}
                  </span>
                </div>

              {/* Subject & Submission Metadata */}
              <div>
                <h2 className="font-editorial text-2xl sm:text-[28px] font-black leading-[1.15] tracking-tight text-[#141312]">
                  {selectedNote.subject}
                </h2>
                <p className="mt-2 text-xs sm:text-[13px] font-medium text-[#5A544D]">
                  Submitted {selectedNote.createdAt} • {selectedNote.category}
                  {selectedNote.subcategory ? ` / ${selectedNote.subcategory}` : ''} •{' '}
                  {selectedNote.privacy === 'anonymous'
                    ? 'Anonymous (Verified Student)'
                    : 'Confidential (Identity Attached)'}
                </p>
              </div>

              {/* Description */}
              <p className="text-[15px] leading-relaxed text-[#282624]">
                {selectedNote.description}
              </p>

              {/* Related Dept / Location & Expected Action */}
              {(selectedNote.relatedToPersonOrDept && selectedNote.personOrDeptDetails) ||
              selectedNote.expectedAction ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {selectedNote.relatedToPersonOrDept && selectedNote.personOrDeptDetails && (
                    <div className="border border-[#141312]/25 bg-[#F6F3EC] p-3 text-xs">
                      <p className="font-bold uppercase tracking-wider text-[#4A453F]">
                        Related Office / Location
                      </p>
                      <p className="mt-1 font-semibold text-[#141312]">
                        {selectedNote.personOrDeptDetails.departmentOrOffice || 'Not specified'}
                      </p>
                      {selectedNote.personOrDeptDetails.personNameOrRole && (
                        <p className="text-[#4A453F]">
                          Role: {selectedNote.personOrDeptDetails.personNameOrRole}
                        </p>
                      )}
                      {selectedNote.personOrDeptDetails.location && (
                        <p className="text-[#4A453F]">
                          Location: {selectedNote.personOrDeptDetails.location}
                        </p>
                      )}
                    </div>
                  )}

                  {selectedNote.expectedAction && (
                    <div className="border border-[#141312]/25 bg-[#F6F3EC] p-3 text-xs">
                      <p className="font-bold uppercase tracking-wider text-[#4A453F]">
                        Expected Action
                      </p>
                      <p className="mt-1 text-[#282624] leading-relaxed">
                        {selectedNote.expectedAction}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}

              {/* Confidential Identity (only when provided) */}
              {selectedNote.privacy === 'confidential' && selectedNote.identityDetails && (
                <div className="border border-[#141312]/35 bg-[#F7D336]/20 p-3 text-xs">
                  <p className="font-bold uppercase tracking-wider text-[#141312]">
                    Confidential Student Identity
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[#282624]">
                    {selectedNote.identityDetails.fullName && (
                      <span>
                        <strong>Name:</strong> {selectedNote.identityDetails.fullName}
                      </span>
                    )}
                    {selectedNote.identityDetails.registerNumber && (
                      <span>
                        <strong>Reg No:</strong> {selectedNote.identityDetails.registerNumber}
                      </span>
                    )}
                    {selectedNote.identityDetails.departmentAndSemester && (
                      <span>
                        <strong>Class:</strong>{' '}
                        {selectedNote.identityDetails.departmentAndSemester}
                      </span>
                    )}
                    {selectedNote.identityDetails.contact && (
                      <span>
                        <strong>Contact:</strong> {selectedNote.identityDetails.contact}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Evidence Attachments */}
              {selectedNote.evidenceFiles.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {selectedNote.evidenceFiles.map((file) =>
                    file.storagePath ? (
                      <button
                        key={file.name}
                        type="button"
                        onClick={() => void handleOpenEvidence(file)}
                        className="inline-flex items-center gap-1.5 border border-[#141312]/35 bg-[#F6F3EC] px-2.5 py-1 font-mono text-xs text-[#141312] hover:bg-[#F7D336] transition-colors cursor-pointer"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#4A453F]"
                        >
                          <path
                            d="M11.5 4.5L5.8 10.2a1.75 1.75 0 01-2.5-2.5L9.5 1.5a3 3 0 014.2 4.2L7.2 12.2a4.25 4.25 0 01-6-6L6.8.6"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="underline decoration-[#141312]/40">{file.name}</span>
                        <span className="text-[#5A544D]">({formatFileSize(file.size)})</span>
                      </button>
                    ) : (
                      <span
                        key={file.name}
                        className="inline-flex items-center gap-1.5 border border-[#141312]/35 bg-[#F6F3EC] px-2.5 py-1 font-mono text-xs text-[#141312]"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className="h-3.5 w-3.5 text-[#4A453F]"
                        >
                          <path
                            d="M11.5 4.5L5.8 10.2a1.75 1.75 0 01-2.5-2.5L9.5 1.5a3 3 0 014.2 4.2L7.2 12.2a4.25 4.25 0 01-6-6L6.8.6"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="underline decoration-[#141312]/40">{file.name}</span>
                        <span className="text-[#5A544D]">({formatFileSize(file.size)})</span>
                      </span>
                    ),
                  )}
                </div>
              )}

              {/* Divider */}
              <hr className="border-t-2 border-[#141312]/15" />

              {/* Update Status & Action Note Form */}
              <form onSubmit={handleUpdateStatus} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-status-select"
                    className="block text-xs font-bold text-[#141312]"
                  >
                    Update Status
                  </label>
                  <select
                    id="admin-status-select"
                    value={draftStatus}
                    onChange={(e) => {
                      setDraftStatus(e.target.value as NoteStatus)
                      setSavedBanner(null)
                    }}
                    className="mt-1.5 w-full sm:w-56 border-2 border-[#141312] bg-[#F6F3EC] px-3 py-2 text-sm font-bold text-[#141312] focus:outline-none focus:ring-2 focus:ring-[#EA3B28] cursor-pointer"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-action-note"
                    className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[#4A453F]"
                  >
                    ADD RESPONSE / ACTION NOTE
                  </label>
                  <textarea
                    id="admin-action-note"
                    rows={3}
                    value={draftReply}
                    onChange={(e) => {
                      setDraftReply(e.target.value)
                      setSavedBanner(null)
                    }}
                    placeholder="Add official action or response note..."
                    className="mt-1.5 w-full border-2 border-[#141312] bg-[#F6F3EC] px-3.5 py-2.5 text-sm text-[#141312] placeholder:text-[#78726B] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                  />
                </div>

                {saveError && (
                  <p className="text-xs font-bold text-[#EA3B28]">{saveError}</p>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="border-2 border-[#141312] bg-[#EA3B28] px-5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-[4px_4px_0px_#141312] transition-all duration-150 hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[2.5px_2.5px_0px_#141312] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none disabled:opacity-60 cursor-pointer"
                  >
                    {isSaving ? 'SAVING...' : 'UPDATE STATUS'}
                  </button>

                  {savedBanner && (
                    <span className="inline-flex items-center gap-1.5 border border-[#141312] bg-[#D7F5D0] px-3 py-1.5 text-xs font-bold text-[#141312]">
                      ✓ {savedBanner}
                    </span>
                  )}
                </div>
              </form>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="font-editorial text-xl font-black text-[#141312]">No note selected</p>
              <p className="mt-1 text-sm text-[#5A544D]">
                Select a complaint or suggestion from the left list to inspect and update its
                status.
              </p>
            </div>
          )}
        </section>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141312]/55 p-4 backdrop-blur-[2px] animate-modal-backdrop"
          onClick={() => setPreviewImage(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="evidence-preview-title"
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto border-2 border-[#141312] bg-[#F6F3EC] p-5 sm:p-7 shadow-[6px_6px_0px_#141312] animate-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              aria-label="Close image preview"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border-2 border-[#141312] bg-[#FAF7F0] text-sm font-bold text-[#141312] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              ✕
            </button>

            <span className="inline-block border border-[#141312] bg-[#F7D336] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#141312]">
              EVIDENCE PREVIEW
            </span>
            <h3
              id="evidence-preview-title"
              className="mt-2 pr-10 font-editorial text-xl sm:text-2xl font-black tracking-tight text-[#141312] break-all"
            >
              {previewImage.name}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5A544D]">
              {formatFileSize(previewImage.size)}
            </p>

            <div className="mt-4 flex h-[58vh] min-h-[220px] overflow-auto border-2 border-[#141312] bg-[#FAF7F0] p-2.5 sm:p-3">
              {previewImage.isLoading ? (
                <p className="m-auto font-mono text-xs font-bold uppercase tracking-wider text-[#5A544D]">
                  Loading image...
                </p>
              ) : previewImage.error ? (
                <p className="m-auto border-2 border-[#141312] bg-[#FDE4E1] px-3.5 py-2 text-xs font-bold text-[#141312]">
                  {previewImage.error}
                </p>
              ) : previewImage.url ? (
                <img
                  src={previewImage.url}
                  alt={previewImage.name}
                  style={
                    previewZoom === 1
                      ? undefined
                      : {
                          height: `${Math.round(54 * previewZoom)}vh`,
                          width: 'auto',
                          maxWidth: 'none',
                          maxHeight: 'none',
                        }
                  }
                  className={
                    previewZoom === 1
                      ? 'm-auto max-h-full w-auto max-w-full object-contain'
                      : 'm-auto object-contain'
                  }
                />
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {previewImage.url ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))
                    }
                    disabled={previewZoom <= 0.5}
                    aria-label="Zoom out"
                    className="flex h-9 w-9 items-center justify-center border-2 border-[#141312] bg-[#FAF7F0] font-mono text-sm font-bold text-[#141312] shadow-[3px_3px_0px_#141312] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewZoom(1)}
                    title="Reset zoom"
                    className="h-9 min-w-[60px] border-2 border-[#141312] bg-[#FAF7F0] px-2.5 font-mono text-xs font-bold text-[#141312] shadow-[3px_3px_0px_#141312] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312] cursor-pointer"
                  >
                    {Math.round(previewZoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))
                    }
                    disabled={previewZoom >= 3}
                    aria-label="Zoom in"
                    className="flex h-9 w-9 items-center justify-center border-2 border-[#141312] bg-[#FAF7F0] font-mono text-sm font-bold text-[#141312] shadow-[3px_3px_0px_#141312] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    +
                  </button>
                </div>
              ) : (
                <span />
              )}

              <div className="flex flex-wrap items-center gap-3">
                {previewImage.url && (
                  <a
                    href={previewImage.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-2 border-[#141312] bg-[#FAF7F0] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#141312] shadow-[3px_3px_0px_#141312] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312]"
                  >
                    Open Original ↗
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="border-2 border-[#141312] bg-[#EA3B28] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[3px_3px_0px_#141312] transition-all duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
