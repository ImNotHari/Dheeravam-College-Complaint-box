export type SubmissionType = 'complaint' | 'suggestion'

export type PrivacyPreference = 'anonymous' | 'confidential' | 'identified'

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

const STORAGE_KEY = 'dheeravan_geci_notes_v2'

const SEED_NOTES: ComplaintNote[] = [
  {
    code: 'GECI-1995',
    submissionType: 'complaint',
    category: 'Campus Facilities',
    subcategory: 'Drinking Water & Washrooms',
    subject: 'CS Block water cooler filter needs replacement',
    description:
      'Water cooler near the CS block ground floor has low flow and tastes metallic since last week.',
    relatedToPersonOrDept: true,
    personOrDeptDetails: {
      departmentOrOffice: 'Campus Maintenance',
      personNameOrRole: '',
      location: 'CS Block Ground Floor',
    },
    privacy: 'anonymous',
    evidenceAvailable: false,
    evidenceFiles: [],
    expectedAction: 'Replace filter cartridge and sanitize the dispenser.',
    status: 'Action Taken',
    createdAt: '2 days ago',
    unionReply: 'Reported to maintenance — filter was replaced this morning.',
  },
  {
    code: 'GECI-2026',
    submissionType: 'suggestion',
    category: 'Library & Academics',
    subject: 'Extend central library hours during university exams',
    description:
      'Keeping the central library open until 9 PM during exam weeks would help hostel and day-scholar students study quietly.',
    relatedToPersonOrDept: true,
    personOrDeptDetails: {
      departmentOrOffice: 'Central Library',
      personNameOrRole: 'Chief Librarian',
      location: 'Main Academic Block',
    },
    privacy: 'confidential',
    evidenceAvailable: false,
    evidenceFiles: [],
    expectedAction: 'Pilot extended hours (until 9 PM) during upcoming semester exams.',
    status: 'Under Review',
    createdAt: 'Yesterday',
    unionReply: 'Discussing extended hours with the Principal and Librarian this week.',
  },
]

function loadNotes(): ComplaintNote[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_NOTES
    const parsed = JSON.parse(raw) as ComplaintNote[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_NOTES
  } catch {
    return SEED_NOTES
  }
}

function saveNotes(notes: ComplaintNote[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
  } catch {
    // Ignore storage quota errors
  }
}

export type NewSubmissionInput = Omit<ComplaintNote, 'code' | 'status' | 'createdAt' | 'unionReply'>

export function createSubmission(input: NewSubmissionInput): ComplaintNote {
  const existing = loadNotes()
  let code = `GECI-${Math.floor(1000 + Math.random() * 9000)}`
  while (existing.some((n) => n.code === code)) {
    code = `GECI-${Math.floor(1000 + Math.random() * 9000)}`
  }

  const note: ComplaintNote = {
    ...input,
    code,
    status: 'Received',
    createdAt: 'Just now',
  }

  saveNotes([note, ...existing])
  return note
}

export function findNoteByCode(rawCode: string): ComplaintNote | undefined {
  const normalized = rawCode.trim().toUpperCase()
  if (!normalized) return undefined
  return loadNotes().find((n) => n.code.toUpperCase() === normalized)
}
