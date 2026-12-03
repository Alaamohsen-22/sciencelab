# Accessibility audit and plan (2026-12-03)

Scope: live site as of main a2d63e5 plus inline zoom (branch feat/inline-zoom-20261203). Checked with axe-core (WCAG 2.0/2.1 A+AA and best practice), Pixel 7 emulation (412px, touch), and a code read. Not tested with a real screen reader (TalkBack, NVDA) or switch device.

## Already supported
- Arabic, right-to-left, `lang="ar"`; pinch zoom is allowed (viewport does not lock scale).
- Reduced motion: 20 files respect `prefers-reduced-motion`, plus a manual "حركة هادئة" toggle.
- Audio: narration with on-screen captions, mute/unmute button, separate effects mute.
- Labels: about 75 `aria-label`, 17 live regions for feedback, `aria-pressed` on toggles, visible focus outline.
- Answers shown with text and a check mark, not color alone (to confirm per quiz).
- Touch alternatives to drag: tap an electron then tap the target; zoom buttons are real buttons.
- Base text 18px, smallest text 15px.
- Adaptive learning (levels) exists, but it adapts difficulty, not disability needs.

## Measured gaps (axe + counts)
| Gap | Evidence | Fix size |
|---|---|---|
| Color contrast fails (serious) | 1 node on bonds pages, 9 nodes on compounds station pages | small (CSS colors) |
| Lists broken for screen readers (serious) | `ul/ol` with non-`li` children, 1-2 per bonds page | small |
| No level-1 heading on lesson pages; heading order skips on catalog | axe | small |
| Wrong ARIA roles | 5-8 nodes per bonds page | small |
| Touch targets under 44px | 1-10 per page (e.g. 10 of 73 on compounds step 1) | small |
| No skip-to-content link, no main landmark on all pages | code read | small |
| No user control for text size, spacing, or high contrast | none exist | medium |
| No dyslexia-friendly font option | none exist | medium (needs a bundled Arabic-friendly font, no external CDN) |
| Color-blind safety not verified | electron colors (purple vs teal) and red/green feedback rely on color | medium (add shapes/patterns, check with simulator) |
| Keyboard / switch use not verified | few keydown handlers; drag has tap alternative but order and focus after actions untested | medium |
| Screen reader flow untested | simulation state changes are mostly visual; only some live regions | medium-large |
| Captions only for narration; no transcript page for long audio | narration shows captions while playing; recorded teacher audio has no full text view | medium |
| Zoom/pan controls | inline zoom works by touch; keyboard users cannot pan the zoomed box (no tabindex or arrow keys), no screen-reader description of diagrams (`aria-label` only) | small-medium |
| No sign-language, no simplified-Arabic (easy-read) mode | none | larger, content work |

## Proposed plan (nothing published)
1. Quick fixes (about half a day): contrast, lists, headings, roles, 44px targets, skip link, main landmark, keyboard focus and arrow-key panning on zoomed diagrams.
2. Accessibility panel (button in the top bar, saved per student): text size (A- / A / A+), line spacing, high-contrast theme, calm mode, dyslexia-friendly font, "read every page aloud" toggle.
3. Color-blind safe cues: shapes and labels on electrons and on correct/wrong answers; test with simulators.
4. Screen reader and keyboard pass: describe each diagram in words, announce simulation steps, make drag fully keyboard operable; test with TalkBack on Android.
5. Transcripts: a "show text" button for each recorded audio.
6. Easy-read mode and sign language: only if she needs it (needs content decisions).

Ask first: which needs matter most (vision, hearing, motor, dyslexia/learning, color blindness, attention)? That sets the order of steps 2-6.
