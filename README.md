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

## Screenshots

Landing page with the Dheeravam header, hero actions, and complaint box illustration:

![Landing page](docs/screenshots/01-landing.png)

Progressive form showing category selection, the custom "Not found your category?" input under Other, subject, and description:

![Progressive submission form](docs/screenshots/02-form-progressive.png)

Review screen before accepting the declaration:

![Review screen](docs/screenshots/03-review.png)

Confirmation view with the generated tracking code after the note drops into the box:

![Submission confirmed](docs/screenshots/04-confirmed.png)

Status lookup modal displaying a submitted note:

![Check status modal](docs/screenshots/05-check-status.png)

## Form control flow

```mermaid
flowchart TD
    A([Start]) --> B[Select Submission Type]

    B --> C{Complaint or Suggestion?}

    C -->|Complaint| D[Select Complaint Category]
    C -->|Suggestion| E[Enter Suggestion Category]

    D --> F[Select Subcategory]
    F --> F2{Other: Not found your category?}
    F2 -->|Yes| F3[Enter Custom Category Text]
    F2 -->|No| G[Enter Subject]
    F3 --> G
    E --> H[Enter Suggestion Subject]

    G --> I[Enter Description]
    H --> I

    I --> J{Related to a Person or Department?}
    J -->|Yes| K[Enter Person or Department Details]
    J -->|No| L[Skip]
    K --> M[Select Privacy Preference]
    L --> M

    M --> N{Privacy Preference}
    N -->|Anonymous| O[Skip Identity Details]
    N -->|Confidential| Q[Enter Student Details for Union Core]

    O --> R{Evidence Available?}
    Q --> R

    R -->|Yes| S[Upload Supporting Files]
    R -->|No| T[Skip File Upload]

    S --> U[Enter Expected Action]
    T --> U

    U --> V[Review Submitted Information]
    V --> W{All Required Fields Valid?}

    W -->|No| X[Jump to and Fix Missing Fields]
    X --> V

    W -->|Yes| Y[Accept Declaration]
    Y --> Z[Submit Form]

    Z --> AA[Display Confirmation and Tracking Code]
    AA --> AB([End])
```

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
