# Kartuli — ქართული design system

Approved design direction. The shared styles, self-hosted fonts, responsive café artwork, and app icons are bundled with the A1 MVP.

## Brand and visual direction

Kartuli takes its visual cues from a contemporary Georgian editorial, with warm paper tones, wine-red ink, generous Georgian type, and illustrations drawn from everyday life. The bilingual wordmark pairs “Kartuli” with “ქართული” at comparable visual weight. A thin burgundy rule and a restrained crop of a Tbilisi café terrace unify the first lesson and its dashboard entry point. Color and illustration establish place, while reading and exercise surfaces stay plain and legible.

The primary mark is the Mkhedruli letter “ქ” centered in a burgundy square. Use the full wordmark in the desktop shell and during onboarding. Build square and maskable app icons from the mark with ample clear space. Provide a Georgian language annotation when the full wordmark appears in accessible text.

### Home and café lesson artwork

![A café table overlooking a street with carved wooden balconies in an imagined old Tbilisi scene](design/tbilisi-cafe-concept.png)

This generated editorial image explores the visual direction. Use the architecture and warm tones as scene-setting on Home. Crop toward the table and burgundy saucer on small screens. Cultural review and production image optimization belong to the design milestone.

## Color

| Token | Light | Dark | Use |
|---|---|---|---|
| Canvas | `#FBF7F1` | `#181315` | App and reading backgrounds |
| Surface | `#FFFFFF` | `#251D20` | Forms, menus, lesson answer areas |
| Subtle surface | `#F1E8DE` | `#312528` | Dialogue context, active navigation, optional support |
| Text | `#24191A` | `#F9EFE9` | Core text and Georgian examples |
| Muted text | `#675656` | `#CDBAB7` | Translations, captions, secondary details |
| Accent | `#7D223E` | `#F0A7B9` | Primary actions, active state, text links |
| On accent | `#FFFFFF` | `#36111F` | Text and icons on accent |
| Divider | `#DCCDC4` | `#4D3D41` | Decorative rules between grouped content |
| Control border | `#937970` | `#A88E93` | Required boundaries for form controls |
| Focus | `#155C70` | `#86D0E0` | Focus outlines |
| Success | `#226047` | `#8DD6B3` | Confirmed answers and saved states |
| Caution | `#795117` | `#F2C583` | Self-assessed results and recoverable issues |
| Error | `#A82B35` | `#FFACB0` | Incorrect answers and errors |

Use the system theme by default and offer Light, Dark, and System in Settings. Persist the choice and apply it before drawing the app shell. Keep semantic colors on canvas, surface, or subtle surface with a label or icon and text. Dark theme artwork can sit on a subtle surface in its original colors. Use numeric contrast checks for token changes and verify interactive states in context.

## Typography and layout

- Set Latin navigation and body text in Source Sans 3. Use Noto Sans Georgian for Georgian UI and study text. Reserve Source Serif 4 and Noto Serif Georgian for editorial headings and the wordmark. Self-host open-licensed WOFF2 assets with their licenses. Include system and serif fallbacks and cache the core reading fonts for offline use.
- Use a 16 px base with 1.5 line height. Dialogue and Georgian reading start at 22 px with 1.6 line height. Allow text enlargement in Reading Lab and browser zoom throughout. Georgian exercise prompts can grow to 28 px. Use 24–32 px section titles and a 32–48 px page title. Keep translations at 16 px and reserve 14 px for captions.
- Expose Georgian passages with `lang="ka"`. Preserve input text and Mkhedruli letter shapes. Use Latin transliteration as separate text with selectable reveal options.
- Use a spacing scale of 4, 8, 12, 16, 24, 32, 48, and 64 px. Adopt 8 px corner radii for controls and 12 px for the few primary panels. Use shadows for elevated menus and dialogs. Divide other groups with spacing and rules.
- Constrain study lines to about 55–68 Latin characters and size Georgian passages by readable line length. Cap the shell content area at 1280 px. Use a single 720 px reading or lesson column for uninterrupted study.

| Viewport | Navigation and layout |
|---|---|
| Under 640 px | 16 px gutters. Home, Learn, Practice, Review, and Progress in a bottom bar. Practice lists Vocabulary and the four studios and labs. Open Settings from a labelled control in the shell header. Use a scrollable single column and reserve safe-area space around the bar. |
| 640–1023 px | 24 px gutters. Use a narrow navigation rail with visible labels or a labelled menu. Dashboard groups can share a row when their content fits. Study screens retain one primary column. |
| 1024 px and above | Full grouped sidebar, about 224 px wide. Use a main column and a narrower right rail on Home and Progress. Give lessons a centered study column with an optional context rail. |

## Screen compositions

| Screen | Composition and primary interaction |
|---|---|
| Home | Open with “გამარჯობა!” and the current course level. Put the next communicative outcome and Continue learning in a wide feature panel. Use a separate Today list for the study goal, due review, and reading and speaking suggestions. Render the weekly overview as seven labelled days with actual activity. On mobile, show continuation first, followed by Today and the week. |
| Learn | Organize the course by CEFR level and outcome. Display units as a grouped outline with progress beside each lesson. Offer a placement assessment and alphabet support from predictable entry points. Give unavailable future content a clear status and keep available study open. |
| Lesson | Keep the outcome, stage name and count, and exit visible. Open with a scene and a short objective. Subsequent screens combine vocabulary, dialogue, grammar discovery, practice, production, simulated conversation, speaking, assessment, and review. Use one primary action for each stage. Put feedback directly after the learner’s answer, with the correction and the form they can try next. On mobile use a compact step header and place the action in normal scroll flow when a keyboard is open. |
| Vocabulary | Provide search, meaningful filter controls, and a scannable list headed by Georgian. On mobile, open filters in a labelled sheet and place definitions and examples in an expandable detail panel. Allow a learner to favorite a word and start recall practice from its details. |
| Conversation Studio | Frame the scenario with setting, goal, and difficulty. Present speaker names and Georgian messages in an accessible transcript. In Guided mode show suggestions and translation. Offer an input or revealable model response in Independent and Challenge modes according to the exercise. Keep the latest prompt and response together when space allows. On completion, summarize completed turns and the phrases the learner can review. |
| Reading Lab | Lead with passage title, optional glossary, and a reading timer the learner starts. Keep aids alongside the text on desktop and in a separate expandable area on mobile. Show comprehension alongside speed and record both after the attempt. |
| Grammar Lab | Build the visual pattern from labelled word segments and examples. Use underlines or brackets and readable labels for roles such as subject and ending. Follow with a manipulation task and a conversational application. |
| Speaking Studio | Show the situation and prompt above the recording controls. Make recording state, duration, playback, delete, and self-assessment clear. Present a say-aloud and self-check path when microphone access is unavailable or declined. |
| Review | Give a due count and source. Present one active recall item, then reveal its answer, example, and Again, Hard, Good, Easy ratings. Keep the rating group in a consistent order. Provide a next-due summary or an empty state once reviews are up to date. |
| Progress | Show lesson activity, comprehension alongside reading speed, and due and retained items. Include weekly and monthly controls, with text or tables for chart values. Identify self-assessed skills where recorded. Explain which activity will populate an empty view. |
| Settings | Group appearance, Georgian text and transliteration, audio and microphone controls, offline status, and progress backup. Use explicit confirmation for data replacement and report file validation errors near the import control. |

### Dashboard composition

```text
Desktop                               Mobile
┌────────┬──────────────────┬──────┐   ┌─────────────────┐
│ Kartuli│ გამარჯობა!        │      │   │ Kartuli       A1│
│ Home   │ A1 · Beginner    │      │   │ გამარჯობა!      │
│ Learn  │                  │Today │   │ Next lesson     │
│ ...    │ Next lesson      │Review│   │ Continue        │
│        │ Continue   [art] │Read  │   │ Today           │
│        │                  │Speak │   │ Weekly activity │
│        │ Weekly activity  │      │   │ Bottom nav      │
└────────┴──────────────────┴──────┘   └─────────────────┘
```

### Guided practice interaction

The learner sees a scene and hears a reference when available. They build or type a response, submit it, and receive feedback beneath their answer. A valid alternative can appear below the reference. For self-assessed exercises, the learner compares their response against concrete criteria. After feedback, a single button moves to the next task. Exiting returns the learner to the saved stage when progress is available.

## Components and states

- Set primary and secondary button heights to at least 44 px. Use filled accent for the main action, outlined controls for secondary actions, and underlined links for inline navigation. Icon-only controls have accessible names and tooltips where helpful.
- Give each input a persistent label, relevant input language, and a visible focus ring with a gap. Associate help and errors with the control. Preserve the learner’s answer when feedback or error appears.
- Give choice rows a radio or checkbox indicator, full-row activation and visible selected state. Offer keyboard-accessible move controls for ordering and matching, including any activity that supports dragging.
- Design inline feedback around an explicit text result and explanation. Announce brief updates politely, pair semantic color with labels, and make full feedback available by navigation. Keep focus stable when answers are checked.
- Use a clear progress label such as “3 of 10 stages”. Save lesson position separately from completion and show actual measured values in progress views. Offer next actions in empty states that have no prior activity.
- Use a measured loading state that retains the intended region’s dimensions, with a relevant textual status for long work. Provide retries for recoverable data errors, and present restore errors before altering any progress.

## Accessibility and assets

- Target WCAG 2.2 AA and verify keyboard order, 200% zoom, 320 px reflow, touch targets, and screen-reader labels in both themes. Maintain at least 4.5:1 for normal text and 3:1 for visible control outlines and graphical states. Check composited focus outlines, selected controls, and all feedback states.
- Honor reduced-motion preferences with instant transitions. When enabled, use short transitions for state changes and course progress. Keep timing optional where it would block study, and pair media with readable scripts.
- Commission or generate original editorial illustrations of relevant scenes. Start with one Tbilisi café terrace for Home and the ordering lesson, then add art only when it sets a study context. Review cultural details and keep signs and exercise text as live, translatable text. Use descriptive alt text when a picture is part of an exercise and empty alt text for decorative use.
- Use responsive AVIF or WebP imagery with dimensions and sensible crops. Aim for less than 200 KB for the initial feature image and load later practice images when needed. Store app icons and approved core illustrations with the static app for offline use. Use Lucide icons consistently and preserve a visible label when an icon’s meaning might be unfamiliar.

The starter illustration is bundled in `public/art/` as 720 px and 1200 px WebP variants, approximately 80 KB and 166 KB. Install icons live in `public/icons/` and include 192 px, 512 px, and 512 px maskable PNGs. The four font subsets in `public/fonts/` come from their Fontsource variable packages at version 5.3.2 and include their SIL Open Font License files.
