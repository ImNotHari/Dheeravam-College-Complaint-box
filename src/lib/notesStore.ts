import { supabase } from './supabase'

export type SubmissionType = 'complaint' | 'suggestion'

export type PrivacyPreference = 'anonymous' | 'confidential'

export type NoteStatus = 'Received' | 'Under Review' | 'Action Taken'

export interface PersonOrDeptDetails {
  departmentOrOffice: string
  personNameOrRole: string
  location: string
}

export interface StudentIdentityDetails {
  fullName: string
  registerNumber: string
  departmentAndSemester: string
  contact: string
}

export interface UploadedEvidence {
  name: string
  size: number
  type: string
  storagePath?: string
}

export interface ComplaintNote {
  code: string
  submissionType: SubmissionType
  category: string
  subcategory?: string
  subject: string
  description: string
  relatedToPersonOrDept: boolean
  personOrDeptDetails?: PersonOrDeptDetails
  privacy: PrivacyPreference
  identityDetails?: Partial<StudentIdentityDetails>
  evidenceAvailable: boolean
  evidenceFiles: UploadedEvidence[]
  expectedAction: string
  status: NoteStatus
  createdAt: string
  unionReply?: string
}

export const COMPLAINT_CATEGORIES: Record<string, string[]> = {
  'Hostel & Mess': [
    'Mess Food Quality & Hygiene',
    'Room Maintenance & Water',
    'Hostel Wi-Fi & Electricity',
    'Curfew / Hostel Rules',
    'Other Hostel Issue',
  ],
  'Academics & Exams': [
    'Timetable & Scheduling',
    'Lab Equipment & Facilities',
    'Internal Evaluation / Attendance',
    'Library & Study Resources',
    'Other Academic Issue',
  ],
  'Campus Facilities': [
    'Drinking Water & Washrooms',
    'Classrooms & Projectors',
    'Campus Wi-Fi & Network',
    'Canteen & Stationery',
    'Grounds & Sports Facilities',
  ],
  'Administration & Office': [
    'Scholarship & Fee Processing',
    'Certificates & Documentation',
    'Bus / Transport Pass',
    'General Office Delay',
  ],
  'Safety & Conduct': [
    'Campus Safety & Lighting',
    'Harassment / Misconduct',
    'Ragging Concern (Priority)',
    'Accessibility Issue',
  ],
  Other: ['General Campus Grievance', 'Student Welfare', 'Miscellaneous'],
}

export const SUGGESTION_CATEGORY_PRESETS: string[] = [
  'Campus Infrastructure',
  'Tech & Arts Events',
  'Library & Academics',
  'Hostel & Mess Improvements',
  'Clubs & Sports',
  'Sustainability & Green Campus',
]

export type NewSubmissionInput = Omit<ComplaintNote, 'code' | 'status' | 'createdAt' | 'unionReply'>

interface DbNoteRow {
  code: string
  submission_type: SubmissionType
  category: string
  subcategory: string | null
  subject: string
  description: string
  related_to_person_or_dept: boolean
  person_or_dept_details: PersonOrDeptDetails | null
  privacy: PrivacyPreference
  identity_details?: Partial<StudentIdentityDetails> | null
  evidence_available: boolean
  evidence_files: UploadedEvidence[] | null
  expected_action: string
  status: NoteStatus
  union_reply: string | null
  created_at: string
}

function formatRelativeTimestamp(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso

  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`

  const now = new Date()
  const isSameDay = date.toDateString() === now.toDateString()
  if (isSameDay) {
    return `Today, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return `Yesterday, ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }

  const diffDays = Math.floor(diffMs / 86400000)
  if (diffDays < 7) return `${diffDays} days ago`

  return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
}

function mapDbRowToNote(row: DbNoteRow): ComplaintNote {
  return {
    code: row.code,
    submissionType: row.submission_type,
    category: row.category,
    subcategory: row.subcategory ?? undefined,
    subject: row.subject,
    description: row.description,
    relatedToPersonOrDept: row.related_to_person_or_dept,
    personOrDeptDetails: row.person_or_dept_details ?? undefined,
    privacy: row.privacy,
    identityDetails: row.identity_details ?? undefined,
    evidenceAvailable: row.evidence_available,
    evidenceFiles: Array.isArray(row.evidence_files) ? row.evidence_files : [],
    expectedAction: row.expected_action,
    status: row.status,
    createdAt: formatRelativeTimestamp(row.created_at),
    unionReply: row.union_reply ?? undefined,
  }
}

export async function uploadEvidenceFiles(files: File[]): Promise<UploadedEvidence[]> {
  if (files.length === 0) return []

  const uploaded: UploadedEvidence[] = []
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${crypto.randomUUID()}/${safeName}`
    const { error } = await supabase.storage.from('evidence').upload(storagePath, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    })

    if (error) {
      throw new Error(`Failed to upload "${file.name}": ${error.message}`)
    }

    uploaded.push({
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      storagePath,
    })
  }

  return uploaded
}

export async function getEvidenceSignedUrl(storagePath: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from('evidence')
    .createSignedUrl(storagePath, 3600)

  if (error || !data?.signedUrl) {
    return null
  }
  return data.signedUrl
}

export async function createSubmission(input: NewSubmissionInput): Promise<ComplaintNote> {
  const { data, error } = await supabase.rpc('submit_complaint_note', {
    p_submission_type: input.submissionType,
    p_category: input.category,
    p_subcategory: input.subcategory ?? null,
    p_subject: input.subject,
    p_description: input.description,
    p_related_to_person_or_dept: input.relatedToPersonOrDept,
    p_person_or_dept_details: input.personOrDeptDetails ?? null,
    p_privacy: input.privacy,
    p_identity_details: input.privacy === 'confidential' ? (input.identityDetails ?? null) : null,
    p_evidence_available: input.evidenceAvailable,
    p_evidence_files: input.evidenceFiles,
    p_expected_action: input.expectedAction,
  })

  if (error) {
    throw new Error(error.message)
  }

  const row = Array.isArray(data) ? (data[0] as DbNoteRow | undefined) : (data as DbNoteRow | null)
  if (!row) {
    throw new Error('Submission succeeded but no note record was returned.')
  }

  return mapDbRowToNote(row)
}

export async function findNoteByCode(rawCode: string): Promise<ComplaintNote | undefined> {
  const normalized = rawCode.trim().toUpperCase()
  if (!normalized) return undefined

  const { data, error } = await supabase.rpc('lookup_note_by_code', {
    p_code: normalized,
  })

  if (error) {
    throw new Error(error.message)
  }

  const row = Array.isArray(data) ? (data[0] as DbNoteRow | undefined) : (data as DbNoteRow | null)
  return row ? mapDbRowToNote(row) : undefined
}

export async function getAllNotes(): Promise<ComplaintNote[]> {
  const { data, error } = await supabase
    .from('complaint_notes')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data as DbNoteRow[]).map(mapDbRowToNote)
}

export async function updateNoteStatus(
  code: string,
  status: NoteStatus,
  unionReply?: string,
): Promise<ComplaintNote | undefined> {
  const normalized = code.trim().toUpperCase()
  const trimmedReply = unionReply?.trim()

  const { data, error } = await supabase
    .from('complaint_notes')
    .update({
      status,
      union_reply: trimmedReply ? trimmedReply : null,
    })
    .eq('code', normalized)
    .select('*')
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return data ? mapDbRowToNote(data as DbNoteRow) : undefined
}

export async function signInAdmin(usernameOrEmail: string, password: string): Promise<void> {
  const trimmed = usernameOrEmail.trim().toLowerCase()
  const email = trimmed.includes('@')
    ? trimmed
    : trimmed === 'admin1234'
      ? 'admin@dheeravam.geci'
      : `${trimmed}@dheeravam.geci`

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    throw new Error('Invalid union credentials. Please check your ID and password.')
  }
}

export async function signOutAdmin(): Promise<void> {
  await supabase.auth.signOut()
}
