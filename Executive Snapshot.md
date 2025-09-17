# Executive Plan — Track-Scoped Momentum + Coach Chat

**Status:** The generated app is still a skeleton and will not run; core pages are missing, several files are truncated with literal `…` (compile blockers), and none of the AI, reminders, or metrics features exist yet. We need a stabilization pass followed by a structured MVP build that delivers per-track experiences and coach automation.

**Goal:** Give multi-hyphenate creators calm, track-scoped workspaces with their own ideas, plans, metrics, trends, reviews, and a coach chat that turns plain-language prompts into actionable tasks — all without external APIs.

**Phase Overview:**

- Phase 0 — Stabilize Skeleton & Tooling Foundations
- Phase 1 — Core MVP Loop (Onboarding → Today → Planner → Log → Review)
- Phase 2 — Track-Scoped Momentum Experience
- Phase 3 — Coach Chat Automations (API-free)
- Phase 4 — Input Nudges & Signal Capture
- Phase 5 — Quality-of-Life Enhancements (Trend Radar, Planner boosts, reminders)
- Phase 6 — Acceptance, QA, and Launch Readiness

---

## Phase 0 — Stabilize Skeleton & Tooling Foundations

**Objective:** Restore a compiling Next.js project with working navigation, consistent state helpers, and no truncated files.

- [x] Remove or replace every file that contains literal `...` so the project compiles (ui components, pages, `globals.css`).
- [x] Ensure `package.json` declares `"next": "^15.5.x"`, `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`; prune unused heavy dependencies.
- [x] Recreate missing route shells for `/ideas`, `/planner`, `/log`, and `/review` so header navigation has no dead links.
- [x] Re-establish baseline layout, provider wiring, and local state helpers so data persists via `localStorage` across routes.
- [x] Add linting/formatting scripts and CI-friendly commands (build, lint, typecheck) to keep the repo green post-stabilization.

> **Phase 0 decisions:** Removed generated UI + visual-edit scaffolds that shipped with literal ellipsis placeholders, introduced a typed `MomentumProvider` persisted to localStorage, and aligned tooling with Tailwind 3 plus eslint/typecheck/format scripts for reliable builds.

---

## Phase 1 — Core MVP Loop (Onboarding → Today → Planner → Log → Review)

**Objective:** Ship the foundational creator workflow end to end with local persistence and a Momentum score.

- [ ] Rebuild the onboarding multi-step flow capturing: North Star, Track definitions, Platforms + cadence per platform, Pillars, chosen metrics (3–5 per platform), and reminder preferences; include MultiSelect chip UI and validation.
- [ ] Persist onboarding outputs in a normalized local data model so Today, Planner, Log, and Review can reference the same source of truth.
- [ ] Implement Home/Today: surface “Today’s 1–2 Important Actions” pulled from the plan, display Momentum score (0–100) with single-line guidance, and provide a Ship Check button scoped to the active track.
- [ ] Implement Momentum score client-side combining Consistency (40%), Quality (40%), and Stretch (20%: +10 for new format this week, +10 for completing a series, capped at +20); display one guidance line.
- [ ] Build the Idea Foundry page to request 10 ideas + a 5-post mini-series (per track) with one-tap “Add to Plan”; wire to `/api/ideas` using the provided prompt.
- [ ] Build the Planner with Kanban columns (Idea → Prep → Shoot → Edit → Posted), weekly calendar blocks, and a configurable cap of 9 posts/week per track; support drag/drop and due dates.
- [ ] Build the Log page with quick metric entry forms tied to each track’s chosen metrics, optional screenshot upload (OCR comes later), and reflection fields (“What worked? What got in the way?”).
- [ ] Build the Review page with charts for planned vs posted, saves/comment rate trend, watch-time trend, Keep/Drop/Test cards (one experiment/week), and a “Generate Next Week Plan” flow that seeds the Planner.
- [ ] Implement `/api/review` to summarize plan vs actual in ~120 words covering repeat, reduce/drop, and one experiment with a success metric.

---

## Phase 2 — Track-Scoped Momentum Experience

**Objective:** Deliver calm, per-track workspaces with their own navigation, data, and review cadence while preserving an All-Tracks overview.

- [ ] Define the Track model (id, name such as “Photography”/“Pokémon/MTG”/“Music Producer”, optional icon/emoji, optional color) storing North Star, Pillars, Platforms + cadence, chosen metrics, reminder overrides.
- [ ] Add `trackId` foreign keys to `ContentItem`, `MetricSnapshot`, and `Review` data structures; migrate existing data to the new schema.
- [ ] Build navigation with top tabs or sidebar: All-Tracks plus one tab per Track; persist the last-selected track in local storage and default to Home — Today for that track.
- [ ] Scope Home/Today, Ideas, Planner, Log, and Review views to the active track, ensuring Ship Check and plan actions do not bleed across tracks.
- [ ] Implement the All-Tracks roll-up as read-only analytics: Momentum by track, posted vs planned by track, weekly experiments per track; deep-link into the relevant track for edits.
- [ ] Confirm track-scoped success criteria: users swap tracks quickly, each track shows a calm Today view, ideas add to the correct track in one tap, metrics log per track in ≤30 seconds or via OCR once available, and Weekly Review seeds that track’s next week with a single action.

**Implementation Notes:**

- Keep copy tone human: North Star, Pillars, Trend Radar, Idea Foundry, Planner, Ship Check, Momentum, Weekly Reset, Keep/Drop/Test, Mini-Series.
- Guardrails: 3–5 metrics per platform per track, one experiment/week per track, no scraping/logins — rely on user-provided notes/screenshots.

---

## Phase 3 — Coach Chat Automations (API-free)

**Objective:** Provide per-track conversational coaching that turns natural language into scoped tasks without external API calls.

- [ ] Add a “Coach Chat” pane inside each track with persistent history and clear labeling.
- [ ] Auto-inject hidden context into chat requests: track North Star, Pillars, cadence, current-week plan, recent metrics, Trend Notes, and top-performing posts.
- [ ] Support task creation intents such as “Turn that into a task for Friday” by generating `ContentItem` records with status (Prep/Shoot/Edit) and due dates in the active track.
- [ ] Support idea refinement intents like “Adjust hooks for TikTok” by updating selected ideas with platform-specific hooks while keeping original context.
- [ ] Support weekly experiment prompts like “What’s my one experiment this week?” by proposing a Test card that can be added to the Planner in one tap.
- [ ] Ensure chat-guided actions respect guardrails (one experiment/week per track, plan cap of 9 posts/week).

---

## Phase 4 — Input Nudges & Signal Capture

**Objective:** Keep Trend Radar and Idea Foundry fueled with fresh creator signals through positive, contextual nudges.

- [ ] Implement Trend inputs per track: Trend Notes freeform text, screenshot uploads of Explore/Trending/Analytics pages (OCR to extract keywords/metrics), and auto-fetch of the last 14 days of each track’s best posts (by saves + comments + watch time).
- [ ] After a PM Ship Check, display the nudge “Want to add screenshots or notes from today to keep Trend Radar sharp?” with Upload / Add Notes actions (one-per-visit guardrail).
- [ ] During Weekly Reset (Sun/Mon) prompt “Update me with any screenshots or trends you’ve noticed this week so ideas stay on-point.” with Add Screenshots / Add Trend Notes buttons.
- [ ] Detect thin or missing log fields and suggest context-specific inputs (e.g., missing YouTube watch-time screenshot, no external Trend notes last week, no screenshots in >2 weeks) while maintaining positive tone.
- [ ] Surface suggestions in the right places: Today tile (“Did you spot anything worth adding?”), Log post-confirmation prompt, and Coach Chat responses to “What else should I add this week?”.
- [ ] Enforce guardrails: never more than one nudge per screen visit, phrases stay invitational (“Want to add…”), inputs remain optional and skippable.
- [ ] Validate success checks: at least two reminders per week to feed new inputs, suggestions stay specific (e.g., “upload IG Reel Insights screenshot”), and creators perceive nudges as helpful prompts rather than chores.

---

## Phase 5 — Quality-of-Life Enhancements

**Objective:** Layer on advanced planning, trend intelligence, and reminder capabilities once the core track experience is stable.

- [ ] Implement `/api/trends` to generate three track-scoped Trend Radar cards using North Star, Pillars, recent top posts, Trend Notes, and OCR keyword feeds; display at the top of Ideas.
- [ ] Extend Idea Foundry output to include hooks, angles, CTAs, 30–60s shot lists, thumbnails/titles (if YT), and a 5-post mini-series variant aligned with Trend Radar results.
- [ ] Enable one-tap weekly plan generation from Review, respecting per-track cadence and weekly caps.
- [ ] Add ICS calendar export so planned items drop into the creator’s external calendar with accurate times.
- [ ] Integrate optional OCR via Tesseract.js with platform-specific extraction hints and editable confirmations (≥80% accuracy target).
- [ ] Introduce scheduled reminders (email/push) beginning with daily email via serverless cron or Orchids job for AM Plan reminder, PM Ship Check, and Weekly Reset.
- [ ] Add a mini-series generator action on idea cards to create 5 sequenced posts for TikTok/IG/YT.

---

## Phase 6 — Acceptance, QA, and Launch Readiness

**Objective:** Validate the experience against MVP criteria, address risks, and prepare for release.

- [ ] Confirm onboarding completes in ≤5 minutes and survives refreshes.
- [ ] Verify Ideas page returns 10 ideas per track and supports one-tap add to Planner.
- [ ] Ensure Planner enforces weekly cap, tracks status to Posted, and calendar blocks sync with due dates.
- [ ] Validate Log flows capture metrics in ≤30 seconds, support OCR-assisted entry, and persist reflections.
- [ ] Confirm Review shows planned vs posted, quality trends, watch-time trend, and AI summary with exactly one experiment; “Generate Next Week Plan” updates Planner.
- [ ] Confirm Momentum score updates on post completion and metric logging, and guidance text stays contextual.
- [ ] Smoke-test Trend Radar, Idea Foundry, Planner, Ship Check, Momentum, Weekly Reset copy for tone and consistency.
- [ ] Run end-to-end usability pass ensuring no scraping/logins, all interactions remain track-scoped, and All-Tracks views stay read-only.
- [ ] Complete regression testing, lint/typecheck/build CI runs, and capture release notes for stakeholders.

---

## Operational Risks & Mitigations

- **Truncated files break builds** → Start from a clean Next + shadcn install, re-import only required components.
- **Tailwind v4 config drift** → Keep `globals.css` minimal and avoid complex token work until stable.
- **Reminders on web are unreliable without backend** → Offer ICS export first; add scheduled email in Phase 5 when infra is ready.
- **OCR accuracy variance** → Keep OCR optional, allow manual edits, document best screenshot sources for TikTok/IG/YT.

---

## Reference — Spec Gap Map

| Spec Pillar       | Required Outcome                                                                  | Current State                                            | Gap / Notes                                                  |
| ----------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ |
| Onboarding        | Capture North Star, tracks, platforms + cadence, pillars, metrics, reminder times | Partial page with broken MultiSelect, truncated handlers | Rebuild full flow with MultiSelect and cadence per platform. |
| Idea Foundry (AI) | 10 ideas, hooks, angles, CTAs, shot list, mini-series, add to plan                | No Ideas page or AI routes                               | Implement Ideas page and `/api/ideas`.                       |
| Trend Radar (AI)  | 3 trends/week tied to North Star + top performers                                 | Absent                                                   | Implement after MVP (Phase 5).                               |
| Planner           | Kanban (Idea → Prep → Shoot → Edit → Posted), weekly cap, calendar                | No Planner page                                          | Build Planner with Kanban + calendar + cap.                  |
| Logging           | Quick jot per platform, optional screenshot + OCR                                 | No Log page; no OCR                                      | Build Log (Phase 1) and add OCR (Phase 5).                   |
| Review            | Weekly recap, Momentum, Keep/Drop/Test, one experiment                            | No Review page; Ship Check stub                          | Build full Review experience and AI summary.                 |
| Momentum Score    | Consistency + Quality + Stretch                                                   | Not implemented                                          | Implement score calculation (Phase 1).                       |
| Reminders         | AM plan, PM ship check, Weekly reset, ICS export optional                         | Absent                                                   | Implement nudges (Phase 4) and reminders/ICS (Phase 5).      |
| Data & Storage    | Local-first schema                                                                | Ad-hoc `localStorage` use                                | Normalize data layer, add trackId fields.                    |
| Copy & Tone       | Human labels, no dev-speak                                                        | Home hero copy OK                                        | Audit copy across new pages to keep agreed labels.           |

---

## Reference — Prompts to Reuse

**Trend Radar**

> “Given my **North Star**, **pillars**, and the last 14 days of my top-performing posts (based on saves, comments, and watch time), identify **3 specific audience-relevant trends** I can ride this week. For each: why it fits me, a sample hook line, and the visual/structure that makes it pop in short form.”

**Idea Foundry**

> “Generate **10 content ideas** aligned to my **North Star** and **pillars**, incorporating this week’s **Trend Radar**. For each idea provide: Hook, Angle (1–2 sentences), CTA, 30–60s Shot List, and Thumbnail/Title idea (if YT). Then create a **5-post mini-series** variant for TikTok/IG/YT.”

**Weekly Review**

> “Review this week’s plan vs actual posts and their metrics (views, saves, comments, watch time). In ~120 words: what to **repeat**, what to **reduce/drop**, and **one experiment** to run next week (format, hook, or length) with a clear success metric.”

---
