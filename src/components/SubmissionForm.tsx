import React, { useMemo, useRef, useState } from 'react'
import { NoteDropConfirmation } from './NoteDropConfirmation'
import {
  COMPLAINT_CATEGORIES,
  SUGGESTION_CATEGORY_PRESETS,
  createSubmission,
  uploadEvidenceFiles,
  type ComplaintNote,
  type PrivacyPreference,
  type SubmissionType,
  type UploadedEvidence,
} from '../lib/notesStore'

interface SubmissionFormProps {
  onBack: () => void
  onCheckCode: (code: string) => void
}

interface ValidationIssue {
  fieldId: string
  label: string
  message: string
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const SubmissionForm: React.FC<SubmissionFormProps> = ({
  onBack,
  onCheckCode,
}) => {
  // B / C: Submission Type
  const [submissionType, setSubmissionType] = useState<SubmissionType | null>(null)

  // D / E / F: Category & Subcategory
  const [category, setCategory] = useState('')
  const [subcategory, setSubcategory] = useState('')
  const [showCustomOtherInput, setShowCustomOtherInput] = useState(false)

  // G / H: Subject
  const [subject, setSubject] = useState('')

  // I: Description
  const [description, setDescription] = useState('')

  // J / K / L: Person or Department
  const [relatedToPersonOrDept, setRelatedToPersonOrDept] = useState<boolean | null>(null)
  const [departmentOrOffice, setDepartmentOrOffice] = useState('')
  const [personNameOrRole, setPersonNameOrRole] = useState('')
  const [location, setLocation] = useState('')

  // M / N / O / P / Q: Privacy & Identity
  const [privacy, setPrivacy] = useState<PrivacyPreference | null>(null)
  const [fullName, setFullName] = useState('')
  const [registerNumber, setRegisterNumber] = useState('')
  const [departmentAndSemester, setDepartmentAndSemester] = useState('')
  const [contact, setContact] = useState('')

  // R / S / T: Evidence
  const [evidenceAvailable, setEvidenceAvailable] = useState<boolean | null>(null)
  const [evidenceFiles, setEvidenceFiles] = useState<UploadedEvidence[]>([])
  const [rawEvidenceFiles, setRawEvidenceFiles] = useState<File[]>([])
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // U: Expected Action
  const [expectedAction, setExpectedAction] = useState('')

  // V / W / X / Y / Z / AA: Review, Declaration & Confirmation
  const [mode, setMode] = useState<'form' | 'review' | 'confirmed'>('form')
  const [declarationAccepted, setDeclarationAccepted] = useState(false)
  const [submittedNote, setSubmittedNote] = useState<ComplaintNote | null>(null)
  const [copied, setCopied] = useState(false)
  const [showInlineErrors, setShowInlineErrors] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  // Progressive reveal flags following the flowchart dynamically
  const showCategoryStep = submissionType !== null
  const showSubcategoryStep = submissionType === 'complaint' && category.trim().length > 0
  const categoryReady =
    submissionType === 'complaint'
      ? category.trim().length > 0 && subcategory.trim().length > 0
      : submissionType === 'suggestion' && category.trim().length > 0

  const showSubjectStep = categoryReady
  const showDescriptionStep = showSubjectStep && subject.trim().length >= 3
  const showPersonDeptQuestion = showDescriptionStep && description.trim().length >= 10

  const personDeptResolved =
    relatedToPersonOrDept === false ||
    (relatedToPersonOrDept === true &&
      (departmentOrOffice.trim().length > 0 || personNameOrRole.trim().length > 0))

  const showPrivacyStep = showPersonDeptQuestion && personDeptResolved

  const privacyResolved =
    privacy === 'anonymous' ||
    (privacy === 'confidential' &&
      fullName.trim().length > 0 &&
      registerNumber.trim().length > 0)

  const showEvidenceQuestion = showPrivacyStep && privacyResolved
  const showExpectedActionStep = showEvidenceQuestion && evidenceAvailable !== null
  const showReviewTrigger = showExpectedActionStep

  // Compute progress percentage for the top bar
  const progressPercent = useMemo(() => {
    if (mode === 'confirmed') return 100
    if (mode === 'review') return 92
    let completed = 0
    const total = 8
    if (submissionType) completed++
    if (categoryReady) completed++
    if (subject.trim().length >= 3) completed++
    if (description.trim().length >= 10) completed++
    if (personDeptResolved) completed++
    if (privacyResolved) completed++
    if (evidenceAvailable !== null) completed++
    if (expectedAction.trim().length >= 3) completed++
    return Math.round((completed / total) * 85)
  }, [
    mode,
    submissionType,
    categoryReady,
    subject,
    description,
    personDeptResolved,
    privacyResolved,
    evidenceAvailable,
    expectedAction,
  ])

  // Validation for W {All Required Fields Valid?}
  const validationIssues = useMemo<ValidationIssue[]>(() => {
    const issues: ValidationIssue[] = []

    if (!submissionType) {
      issues.push({
        fieldId: 'step-type',
        label: 'Submission Type',
        message: 'Select whether this is a Complaint or Suggestion.',
      })
    }

    if (!category.trim()) {
      issues.push({
        fieldId: 'step-category',
        label: submissionType === 'complaint' ? 'Complaint Category' : 'Suggestion Category',
        message: 'Choose or enter a category.',
      })
    }

    if (submissionType === 'complaint' && !subcategory.trim()) {
      issues.push({
        fieldId: 'step-subcategory',
        label: 'Subcategory',
        message: 'Select a specific subcategory for your complaint.',
      })
    }

    if (subject.trim().length < 3) {
      issues.push({
        fieldId: 'step-subject',
        label: 'Subject',
        message: 'Enter a clear subject (at least 3 characters).',
      })
    }

    if (description.trim().length < 10) {
      issues.push({
        fieldId: 'step-description',
        label: 'Description',
        message: 'Provide a description (at least 10 characters).',
      })
    }

    if (relatedToPersonOrDept === null) {
      issues.push({
        fieldId: 'step-person-dept',
        label: 'Person or Department',
        message: 'Indicate whether this relates to a specific person or department.',
      })
    } else if (
      relatedToPersonOrDept === true &&
      !departmentOrOffice.trim() &&
      !personNameOrRole.trim()
    ) {
      issues.push({
        fieldId: 'step-person-dept',
        label: 'Person / Department Details',
        message: 'Enter at least a department/office or person name.',
      })
    }

    if (!privacy) {
      issues.push({
        fieldId: 'step-privacy',
        label: 'Privacy Preference',
        message: 'Select Anonymous or Confidential.',
      })
    } else if (privacy === 'confidential') {
      if (!fullName.trim()) {
        issues.push({
          fieldId: 'step-privacy',
          label: 'Student Full Name',
          message: 'Full name is required for Confidential submissions.',
        })
      }
      if (!registerNumber.trim()) {
        issues.push({
          fieldId: 'step-privacy',
          label: 'Register / Admission No.',
          message: 'Register number is required for Confidential submissions.',
        })
      }
      if (!departmentAndSemester.trim()) {
        issues.push({
          fieldId: 'step-privacy',
          label: 'Department & Semester',
          message: 'Department and semester are required for Confidential submissions.',
        })
      }
      if (!contact.trim()) {
        issues.push({
          fieldId: 'step-privacy',
          label: 'Contact Info',
          message: 'Email or phone is required for Confidential submissions.',
        })
      }
    }

    if (evidenceAvailable === null) {
      issues.push({
        fieldId: 'step-evidence',
        label: 'Supporting Evidence',
        message: 'Select whether you have supporting files to attach.',
      })
    } else if (evidenceAvailable === true && evidenceFiles.length === 0) {
      issues.push({
        fieldId: 'step-evidence',
        label: 'Supporting Files',
        message: 'Upload at least one file, or select "No" to skip file upload.',
      })
    }

    if (expectedAction.trim().length < 5) {
      issues.push({
        fieldId: 'step-expected-action',
        label: 'Expected Action',
        message: 'Describe the action or outcome you expect (at least 5 characters).',
      })
    }

    return issues
  }, [
    submissionType,
    category,
    subcategory,
    subject,
    description,
    relatedToPersonOrDept,
    departmentOrOffice,
    personNameOrRole,
    privacy,
    fullName,
    registerNumber,
    departmentAndSemester,
    contact,
    evidenceAvailable,
    evidenceFiles,
    expectedAction,
  ])

  const isFormValid = validationIssues.length === 0

  const handleSelectSubmissionType = (type: SubmissionType) => {
    if (type !== submissionType) {
      setSubmissionType(type)
      setCategory('')
      setSubcategory('')
    }
  }

  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    const files = Array.from(fileList)
    const incoming: UploadedEvidence[] = files.map((f) => ({
      name: f.name,
      size: f.size,
      type: f.type || 'application/octet-stream',
    }))
    setRawEvidenceFiles((prev) => [...prev, ...files])
    setEvidenceFiles((prev) => [...prev, ...incoming])
  }

  const handleRemoveFile = (index: number) => {
    setRawEvidenceFiles((prev) => prev.filter((_, i) => i !== index))
    setEvidenceFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const jumpToField = (fieldId: string) => {
    setShowInlineErrors(true)
    setMode('form')
    setTimeout(() => {
      const el = document.getElementById(fieldId)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  const handleEnterReview = () => {
    setMode('review')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmitFinal = async () => {
    if (!isFormValid || !declarationAccepted || !submissionType || !privacy || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const uploadedFiles =
        evidenceAvailable && rawEvidenceFiles.length > 0
          ? await uploadEvidenceFiles(rawEvidenceFiles)
          : []

      const created = await createSubmission({
        submissionType,
        category: category.trim(),
        subcategory: submissionType === 'complaint' ? subcategory.trim() : undefined,
        subject: subject.trim(),
        description: description.trim(),
        relatedToPersonOrDept: Boolean(relatedToPersonOrDept),
        personOrDeptDetails: relatedToPersonOrDept
          ? {
              departmentOrOffice: departmentOrOffice.trim(),
              personNameOrRole: personNameOrRole.trim(),
              location: location.trim(),
            }
          : undefined,
        privacy,
        identityDetails:
          privacy === 'anonymous'
            ? undefined
            : {
                fullName: fullName.trim() || undefined,
                registerNumber: registerNumber.trim() || undefined,
                departmentAndSemester: departmentAndSemester.trim() || undefined,
                contact: contact.trim() || undefined,
              },
        evidenceAvailable: Boolean(evidenceAvailable),
        evidenceFiles: uploadedFiles,
        expectedAction: expectedAction.trim(),
      })

      setSubmittedNote(created)
      setMode('confirmed')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Could not submit your note. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyCode = async () => {
    if (!submittedNote) return
    try {
      await navigator.clipboard.writeText(submittedNote.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  // ==================== CONFIRMATION SCREEN (AA -> AB) ====================
  if (mode === 'confirmed' && submittedNote) {
    return (
      <div className="mx-auto w-full max-w-2xl py-8 sm:py-12 animate-reveal">
        <div className="border-2 border-[#141312] bg-[#FAF7F0] p-7 sm:p-10 shadow-[6px_6px_0px_#141312] text-center">
          <NoteDropConfirmation className="mx-auto mb-3 h-36 w-auto" />

          <span className="inline-block -rotate-2 bg-[#F7D336] px-3.5 py-1 font-editorial text-sm font-black text-[#141312]">
            Dropped into the box!
          </span>

          <h1 className="mt-4 font-editorial text-4xl sm:text-5xl font-black tracking-tight text-[#141312]">
            Submission Confirmed.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm sm:text-base text-[#3E3A36]">
            Your{' '}
            <span className="font-bold text-[#141312]">{submittedNote.submissionType}</span> has
            been logged with the Dheeravam Student Union under{' '}
            <span className="font-bold capitalize text-[#141312]">{submittedNote.privacy}</span>{' '}
            privacy.
          </p>

          <div className="mx-auto mt-7 max-w-sm border-2 border-[#141312] bg-[#F6F3EC] p-4 shadow-[4px_4px_0px_#141312]">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#686159]">
              Your Tracking Code
            </p>
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="font-mono text-2xl font-bold tracking-wider text-[#141312]">
                {submittedNote.code}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="border-2 border-[#141312] bg-[#F7D336] px-3 py-1 text-xs font-bold text-[#141312] transition-colors hover:bg-[#141312] hover:text-[#F6F3EC] cursor-pointer"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="border border-[#141312] bg-[#F6F3EC] px-2.5 py-1 font-bold uppercase">
              {submittedNote.category}
            </span>
            {submittedNote.subcategory && (
              <span className="border border-[#141312] bg-[#F6F3EC] px-2.5 py-1 font-semibold">
                {submittedNote.subcategory}
              </span>
            )}
            <span className="border border-[#141312] bg-[#D7F5D0] px-2.5 py-1 font-bold">
              Status: {submittedNote.status}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onCheckCode(submittedNote.code)}
              className="border-2 border-[#141312] bg-[#FAF7F0] px-5 py-3 text-sm font-bold text-[#141312] shadow-[3px_3px_0px_#141312] hover:bg-[#F7D336] transition-colors cursor-pointer"
            >
              Check Note Status →
            </button>
            <button
              type="button"
              onClick={onBack}
              className="border-2 border-[#141312] bg-[#EA3B28] px-6 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#141312] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#141312] transition-all cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ==================== REVIEW SCREEN (V -> W -> X / Y -> Z) ====================
  if (mode === 'review') {
    return (
      <div className="mx-auto w-full max-w-3xl py-6 sm:py-8 animate-reveal">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-block -rotate-2 bg-[#F7D336] px-3 py-0.5 font-editorial text-xs font-black text-[#141312]">
              Step: Review &amp; Submit
            </span>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-black tracking-tight text-[#141312]">
              Review your note.
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setMode('form')}
            className="border-2 border-[#141312] bg-[#FAF7F0] px-4 py-2 text-xs font-bold text-[#141312] shadow-[3px_3px_0px_#141312] hover:bg-[#F7D336] transition-colors cursor-pointer"
          >
            ← Edit Form
          </button>
        </div>

        {/* W -> No -> X: Validation Errors Callout */}
        {!isFormValid && (
          <div className="mt-6 border-2 border-[#141312] bg-[#FDE4E1] p-5 shadow-[4px_4px_0px_#EA3B28]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-editorial text-lg font-black text-[#141312]">
                  Some required fields need attention ({validationIssues.length})
                </h2>
                <p className="mt-0.5 text-xs text-[#3E3A36]">
                  Click any item below to jump straight to that field and fix it.
                </p>
              </div>
            </div>
            <ul className="mt-3 space-y-2">
              {validationIssues.map((issue, idx) => (
                <li
                  key={`${issue.fieldId}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 border border-[#141312]/30 bg-[#FAF7F0] px-3 py-2 text-xs"
                >
                  <span>
                    <strong className="text-[#141312]">{issue.label}:</strong>{' '}
                    <span className="text-[#4B453F]">{issue.message}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => jumpToField(issue.fieldId)}
                    className="font-bold text-[#EA3B28] underline underline-offset-2 hover:text-[#141312] cursor-pointer"
                  >
                    Fix →
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* V: Summary Card */}
        <div className="mt-6 divide-y-2 divide-[#141312]/15 border-2 border-[#141312] bg-[#FAF7F0] shadow-[5px_5px_0px_#141312]">
          <div className="p-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686159]">
                Type &amp; Classification
              </p>
              <p className="mt-1 text-base font-bold capitalize text-[#141312]">
                {submissionType ?? '—'} • {category || '—'}
                {submissionType === 'complaint' && subcategory ? ` / ${subcategory}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToField('step-type')}
              className="text-xs font-bold underline underline-offset-2 text-[#141312] hover:text-[#EA3B28] cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="p-5 flex flex-wrap items-start justify-between gap-3">
            <div className="flex-1 min-w-[220px]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686159]">
                Subject &amp; Description
              </p>
              <p className="mt-1 text-base font-bold text-[#141312]">{subject || '—'}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#2F2C29]">
                {description || '—'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToField('step-subject')}
              className="text-xs font-bold underline underline-offset-2 text-[#141312] hover:text-[#EA3B28] cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="p-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686159]">
                Related Person / Department
              </p>
              {relatedToPersonOrDept ? (
                <div className="mt-1 space-y-0.5 text-sm text-[#141312]">
                  {departmentOrOffice && (
                    <p>
                      <strong>Department/Office:</strong> {departmentOrOffice}
                    </p>
                  )}
                  {personNameOrRole && (
                    <p>
                      <strong>Person/Role:</strong> {personNameOrRole}
                    </p>
                  )}
                  {location && (
                    <p>
                      <strong>Location:</strong> {location}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-sm text-[#57514A]">Not tied to a specific person or department (Skipped)</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => jumpToField('step-person-dept')}
              className="text-xs font-bold underline underline-offset-2 text-[#141312] hover:text-[#EA3B28] cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="p-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686159]">
                Privacy &amp; Identity
              </p>
              <p className="mt-1 text-sm font-bold capitalize text-[#141312]">
                {privacy ?? '—'}
              </p>
              {privacy === 'anonymous' && (
                <p className="mt-0.5 text-xs text-[#57514A]">
                  Identity details skipped — 100% anonymous.
                </p>
              )}
              {privacy === 'confidential' && (
                <div className="mt-1.5 space-y-0.5 text-sm text-[#141312]">
                  {fullName && <p>Name: {fullName}</p>}
                  {registerNumber && <p>Reg. No.: {registerNumber}</p>}
                  {departmentAndSemester && <p>Dept / Sem: {departmentAndSemester}</p>}
                  {contact && <p>Contact: {contact}</p>}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => jumpToField('step-privacy')}
              className="text-xs font-bold underline underline-offset-2 text-[#141312] hover:text-[#EA3B28] cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="p-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686159]">
                Supporting Evidence
              </p>
              {evidenceAvailable && evidenceFiles.length > 0 ? (
                <ul className="mt-1.5 space-y-1 text-sm text-[#141312]">
                  {evidenceFiles.map((file, idx) => (
                    <li key={`${file.name}-${idx}`} className="font-mono text-xs">
                      • {file.name} ({formatFileSize(file.size)})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-[#57514A]">No supporting files attached (Skipped)</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => jumpToField('step-evidence')}
              className="text-xs font-bold underline underline-offset-2 text-[#141312] hover:text-[#EA3B28] cursor-pointer"
            >
              Edit
            </button>
          </div>

          <div className="p-5 flex flex-wrap items-start justify-between gap-3">
            <div className="flex-1 min-w-[220px]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686159]">
                Expected Action
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#141312]">
                {expectedAction || '—'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToField('step-expected-action')}
              className="text-xs font-bold underline underline-offset-2 text-[#141312] hover:text-[#EA3B28] cursor-pointer"
            >
              Edit
            </button>
          </div>
        </div>

        {/* W -> Yes -> Y [Accept Declaration] -> Z [Submit Form] */}
        {isFormValid && (
          <div className="mt-6 border-2 border-[#141312] bg-[#FAF7F0] p-5 shadow-[4px_4px_0px_#141312] animate-reveal">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={declarationAccepted}
                onChange={(e) => setDeclarationAccepted(e.target.checked)}
                className="mt-1 h-4.5 w-4.5 accent-[#EA3B28] cursor-pointer"
              />
              <span className="text-sm leading-relaxed text-[#141312]">
                <strong>Declaration:</strong> I confirm that the information provided above is true
                to the best of my knowledge and submitted in good faith for review by the Dheeravam
                Student Union.
              </span>
            </label>

            {submitError && (
              <div
                role="alert"
                className="mt-4 border-2 border-[#141312] bg-[#FDE4E1] px-4 py-3 text-xs font-bold text-[#141312]"
              >
                {submitError}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setMode('form')}
                className="px-4 py-2.5 text-sm font-bold text-[#3E3A36] hover:text-[#141312] disabled:opacity-50 cursor-pointer"
              >
                ← Back to Edit
              </button>
              <button
                type="button"
                disabled={!declarationAccepted || isSubmitting}
                onClick={handleSubmitFinal}
                className={`inline-flex items-center gap-2 border-2 border-[#141312] px-7 py-3 text-sm font-bold transition-all ${
                  declarationAccepted && !isSubmitting
                    ? 'bg-[#EA3B28] text-white shadow-[4px_4px_0px_#141312] hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[2.5px_2.5px_0px_#141312] cursor-pointer'
                    : 'bg-[#D9D3C7] text-[#7D776E] cursor-not-allowed'
                }`}
              >
                <span>{isSubmitting ? 'Submitting...' : 'Submit to Complaint Box'}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ==================== PROGRESSIVE FORM SCREEN (A -> U) ====================
  return (
    <div className="mx-auto w-full max-w-3xl py-6 sm:py-8">
      {/* Top Form Heading & Live Progress */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-black tracking-tight text-[#141312]">
            Drop a Note
          </h1>
          <p className="mt-1 text-sm text-[#4A453F]">
            Sections unlock dynamically as you go — only answer what applies to you.
          </p>
        </div>

        <div className="w-full sm:w-44">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#4A453F]">
            <span>Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="mt-1.5 h-2.5 w-full border-[1.5px] border-[#141312] bg-[#FAF7F0]">
            <div
              className="h-full bg-[#EA3B28] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-7 space-y-6">
        {/* B & C: Select Submission Type */}
        <section
          id="step-type"
          className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312]"
        >
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
            01 • Submission Type
          </p>
          <h2 className="mt-1 font-editorial text-xl font-black text-[#141312]">
            What would you like to drop in the box?
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleSelectSubmissionType('complaint')}
              className={`border-2 border-[#141312] p-4 text-left transition-all cursor-pointer ${
                submissionType === 'complaint'
                  ? 'bg-[#141312] text-[#F6F3EC] shadow-[4px_4px_0px_#EA3B28]'
                  : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-editorial text-lg font-black">Complaint</span>
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Fix an issue
                </span>
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  submissionType === 'complaint' ? 'text-[#D8D3C9]' : 'text-[#4B453F]'
                }`}
              >
                Report a problem with hostels, academics, facilities, office, or campus safety.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectSubmissionType('suggestion')}
              className={`border-2 border-[#141312] p-4 text-left transition-all cursor-pointer ${
                submissionType === 'suggestion'
                  ? 'bg-[#141312] text-[#F6F3EC] shadow-[4px_4px_0px_#F7D336]'
                  : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-editorial text-lg font-black">Suggestion</span>
                <span className="text-xs font-bold uppercase tracking-wider opacity-75">
                  Share an idea
                </span>
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  submissionType === 'suggestion' ? 'text-[#D8D3C9]' : 'text-[#4B453F]'
                }`}
              >
                Propose an improvement, event, new facility, or student union initiative.
              </p>
            </button>
          </div>
        </section>

        {/* D [Select Complaint Category] OR E [Enter Suggestion Category] */}
        {showCategoryStep && (
          <section
            id="step-category"
            className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312] animate-reveal"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
              02 • {submissionType === 'complaint' ? 'Complaint Category' : 'Suggestion Category'}
            </p>

            {submissionType === 'complaint' ? (
              <>
                <h2 className="mt-1 font-editorial text-xl font-black text-[#141312]">
                  Which area does this complaint belong to?
                </h2>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {Object.keys(COMPLAINT_CATEGORIES).map((cat) => {
                    const active = category === cat
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setCategory(cat)
                          setSubcategory('')
                          setShowCustomOtherInput(false)
                        }}
                        className={`border-2 border-[#141312] px-3.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#141312] text-[#F6F3EC] shadow-[3px_3px_0px_#EA3B28]'
                            : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  })}
                </div>

                {/* F [Select Subcategory] */}
                {showSubcategoryStep && (
                  <div
                    id="step-subcategory"
                    className="mt-5 border-t-2 border-dashed border-[#141312]/20 pt-5 animate-reveal"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-[#141312]">
                      Select Subcategory for <span className="text-[#EA3B28]">{category}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(COMPLAINT_CATEGORIES[category] ?? []).map((sub) => {
                        const active = !showCustomOtherInput && subcategory === sub
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => {
                              setShowCustomOtherInput(false)
                              setSubcategory(sub)
                            }}
                            className={`border-[1.75px] border-[#141312] px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#F7D336] text-[#141312] shadow-[2px_2px_0px_#141312]'
                                : 'bg-white text-[#141312] hover:bg-[#F6F3EC]'
                            }`}
                          >
                            {sub}
                          </button>
                        )
                      })}

                      {category === 'Other' && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowCustomOtherInput(true)
                            if ((COMPLAINT_CATEGORIES.Other ?? []).includes(subcategory)) {
                              setSubcategory('')
                            }
                          }}
                          className={`border-[1.75px] border-dashed border-[#141312] px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                            showCustomOtherInput
                              ? 'bg-[#F7D336] text-[#141312] shadow-[2px_2px_0px_#141312]'
                              : 'bg-white text-[#141312] hover:bg-[#F6F3EC]'
                          }`}
                        >
                          Not found your category?
                        </button>
                      )}
                    </div>

                    {category === 'Other' && showCustomOtherInput && (
                      <input
                        type="text"
                        autoFocus
                        value={subcategory}
                        onChange={(e) => setSubcategory(e.target.value)}
                        placeholder="Specify what your complaint is about..."
                        className="mt-3 w-full border-2 border-[#141312] bg-white px-3.5 py-2.5 text-sm text-[#141312] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#EA3B28] animate-reveal"
                      />
                    )}
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 className="mt-1 font-editorial text-xl font-black text-[#141312]">
                  What category fits your suggestion?
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SUGGESTION_CATEGORY_PRESETS.map((preset) => {
                    const active = category === preset
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setCategory(preset)}
                        className={`border-[1.75px] border-[#141312] px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#F7D336] text-[#141312] shadow-[2px_2px_0px_#141312]'
                            : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]/60'
                        }`}
                      >
                        {preset}
                      </button>
                    )
                  })}
                </div>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Or type your own suggestion category..."
                  className="mt-3 w-full border-2 border-[#141312] bg-white px-3.5 py-2.5 text-sm text-[#141312] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                />
              </>
            )}
          </section>
        )}

        {/* G [Enter Subject] OR H [Enter Suggestion Subject] + I [Enter Description] */}
        {showSubjectStep && (
          <section
            id="step-subject"
            className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312] animate-reveal"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
              03 • {submissionType === 'complaint' ? 'Complaint Details' : 'Suggestion Details'}
            </p>
            <label
              htmlFor="input-subject"
              className="mt-1 block font-editorial text-xl font-black text-[#141312]"
            >
              {submissionType === 'complaint'
                ? 'Give your complaint a short subject'
                : 'Give your suggestion a clear title'}
            </label>
            <input
              id="input-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={
                submissionType === 'complaint'
                  ? 'e.g. Broken ceiling fan in S4 Mechanical classroom'
                  : 'e.g. Weekend shuttle bus from campus to Cheruthoni'
              }
              className="mt-3 w-full border-2 border-[#141312] bg-white px-3.5 py-2.5 text-sm text-[#141312] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
            />
            {showInlineErrors && subject.trim().length < 3 && (
              <p className="mt-1.5 text-xs font-bold text-[#EA3B28]">
                Please enter at least 3 characters for the subject.
              </p>
            )}

            {/* I [Enter Description] */}
            {showDescriptionStep && (
              <div
                id="step-description"
                className="mt-5 border-t-2 border-dashed border-[#141312]/20 pt-5 animate-reveal"
              >
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="input-description"
                    className="block text-sm font-bold text-[#141312]"
                  >
                    Describe what happened or explain your idea
                  </label>
                  <span className="text-[11px] font-mono text-[#6E675F]">
                    {description.trim().length} chars
                  </span>
                </div>
                <textarea
                  id="input-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share dates, specifics, or context so the Union can act quickly..."
                  className="mt-2 w-full resize-y border-2 border-[#141312] bg-white p-3.5 text-sm text-[#141312] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                />
                {showInlineErrors && description.trim().length < 10 && (
                  <p className="mt-1.5 text-xs font-bold text-[#EA3B28]">
                    Please write at least 10 characters so we have enough context.
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* J {Related to a Person or Department?} -> K [Details] / L [Skip] */}
        {showPersonDeptQuestion && (
          <section
            id="step-person-dept"
            className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312] animate-reveal"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
              04 • Person or Department
            </p>
            <h2 className="mt-1 font-editorial text-xl font-black text-[#141312]">
              Is this related to a specific person or department?
            </h2>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setRelatedToPersonOrDept(true)}
                className={`border-2 border-[#141312] px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                  relatedToPersonOrDept === true
                    ? 'bg-[#141312] text-[#F6F3EC] shadow-[3px_3px_0px_#EA3B28]'
                    : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
                }`}
              >
                Yes, specify details
              </button>
              <button
                type="button"
                onClick={() => setRelatedToPersonOrDept(false)}
                className={`border-2 border-[#141312] px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                  relatedToPersonOrDept === false
                    ? 'bg-[#141312] text-[#F6F3EC] shadow-[3px_3px_0px_#F7D336]'
                    : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
                }`}
              >
                No, skip this
              </button>
            </div>

            {relatedToPersonOrDept === true && (
              <div className="mt-5 grid grid-cols-1 gap-3.5 border-t-2 border-dashed border-[#141312]/20 pt-5 sm:grid-cols-2 animate-reveal">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#141312]">
                    Department / Office
                  </label>
                  <input
                    type="text"
                    value={departmentOrOffice}
                    onChange={(e) => setDepartmentOrOffice(e.target.value)}
                    placeholder="e.g. CSE Dept, Men's Hostel Office"
                    className="mt-1.5 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#141312]">
                    Person Name or Role (Optional)
                  </label>
                  <input
                    type="text"
                    value={personNameOrRole}
                    onChange={(e) => setPersonNameOrRole(e.target.value)}
                    placeholder="e.g. Warden, Lab Assistant"
                    className="mt-1.5 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#141312]">
                    Block / Location (Optional)
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Main Block Room 204, Mess Hall"
                    className="mt-1.5 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {/* M / N: Privacy Preference -> O [Skip] / P [Optional] / Q [Student Details] */}
        {showPrivacyStep && (
          <section
            id="step-privacy"
            className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312] animate-reveal"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
              05 • Privacy Preference
            </p>
            <h2 className="mt-1 font-editorial text-xl font-black text-[#141312]">
              How private should this submission be?
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'anonymous',
                    title: 'Anonymous',
                    badge: 'Zero info',
                    desc: 'Skip all identity details. Only your tracking code links to this note.',
                  },
                  {
                    id: 'confidential',
                    title: 'Confidential',
                    badge: 'Union Core only',
                    desc: 'Share your student details for direct follow-up & formal action — kept strictly confidential to Union Core.',
                  },
                ] as const
              ).map((option) => {
                const active = privacy === option.id
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPrivacy(option.id)}
                    className={`border-2 border-[#141312] p-3.5 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#141312] text-[#F6F3EC] shadow-[3px_3px_0px_#F7D336]'
                        : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-editorial text-base font-black">{option.title}</span>
                      <span
                        className={`px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          active ? 'bg-[#F7D336] text-[#141312]' : 'bg-[#141312]/10 text-[#141312]'
                        }`}
                      >
                        {option.badge}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-xs leading-snug ${
                        active ? 'text-[#D8D3C9]' : 'text-[#4B453F]'
                      }`}
                    >
                      {option.desc}
                    </p>
                  </button>
                )
              })}
            </div>

            {/* O: Anonymous */}
            {privacy === 'anonymous' && (
              <div className="mt-4 border-2 border-dashed border-[#141312]/40 bg-[#F7D336]/25 px-4 py-3 text-xs font-medium text-[#141312] animate-reveal">
                <strong>100% Anonymous Mode:</strong> Identity details skipped. No name, email, or
                register number will be recorded.
              </div>
            )}

            {/* P: Confidential (Student Details — Kept confidential to Union Core) */}
            {privacy === 'confidential' && (
              <div className="mt-5 border-t-2 border-dashed border-[#141312]/20 pt-5 animate-reveal">
                <p className="text-xs font-bold uppercase tracking-wider text-[#141312]">
                  Student Details (Kept confidential — used for direct follow-up)
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-[#141312]">
                      Full Name <span className="text-[#EA3B28]">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#141312]">
                      Register / Admission No. <span className="text-[#EA3B28]">*</span>
                    </label>
                    <input
                      type="text"
                      value={registerNumber}
                      onChange={(e) => setRegisterNumber(e.target.value)}
                      placeholder="e.g. IDK23CS042"
                      className="mt-1 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#141312]">
                      Department &amp; Semester <span className="text-[#EA3B28]">*</span>
                    </label>
                    <input
                      type="text"
                      value={departmentAndSemester}
                      onChange={(e) => setDepartmentAndSemester(e.target.value)}
                      placeholder="e.g. S6 CSE, S4 EEE"
                      className="mt-1 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#141312]">
                      Contact Email or Phone <span className="text-[#EA3B28]">*</span>
                    </label>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="name@gecidukki.ac.in or phone"
                      className="mt-1 w-full border-2 border-[#141312] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* R {Evidence Available?} -> S [Upload Supporting Files] / T [Skip File Upload] */}
        {showEvidenceQuestion && (
          <section
            id="step-evidence"
            className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312] animate-reveal"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
              06 • Supporting Evidence
            </p>
            <h2 className="mt-1 font-editorial text-xl font-black text-[#141312]">
              Do you have photos, screenshots, or documents to attach?
            </h2>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setEvidenceAvailable(true)}
                className={`border-2 border-[#141312] px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                  evidenceAvailable === true
                    ? 'bg-[#141312] text-[#F6F3EC] shadow-[3px_3px_0px_#EA3B28]'
                    : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
                }`}
              >
                Yes, upload files
              </button>
              <button
                type="button"
                onClick={() => {
                  setEvidenceAvailable(false)
                  setEvidenceFiles([])
                  setRawEvidenceFiles([])
                }}
                className={`border-2 border-[#141312] px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                  evidenceAvailable === false
                    ? 'bg-[#141312] text-[#F6F3EC] shadow-[3px_3px_0px_#F7D336]'
                    : 'bg-[#F6F3EC] text-[#141312] hover:bg-[#F7D336]'
                }`}
              >
                No, skip upload
              </button>
            </div>

            {evidenceAvailable === true && (
              <div className="mt-5 border-t-2 border-dashed border-[#141312]/20 pt-5 animate-reveal">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files)
                    e.target.value = ''
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center border-2 border-dashed border-[#141312] bg-white px-4 py-6 text-center transition-colors hover:bg-[#F7D336]/20 cursor-pointer"
                >
                  <span className="font-editorial text-base font-black text-[#141312]">
                    Click to attach supporting files
                  </span>
                  <span className="mt-1 text-xs text-[#5E5850]">
                    Images, PDFs, or documents (metadata stored locally for this mockup)
                  </span>
                </button>

                {evidenceFiles.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {evidenceFiles.map((file, idx) => (
                      <li
                        key={`${file.name}-${idx}`}
                        className="flex items-center justify-between gap-2 border-2 border-[#141312] bg-[#F6F3EC] px-3 py-2 text-xs"
                      >
                        <span className="truncate font-mono font-semibold text-[#141312]">
                          {file.name}{' '}
                          <span className="font-sans font-normal text-[#686159]">
                            ({formatFileSize(file.size)})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          className="font-bold text-[#EA3B28] hover:text-[#141312] cursor-pointer"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        )}

        {/* U [Enter Expected Action] */}
        {showExpectedActionStep && (
          <section
            id="step-expected-action"
            className="border-2 border-[#141312] bg-[#FAF7F0] p-5 sm:p-6 shadow-[4px_4px_0px_#141312] animate-reveal"
          >
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA3B28]">
              07 • Expected Action
            </p>
            <label
              htmlFor="input-expected-action"
              className="mt-1 block font-editorial text-xl font-black text-[#141312]"
            >
              What action or outcome do you hope to see?
            </label>
            <textarea
              id="input-expected-action"
              rows={3}
              value={expectedAction}
              onChange={(e) => setExpectedAction(e.target.value)}
              placeholder="e.g. Repair the cooler before Monday, or raise this in the next Senate meeting..."
              className="mt-3 w-full resize-y border-2 border-[#141312] bg-white p-3.5 text-sm text-[#141312] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#EA3B28]"
            />
          </section>
        )}

        {/* Proceed to Review (U -> V) */}
        {showReviewTrigger && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 animate-reveal">
            <button
              type="button"
              onClick={onBack}
              className="text-sm font-bold text-[#4A453F] hover:text-[#141312] cursor-pointer"
            >
              ← Cancel
            </button>
            <button
              type="button"
              onClick={handleEnterReview}
              className="inline-flex items-center gap-2.5 border-2 border-[#141312] bg-[#EA3B28] px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-[4px_4px_0px_#141312] transition-all hover:translate-x-[1.5px] hover:translate-y-[1.5px] hover:shadow-[2.5px_2.5px_0px_#141312] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none cursor-pointer"
            >
              <span>Review Submission</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
