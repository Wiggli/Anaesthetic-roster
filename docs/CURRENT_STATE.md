# Current project state

This file is the short continuity note for the Anaesthetic Night Roster. It is intentionally concise so a new development session can understand the project without reconstructing old chat history.

## Canonical state

- The latest `main` branch is the source of truth.
- `docs/PRODUCT_AUDIT.md` tracks the standing production-improvement brief, verified findings and remaining audit work; resume from the earliest unresolved priority.
- `release.json` is the source of truth for the deployable app version and release notes.
- `.project-state.json` contains machine-readable release, schema, verification and CI continuity data.
- The current database contract is schema 58. Any later schema change must be a new forward-only migration and must update the machine-readable state.
- `AGENTS.md` contains the permanent product, clinical, security, design and deployment invariants.

## Runtime ownership

- `app-core.js` owns the established roster engine, authentication, administration and shared base render path.
- `src/legacy-ui/foundation.js`, `clinical.js`, `sync.js` and `bootstrap.js` are the modular source of truth for the compatibility UI. `app-ui.js` is generated.
- `src/domain-logic.ts` and `src/runtime-foundation.ts` are TypeScript source. Their root JavaScript counterparts are generated compatibility files.
- React/TypeScript regions under `src/` are used for progressively migrated interaction and presentation areas.
- `src/legacy-ui/release-history.js` remains the canonical release archive. The generator keeps only the installed release in `app-ui.js` and emits the complete `release-history.json` for Version history. The installed worker caches its version-matched archive independently.

## Presentation ownership

Release 52.0 extends the canonical system in `src/product-unified.css` and dock geometry in `src/rudder-navigation.css` with explicit Light/Dark semantic materials and compatibility aliases. `src/product-motion.ts` owns motion preferences and optional haptics; `src/product-interactions.ts` owns Actions dismissal, discoverable colleague shortcuts and installed-PWA refresh. The shell observer coalesces structural changes rather than scanning after every message or clock update.

The selected-night context is shared by Night, Changes and Breaks; Chat uses a compact date/count row and one identity on its team conversation. Account mounts exactly one page in `accountPageOutlet`, retaining inactive control nodes and their listeners. Personalise uses live state and a compact preview. Changes uses a single workflow host for React or its fallback, with native modal staffing editors. Presentation clocks use the established `appNowMs()` source and suspend offscreen. Return-summary acknowledgement uses existing bounded, private-device activity keys and clears on sign-out. Domain calculations and the schema-49 clinical write contract remain unchanged.

`docs/PRODUCT_COHERENCE_52.md` records implementation scope and verification limits.

## Development state

Development uses a fast inner loop and a single deterministic release gate. Ordinary iterations use `npm run verify:fast`, while `npm run verify:ci` is the exact routine CI gate for consequential changes and combines the complete deterministic regression suite, TypeScript validation, one Vite build and build-artifact verification.

The routine GitHub Actions workflow now contains one `test` job, a conditional Supabase migration job and Pages deployment of the exact artifact produced by `test`. It has no scheduled browser work of its own. Expensive Chromium and WebKit smoke and resilience work is isolated in the separate nightly/manual browser compatibility workflow, so browser-runner instability no longer creates repeated repair commits during ordinary merges. The required status check remains named `test`, Node 22 is pinned across local and CI tooling, and production still performs a small live PWA-shell version check after deployment.

## Continuity rule

Before starting substantial work in a fresh session, run `npm run context` and read this file plus `docs/DEVELOPMENT_WORKFLOW.md`. Update this note only when architecture, schema, workflow or durable project status changes. Do not use it as a running chat transcript.

Release 53.0 adds guarded account access changes in set_account_access_v54, server protection for the current administrator and last active administrator, explicit role controls, verified save results, and clearer Google/email access guidance. No authentication identities are merged by name, and account deactivation does not alter the permanent rotation or historical roster records.

Release 54.0 introduces `rotation_versions.base_size` (five or six), nullable Reliever only for five-person establishments, append-only future periods, guarded v49 administration and unchanged audit/realtime ownership. The 12 October 2026 period removes Yentl from future membership and starts André on Pager, with all earlier rows preserved. Five remains the minimum safe staffing threshold. Older engines receive a historical startup view capped before the first five-person period and must explicitly update before shared writes.

Release 54.1 corrects the future 12 October seed to preserve the original Pager queue with Yentl removed: André on 12 October, Michael Galea on 16 October, James on 20 October, Shaun on 24 October, Michael Debono on 28 October, then André on 1 November. Schema 56 changes only four starting slots in the exact known future period, retaining append-only administration and all earlier periods and clinical history.

Release 54.2 strengthens Roster Management form and save handling. Future period previews show Pager order and retain the existing seventh cycle across membership changes; replacement nurses inherit the departing member’s cycle place. The schema remains 56 and existing periods remain append-only.

Release 55.0 adds a month-based Full roster overview, shortage/absence/allocation filters, professional-name search, effective workload totals and manual date selection from roster cards. Schema 57 removes direct browser-role writes to clinical tables, retaining the guarded v49 RPC boundary, SELECT policies, realtime and server-owned history. The education layer explains the new overview.

Release 55.1 corrects the personal hero's live phase after midnight, including the repeated October hour; clock-change timing and allocation rules remain unchanged.

Release 55.2 improves shared typography and responsive phone layouts, including hero facts, roster names and form text, without changing roster calculations or saves.

Release 55.3 compacts the bottom dock to 56px with 50px controls. `--app-dock-height` also owns the main-page padding and mobile chat transcript reserve; home-indicator clearance remains separate.

Release 56.0 uses an edge-attached phone navigation surface with internal bottom safe-area padding. `src/dock-scroll.ts` owns scroll direction/visibility and is mounted from `src/product-interactions.ts`; keyboard focus, screen changes, Chat and page ends restore navigation. Main/Night education generations are 8/6.

Retained release-note data lives in `src/legacy-ui/release-history.js`, with presentation still in foundation. The release synchroniser and generator read the archive directly and retain all previous versions; the source module size guard remains unchanged.

Release 57.0 corrects four-person headcount after theatre overrides and keeps shared Pager setup discoverable. `src/shared-pager.ts` exposes validated read-only status/personal/summary adapters for the selected night, retains manual ordering and elapsed-time DST segments, and clears private state on sign-out. Four-person arrangements remain provisional and cannot use standard finalisation. Changes uses a concise Arrangement path for this exception; selected-night plan copy/email is distinct from app-link sharing. Mobile navigation hides with opacity and retains fixed geometry; the guide reflects these interactions. See the release audit entry for verification limits.

Release 58.0 makes the calculated theatre/Pager plan visible by default, connects the existing role editor with calculated periods and break groups, and gives Actions direct absence/overtime forms, role swaps and break viewing. Changes uses People / Roles / Review and hides redundant allocation summaries when no decisions remain. Clinical writes, automatic five/six/seven rules, four-person provisional safeguards and clock-change timing are unchanged. Education main/night/changes/actions generations are 10/8/6/4; verification limits remain in the product audit.

Release 60.0 consolidates ordinary allocation prompts in Available parts, moves record metadata into the existing More sheet, compacts Actions and staffing entry, places break times beside groups, and puts optional profile styling behind native disclosures. `src/information-layout.css` owns this information hierarchy within the existing token system. Profile inputs retain drafts across Me/Our Shift. Critical recommendations and Focus-mode access remain visible; roster calculations, guarded writes and schema 57 remain unchanged. Education generations are main/night/changes/actions/breaks/roster/account 12/10/8/5/6/5/6.

Release 68.0 compacts operational headers and staffing/break surfaces, renders individual team names with canonical shared Pager times, and expands Full roster dates before Open night. Pager controls use explicit awaiting/saving/saved/retry wording. The personal hero, live rail, Pager timeline and clock-change presentation functions match 67.1 exactly; roster/domain calculations and schema 57 are retained. Education main/night/changes/roster generations are 17/14/12/6. Review coverage and device limits are recorded in the product audit.

Release 68.1 standardises supporting type and spacing, removes a roster-badge width constraint, and gives Pager result names a full row below their times. The existing body/caption tokens scale with reading preferences. Hero, clinical/domain/timing and save rules retain 68.0 ownership. Verification coverage and renderer/device limits are in the product audit.

Release 69.0 removes startup music and its settings/assets. Intro completion and dismissal persist across updates, returning saved-night devices open quietly, and normal navigation does not trigger feature-guide modals. Manual guides remain in Account and clock-change help retains date-specific acknowledgement. Education content generations are main 18/account 9; the generation number does not force the full tour to replay. Hero, allocation and timing implementations retain 68.1 ownership.

Release 69.1 shows a persistent in-app notice on the published roster row immediately before a night affected by Malta’s clock change. Timing details opens the affected night’s guide while keeping the selected shift in place. Seven-nurse Pager guidance uses the existing three-way elapsed-time calculation. The live hero, theatre handover, Pager draw save path and existing live device notification are unchanged.

Release 70.0 records the agreed two-nurse Pager order on six-nurse roster dates from 21 November 2026. Choices in Changes save atomically with cover through the existing guarded finaliser. Schema 58 validates the proposed pair against current staffing and allows an earlier pair to be superseded. Earlier nights retain their historical rule, and the three-way draw uses its existing save path.

Release 70.1 repairs validation of a stored seven-person Pager override after its team changes. The validator ignores the superseded record in the same circumstances as the client. Schema contract 58 and existing saved records are retained.

Release 71.0 adds decorative navigation feedback in src/dock-feedback.ts and src/dock-feedback.worker.ts. The transferred canvas animates its selection highlight on a worker for 240ms. A bounded iOS compositor boost is active only during the transition. The semantic buttons and routing retain their existing ownership. CSS handles unsupported browsers and Reduced Motion. The worker is precached with the app shell. Physical ProMotion presentation rate remains unverified.

Release 72.0 reorganises Account into Settings with a profile card, Appearance, Notifications, Sign-in & security, Our shift, management for administrators and help. src/account-settings.css owns the responsive layout. Profile drafts survive navigation; Appearance portals retain the existing private profile controls and save contract, while keyed profile/shift surfaces prevent legacy DOM class changes leaking between save buttons. Google identity photos are the default when no private upload exists and Photo is selected. Only HTTPS googleusercontent.com URLs are accepted; the image CSP permits those hosts, images suppress referrers and failed loads reveal initials. Private uploads take precedence. Schema 58, authentication permissions, guarded writes and roster/timing logic remain unchanged.

Release 73.0 reduces nested decoration on available parts, team details, roster rows, Chat, Actions and Settings. Shared Pressable and SegmentedControl now use semantic native buttons and CSS transform transitions; navigation press feedback uses the same compositor path, while the existing bounded OffscreenCanvas dock feedback remains. Roster/inbox list stagger and profile entrance animations are removed. Dock pause state is computed once before class mutation, preventing a self-triggering MutationObserver loop when secondary pages have no selected dock button. Hero, live rail, domain, Pager and DST calculations and all backend contracts remain unchanged. Native transition eligibility is not a measured 120Hz guarantee; Safari/device power policy still controls presentation rate.

Release 74.0 clarifies overtime allocation without changing the staffing algorithm or guarded save/draw RPCs. sevenNurseAssignmentReview describes selectedCoverAssignments, labels it proposed until complete, and uses effective saved roles after swaps/draws. Changes shows named theatre/Pager groups and per-overtime review actions; explicit theatre choices update the preview without saving. Verified grouped saves open the existing Pager review, while randomisation still requires its Draw button. The bounded UI handoff checks current account, date and view. Editing a role-change reason rerenders the validated model so React and the button enabled state remain aligned. Night's setup action points to Review assignments. Tutorial night/changes generations are 17/14. Schema remains 58; the hero/time-rail calculations are untouched.

Release 75.0 replaces competing allocation entry points with one persistent Assignments row in Changes. It opens a native dialog containing the existing guarded cover, Pager and confirmation controls; the staffing list and Activity remain on the page. Overtime rows report status without allocation buttons, Actions no longer contains a separate role editor, and Night rows display the team while retaining colleague shortcuts. Required cover precedes optional Edit assignments; saved teams have a read-only summary and seven-person Pager randomisation remains a distinct explicit next step, with Continue to Pager draw opening the review and Draw Pager times running it. Closing retains local selections and restores focus, Cancel editing discards only the role draft, and unsaved role changes appear in the entry status. Four-person provisional arrangements, six-person agreed parts, historical policy, minimum staffing, permanent rotation, hero/DST calculations and backend contracts remain unchanged. Shared role-save errors appear inside the sheet. Education night/changes/actions generations are 18/15/7 and schema remains 58.

Role-save pending state is shared by the typed editor and legacy offline controls, preventing Cancel or another edit while a guarded save is underway. Final verification is recorded in PRODUCT_AUDIT: 236 broad Chromium checks, then the final full CI gate and 36 focused checks after the last sheet styling and save-state changes.

Release 76.0 adds Share night plan to Actions. It refreshes the selected night, then previews effective staffing, absences, overtime, theatre assignments and Pager order. Break groups are opt-in. The preview distinguishes pending decisions from saved Pager times and asks for another review when the roster changes before sharing. Nurses can copy the text into Messenger or use the existing email option. Schema 58 and the established clinical allocation and write contracts are retained.

Release 98.49 keeps the main dock visible during ordinary scrolling. Roster and Breaks are reached through the dock, without an extra upward-scroll gesture or redundant links on Night. Modal coverage and keyboard hiding remain separate; existing focus positioning, safe areas and Pager Save assistance are retained. Clinical allocation and data contracts are unchanged.
