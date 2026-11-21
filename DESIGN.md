# DESIGN.md: ATS CV Generator (Google Workspace & GDG Editorial Utility)

## Design Read & Liveliness Dials

Reading this as: Stateless client-side ATS CV editor and live A4 document previewer for job seekers and students, in a clean Google Workspace / Material Design 3 editorial utility style, dial **ENERGY 1 / RHYTHM 2 / MOTION 1**.

- **Dial:** `ENERGY 1 / RHYTHM 2 / MOTION 1`
- **Focal Point:** The live A4 monochrome document canvas on the right (desktop) and active form section card on the left.
- **Identity Motif:** The four-color Google Developer Groups (GDG) geometric pill mark in the header (`#4285F4`, `#EA4335`, `#FBBC04`, `#34A853`) paired with strict 1px hairline borders and a 4px left status edge that lights up only on active focus or validation error.

## Written Reasons for Visual Decisions (R-31 & Purpose-Gate)

1. **Color Palette (R-01, R-29):** Neutral paper-and-slate base (`#F8F9FA` background, `#FFFFFF` surface, `#202124` ink) with one primary interactive accent (`#1A73E8` Google Blue, 4.51:1 contrast on white) and semantic status colors (`#137333` green for valid/saved, `#C5221F` red for validation error) so the editor feels like a precision document tool while the A4 preview stays 100% monochrome black-on-white for ATS compliance.
2. **Left Status Edge Override (R-01, R-31, R-37):** Per owner confirmation under R-37, the 4px left stripe on section cards is not static rainbow decoration; it marks real state only (`#1A73E8` when the section is actively focused/edited, `#C5221F` when a mandatory section has a validation error, `#137333` when a mandatory section is complete, and neutral transparent/hairline when idle).
3. **Initial Form State Override (R-23, R-37, R-38):** Per owner confirmation under R-37, all form fields start empty with honest placeholders (`Contoh: Budi Santoso`, `email@domain.com`) so no fabricated filler data appears uninvited, while an explicit "Muat Contoh CV" button lets users test the preview with one click.
4. **Typography (R-06):** `Plus Jakarta Sans` is used for UI headings and buttons to echo Google Sans geometric clarity, `Inter` for high-legibility form controls at 14px-16px, and standard `Arial / Helvetica / Calibri` locked inside the A4 preview, PDF, and DOCX outputs so ATS parsers read every character reliably.
5. **Border Radius Hierarchy (R-11):** Primary action buttons use `rounded-full` (pill) for Google Material 3 action affordance, section containers use `rounded-xl` (12px), text inputs use `rounded-lg` (8px), status tags use `rounded-md` (6px), and the A4 document sheet uses `rounded-none` (0px) to represent physical paper.
6. **Elevation & Shadows (R-12):** Form cards sit flat on `#F8F9FA` using 1px hairline borders (`#DADCE0`) and 3:1 control borders (`#747775`); a subtle elevation shadow is reserved solely for the A4 paper sheet (`shadow-sm`) and sticky action bars to separate the physical document output from the editor chrome.
7. **Section Rhythm & Composition Variation (R-05, R-14):** Instead of repeating identical cards, sections vary by data structure: Headline uses a 2-column personal metadata grid; Summary uses a prose textarea with word counter; Work/Education/Projects/Organization use timeline entry blocks with dynamic bullet lists; Competition/Certification use compact 2-column inline ledger rows; Skills uses a category-to-comma-list matrix.
8. **Icons (R-04):** Minimal inline SVG icons are used only where they reinforce concrete document actions (download file, add entry, delete row, jump to section, theme toggle) and are always paired with visible text or explicit `aria-label`.
9. **Motion (R-19):** Restricted to `MOTION 1` (instant live preview updates and 150ms hover/focus transitions), automatically disabled under `prefers-reduced-motion: reduce`.
10. **Theme Support (R-21, R-34):** Ships in Google Workspace Light mode by default with a working Light/Dark editor theme toggle that preserves 4.5:1 text contrast and 3:1 control boundary contrast in both modes while keeping the A4 CV sheet strictly black-on-white.
