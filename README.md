# Dheeravam College Complaint Box

A React, TypeScript, and Tailwind CSS web mockup for the Dheeravam Student Union complaint and idea box at Government Engineering College Idukki. Students can submit complaints or suggestions through a progressive form and check submission status with a tracking code.

## What it does

The landing page gives students two actions: opening the submission form or checking an existing note.

The submission form reveals each section only after the previous step is answered:

1. Choose whether the submission is a complaint or a suggestion.
2. Pick a complaint category and subcategory (or enter a custom topic under Other via "Not found your category?"), or enter a suggestion category.
3. Add a subject and description.
4. Optionally attach details about a related person, department, or campus location.
5. Pick a privacy level: Anonymous (no identity fields stored) or Confidential (student details collected for Union Core follow-up).
6. Optionally attach supporting file metadata and state the expected action.
7. Review all entered fields, fix any missing items via direct jump links, accept the declaration, and submit to receive a `GECI-XXXX` tracking code.

The "Check a note" modal looks up any submitted code in browser `localStorage` and includes two sample codes (`GECI-1995` and `GECI-2026`) so the status view can be tested right away.

## Tech stack

- React 19 and TypeScript
- Vite 6
- Tailwind CSS v4

## Project structure

- `src/App.tsx` handles the full-width header, landing hero, view transitions, and modal state.
- `src/components/ComplaintBoxIllustration.tsx` renders the inline SVG complaint box illustration.
- `src/components/SubmissionForm.tsx` implements the progressive form, validation, review screen, and confirmation view.
- `src/components/CheckNoteModal.tsx` renders the tracking code lookup modal.
- `src/lib/notesStore.ts` defines submission types, category presets, seed data, and `localStorage` persistence.

## Running locally

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

To type-check and build the production bundle:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Current limitations

Because this is a frontend mockup, submissions and file metadata are stored only in browser `localStorage` and do not persist across devices or connect to a backend server.
