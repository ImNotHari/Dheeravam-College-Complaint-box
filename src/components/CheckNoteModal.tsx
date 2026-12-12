import React, { useEffect, useState } from 'react'
import { findNoteByCode, type ComplaintNote } from '../lib/notesStore'

interface CheckNoteModalProps {
  isOpen: boolean
  initialCode?: string
  onClose: () => void
}

export const CheckNoteModal: React.FC<CheckNoteModalProps> = ({
  isOpen,
  initialCode = '',
  onClose,
}) => {
  const [query, setQuery] = useState(initialCode)
  const [result, setResult] = useState<ComplaintNote | null>(null)
  const [searched, setSearched] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)

  const performLookup = async (code: string) => {
    setIsLoading(true)
    setLookupError(null)
    try {
      const found = await findNoteByCode(code)
      setResult(found ?? null)
      setSearched(true)
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to look up note right now.')
      setResult(null)
      setSearched(true)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen && initialCode) {
      setQuery(initialCode)
      void performLookup(initialCode)
    } else if (!isOpen) {
      setSearched(false)
      setResult(null)
      setLookupError(null)
      setQuery('')
    }
  }, [isOpen, initialCode])

  if (!isOpen) return null

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    void performLookup(query)
  }

  const quickLookup = (code: string) => {
    setQuery(code)
    void performLookup(code)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141312]/55 p-4 backdrop-blur-[2px] animate-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="check-note-title"
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto border-2 border-[#141312] bg-[#F6F3EC] p-6 sm:p-8 shadow-[6px_6px_0px_#141312] animate-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border-2 border-[#141312] bg-[#FAF7F0] text-sm font-bold text-[#141312] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          ✕
        </button>

        <h2
          id="check-note-title"
          className="font-editorial text-3xl font-black tracking-tight text-[#141312]"
        >
          Check a note
        </h2>
        <p className="mt-1 text-sm text-[#3E3A36]">
          Enter your tracking code to check union status and responses.
        </p>

        <form onSubmit={handleSearch} className="mt-5 flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. GECI-1995"
            className="flex-1 border-2 border-[#141312] bg-[#FAF7F0] px-3.5 py-2.5 font-mono text-sm uppercase tracking-wider text-[#141312] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#847E76] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="border-2 border-[#141312] bg-[#EA3B28] px-5 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#141312] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312] disabled:opacity-60 cursor-pointer"
          >
            {isLoading ? 'Tracking...' : 'Track →'}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#5A544D]">
          <span>Try sample codes:</span>
          {['GECI-1995', 'GECI-2026'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => quickLookup(sample)}
              className="border border-[#141312]/40 bg-[#FAF7F0] px-2 py-0.5 font-mono font-semibold text-[#141312] hover:bg-[#F7D336] transition-colors cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {searched && (
          <div className="mt-5 border-2 border-[#141312] bg-[#FAF7F0] p-4">
            {lookupError ? (
              <p className="text-sm font-medium text-[#EA3B28]">{lookupError}</p>
            ) : result ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#141312]">
                      {result.code}
                    </span>
                    <span className="border border-[#141312]/30 bg-[#F6F3EC] px-2 py-0.5 text-[10px] font-bold uppercase text-[#141312]">
                      {result.submissionType}
                    </span>
                    <span className="border border-[#141312]/30 bg-[#F6F3EC] px-2 py-0.5 text-[10px] font-bold capitalize text-[#5A544D]">
                      {result.privacy}
                    </span>
                  </div>
                  <span
                    className={`border border-[#141312] px-2.5 py-0.5 text-xs font-bold ${
                      result.status === 'Action Taken'
                        ? 'bg-[#D7F5D0] text-[#141312]'
                        : result.status === 'Under Review'
                          ? 'bg-[#F7D336] text-[#141312]'
                          : 'bg-[#EDE7DA] text-[#141312]'
                    }`}
                  >
                    {result.status}
                  </span>
                </div>

                <p className="text-xs font-bold uppercase tracking-wider text-[#6A635A]">
                  {result.category}
                  {result.subcategory ? ` / ${result.subcategory}` : ''} • {result.createdAt}
                </p>

                <div>
                  <p className="text-sm font-bold text-[#141312]">{result.subject}</p>
                  <p className="mt-1 text-sm leading-relaxed text-[#2F2C29]">
                    {result.description}
                  </p>
                </div>

                {result.expectedAction && (
                  <p className="text-xs text-[#4A453F]">
                    <strong className="text-[#141312]">Expected action:</strong>{' '}
                    {result.expectedAction}
                  </p>
                )}

                {result.evidenceFiles.length > 0 && (
                  <p className="text-xs text-[#4A453F]">
                    <strong className="text-[#141312]">Attachments:</strong>{' '}
                    {result.evidenceFiles.map((f) => f.name).join(', ')}
                  </p>
                )}

                {result.unionReply && (
                  <div className="border-t-2 border-dashed border-[#141312]/25 pt-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#EA3B28]">
                      Dheeravam Union Response
                    </p>
                    <p className="mt-1 text-sm text-[#2A2724]">{result.unionReply}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm font-medium text-[#3E3A36]">
                No note found for <span className="font-mono font-bold">{query.toUpperCase()}</span>
                . Double-check the code or try one of the samples above.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
