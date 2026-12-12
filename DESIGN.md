# Design System: Dheeravan College Complaint Box

This document describes the visual language, color tokens, typography, layout structure, and component patterns used in the Dheeravan Student Union complaint and idea box web application.

## 1. Visual Direction

The interface uses an editorial print and zine-inspired neo-brutalist style:
- Warm off-white paper canvas with a subtle SVG grain overlay rather than sterile white backgrounds.
- Sharp 2px ink borders and hard-offset drop shadows (`0px` blur) instead of soft diffuse shadows.
- Hand-drawn ink line illustrations paired with high-contrast typographic hierarchy.
- Progressive disclosure in the form so students only see the next step after completing the current one.

## 2. Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Paper Canvas | `#F6F3EC` | Main page background and modal surfaces |
| Card Surface | `#FAF7F0` | Form cards, review containers, and input containers |
| Primary Ink | `#141312` | Primary text, borders, and hard-offset shadows |
| Illustration Ink | `#181615` | SVG stroke outlines and hatching lines |
| Secondary Copy | `#282624` / `#4A453F` | Subtitles, helper text, and muted labels |
| Box Red (Primary CTA) | `#EA3B28` / `#E93E2B` | Primary action buttons, progress bar fill, step labels, and box front face |
| Box Red Shadow | `#C93020` / `#C42C1D` | 3D right side face and rim of the complaint box |
| Box Red Highlight | `#F04C38` | Top lid surface of the complaint box |
| Tape Yellow | `#F7D336` | Active chip highlights, tilted confirmation/review tags, and focus accents |
| Status Received | `#EDE7DA` | Default badge background for newly received notes |
| Status Action Taken | `#D7F5D0` | Badge background for resolved notes |
| Validation Error BG | `#FDE4E1` | Missing-field callout container on the review screen |

## 3. Typography

Fonts are loaded in `index.html` and configured in `src/index.css`:

- **Display / Editorial Serif (`Fraunces`)**:
  - Used for hero headlines (`48px` to `74px`, weight `900`, `line-height: 1.03`, `letter-spacing: -0.035em`), section headings, and tilted tags.
  - Variable axes: `"SOFT" 75, "WONK" 1` for `.font-editorial`.
- **Body / UI Sans (`DM Sans`)**:
  - Default font for descriptions, form inputs, buttons, and metadata (`14px` to `18.5px`).
- **Tracking Code / Counts (`monospace`)**:
  - Used for `GECI-XXXX` tracking codes, character counters, and attached file sizes.

## 4. Elevation, Borders, and Interactive States

- **Borders**: Crisp `2px solid #141312` (`border-2 border-[#141312]`) on cards, buttons, inputs, and modals.
- **Hard Offset Shadows**:
  - Primary CTA button: `shadow-[4px_4px_0px_#141312]`
  - Form sections & review cards: `shadow-[4px_4px_0px_#141312]` to `shadow-[6px_6px_0px_#141312]`
  - Active category pills: `shadow-[2px_2px_0px_#141312]` or `shadow-[3px_3px_0px_#EA3B28]`
- **Button Press Feedback**:
  - Primary red buttons translate toward their shadow on hover (`translate-x-[1.5px] translate-y-[1.5px]`) and flatten completely on active click (`translate-x-[4px] translate-y-[4px] shadow-none`).
- **Secondary Text Actions**:
  - The hero `Check status` action uses a hand-drawn curved SVG underline and an inline arrow that nudges `4px` right on hover.

## 5. Layout and Spacing

- **Full-Width Header (`App.tsx`)**:
  - Spans 100% of the viewport width with a `1.75px` bottom border (`#1A1918`).
  - Left: Malayalam Dheeravam wordmark (`src/assets/dheeravan-logo.png`) rendered with `mix-blend-multiply` so it blends into the `#F6F3EC` canvas.
  - Right: Contextual `← Back` link when inside the submission form.
- **Main Container**:
  - Centered `max-w-[1200px]` container with responsive horizontal padding (`px-6 sm:px-10 md:px-14 lg:px-16`).
  - Landing hero uses a 12-column grid (`lg:col-span-7` copy on the left, `lg:col-span-5` static complaint box illustration on the right).
- **Form Container**:
  - Single-column `max-w-3xl` layout with `space-y-6` between unlocked step cards and a live progress bar at the top right.
- **Scrollbar Stability**:
  - `scrollbar-gutter: stable` on `html` prevents horizontal layout shifts as progressive form sections expand the page height.

## 6. Illustrations and Motion

- **Hero Illustration (`src/components/ComplaintBoxIllustration.tsx`)**:
  - Kept completely static in the hero section so the landing page reads like a clean print poster.
- **Page and Hero Transitions (`src/index.css`, `src/App.tsx`)**:
  - View switching between landing and form uses a two-stage transition: `animate-page-exit` (`240ms`) followed by `animate-page-enter` (`480ms`).
  - Hero text and CTA rows use staggered `animate-hero-1`, `animate-hero-2`, and `animate-hero-3` entrances.
  - Progressive form sections use `animate-reveal` (`200ms` opacity fade) with no vertical jump to avoid selection jitter.
- **Submission Confirmation Animation (`src/components/NoteDropConfirmation.tsx`)**:
  - Plays only upon completing the final step (`mode === 'confirmed'`).
  - Uses an SVG `<clipPath>` aligned to the slot mouth (`#confirm-slot-clip`) so the falling note slides cleanly inside the box while the box settles downward (`confirmBoxSettle`).
- **Accessibility**:
  - All keyframe animations are disabled under `@media (prefers-reduced-motion: reduce)`.
