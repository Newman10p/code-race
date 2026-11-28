# CodeRace UI refresh

## Goal
Make the whole platform feel cohesive, deliberately designed, and comfortable on phones, laptops, and wide screens—not like a collection of generic dashboard cards. Include the previously discussed messenger redesign, while preserving existing functionality.

## Scope and boundaries
- UI and presentation only: navigation, layouts, typography, surfaces, controls, and interaction feedback.
- Preserve routes, role permissions, school restrictions, optimistic chat sending, profile name limits, competition timing, and anti-cheat rules.
- Keep the dark CodeRace identity, cyan accent, Inter body text, JetBrains Mono code text, and existing wallpaper choices. No light mode.
- Keep the black base; use neutral elevated surfaces to improve separation. Reduce repeated neon outlines and make the honeycomb pattern quieter behind reading areas. Reserve glow for important actions and active states; no decorative glow blobs.
- Do not add assignments, notifications infrastructure, analytics, hidden-test grading, or other functionality discussed separately.
- Hands-on testing stays with the user. Do not run automated tests or browser verification; inspect compilation diagnostics during implementation and clearly label the finished UI as untested.

## Phase 1 — Shared navigation and visual foundation
- Replace the crowded row of links with role-aware navigation grouped around Curriculum, Competitions, Community, and Management.
- Use a compact desktop side navigation and restrained top bar; collapse navigation on smaller screens without hiding essential destinations.
- Provide an account menu leading to Settings, with name, school, and verified role when available. Keep Manual accessible.
- Clearly distinguish the active section and its child page. Preserve every existing destination and access restriction.
- Standardize surface levels, subtle dividers, readable text contrast, spacing, button styles, focus states, and status colors.
- Use cyan for primary actions, emerald for success/live states, amber for pending/warnings, and crimson for errors or disqualification—not neon everywhere.

## Phase 2 — Consistent page structure throughout the system
- Give major pages a clear title, relevant context, and a focused action area. Use breadcrumbs only for nested pages.
- Standardize search, filters, tabs, forms, tables, loading placeholders, empty states, and error feedback.
- Use unframed sections rather than floating cards everywhere; reserve cards for repeated resources and genuinely framed tools.
- Make wide layouts intentional: readable lesson/form widths, expansive management tables, and stable competition canvases.
- Apply this foundation to Learn, setter dashboard, school registries, Patrons, Projects, Results, announcements, Settings, and Manual.
- Carry matching typography and controls into sign-in, registration, and password recovery. Keep the public homepage's purpose and content unchanged.
- Keep useful actions visible on mobile; avoid clipped tables, wrapping toolbars, and excessive nested scrolling.

## Phase 3 — Learner, curriculum, and competition presentation
- Refine Learn into a readable resource library with strong course/flashcard hierarchy and consistent existing filters.
- Improve setter folder and content lists, school resource sections, and project review screens so titles, ownership, status, and actions scan quickly.
- Refine competition lists with clear scheduled/live/finished states and prominent existing entry actions.
- Keep the active question centered, with readable prompts, stable answer controls, and appropriately spacious code editing.
- Keep the overall and per-question clocks visually distinct. Make fullscreen warnings and disqualification states unmistakable without changing their rules.
- Improve leaderboard alignment, rank emphasis, school filters, and export placement.
- Use tabular numbers for scores and countdowns. Add restrained transitions to genuine state changes and respect reduced-motion preferences.

## Phase 4 — Wide-screen Hub and chat
Adapt the uploaded chat specification to existing CodeRace capabilities:

| Width | Layout |
| --- | --- |
| Below 768px | One pane: conversation list or open chat, with a clear back action |
| 768–1023px | Conversation list and message pane; compact navigation |
| 1024–1439px | Slim Hub rail, conversation list, and message pane; information drawer opens on demand |
| 1440px and above | Hub rail, conversation list, message pane, and contextual information drawer |

- Use an approximately 60–64px rail, 320–360px conversation list, and 300–340px context drawer; keep the message pane fluid.
- Limit bubble width to roughly 65% of the desktop message pane and 640px, with more available width on phones. Center the reading stream on ultrawide screens.
- Use 16px message corners with a tighter 4px sent/received tail. Group consecutive messages from the same sender within two minutes without hiding verified adult labels.
- Refine avatars, date separators, timestamps, sending/failure feedback, and composer spacing. Preserve immediate optimistic sending and custom wallpapers.
- Present available group members and existing group controls in the drawer. Do not invent presence, pinned resources, or activity data.
- Improve existing code snippets with readable language labels and working copy/open controls where supported.
- Use desktop action menus and accessible mobile equivalents for actions that already exist.
- Apply the same conversation styling to group chats, direct chats, and setter–patron chat; keep Code Space and Arena integrated with the Hub navigation.

### Separate follow-up functionality, not part of this UI build
New stored emoji reactions, delivery/read receipts, presence tracking, pinned files, runnable chat cards, chat–IDE split editing, calls, voice notes, and archive/swipe actions require additional behavior. Do not add decorative or non-working versions of these controls.

## Phase 5 — Final presentation pass and handoff
- Apply consistent spacing, text hierarchy, status styling, and responsive constraints across all affected screens.
- Keep animations meaningful: selection, drawer opening, message insertion, and existing score updates. Avoid invented XP, streaks, attendance, or online counts.
- Add labels and tooltips for icon controls, keyboard-visible focus, reduced-motion support, and touch targets of at least 44px.
- Preserve accessible text scaling and wrapping for long names, school names, resource titles, and code content.
- Provide a short list of changed screens and any deferred items. State that hands-on testing remains with the user.

## Technical approach
- Keep TanStack Start routing and the existing Hub child routes; introduce a reusable app shell without duplicating route ownership.
- Implement shared colors and shadows through semantic tokens in the global stylesheet and existing design-system components.
- Create reusable navigation, page-header, and state patterns before adopting them on individual pages.
- Preserve current data fetching and authorization boundaries; no database migrations are planned.
- Add unique page metadata where missing on affected content routes.
- Record shared layout decisions in AGENTS.md and track implementation phases in roadmap.md once building begins.

## User-led acceptance checklist
After implementation, you can check:
1. Setter, patron, and learner navigation still reaches all permitted pages.
2. Main screens fit phone, laptop, desktop, and ultrawide widths.
3. Chat list/back navigation, sending, wallpapers, verified labels, and group controls still work.
4. Competition entry, question controls, clocks, fullscreen warnings, and results remain usable.
5. Resource sharing, patron hosting, project reviews, profile updates, and password recovery retain their existing behavior.