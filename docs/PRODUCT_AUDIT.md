# Production product audit

Standing brief: `AGENTS.md`, accepted 20 October 2026. This ledger records evidence and unfinished work, not a declaration that every capability listed in the brief exists.

## Baseline

- Initial checkout: main `258630d`, release 54.5, schema 56.
- Read repository guidance, project context, machine-readable state, current-state notes, development workflow and feature-release rules.
- No production data, clinical rules, backend policies or application UI changed while recording the brief.
- Baseline verification on 20 October 2026: `npm run verify:ci` passed under Node 22.23.3, including the deterministic suite, TypeScript, Vite build and Pages artifact checks. Staffing coverage includes a generated sweep of 1,600 combinations. This is test coverage, not a completed source, live-backend or visual audit.

## Review ledger

- 88.389: Settings save feedback uses the width above the action rather than squeezing alongside it. Confirmed delayed Appearance saves keep newer choices unsaved and feedback readable in emulated Chromium and WebKit.

- 88.388: Picking a date before or after the published roster keeps an active staffing Undo tied to its original shift, like picking a gap date. Checked in emulated Chromium and WebKit; physical devices not verified.

- 88.386: When a shared absence removes a focused personal shortcut on Night, focus reveals the absence on that night. Verified in emulated Chromium and WebKit; physical devices not verified.

- 88.368: If a staffing save loses availability while focused, the reason moves into view without discarding the dated draft. Recovery keeps another focused control untouched. Verified in emulated Chromium and WebKit; physical devices not verified.

- 88.367: Full Roster gives the staffing picker a full row on phones, without adding a third toolbar row. The largest filter labels fit with enlarged text in emulated Chromium and WebKit.

- 88.366: All months with no matches now has one filter reset; the month-only view keeps its separate options. Checked in emulated touch and keyboard use; physical iPhone not verified.

| Priority | Area | Status | Evidence / next review |
| --- | --- | --- | --- |
| 1 | Data integrity and broken functionality | Reviewed, fixes tested | Snapshot/retry/session recovery from 54.6; guarded-write migration and roster module recovery in 55.0. Live member writes must use v49 RPCs. |
| 2 | Roster correctness | Reviewed with deterministic coverage | Reference fingerprint, earlier periods, five/six establishments, seven/additional staffing, provisional plans, Malta/DST timing and 1,600 staffing combinations pass. |
| 3 | Permissions and security | Live metadata reviewed, write bypass fixed | All 34 public tables have RLS. Legacy mutation RPC execution is revoked. v49 membership/version guards and admin publication checks verified in live function definitions. Schema 57 revokes direct clinical table DML. Leaked-password setting remains an external control. |
| 4 | Duplicate prevention | Reviewed, live duplicate checks clear | No duplicate absence or overtime groups in live data. Operation-ID, stale revision, duplicate submission and concurrent-edit deterministic coverage passes. |
| 5 | Staffing visibility | Improved and covered | Month overview, short-staffed/allocation/absence filters and non-colour status labels use the effective plan. |
| 6 | Allocation speed | Current workflows reviewed | Existing modal absence/overtime entry, named role decisions and guarded confirmation preserved. Independent bulk roster mutation is not implemented. |
| 7 | Leave and availability clashes | Current model reviewed | Absence reasons flow into staffing and exclude absent nurses from effective workload; tests cover absent/unavailable assignments. No separate leave request/approval calendar exists. |
| 8 | Fairness and workload | Improved and covered | Effective night and Saturday/Sunday counts for the displayed period; absence excluded, overtime included, established Pager/seventh order unchanged. No automatic rebalancing or invented rest thresholds. |
| 9 | Swaps and changes | Current model reviewed | Night-only role overrides, explicit confirmation, revision protection, history invalidation/pagination and actor/time contracts inspected and tested. No separate staff swap approval system exists. |
| 10 | iPhone safe areas | Automated browser verification complete | Phone Chromium/WebKit, keyboard, landscape and PWA resilience checks pass; physical-device inspection is separate. |
| 11 | Mobile usability | Current workflows verified | Night, Changes, Breaks, Chat, Actions, roster, Account/admin and onboarding included in browser suite. Opening a roster night now records manual selection. |
| 12 | Perceived speed | Budgets and source reviewed | Default roster DOM shows one month; all-published view remains available. TypeScript, built-asset budgets and low-end-browser resilience checks are retained. |
| 13 | Accessibility | Source and contracts reviewed | Labelled semantic controls, non-colour staffing states, reduced motion, dark mode and 44px period controls; browser assertions cover layout/focus. Physical VoiceOver check remains separate. |
| 14 | Visual polish | Screenshots visually reviewed | New overview checks at 320/440 widths and light/dark pass. Roster, Changes, Breaks, Chat, Account, management and onboarding screenshots inspected. |
| 15 | Code quality | Reviewed, scoped changes | Typed roster presentation, existing domain calculation and mutation paths retained, generated runtime aligned, no new production dependencies or broad rewrite. |

## Evidence discipline

For each reviewed area, record date, commit, checked paths/scenarios, findings, changes and actual test results. Distinguish static review, deterministic tests, browser interaction, authenticated backend checks and real-device checks. Record unsupported workflows explicitly. Keep production staff data and credentials out of this ledger and test fixtures.

Resume with the earliest unresolved priority and continue to related defects; update this ledger after each meaningful batch. A bounded completed change does not complete the whole product audit.

## Release 54.6, 20 October 2026

- Reproduced a malformed mutation-date expression, which prevented field-level conflict comparisons from resolving the affected night.
- Moved incoming revision and required staffing/allocation collection checks ahead of all snapshot state replacement; rejected snapshots no longer replace loaded data or compatibility settings.
- Failed refreshes retain the latest in-memory roster as read-only rather than restoring an older disk snapshot over it.
- Bound in-flight snapshot acceptance to the same user and authorisation attempt, with checks after asynchronous work, so sign-out/access invalidation cannot restore cleared private state.
- Timed-out mutations require a successful live online refresh before result verification; ambiguous failures retain retry IDs. Conflict recovery now distinguishes a loaded newer plan from an unavailable refresh in both form feedback and the conflict dialog.
- Night freshness receives an explicit sync-state event rather than waiting for unrelated DOM changes or a periodic timer.
- Verification: `npm run verify:ci` passed under Node 22.23.3 after runtime generation, including behavioural snapshot/retry/conflict tests, TypeScript, build and artifact checks. The source budget increases by 3 KiB for recovery validation and retained release history; built asset budgets remain unchanged.
- Browser evidence: four focused mobile Chromium checks passed, covering light/dark offline preservation, the connection-check conflict dialog and navigation through Night, Changes, Breaks and Chat as an administrator. Screenshots were visually inspected at Pro Max-class dimensions. An earlier focused run also passed both Chromium project configurations.
- Limits: browser fixtures simulate the shared backend without modifying production data. WebKit could not initially start because system libraries were unavailable; this is not real-iPhone, installed-PWA or live-RLS verification. Full product audit remains in progress. These are narrow recovery fixes, so the education layer does not require a new feature lesson.


## Release 55.0 scope and boundaries

The production audit reviewed the app's current model rather than treating a generic calendar feature list as existing functionality. Added month navigation/current month/all published months, staffing filters, professional-name search, effective workload totals, explicit manual selection from cards and roster-module recovery. The tutorial/onboarding generations are updated.

The live permissions review found browser-role INSERT/UPDATE/DELETE grants on clinical tables that could bypass the version/freshness/audit boundary. Schema 57 revokes those grants from PUBLIC, anon and authenticated while preserving SELECT policies and guarded SECURITY DEFINER RPCs. No production roster rows were edited during the audit. Security advisor notices about authenticated SECURITY DEFINER RPCs were reviewed against their intended membership/administrator guards; app_compatibility deliberately has no direct-access policy. Performance advisor notices identify unused indexes, which remain intact because removing them without workload evidence would be speculative.

Validation completed 20 October 2026:

- Final local `npm run verify:ci` passes, including the deterministic suite, new search/shortage/workload-membership checks, TypeScript, Vite build, performance budgets and Pages artifact validation. GitHub Node 22 gates also pass.
- Full Chromium phone/desktop and iPhone WebKit run [39430726015](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39430726015): 302 passed, six failed, five intentionally skipped by platform. The six failures were corrected test journeys: a hidden activity acknowledgement needed its disclosure opened, an intentionally absent admin glass title was still asserted, and a WebKit hit-test needed to await the opening animation.
- Focused run [39432489944](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39432489944): all eight affected browser cases pass. Product code is identical between those runs; together they validate all 308 applicable browser cases. This is cumulative coverage, not a claim that the earlier full run was green.
- WebKit iPhone/low-end Chromium resilience: nine passed in both runs, five intentionally skipped by platform. Includes saved startup, stale assets, viewport/keyboard changes, safe areas and landscape gutters.
- Screenshots inspected from GitHub artifacts, including 320/440 light/dark roster planning from the initial run and final release roster, management, onboarding, Changes, Breaks, Chat and Account captures. Browser fixtures use realistic rotation/staffing data and do not edit production records.
- Local browser execution is prevented by host Unix-socket restrictions. The temporary branch trigger and diagnostic commands have been removed, restoring the existing scheduled/manual compatibility workflow before merge.

Not implemented by this change: a separate leave request/approval service, staff-initiated swap approvals, batch writing across dates, a new draft/locked/archive lifecycle, or rest-rule validation against day duties that the app does not hold. These require defined business rules/data and, for consequential workflow changes, an owner decision under the standing brief. Existing publication/confirmation, absence, role override and history workflows remain authoritative.

External verification/control: actual iPhone hardware, native VoiceOver and a nurse's signed-in production end-to-end session cannot be certified from browser fixtures. Supabase reports leaked-password protection disabled; no Auth configuration mutation capability is exposed in this session. It can be reviewed in the project Auth password-security settings without weakening existing account approval. This is an open external setting, not a claimed fix.


## Release 55.1 clock-change hero review

Found a presentation-only date error: `maltaClock()` already returns the operational night date, but `nightVisualPhase()` subtracted another day after midnight. Removed the second subtraction so the hero tracks First Part, handover and Second Part through both autumn 02:xx hours. Timing, allocations and backend data are unchanged. Added behavioural checks for the exact 24/25 October 2026 transition and mobile screenshot cases at 320/440 in light/dark. Education remains accurate for this narrow bug fix.

Also corrected the hero duty-duration label for full-night Labour Ward/Pager cover: eight actual hours on the autumn night, rather than the four-hour split-duty label. Pending/unassigned cards no longer imply a known split duty duration. Browser cases now cover First Part, Second Part and full-night cover.

Visual review exposed overlapping repeated-hour tick labels and duplicate floating captions at 320px. The clock-change rail now staggers repeated-hour labels and keeps the handover explanation in its existing prominent notice. Added geometry checks for tick collisions. Component screenshots hide only the fixed dock during capture so all hero facts can be inspected; viewport/safe-area checks remain separate.

Final verification, 21 October 2026: local `npm run verify:ci` and GitHub Node 22 release gates pass. Focused compatibility run [39509334347](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39509334347) passes all 42 clock-change cases across mobile Chromium, desktop Chromium and iPhone WebKit; resilience passes nine with five platform-specific skips. Visually inspected 320/440 hero captures in light/dark, including full-night Labour Ward/Pager wording and separated repeated-hour ticks. Browser fixtures are not physical iPhone or signed-in production verification. The temporary branch trigger and diagnostic commands are removed before merge.


## Release 55.2 typography and phone layout

Increases shared body/supporting sizes to 16/14px with existing user text scaling preserved. Gives mobile hero duty/break facts two columns and colleague/coverage its own row. Reflows narrow roster detail labels and long names, keeps form text at least 16px, allows date/workflow labels to wrap, and stacks Actions on the narrowest screens. The clock-change hero uses a concise duration summary in place of a clipped paragraph; the full guide remains available. Existing education remains accurate for this presentation-only change. Account segmented controls now wrap with larger text and retain 44px targets. The Account scroll container uses normal block flow and the opaque sheet avoids an unnecessary backdrop filter.

Validation: local `npm run verify:ci` and GitHub Node 22 release gates pass. Run [39517212518](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39517212518) passed all 57 focused cases across mobile/desktop Chromium and iPhone WebKit, plus nine resilience cases with five platform skips. This covers hero, roster, Changes, Breaks, Chat, staffing forms, Actions, Account and enlarged text at 320/440 in light/dark. Screenshot review caught a blank WebKit Account capture despite passing geometry assertions, so the final pass adds settled-animation/content captures and simplifies the scroll container. Final WebKit Account screenshots at 320px enlarged/light and 440px normal/dark now show the content correctly. Run [39518170640](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39518170640) initially passed 23 of 24 typography cases and all nine resilience cases; the remaining WebKit case timed out waiting for fixture startup before any typography interaction and a retry was superseded by the final narrow-label improvement. Final run [39519035157](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39519035157) passes all 12 narrow-phone cases, including that WebKit scenario, and all nine resilience cases with five platform skips. The Colleague label stacks above the value at the narrowest width so enlarged text does not split the label. The scheduled/manual compatibility workflow is restored exactly before merge. Browser fixtures do not certify physical iPhone or VoiceOver behaviour and do not write production data.


## Release 55.3 compact bottom navigation

The owner's installed-iPhone screenshot showed excessive dock prominence. Reduced the dock from 68px to 56px and its controls from 58px to 50px, preserving readable labels and all five equal columns. The home-indicator safe area remains protected; Safari's zero-inset gap reduces from 8px to 4px. Main-page padding and the chat transcript reserve now use the same dock-height token. Clinical rules and backend paths are unchanged. Existing tutorial navigation remains accurate for this visual refinement.

Validation: local `npm run verify:ci` passes. Focused run [39520553853](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39520553853) passes 33 browser cases with one platform skip, plus nine resilience cases with five platform skips. Checks cover 320/440px, normal/enlarged text, light/dark, zero/34px bottom safe areas, 50px targets, equal columns, navigation/Actions and page-end scrolling. Screenshot review found navigation-label collisions in the 320px enlarged-root-text stress case. Tab labels retain the standard 12px navigation size, independently of content reading sizes, and geometry checks now require every label to fit within its own touch target. Final run [39521148952](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39521148952) passes all 12 compact-dock cases and nine resilience cases with five platform skips. Final screenshots are reviewed before merge and the compatibility workflow is restored to its original scheduled/manual configuration. The supplied screenshot is real-device evidence of the issue; subsequent browser fixtures do not replace an updated physical-iPhone check.


## Release 56.0 edge-attached, scroll-aware navigation

The owner's second installed-iPhone screenshot showed that the smaller floating dock still felt cramped and left visible content below it. Replaces the phone capsule with a 64px navigation row, 58px targets, larger icons and a continuous background through the bottom safe area. Safe-area clearance sits inside the surface, and controls stay above the home indicator and outside landscape notch gutters. Desktop retains a centred bar.

Phone page navigation hides after deliberate downward scrolling and returns on a small upward scroll, page top/end, screen changes, viewport changes or keyboard/assistive focus. Chat, active edits, dialogs and Actions keep it available. Scroll direction uses hysteresis and clamped page coordinates so small jitter and iOS overscroll do not toggle it. One passive scroll listener coalesces updates with requestAnimationFrame; the DOM is not rerendered per scroll. Hidden navigation remains reachable through keyboard and assistive focus and does not use aria-hidden/inert. Reduced motion disables the slide transition.

The tutorial and Night guide explain the interaction and advance their education generations. Roster logic, shared data and backend paths are unchanged. The release gate also reached the existing foundation module size limit because of accumulated release notes. Moved that unchanged data into release-history.js, updated release generation/verification and preserved the module size guard. Source budget increases 1 KiB for retained release history and navigation education; built budgets remain unchanged. Local release gates and GitHub Node 22 checks pass. Run [39551942037](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39551942037) passes 33 focused browser cases with one platform skip and nine resilience cases with five platform skips. Visual review confirmed hide/return and safe-area geometry, then replaced the phone surface with an opaque semantic background to keep underlying roster text from competing with navigation. The next pass (39552762076) passed 22/24 browser cases and nine resilience cases; the two failures exposed the startup fallback using a different caption/badge order. Replaced last-child styling with explicit navLabel classes in both fallback HTML and React, and added a blocked-navigation-module interaction case. Final run [39553867247](https://github.com/Wiggli/Anaesthetic-roster/actions/runs/39553867247) passes all 27 focused Chromium/WebKit browser cases, including the blocked-module fallback, and nine resilience cases with five platform skips. Reviewed final 320/440px light/dark screenshots, enlarged text, safe-area controls, hidden/returned navigation and page-end content clearance. The phone surface is opaque and captions remain inside their own targets. The temporary browser workflow is restored exactly to its scheduled/manual main-branch configuration before merge. Physical-iPhone and VoiceOver verification remain separate.

## Release 57.0: coherent night plan and four-nurse recovery

Reproduced the reported disappearing Pager editor: applying a four-role override as a six-role base removed the absent nurse before headcount was evaluated, producing five instead of four. Four-role overrides now enter only the effective theatre arrangement; staffing remains based on the rostered team. Regression coverage includes raw, overridden and effective inputs, theatre/Pager absence, manually unselected slots, autumn/spring/ordinary elapsed-time turns, failed refresh retry and late sign-out response isolation.

Four-person cover remains provisional under the existing minimum-five rule. The arrangement screen records theatre positions and the manually agreed Pager order without offering unsupported standard finalisation. Night, Breaks, roster annotations and copy/email summaries use the validated saved order; intended theatre-based break groups are explicitly provisional. Pager loading failures are distinct from an unsaved order, invalid orders are rejected against the current working team, background updates cannot render another date into the selected night, and sign-out clears its private cache/channel/drafts. Pager drafts participate in the existing update/reload protection.

Compacts the sticky shell and Changes guidance, replaces repeated DST boxes with one hero notice, corrects pre-midnight timeline wording, adds a personal Pager shortcut beside the assignment and readable named Pager rows. Restores mobile dock hide/return using opacity without translating installed-iPhone fixed chrome, while retaining Chat/edit/dialog/focus visibility. Changes owns the attention badge rather than repeating it on Actions. Adds roster summary filters, Clear filters, workload sorting, and selected-night plan preview/copy/email distinct from sharing the public app link. Role-save reasons update button availability immediately and failures retain the draft/re-enable retry. Chat no longer clears a message arriving beyond the acknowledged read target; concurrent identical roster push dispatches share one in-flight request. The tutorial is refreshed in the same release.

Validation and limitations: Node 22 deterministic release checks, targeted browser fixtures and source review are recorded in the PR. Production metadata confirms the reported theatre arrangement exists and no Pager order was saved when inspected; no live staff records were changed. Browser fixtures simulate protected writes and do not certify delivery to physical devices, real recipient email handling, VoiceOver, or signed-in production write permissions. Existing account, recovery, chat and push regression suites remain part of the release gate. Source budget increases only for the explicit provisional workflow, plan-sharing adapter and retained release notes; built production budgets stay unchanged.

Final local review: the broad Chromium pass covered 45 scenarios; 43 passed and two exposed a 5px Full roster overflow at 320px enlarged text. Reflowing the summary filters and workload sort resolved that defect. The final focused pass passed all 21 scenarios, including both enlarged-text cases, four-nurse save/retry and Pager absence, DST repeated-hour cues, standard confirmation, Chat thread navigation, and scroll-aware dock recovery. The complete Node 22 release gate passes. Local WebKit browser installation succeeded but execution dependencies could not be installed in this container; Safari/physical-device checks remain explicitly unverified.


## Release 57.1: theatre placement discoverability

The four-person theatre editor was present but collapsed after a saved override, while Pager shortcuts scrolled past it. The editor now stays open in four-person mode, is explicitly titled Theatre positions, and is reachable through an Edit theatre positions action on Night. An unresolved theatre plan routes to its vacancy instead of the Pager editor. Browser coverage requires the saved theatre selectors to be visible and tests the Night shortcut. No assignments or roster rules change.

## 24 October 2026 · Release 58.0 · Routine-night workflow

The shared effective night plan remains the source for Night, Changes, Breaks and copied summaries. Theatre and Pager roles are visible by default below the personal hero, with direct role and break routes. Normal five-person Labour Ward cover is compact; six/seven-person Pager and Reliever rows retain their calculated periods and break groups. Role fields now include the calculated theatre periods and corresponding break groups. The everyday Actions sheet offers absence, overtime, agreed role swaps and break viewing; absence/overtime open the existing modal entry forms directly. Changes uses People, Roles and Review, suppresses duplicate allocated-role/empty-allocation sections, and retains review only for real changes. Four-person cover remains provisional, with separate explicit Pager ordering and no standard finalisation. No backend, staffing assignments, rotation rules or independently editable break schedule were introduced.

Verification: complete deterministic release gate under Node 22, TypeScript, production build and artifact checks passed. Phone-sized Chromium fixtures cover normal five/six/seven staffing, direct role/absence/overtime/break routes, and existing four-person Pager, retry and DST cases. Fixture writes do not alter production staffing. Physical iPhone, VoiceOver, live authenticated saves and push delivery remain unverified. An advisory clock-change toast was isolated from the failed-save browser fixture so its asynchronous notification cannot overwrite the save-feedback assertion.

## 1 November 2026 · Release 59.0 · Available parts

Night and Changes now share a read-only Available parts surface derived from staffingPlan.unresolved, with calculated theatre periods/breaks, unallocated overtime names, minimum-five warning and explicit all-assigned state. Conditional seventh-nurse alternatives and Reliever-first choices are described separately, so occupied or undecided roles are not advertised as definite vacancies. Saved assignments disappear from the open list on the normal render/realtime path. Changes keeps this surface above all three workflow steps. Overtime rows put a labelled Choose part action and pending state beneath the name, preserving the existing guarded allocation workflow and separate More actions.

Validation: Node 22.23.4 complete verify:ci gate, TypeScript, production build and artifact checks passed. Added deterministic coverage for absent theatre cover, saved assignments, both seventh choices, additional staff, Reliever priority and DST labels. Focused Chromium browser fixtures cover 320/440/1280px light/dark, long names, contained controls, Night-to-Roles and overtime-to-Roles navigation, and final all-assigned state. Reviewed captured mobile layouts. A transition to four-person staffing using the minimal browser RPC stub stalled rendering, so that extra browser transition is not claimed as verified; deterministic shortage checks pass. Real-device iPhone/VoiceOver, live authenticated writes and production realtime delivery remain unverified. No backend or rotation changes.

## 1 November 2026 · Release 59.1 · Seventh-nurse source role

The shared decision headline now names the proposed seventh nurse’s original part, including the theatre position where applicable, directly on Night and in Changes guidance. It reads the existing seventhVacatedKey instead of inferring the role from display names; staffing and saved allocation rules are unchanged. Complete Node 22 verify:ci passes, and the existing six light/dark browser fixtures now assert the source role in the Night decision card. No education generation change is needed for this wording correction.

## 1 November 2026 · Release 60.0 · Information hierarchy across the app

Reviewed Night, People/Roles/Review, Breaks, Actions, Chat, Full roster, Account home/Profile/Appearance/Security/Notifications/Help, sign-in and the permanent-team help text. The measured before screens showed repeated allocation prompts, two copies of the break periods, full empty staffing cards, repeated Chat availability text and profile styling before editable identity fields. No external reference claim is made: the optional Mobbin search was unavailable because its connection required a paid plan.

Available parts now owns ordinary allocation explanations on Night and Changes; the separate recommendation stays available for critical problems and when Focus hides the board. Definite openings and conditional seventh choices remain distinct, including the originating theatre position. Unassigned overtime names open on demand; source data and guarded save controls are unchanged. A placeholder Reliever is labelled Unassigned rather than presented as a nurse’s name, with no colleague menu for placeholder rows. Standard completed six-person roster cards no longer claim that their automatically calculated Labour Ward order requires a separate decision.

People uses compact counts and Add actions. Audit actor/time details are available in each record’s More sheet and Activity instead of repeated in every row. Roles puts each seventh-nurse choice beside its overtime consequence. Breaks puts times beside the group names and states that full-night Pager cover coordinates a break when cover allows. Actions is a list; Full roster uses plain role/name rows; Chat avoids repeating availability and coordination labels. Profile identity fields come before optional Preview, Photo/avatar and Accent disclosures; Me/Our Shift and Account navigation preserve typed name/title/roster-name drafts. Theme, reading, sign-in, notification and safety/error controls remain available. The education layer uses shorter reusable pages, and Full roster is again available beneath Tonight’s coverage.

Verification: complete Node 22 deterministic gate, TypeScript, release consistency and production artifact checks; 15 focused Chromium fixtures cover availability, source-role wording, mobile/desktop light/dark pages, disclosure navigation, audit metadata and profile drafts. Additional typography, fallback, reduced-motion, Chat and Account checks are recorded with the final review. Before/after fixture screenshots were inspected at phone widths. Signed-in production writes, physical iPhone, native VoiceOver and live notification delivery are not certified by these isolated fixtures; the existing four-person browser-stub limitation remains in the prior audit entry. No database migration or staff-data edits are included.

Final review: 15 neighbouring browser scenarios passed for enlarged-text phone reflow, Account draft navigation, optional-workflow fallback, reduced motion, colleague shortcuts, Chat transcript controls and Night Intelligence. The broader 25-case pass initially exposed a missed seventh-choice tap after Focus/navigation; the delayed smooth scroll could move the destination during a fast tap. Destination scrolling now settles on the next frame without animation. The choice/profile/audit scenario and the explicit four-person provisional-guidance scenario then passed five consecutive repetitions each. Critical recommendations remain visible, ordinary repeated recommendations are suppressed only while the availability board is accessible, and Focus restores the direct recommendation. The final Node 22 gate and source/tree consistency are part of publication verification.

Publication gate: Node 22.23.4 verify:ci passes on the final source. The last interaction smoke passes for Focus-to-allocation routing, the native details controls, per-record actor/time metadata, Me/Our Shift and Account-back draft retention, reset when the signed-in email changes, and the four-person provisional guidance. Profile state is keyed by the sign-in email so preserving one account’s drafts cannot carry them into another account’s form.

## Release 60.1 iPhone layout and staffing saves

- Removed a missing legacy form-control lookup that ran after a successful absence write. The current edit sheet loads the existing nurse and reason. Both staffing sheets close on an acknowledged or verified save, keep the draft if the result is uncertain and show refresh status separately from save status.
- Transport failures on staffing writes can replay once with the original operation ID and expected revision. The server remains authoritative for revisions, duplicate handling and audit history. Regression coverage checks exact operation replay, draft retention and the acknowledged-write path when refresh fails.
- The shared theme uses neutral materials and a 56px tab bar. Changes shows a grouped People list and one sharing status in Review. The compact title starts only after the original heading clears the safe area.
- The local Chromium launch was blocked by the environment denying the browser socket. Physical iPhone and signed-in production writes remain open for verification.

## Release 61.0 roster navigation

- Night keeps the live timeline, personal duty band, elapsed timings and both clock-change treatments visible. The summary around it is shorter, with break and colleague shortcuts ahead of an always-visible team list.
- Changes removes the three-stage navigation. Absence and overtime stay at the top with cover, review and activity on the same page. Sharing becomes available once prerequisites are met. The four-person arrangement stays provisional, with theatre and Pager setup in the same cover area.
- Staffing forms display the selected date and retain the 60.1 guarded write and retry paths. Actions uses the same wording as Changes, and Breaks uses compact headings without duplicate ordinals.

## Release 64.0 three-way Pager cover

- From the 21 November 2026 roster night, the existing four theatre roles and three shared Labour Ward / Pager slots form the seven-person plan. Historical night calculations and stored allocation keys stay compatible. The team agrees Pager turns and breaks, while the established theatre break groups continue to follow the existing duty timings.
- Verified the effective five-person establishment with two overtime nurses, pending cover, a theatre absence, additional staffing, an agreed seven-person role override, return to six and the historical seven-person calculations. The Node 22 verification gate and four light/dark phone and desktop Chromium fixtures pass. Browser fixtures use isolated data and do not authenticate to the production backend.
- The compatibility migration requires release 64.0 for shared roster edits. Older clients can still view the roster and receive the update prompt.

## Release 65.0 Pager turn times

- The three saved Pager slots map to consecutive turns from 23:30 to 07:00 in Night, Changes, Breaks, Full roster and the copied plan. Clock-change turns use equal elapsed time, with repeated local times labelled.
- Allocation and break-group rules continue to use their existing inputs and write paths. The timing checks cover a normal night and both Malta clock changes. Browser fixtures use isolated staffing data.

## Release 65.1 Pager timeline and exact coverage times

- Pager staff see a separate timeline matching their one, two or three coverage turns. Theatre retains its live timeline. The archive and plan summary show the same Pager duty periods as Night and Breaks.
- A complete two-person Pager plan resolves its automatic order before the first render. A compatible saved order is respected, and a stale draft cannot reintroduce a nurse who is no longer assigned.

## Release 66.0 Pager tombola

- A complete seven-nurse plan can draw the three assigned Pager nurses from Night. The draw changes the three Pager slot values only, uses an unbiased shuffle and saves via the existing night-only override path with its revision check and audit trail.
- The sheet reveals the persisted order and reopens the saved result. Theatre, staffing and Pager duration rules use their existing paths. The browser fixtures exercise normal and reduced motion against a simulated shared save.

## Release 66.1 staffing clarity and cover saves

- Night and Changes show the base roster count, recorded absences, replacement cover and overtime that contribute to the working count. A six-person plan explains the seven-nurse threshold for the Pager tombola.
- Cover can be saved and shared beside the choices. The readiness check and save both require distinct, current overtime IDs for the open roles. Selecting a different night remounts the cover selections for its own roster date.

## Release 67.0 simpler Pager workflow

- The seven-nurse Night view leads with the draw or its setup shortcut. Changes shows one assignment form and a direct return to Night after saving grouped cover.
- If the working count is seven and the overtime count matches the open roles, the user chooses any theatre cover. Existing valid Pager allocations are retained where possible, and the remaining overtime nurses fill the open Pager places before the draw. Other staffing layouts still use explicit selection.

## Release 67.1 Pager draw save

- Production database logs identified a text concatenation error in the guarded night-role write delegation. A forward migration corrects it while preserving the operation key, revision checks and permissions.
- The PostgreSQL fixture reproduces the failed seven-nurse write before migration and verifies the saved draw afterward. The browser checks the circular close control and the normal draw reveal.

## 19 November 2026 · Release 68.0 · Compact operational screens

- Reduced header and shift-identity spacing, grouped staffing and break surfaces, and removed duplicate ordinary available-parts explanations when the cover form already lists those roles. Conditional seventh choices, Reliever priority, shortage warnings and additional staffing retain their explanations.
- Team roles put the role above individual nurse names, with the canonical three-way Pager period beside each nurse. Pending cover opens the allocation destination. Full roster dates expand for names and times, with a separate Open night action. Four-person provisional Pager detail stays inside the expanded date.
- Pager draw controls distinguish awaiting draw, drawing/saving, saved result and retry. The existing server-confirmed reveal, guarded mutation, revision checks and draw algorithm continue to own persistence. Profile uses plain wording and existing draft retention.
- Compared the complete personal hero, Pager timeline, live rail and four-person shared-Pager hero functions against main and confirmed identical source. Domain and runtime foundation sources are identical. The clinical adapter adds display-only nurse/period pairs using the existing timing function.
- The deterministic release gate passes. Browser review covers phone and desktop widths, light/dark appearance, long names, staffing counts, roster disclosures, Pager draws and clock-change heroes with isolated data. Physical iPhone, VoiceOver and signed-in production writes remain outside this fixture review. The local screenshot renderer omits text even on a standalone font test, so text content, visibility, geometry and overlap are checked through the browser DOM.

## 19 November 2026 · Release 68.1 · Type and alignment follow-up

- Replaced small fixed Pager result text with the existing scalable body/caption tokens. Each result places the full nurse name under its time, with normal wrapping, a separate turn number and a 44px close control. The action area remains available while scrolling and the token flight lands at the newly aligned name area.
- Removed the inherited 44% maximum width from roster status labels. Standardised supporting type and control spacing in Changes, roster summaries, Chat, Quick actions, Account and administration. Narrow staffing headers place their actions on the next row instead of competing for width.
- The full deterministic gate passes. Focused browser coverage includes eight normal/enlarged-text typography cases, six phone/desktop light/dark layout cases, four Pager typography cases with long names, and normal/reduced-motion saved draws. Updated stale typography assertions to the existing two-fact hero and expandable roster structure.
- The clinical presentation, shared-Pager hero, domain and runtime foundation source match 68.0 exactly. Pager writes, ordering and save validation are retained. The source-only compatibility budget grows by 1 KiB to retain the new release notes; built performance budgets are retained.
- The visible browser confirmed the deployed sign-in screen renders text, but cannot reach the local fixture server. Headless screenshots still omit glyphs, so operational checks use DOM font metrics, text content, dimensions, wrapping and element geometry. WebKit dependencies are unavailable without system installation privileges. Physical iPhone and VoiceOver review remain unverified.

## 20 November 2026 · Typography and alignment recheck

- Confirmed the public app serves 68.1 and the reviewed runtime source matches main.
- Eighteen additional Chromium checks pass across Night, Changes, Breaks, Chat, Full roster, Actions, all Account sections and administrator navigation. Coverage includes 320/440px normal and enlarged text, 1280px layouts, light/dark themes, long transcripts and simulated keyboard viewport changes.
- No new overflow, font-size, control-reachability or navigation failure was reproduced by this pass. Runtime files and the existing hero/timing implementation retain release 68.1. Physical iPhone, VoiceOver and glyph-level screenshot review retain the preceding verification limits.

## 20 November 2026 · Release 69.0 · Quiet startup and remembered tutorials

- Removed the startup-audio mount, player, custom-audio helper, bundled MP3, Appearance controls and their styling. Build checks verify the startup track is absent from the deployed assets and offline cache. The Pager draw audio remains owned by its existing separate component.
- Intro prompts use durable completion/dismissal status across content generations. Skip and Escape persist, pending open callbacks recheck dismissal/authentication, and devices with an existing saved night are recognised on upgrade even when an earlier Skip was session-only. Ordinary tab navigation and release destination links no longer trigger feature-tour popups.
- Removed obsolete sound instructions from the Account lesson, aligned the Actions preview wording and retained manual guides under Account. Clock-change help still opens on request and remembers its date-specific acknowledgement.
- The full deterministic gate passes. Behavioural storage tests cover queued prompts, Skip, Escape, legacy completion and content-generation upgrades. Twenty-two focused browser cases cover reload persistence, complete/skip/Escape, old saved-night devices, guide access, silent startup with old enabled settings, date-specific help, clock-change heroes and saved Pager draws.
- Hero, clinical presentation, shared-Pager, domain, runtime timing and Pager draw source match 68.1 exactly. The existing physical iPhone and VoiceOver verification limits continue to apply.

### Clock-change notice and Pager timing (69.1)

Compared the 69.0 timing, allocation and hero sources with the pre-update release and confirmed that the startup changes did not alter the clocks or duty calculations. The advance notice uses the next published roster row, replaces the earlier one-off toast and opens the affected date’s contextual guide without changing the selected night. The advance notice is in-app. The existing same-night notification still uses the device’s granted permission.

Deterministic coverage checks spring and autumn notices on the preceding rostered night, no early notice two shifts ahead, and no notice on an unrostered date or after the published roster ends. The three-way Pager continues to divide 23:30 to 07:00 in elapsed time: 130 minutes per nurse in spring, 150 normally and 170 in autumn.

### Release 70.0 · Agreed two-nurse Pager parts

Six-nurse cover from 21 November offers a shared Pager place. Changes requires an agreed First Part before sharing the six-nurse plan and saves both parts with the selected cover. Night, Breaks and the roster show the saved agreement. Existing timing calculations determine duty periods and break groups.

The isolated PostgreSQL fixture tested a paired cover and order save, rejection before agreement, inactive names, conflicting plan revisions, replacing a departed Pager nurse and returning to five nurses. Browser fixtures exercise the six-nurse example with one absence and two overtime nurses and the transition to the three-way draw. Physical iPhone, VoiceOver and signed-in production writes were outside fixture coverage.

### Release 70.1 · Superseded Pager draw validation

The six-nurse cover save failed because the database validated a stored seven-person draw containing a departed overtime nurse. The client already ignored that arrangement. The validator now ignores the same superseded seven-person record from the policy cutover, while continuing to validate the submitted cover and agreed Pager names. The old draw remains in history. The role editor only describes an arrangement as active when it applies to the current staff.

Reproduced the production error in isolated PostgreSQL, applied the forward repair, and verified the screenshot's current cover and order. Checks retain rejection of inactive names, duplicate cover, repeated Pager names, missing agreement, and an invalid ordinary override. The validator stays private. The deterministic release gate passes. Production staffing records were read for diagnosis and remain unchanged by the repair.

The stale-draw browser case also exposed an outdated saved-result badge after returning to seven nurses. Saved draw status now requires all current assignments to match the persisted draw.

Release 70.1 deployment encountered artifact metadata propagation delay, followed by duplicate github-pages uploads during the retry. Pages uploads now use the run-attempt number in their name, and deployment uses the same name after a short metadata propagation wait. The tested pages-dist artifact remains the deployment input.

### Release 71.0 · Worker-rendered navigation feedback

Applied the OffscreenCanvas placeholder approach described at https://rida.dev/blog/bypassing-ios-safari-60-fps-limit to the bottom navigation selection highlight. The highlight moves beneath ordinary semantic buttons. A worker draws a 240ms transition at a requested cadence of 120Hz, independently of main-thread requestAnimationFrame. The brief iOS scroll/CSS compositor boost stops on settlement or after 400ms. No animation timer runs while the highlight is idle. Visibility, sign-out and Reduced Motion pause or release the rendering work. Worker creation, transfer or loading failure retains CSS feedback and working navigation.

The source technique reports high-refresh behaviour on iOS. This implementation has not been measured on a physical ProMotion iPhone and does not establish 120 displayed frames per second or battery impact. It applies to the decorative tab highlight. Existing DOM animations retain their browser-controlled cadence. Unit coverage exercises worker settlement and pause cancellation. Browser coverage checks selection, Actions, small and wide layouts, both themes, failure fallbacks and personal/system Reduced Motion. The generated worker is included in the offline shell.

The full deterministic gate and 24 focused Chromium cases pass. Light/dark dock screenshots were inspected alongside DOM labels and geometry, because the headless image renderer omits text glyphs. Routing, keyboard access and badges remain covered through the normal navigation controls. The clinical presentation, domain and timing sources match 70.1.

## Release 72.0, 22 November 2026

- Replaced the account menu with an editable identity card and grouped app/team/help destinations, with independent Profile, Appearance and Our shift pages. Text/motion/accent preferences use the existing profile save path, preserve drafts between pages, and retain shared-team save permissions. Phone surfaces use safe-area padding, 44px controls and viewport-aware sheet height, with desktop width capped at 520px.
- Restored Google provider pictures as a fallback to private uploads. URL validation permits only HTTPS googleusercontent.com hosts, the image CSP now permits those hosts, and image requests use no-referrer. Explicit initials/symbol preferences remain respected. Broken images reveal initials; late uploaded-photo signing responses cannot cross account boundaries. No photos are copied into storage automatically.
- Added deterministic cases for provider metadata, upload precedence, invalid URLs and asynchronous account changes; browser cases cover light/dark at 320/440/1280px, menu navigation, profile/Appearance saves and drafts, Google images and failed-image fallback. Updated account education and release notes. Fixed a reused React save-button element inheriting the legacy profile button's dirty class by keying the independent forms.
- Full npm run verify:ci passes, including TypeScript, deterministic regressions, Vite and Pages artifact checks. Focused Chromium interaction results are recorded in the release PR. Tests use isolated fixtures and mocked writes; no production profile or roster records were changed.
- Screenshot geometry and DOM overflow/visibility are checked; this environment's image renderer omits text glyphs, limiting visual typography judgement. Physical iPhone Safari/installed-PWA behaviour and VoiceOver remain unverified. No claim of live provider-photo coverage for every account or backend permission re-audit is made. Schema remains 58.

## Release 73.0, 23 November 2026

- Simplified available-part rows, supporting team/roster surfaces, Chat type and avatars, Settings icon materials and Actions icon boxes. Existing clinical colours, warnings, availability counts, controls and private preferences remain intact. Updated the account guide's motion explanation without changing automatic tour policy.
- Replaced shared JS press springs and segmented layout animation with native semantic buttons and one CSS transform selection layer. Removed stagger/layout animation from roster/inbox lists and the duplicate profile entrance animation; Actions dismissal retains a short native translation without zoom. Kept the bounded 120-cadence worker dock decoration and native scrolling. There is no persistent force-refresh loop added and no new production dependency.
- The expanded secondary-page check reproduced an infinite dock MutationObserver loop on Full roster: paint removed and then re-added dockFeedbackPaused when no primary destination was active. Pause state is now computed before one guarded class update. Secondary pages pause the worker, while returning to a primary page restores feedback. The browser checks explicitly visit Full roster and assert paused state.
- Verification: npm run verify:fast and npm run verify:ci pass, covering deterministic contracts, TypeScript, build and PWA artifact consistency. Focused final Chromium coverage includes theme/width matrices, native selection geometry and rapid selection, profile/Appearance saves, worker fallback, Reduced Motion and secondary-page navigation. Exact final counts are in the release PR. All browser fixtures and writes are isolated; production records were not modified.
- Screenshots inspect geometry and materials at 320/440/1280px; the local renderer omits text glyphs, limiting visual font review. WebKit downloaded but cannot start with this host's missing libraries, and ordinary package-based dependency installation is unavailable, so no new Safari-pass claim is made. Physical iPhone/VoiceOver, native display presentation rate, low-power throttling and battery cost remain unverified. The code makes accelerated transitions eligible for high-rate presentation but does not claim a measured 120fps throughout the app.

## Release 74.0, 25 November 2026

- Reproduced the screenshot state in isolated fixtures: five permanent nurses plus two overtime produces seven working, with no open theatre role. The existing grouped selection already places the overtime nurses on Pager with the rostered Pager nurse, but Changes hid those fields, called the nurses Unassigned, and directed users to Go to save / Set up Pager draw without displaying the team.
- Added a read-only review derived from the exact selectedCoverAssignments save payload. It shows First Part theatre, Second Part theatre, three Pager names and the three canonical elapsed-time turns. Pending proposals are explicitly unsaved, per-overtime Review assignment controls reveal the review, and required theatre selectors update the proposed team. Saved effective roles take precedence over older overtime slot keys, so manual swaps and draws do not produce stale or duplicate names in the review.
- A successful grouped allocation save opens the existing Pager review with a bounded date/account/view-scoped handoff. This does not run the draw. The existing explicit Draw button retains its guarded mutation, animation and result verification. The review and draw sheet explain that only Pager time order is randomised and expose the existing Change theatre / Pager team route before drawing. Six-person agreed parts, historical seventh policy, minimum staffing safeguards, permanent rotation, hero and DST calculations, RLS and RPC contracts are unchanged; no migration or live staff write was performed.
- Fixed the existing role-reason handler updating only the DOM disabled attribute: React still suppressed the Save click using its stale disabled prop. The adapter now rerenders the existing model so validated reason edits enable both the DOM and React handler consistently. Primary next-step links have a minimum 44px width as well as height.
- npm run verify:fast and npm run verify:ci pass. Deterministic additions cover default grouped proposals, explicit theatre selection, saved draw precedence, no review mutations and cancelled late handoffs after date/account changes. Browser coverage includes light/dark at 320/440/1280px, assignment save followed by an unopened draw result, explicit draw persistence, missing/duplicate theatre choices, failed save retention, manual swaps before drawing and the six-person neighbour. Final counts are in the release PR.
- Screenshots were inspected for supporting geometry and overflow, but local screenshot rendering omits text glyphs and limits typography judgement. All backend writes in browser tests are mocked; physical iPhone/VoiceOver and signed-in production mutation verification remain separate. The legacy source-size budget increased by 7 KiB for the review adapter, guarded UI handoff, education and retained release entry; built-asset budgets remain in force.

## Release 75.0, 25 November 2026

- Follow-up review found that release 74.0 explained the team but increased competing entry points: per-overtime buttons, a changing next-step label, an inline role editor, Actions role editing and role-row edit targets. Changes now has one stable Assignments row and native sheet, with status beneath the label. Open Changes means the staffing page; contextual Night assignment actions open the same sheet. Repeated overtime actions, the separate Actions role action, dead shortcut routing and implicit roster-row role editing were removed, while colleague menus remain available.
- Required cover and agreed Pager controls precede optional role editing. The role matrix stays hidden until cover is complete except for the four-person provisional arrangement. Optional editing temporarily hides the saved review/draw actions so only its own save is prominent; closing retains drafts, explicit Cancel editing discards only that role draft, and failures remain visible inside the sheet. Saved non-three-way teams show a read-only summary. Grouped saving stays in the sheet, where Pager times are an explicit next step; it no longer redirects automatically to Night.
- Applied Apple HIG Buttons and Layout guidance on action hierarchy, restrained prominence, progressive disclosure and 44-point targets: https://developer.apple.com/design/human-interface-guidelines/buttons and https://developer.apple.com/design/human-interface-guidelines/layout. The phone sheet uses safe-area spacing, bounded internal scrolling, a fixed close/header area, plain system typography and solid light/dark surfaces; the desktop sheet is centred. Large text can wrap without displacing the close control.
- No migration, clinical algorithm, guarded mutation contract, permanent roster, hero, elapsed-time/DST or higher-refresh animation ownership change is included. Local browser writes use isolated mocked fixtures and do not modify production staffing.
- The adjacent checks now use the single assignment route, explicit six-person Pager agreement, the existing static phone dock policy and hidden completed Available parts. They exposed an existing Night Changes shortcut that routed away from the hidden digest without acknowledging it; opening that shortcut now acknowledges the current updates locally, and the browser check verifies that later updates still become new. No shared roster data changes as part of acknowledgement.
- Role saves now keep Cancel, the selects, reason and restore controls disabled until the request settles; the save button shares its blocked state with the existing offline-control updater. Closing and reopening retains the in-flight state. The finaliser clears the busy flag after success or failure and avoids rerendering the editor after sign-out. The guarded RPC and its payload are unchanged.
- Verification: the broad Chromium run passed 236 checks after updating stale routes and fixtures. After the final sheet styling and pending-save changes, npm run verify:ci passed again, followed by 36 focused Chromium checks across mobile/desktop contexts. The focused run covers light/dark at 320/440/1280px, exact sheet width, a plain header without inherited gradients, doubled type, offline/reconnect, retained drafts, pending-save controls, failed saves, duplicate choices, six-person agreed parts, seven-person explicit draw and colleague shortcuts. No source budget was increased.
- Limits: screenshot review confirms bounds, spacing and materials, but this host still omits text glyphs in rendered captures, so typography judgement is limited to DOM metrics and source styles. Real iPhone/Safari, VoiceOver, hardware refresh rate, battery cost and signed-in production writes remain unverified; the browser uses isolated mocked backend writes.

## Release 76.0, 7 December 2026

- Reviewed the selected-night share flow against the effective roster, including saved two-person Pager order, pending and saved three-person draws, and the four-person exception. The four-person Pager order is refreshed separately through its existing read path. Copy for Messenger uses the exact reviewed text, excludes reasons for absence and requires a successful live refresh. Native sharing remains limited to the public app link. Signing out clears the private preview. No allocation, staffing, timing, mutation or schema change is included.
- The Node 22 release gate passes, including the staffing sweep, TypeScript, Vite build and PWA artifact verification. Browser checks use isolated staffing fixtures and a mocked clipboard. Physical iPhone Messenger delivery and signed-in production sharing require separate verification.
- GitHub Actions' browser compatibility job failed before starting tests because Playwright 1.55 does not support Ubuntu 26.04. The compatibility job uses Ubuntu 24.04 with the same Playwright pin, tests and schedule.

## Release 77.0, 11 December 2026

- The seven-nurse Pager sheet supports a random draw, a manual selection from the three eligible nurses, and a confirmed redraw that produces a different order. Both methods save through the guarded night-role override and retain the established theatre assignments and elapsed-time Pager periods. A refreshed manual result is recognised by Night, Changes, Breaks and the share preview.
- Node 22 release checks and focused mobile and desktop Chromium checks passed. Fixtures covered duplicate prevention, failed-save retry, cancelling or confirming a redraw, and a newer Pager order arriving before a draft was saved. Screenshots verified control geometry. The renderer omitted text glyphs, so text was checked through browser assertions. Browser writes used isolated fixtures. Physical iPhone, VoiceOver and signed-in production writes remain unverified.

## Release 77.1, 11 December 2026

- Replaced the decorative Pager draw panel and separate turn cards with a compact team list, divided time rows and a restrained name reveal. Random draw and manual assignment share a row where space permits. The sheet uses the app's existing light and dark surfaces.
- Node 22 release checks and 14 focused Chromium checks passed. Coverage includes 320px and 430px widths, larger text, long names, reduced motion, manual saves, and redraws. Layout was inspected in screenshots. The renderer omitted text glyphs, so text assertions used the browser DOM. Physical iPhone and VoiceOver remain unverified.

## Release 77.2, 11 December 2026

- Reproduced a seven-nurse night showing Plan ready before the Pager order was set. Night distinguishes cover, Pager setup and final confirmation. Review and confirm and the pending Assignments entry lead to the confirmation action. An optional role editor cannot hide a ready confirmation, and an unsaved role draft remains available for review.
- The save path verifies that the shared plan revision advanced before reporting confirmation. The existing guarded RPC, staffing and Pager rules are retained. The source budget grew by 2 KiB for the workflow checks and release notes. The built delivery budgets remain in force.
- The Node 22 release checks and the targeted light and dark Chromium end-to-end cases passed with mocked writes. The regression covers a saved manual Pager order, an unverified response, a retry, and Plan ready after confirmation. The screenshot renderer omitted glyphs, so text was checked through browser assertions. No signed-in production writes were performed.

## Release 77.3, 12 December 2026

- Cross-screen review identified two misleading states: Actions and Full roster could indicate readiness before the seven-person Pager order or final confirmation; Breaks and Full roster could display calculated turn times as if they were agreed. They now surface the outstanding step and keep tentative time assignments out of those summaries. Opening a Full roster card resolves its date against the latest published list rather than trusting its old position.
- Node 22.24.0 `npm run verify:ci` passed (including 1,600 staffing combinations, concurrency, account access, Chat, push, TypeScript, build and PWA artifacts). All 22 selected mobile and desktop Chromium cases passed, covering Night, Changes, Actions, Breaks, Full roster, Chat, Account, share preview and conflict recovery. The end-to-end regression follows pending Pager through manual save and verified confirmation, and checks navigation after the roster list changes. Reviewed phone layout geometry; the renderer omits text glyphs, so wording and visibility were checked through the DOM.
- No changes to staffing rules, turn calculations, account permissions, Supabase contracts or production records. This is a bounded pass, not a completed full audit. Signed-in production workflows, real iPhone Safari / installed-PWA behaviour and native VoiceOver remain unverified. The generated source budget rises by 1 KiB; built asset budgets are unchanged.

## Release 77.4, 12 December 2026

- Actions puts the current night and its most useful next step first: assignments, Pager times, or confirmation. Review opens the existing editor or confirmation rather than stopping at Changes. Short-staffed and provisional nights retain their existing safe workflows. Sharing the current night is grouped with shift actions; sharing the public app link remains separate. Updated the replayable Actions guide.
- A cold-load test reproduced the old fixed-delay event arriving before the staffing form was mounted. Actions now waits for the real Changes button and stops on a date, account or view change. If the selected night changes while Actions is open, it refreshes the date and requires another tap before opening an editor. The existing controls and guarded saves still own all writes.
- Node 22.24.0 verify:ci passed. Across the two Chromium runs, 36 distinct checks passed, including 320–430px layouts in light/dark, manual Pager and plan confirmation, review draft retention, slow staffing startup, night rollover and share preview. Two dock checks in the first run used an obsolete 54px expectation; both passed after aligning the test to the existing minimum 44px touch target. No production roster data or rules changed. Native iPhone and signed-in testing remain separate.

## Release 77.5, 12 December 2026

- In a 320px fixture with a shortage and another night needing review, tapping Short staffed made the other reviewable night disappear from the review count. The old 5 option also used a clamped staffing bucket and included four-nurse nights. Full roster now counts search matches in the viewed period before applying staffing filters, shows how many are visible, and lets the active shortcut toggle off. The selector says 5 nurses, 6 nurses, or 7 or more. Saved and automatically calculated historical Pager parts stay visible when the overall plan is awaiting confirmation.
- Node 22.24.0 verify:ci and all 16 focused mobile/desktop Chromium checks passed. Coverage included 320px and 440px light and dark views, filtering, search, accidental wrong-night navigation, Pager confirmation and module recovery. The Full roster guide is updated. The source-only compatibility budget grows by 1 KiB; built budgets and all staffing and write rules are unchanged. No production roster data was used or changed. Real iPhone and VoiceOver remain unverified.

### Ranked walkthrough backlog

1. **Changes after a night switch.** Walk through an open staffing or assignment draft while changing nights or refreshing after a conflict. The forms now guard the selected date, but verify whether the way back to the original draft is obvious and preserves input without risking edits to the wrong night.
2. **Full roster responsiveness.** The current renderer walks the published roster during ordinary app renders. Measure a realistic long fixture on Night and Full roster before changing when the list is built or refreshed. Compare responsiveness and preserve filter/workload semantics.
3. **Chat and Settings on narrow phones.** Verify return paths, notification controls and button reach at enlarged text and with the keyboard up. Validate with fixtures and separate physical-device checks before claiming iPhone-specific behaviour.

## Release 77.6, 12 December 2026

- Performance pass: the 138-night fixture previously ran the Full roster renderer on Night, Breaks and each return to Night. The new browser check failed on 77.5 (three background renders) and passed with zero. Full roster renders when opened and uses the latest in-memory snapshot. Returning to sign-in invalidates any queued overview render, removes the rendered cards and clears roster filters.
- Navigation pass: opening a roster card focuses the Night heading. A contextual Back to Full roster action restores the same expanded card, period, search and keyboard focus. It disappears when the selected night changes. Applied the [WCAG 2.2 focus visibility guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum) to roster cards and the Open night control using scroll margins for the fixed header and dock. The return action has a 44px minimum height as an iPhone usability design target; this is not a full accessibility conformance claim.
- Node 22.24.0 verify:ci and all 24 focused mobile and desktop Chromium checks passed. Eight additional repeat runs covered selected-night navigation and return focus. Covered 320px and 440px light and dark views, module failure, session clearing, offline preservation, filters, Pager confirmation, tap targets and keyboard focus. No production roster, staffing calculations, permissions, schema or save paths changed. Native iPhone and VoiceOver still need real-device testing.

Backlog update: hidden Full roster rendering is addressed. Next, exercise Changes drafts during date changes or conflicts and verify the way back. Follow with keyboard-up and large-text checks of Chat and Settings. Measure long-roster filtering while Full roster is visible if those fixtures reveal lag.

## Release 77.7, 12 December 2026

- In the 320px Changes fixture, moving to another night while a staffing sheet was open replaced its fields with a dead-end message. Absence and overtime now keep the draft in memory and give the user a dated return path or a discard action. Only the original night can be submitted. Returning to sign-in closes and clears the sheet.
- An open absence edit previously kept the old selection after the shared record changed. The editor now blocks that submission and shows how to load the latest absence, or tells the user that it was removed. This follows the [W3C guidance on reviewing and correcting important submissions](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html), without adding a separate confirmation to ordinary saves.
- Node 22 release checks cover the unchanged guarded write paths. The generated source budget grows by 1 KiB; the built asset budgets are unchanged. Browser checks use fixtures, not production edits. Native iPhone and VoiceOver remain unverified.

Next: check Chat return focus and delayed conversation changes, then continue with narrow-screen Settings.

## Release 77.8, 12 December 2026

- A narrow-phone walkthrough found that opening a private chat and pressing Back could lose the inbox's React-rendered conversation buttons. Both the fallback and React list wrote to the same DOM. The fallback now leaves the mounted inbox alone. Opening a chat focuses its heading; Back restores focus to its inbox row, applying [WCAG's focus order guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).
- Private drafts, reply context and retry items remain attached to their original conversation, in memory only. Delayed private fetches, older-message pagination and send responses cannot populate a different transcript or clear a different draft. Failed sends can reuse the same retry identity in the original conversation. Signing out clears drafts. Database contracts, push routing and retention are unchanged.
- Verified with mocked conversations and isolated browser writes, including the React inbox and legacy fallback. No production chat was read or sent. Physical iPhone and VoiceOver remain unverified.

Next: check Settings navigation, notifications and reachability with larger text or the keyboard open. Revisit the remaining same-night Changes assignment conflict cases with synthetic staff.

## Release 77.9, 12 December 2026

- At 320px with the app's largest text, returning from Help & sharing reset the Settings scroll and lost keyboard focus. Back now restores both the previous Settings row and its scroll position. From the Chat notification shortcut, Back focuses the Settings heading instead of leaving focus outside the open dialog. Closing the sheet returns to Chat. No notification choices or preferences were changed.
- Applied [WCAG focus visibility guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum) to the return path. The source budget grows by 1 KiB for the helper and release history; built asset budgets are unchanged. Physical iPhone and VoiceOver remain unverified.

Next: check Settings save/retry feedback when the keyboard is open, and verify remaining assignment-draft conflicts using isolated fixtures.

- The keyboard-up fallback Chat fixture showed Send on its own row below the text field. Team and private fallback composers now keep both controls on one row, leaving more room for the transcript. The React composer retains its existing full-width wrapper.

## Release 78.0, 12 December 2026

- At a simulated night switch with Assignments open, the sheet silently changed to the new date. It now keeps the date it opened for and hides editing and confirmation until that night is reselected, or until staff close the sheet and deliberately open another night. Date-scoped role reasons and cover choices are kept. Save paths also check the sheet's date. The new choice follows [WCAG error-prevention guidance](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html); existing staffing rules and guarded write contracts are unchanged.
- The guide explains the return path. Tests use synthetic roster records and mocked writes. No clinical rules, backend settings or live records were changed. Physical iPhone and VoiceOver remain unverified.

Next: check Settings save/retry feedback with the keyboard open, then walk through assignment drafts during a same-night update.

## Release 78.1, 12 December 2026

- In a 320px Settings fixture, an earlier confirmed save marked newer edits saved even though they were not submitted. Save now remembers exactly what was sent. Newer edits show a clear unsaved status and can be saved separately. A failed retry keeps input. The pending button and status follow Profile and Appearance rather than allowing duplicate submits. Responses cannot update a profile after the session changes.
- The existing inline live region follows [WCAG status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Profile/Appearance contracts and preferences are unchanged. Tests simulate a shortened viewport and use mocked saves; no production profile was edited. Physical iPhone and VoiceOver remain unverified.

Next: walk through a same-night change to allocations during an existing draft, then harden any remaining profile sign-out and retry paths if the fixtures show a problem.

## Release 78.2, 12 December 2026

- A same-night fixture reproduced an old role draft still offering Save after a teammate updated the shared roles while the app was open. The editor now pins the same night's staffing and saved assignments when a draft starts. If they change, the old draft stays visible but cannot edit or save; discard it to review the current roles. The change check also runs just before the existing guarded write, after the freshness check. Changes to other nights do not block the draft.
- Used [WCAG error-prevention guidance](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) to make the latest shared state reviewable. All tests are isolated; no roster records, rules, RPCs or backend settings changed. Physical iPhone and VoiceOver remain unverified.

Next: check cover selection and final confirmation on the same night after a remote update; then audit roster filtering with a realistic long fixture.

## Release 78.3, 12 December 2026

- Cover and plan confirmation now check the shared details for the selected night again just before the existing write. A pending attempt stops if those details changed during the connection check. A failed or uncertain attempt offers Review instead of submitting from a toast; it takes the nurse to the original night and retains the draft.
- Applied [WCAG error-prevention guidance](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html). Tests used synthetic staffing and mocked writes. No clinical rules, permissions, production records or RPC contracts changed. Physical iPhone and VoiceOver remain unverified.

Next: test long-roster filtering and its responsiveness while Full roster is visible. Continue reviewing conflicts before the first cover save if the shared roster changes during drafting.

## Release 78.4, 12 December 2026

- In 320px Chromium using All published months (138 synthetic nights), the list built 3,741 page elements, including details for all closed cards. Now it starts with 571 elements (about 85% fewer), with no closed details mounted. Staff workload calculations and rows also wait until their section opens. Coverage and filter totals are unchanged; this measures rendered elements, not physical-device timings.
- Preserved the native [HTML disclosure behavior](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element): keyboard toggling, a single open card through search updates, and return focus from Night all work. Filter, workload, dark/light and 320–440px fixtures passed. Native iPhone and VoiceOver remain unverified.

Next: measure work done by each search keystroke on a long roster if it still feels slow. Continue same-night cover-draft checks before a save begins.

## Release 78.5, 12 December 2026

- In the 320px long-roster fixture, the provisional Pager section queried the order for an unopened night. The order is now requested only after the card opens. The saved row belongs inside that expanded card, reopening a cached result does not request it again, and a read failure is explicit and can be retried by reopening. Four-person provisional policy and all writes are unchanged.
- After 78.4, five sample search inputs still each ran the staffing planner 312 times across a 138-night fixture (21–39ms synchronously in this Chromium environment). Next: reuse already-built roster data on a search/filter change, without allowing stale views after new staffing, a date change or sign-out. Continue draft-time cover conflicts separately.

## Release 78.6, 12 December 2026

- In the 138-night fixture, each search or filter change rebuilt hundreds of staffing plans. Full roster now indexes the latest rendered snapshot once and reuses it on search/filter input. Location changes, normal rendering with fresh staffing, reopening Full roster, empty rosters and sign-out still rebuild or clear as appropriate. The 320px regression measures staff-plan calls, checks effective staffing after an absence arrives while filtered, and verifies the sign-out reset. It does not claim physical-device latency.
- Search matching, period totals and roster calculations are unchanged. No production data was used.

Next: finish cover-draft conflicts before the first save, and continue Safari/WebKit fixture coverage of manual Pager order and distinct plan confirmation.

## Release 78.7, 12 December 2026

- A same-night update could leave old cover selections looking ready to save before a write started. The draft now pins the current shared plan when cover, applicable Pager parts or the seventh-nurse decision are first edited. If that night changes, the app pauses the draft and prompts the nurse to review the updated staffing. Other nights do not block the draft. An explicit discard clears just the old cover selections and moves focus back into assignments. Returning to sign-in clears the previous session's local drafts.
- This is an application review safeguard following [WCAG error-prevention guidance](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html), not a change to staffing rules or server write contracts. Tests used synthetic staff and mocked writes.

- A 390px journey recovers from a cover timeout without resubmitting, saves a manual three-person Pager order, then explicitly confirms the plan. It checks recovery and confirmation focus and uses synthetic data. Exercised in desktop and mobile Chromium and iPhone-emulated Linux WebKit. Physical iPhone and VoiceOver remain unverified.

Next: check long-roster filtering while a live refresh is in flight, then revisit the phone Home Screen experience when a real device is available.

## Release 78.8, 12 December 2026

- In the 320px installed-mode fixture, pull-to-refresh said “Up to date” even when the server response was rejected and the app kept the previous roster. Success now means a live snapshot was actually applied. The existing [status message](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) says when the prior roster was retained, then clears. A late reply cannot complete an unrelated gesture.
- Exercised Full roster search during a delayed stale and then fresh snapshot, checking that the current text and focus survive and the fresh results use the new absence. Also checked that a sideways gesture does not refresh. Authentication, staffing rules and production data were not changed; installed mode is simulated, not a physical iPhone test.

Next: check Night and Breaks around the date rollover and Actions sharing after a source change, using isolated fixtures.

## Release 78.9, 13 December 2026

- In the 320px Share night plan fixture, a delayed clipboard write replaced the progress message for a newer refresh with “Copied.” Copy now shows its own pending state and can only report a result for the same open preview. The selected date stays visible while waiting or when a refresh fails. Existing stale-preview and authorisation checks still apply; no roster was shared externally in testing.
- Applies [WCAG status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) by keeping feedback attached to the action it describes.

Next: check Night and Breaks around the date rollover and retain context when returning from Actions.

## Release 79.0, 13 December 2026

- Full roster separates “nothing in this month” from “no matches anywhere”. Where another month contains a match, Search all months expands the date scope in one tap while keeping text and staffing filters. The recovery action is above the count tiles, and keyboard focus moves to the result count after expanding. Clearing everything remains available when the search has no matches anywhere.
- Grouped This month and All published months on a single wrapping scope row, above the results. Buttons keep at least 44 CSS px targets in the tested cases; the changed screen reflows at 320px with the app's enlarged text setting. This uses [Apple's search scope guidance](https://developer.apple.com/design/human-interface-guidelines/searching) and [WCAG reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Updated the Full roster lesson without reopening the tutorial.
- Browser fixtures covered matching and empty search, filters, selected month round-trip, refresh and return to Night. No staffing, shared records or settings changed. Native iPhone and VoiceOver remain unverified.

Next: investigate occasional dock interception when opening Assignments after a share preview, and continue the Night first-screen UI and clarity pass.

## Release 79.1, 13 December 2026

- In the four-nurse Night fixture, the 30-second Pager refresh rebuilt the Assignments button and lost keyboard focus in Chromium and WebKit. The button now stays mounted while the descriptive content updates. Kept a distinct 44px-minimum target with a focus outline and space below it near the dock. [WCAG focus visibility guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum) informed the check.
- The regression exercises focus through the timer and still opens the existing editor on Enter. Pager timing, roles and saves are unchanged. This establishes the refresh/focus defect but does not prove that it caused all prior WebKit dock interceptions. Native iPhone and VoiceOver remain unverified.

Next: continue the Night first-screen UI pass and check safe-area reachability around the dock in landscape and at large text.

## Release 79.2, 13 December 2026

- The dark Night fixture showed near-black names on the dark team panel despite light role labels. Team names, including individual names within theatre pairs, now explicitly use the theme’s primary foreground. Checked light and dark against [WCAG contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) with the theme's surface colour. Staffing rules and data are unchanged; physical iPhone and VoiceOver remain unverified.
- Updated the old dock geometry check to compare with the current dock size token and verify equal columns, labels and tap targets. For the page-end test, all published months provide a predictably long list. No dock behaviour changed.
- Follow-up not shipped: the Night-to-Full-roster shortcut can land under the dock when scrolled while the Night layout is still settling in WebKit. CSS scroll clearance and a one-off focus correction did not consistently pass the narrow fixture. Prefer making the shortcut reachable above the late-rendering team list and verifying pointer, keyboard focus and layout stability before shipping.

Next: make the wider-roster entry easier to reach on busy Nights, from both a tap and keyboard focus.

## Release 79.3, 13 December 2026

- Moved the existing View full roster and date-return shortcuts above the team names, without adding a tab or duplicating the route. The Full roster label follows reading size and the keyboard focus outline stays within the row. Updated the guide to use the current screen label.
- In the same iPhone-emulated WebKit six-nurse fixture, the Full roster target moved from 602 to 41 CSS px below the Team assignments heading at 320px with large text in dark mode, and from 582 to 44 CSS px at 440px in light mode. Reviewed before/after screenshots. Chromium and WebKit fixtures verify a visible 44px-plus target above the roles, touch and Enter activation, and the Full roster month/search/focus round-trip. This addresses this route, not every dock obstruction across the app. See [WCAG focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). No roster rules, shared data or database settings changed.

Next: audit the Night dark section heading while fully in view, then rotate to Breaks and check date context and first-screen scanability.

## Release 79.4, 13 December 2026

- Night's section heading uses the correct light-on-dark ink when fully in view. The darker appearance at the viewport's top edge in the 79.3 snapshot came from the existing scrolling chrome, not the heading's text colour.
- In the Breaks fixture, the label stayed green and said “Plan up to date” even when the shared roster was offline. The label now reflects the existing roster freshness state, including offline, reconnecting and stale conditions. The live wording says “Roster synced,” not that the break plan is confirmed. At large text the heading and status can wrap without clipping; a text label and a [status announcement](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) carry the meaning without relying on colour.
- Browser fixtures exercise checking, synced, offline, reconnecting, stale and back to synced without changing the selected date or clearing the displayed break groups. The underlying freshness policy, break calculations and shared data are unchanged.

Next: check Breaks at shift rollover and when returning from Actions; continue useful small additions only where the existing flow has an avoidable step.

## Release 79.5, 13 December 2026

- In Breaks, no selected name or a nurse not listed for the selected night could see the full-night Labour Ward advice as if it applied to them. The personal card now distinguishes an unselected roster name, recorded absence and not being listed. Nurses with recorded cover see their own existing coordination guidance. The shared break groups and calculations are unchanged.
- Browser checks cover group members, no name, an unlisted name, recorded absence and the actual full-night Pager, plus provisional four-nurse and normal five-, six- and seven-nurse fixture flows. Only fixture data was used.

Next: rotate into Changes and Chat for the next mobile flow pass. Retain the Breaks rollover check in the broader audit.

## Release 79.6, 13 December 2026

- In the existing Chat new-message shortcut, Enter moved the transcript but sent keyboard focus back to the page. When the focused shortcut disappears at the end of the conversation, focus now goes to the latest message. The shortcut respects reading size, keeps a 44px minimum target and retains a visible focus outline. This follows [WCAG focus-order guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).
- Synthetic team and private chats exercise an arrival while reading older messages, unchanged scroll and unread count until the jump, then Enter, focus, and badge clearing. Checked 320px dark/enlarged and 440px light, with a simulated keyboard viewport. No production chat was used. Existing read-receipt rules are unchanged.

Next: take the older release-note archive out of the startup script without losing any entries or installed offline access. Then return to Changes and Chat for the next flow pass.

## Release 79.7, 13 December 2026

- Moved older release notes out of the JavaScript the roster loads at startup. The generated startup script fell from 546,793 to 362,528 bytes (34% smaller before compression). What’s new still works without loading the archive; the full version history loads on request. The installed service worker caches the version-matched archive, and Version history can read that copy directly if the browser blocks offline fetch. All 300 earlier releases were compared and preserved unchanged.
- The archive rejects a mismatched release and offers a retry. A delayed result cannot take over a newly opened What’s new sheet. The build gate verifies the generated archive and its worker reference. This measures a file-size reduction, not launch-time savings on a physical iPhone.

Next: return to Changes for mobile workflow polish, including the Assignments sheet at large text with the keyboard open.

## Release 79.8, 13 December 2026

- In the 320px WebKit Assignments fixture with enlarged text, opening the keyboard reduced the intended viewport to y=60–480 while the sheet still extended to y=740; the focused Reason field lay entirely below the visible area. The mobile sheet now anchors to the visible viewport, and its own scroll area brings the focused field into view when the keyboard opens or moves.
- Verified the selected date, focus and unsaved Reason text through a simulated viewport shrink and recovery. No save is initiated by the layout change; Pager calculations and assignment write paths remain unchanged. The check applies [WCAG focus visibility guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), not physical iPhone certification.

Next: check keyboard reachability in the absence and overtime forms, then rotate to Account settings and notifications.

## Release 79.9, 13 December 2026

- The Add overtime sheet used to stay at the layout viewport's bottom when the phone keyboard reduced the visible area. At 320px with enlarged text in iPhone-emulated WebKit, the nurse-name field started at y=574, beyond the visible bottom at y=480. It now shares the Assignments keyboard anchor, keeps the selected night in its header and scrolls the form body instead of obscuring the field. This follows the [WCAG focus visibility guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- The regression checks the field and the Add overtime button's hit area at 320px dark/enlarged and 440px light, and preserves focus and draft text when the keyboard closes. Add absence still uses its native selects, and the existing synthetic save/retry and stale-absence checks cover the unchanged write paths. This does not claim verification on a physical iPhone.

Next: in Account → Notifications, reproduce whether the normal device status overwrites a failed toggle or mute result before the user can read it. Check the narrow layout and keep changes isolated to feedback and controls.

## Release 80.0, 13 December 2026

- In Settings → Notifications, a failed Team chat mute disappeared under the generic device status, “Notifications are on for this device.” Reproduced through the one-hour mute button with a simulated failed save in Chromium and iPhone-emulated WebKit.
- The mute controls now have a separate inline status for saving, saved and failed. A failed mute still leaves Team chat on, with a clear retry; a confirmed mute names the duration. The device's own notification state remains separate. The inline status uses [WCAG status-message semantics](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) without taking focus. No live notification, account or roster data was used in testing.

Next: check failure recovery for the other notification preferences, then look for one small, useful enhancement to roster navigation rather than adding another settings card.

## Release 81.0, 13 December 2026

- Full roster name search is intentionally broad: the test nurse's name returned both working nights and a night where the nurse was marked on leave. **My nights** adds a single-tap filter next to the staffing selector and uses the existing working-team list, not the general search text. It uses the chosen roster identity, includes overtime and omits recorded absences. It does not change any assignments.
- Month, search and staffing choices stay put when the filter is toggled; Clear filters clears it too. Existing cached roster rows are reused, with canonical working-name keys. The selected state uses a stable button label and [programmatic pressed state](https://www.w3.org/WAI/ARIA/apg/patterns/button/). The Full roster guide now explains the filter and how to select a roster name.

Next: restore the private-message, mention and roster-alert switches to their last saved states if a preference save fails. A mocked private-message failure left the switch visually off despite the rejection: reproduce a failed toggle, a successful retry and a background refresh, without sending live notifications.

## Release 81.1, 13 December 2026

- A rejected notification preference could leave its switch visually changed even though nothing was saved. Private messages, Mentions, Roster updates and administrator Access requests now keep the most recently confirmed state while saving. The result appears next to the switch and uses [status-message semantics](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- Synthetic phone tests cover a rejected request, a backend error, a repeated tap during saving, a successful retry and a late read that would otherwise restore the previous switch value. Team chat mute feedback is unchanged. No live notification subscriptions, preferences or roster records were modified.

## Release 81.2, 13 December 2026

- The Full roster result controls wrapped unevenly and reserved a separate Clear filters row even when nothing was filtered. At 320×740 with enlarged text in iPhone-emulated WebKit, the first night started at y=804 below the dock's top at y=684. After tightening the month controls, staffing counts and workload disclosure, the first night starts at y=587 and its full row ends at y=666. The dates still scroll normally.
- Clear filters sits by the count only when a filter is active. It resets the text, staffing and My nights choices, keeps the selected month and returns keyboard focus to the results count. The old staffing choices, workload and cross-month search remain available. 320px dark/enlarged and 440px light review checks [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and retains 44px button targets without claiming physical-device or full accessibility verification.

Next: check Settings → Notifications for device-level feedback. A mocked unsubscribe failure currently disappears under the generic device status, similar to the previously fixed Team chat mute feedback. Keep that next change UI-only and use isolated subscription fixtures.

## Release 81.3, 13 December 2026

- A failed “Turn off on this device” immediately reverted to the normal On message without explaining the failed action. Confirmed in both phone browser engines with a mocked browser unsubscribe failure. Enable and turn off now report progress, failure with retry, or success in a separate inline [status message](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- The device badge still shows the current browser state. The action result is not erased by a normal refresh, and a failed optional device-list refresh does not turn a completed local action into a reported failure. Keyboard focus returns to the available control after retry or completion. Browser notifications and connections were mocked; no production notification calls were made in verification.

Next: rotate to Chat rather than adding more Settings surfaces. Try an inbox with 12–20 synthetic private chats, mixed unread and read, and a private draft. Verify whether unread conversations are easy to find at 320px with large text before adding any shortcut or filter. Do not query or send live messages.

## Release 82.0, 13 December 2026

- In a 16-conversation fixture at 320px with enlarged text, the first unread private chat was twelfth (y=1911, below the dock at y=684). A single tap on **Unread only** brings it into view (y=456 in iPhone-emulated WebKit), while Team chat stays in place. The filter keeps recency order, does not send anything or mark messages read, and resets at sign-out.
- Unread-only mode has an honest empty state and updates as private messages arrive. Returning from a conversation keeps the filter and draft; when a row disappears from this view, keyboard focus can return to the filter. The button follows [WAI toggle-button guidance](https://www.w3.org/WAI/ARIA/apg/patterns/button/), and the Chat guide explains the feature. Verified the React and fallback inboxes with synthetic chats, not live messages or physical iPhone notification delivery.

## Release 82.1, 13 December 2026

- Night’s colleague shortcut opened the right team section but left keyboard focus on its original button above the visible area (y=−279 in the 320px WebKit fixture). Breaks → Jump to me likewise scrolled to the name while leaving focus on the shortcut. Both now focus the same named roster row they reveal, with a visible keyboard outline. Breaks includes the group and period in the focused row’s accessible name.
- Jump targets are not additional Tab stops, the date stays the same, and selection, breaks, roles and shared data are not changed. The result is checked against [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) in phone browser fixtures, not a physical iPhone or VoiceOver test.

Next: check what the Night colleague shortcut does when Focus mode has deliberately hidden the team. If the tap is a dead end, test a temporary reveal that doesn’t alter the saved Focus setting or show unrelated sections.

## Release 82.2, 13 December 2026

- In Focus mode, tapping the colleague on Night left Team assignments hidden, so the existing shortcut had no visible result. It now temporarily shows the team rows for the selected night, leaves unrelated panels hidden, and focuses the intended row. Back to Focus closes the preview and returns focus to the colleague button; leaving Night or changing the date also closes it. The saved Focus preference is unchanged.
- The Team assignments heading previously used RGB (28, 28, 30) on RGB (17, 17, 19) in the settled dark fixture. It now uses the main text colour, with measured dark-mode contrast above 17:1 against that background. The pass uses the [WCAG contrast criterion](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) for the heading, not a claim of whole-app compliance. The Night guide describes the temporary reveal.
- Tested keyboard and touch-style activation, closing even if the team disclosure has been collapsed, no extra sections, date changes, leaving and returning to Night, and unchanged Focus preference in synthetic phone layouts. No roster or notification data was modified.

Next: rotate to Quick Actions and test slow or interrupted preparation of the existing share/copy path on small phones, including date changes and a clear way to retry. Use a mocked clipboard; never send a real roster.

## Release 82.3, 13 December 2026

- In the 320px dark, enlarged-text WebKit fixture, the Copy button scrolled into view but rejected clipboard feedback was entirely above the Share night plan dialog. The existing [live status](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) now sits between the reviewed message and its actions. The copy outcome and next step are visible without scrolling back through the plan.
- Checks use Quick Actions, a mocked clipboard refusal and successful keyboard retry. They compare the full status and Copy button against the visible dialog bounds and check the same selected date and exact reviewed text. No external message or live roster write is involved.

## Release 82.4, 13 December 2026

- A delayed Chat directory opened through Quick Actions incorrectly labelled every nurse “Not registered”. The picker now reports a pending check and a recoverable failure as [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), without inventing account status. Retry stays in the same sheet, shares the ordinary in-flight overview request, and returns keyboard focus to Done when the list is ready.
- On narrow phone fixtures, delay and reject the directory, use the inline retry, and verify a known nurse is then available. No conversation is opened, read, created or sent by the fixture.

## Release 82.5, 13 December 2026

- In 320px WebKit, changing the selected night while Quick Actions was open put the warning outside the [active modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). The original action still looked focused, and even Share the app was blocked. The warning now gives the new date inside Actions and receives keyboard focus. Night-specific actions still require a fresh choice; private messages and sharing the app do not depend on the roster date.
- Tested the typed and fallback sheets with synthetic date changes. The first tap does not open a night action, the next tap opens the updated date, and communication shortcuts do not require a needless date check. No roster or notification data is changed.

## Release 83.0, 13 December 2026

- From an earlier date on Breaks, returning directly to the working night previously required three taps: Night, the return shortcut, and Breaks. Tested with the Malta clock at 06:30 and 07:30. Reuse the same automatic selection from Breaks in one tap, hiding the shortcut when already following the working night.
- The date and break plan stay linked to Night, with no change to staffing, break periods or the 07:00 boundary. When the shortcut disappears, focus moves to the date controls, which name the selected date, following [focus order guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). Checked dark and light phone layouts with larger text, a minimum 44px shortcut height, and no new control on the default Breaks view. The Breaks guide explains the shortcut.

## Release 83.1, 13 December 2026

- In 320px WebKit, keyboard activation from Night to Full roster and Back to Night moved focus to the document body in both directions. The direct entry now focuses the Full roster heading and Back to Night restores the visible opener. If the opener is hidden, focus goes to the Night heading. An existing Back to Full roster action after opening a specific date still returns to that row.
- The [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) check verifies the next Tab lands on Back to Night, the returned opener is above the dock, and a filled search survives another visit. No changes to roster data or filters.

## Release 83.2, 13 December 2026

- At 320px with enlarged text in WebKit, opening Staff workload left the first count below the dock (y=860 versus dock top y=684); at 440px the first count was at y=776. Put the existing totals into a small labelled table with aligned numbers, avoid leading with a long explanation, and scroll only enough to expose the first row when needed. The method is still available below the list.
- Verify [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) in both phone widths, visibility above the dock, stable keyboard focus, sort direction and an unchanged known pair of totals. The workload and counting help still start collapsed. The table does not change any staffing, weekend calculations, effective team rules or data.

## Release 83.3, 13 December 2026

- Simulate the visual viewport shrinking and panning while editing Profile on mobile. Settings now follows the visible top and height, keeps its header in place, and scrolls the focused field into the usable body when necessary. Save stays reachable by scrolling. This tests [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and does not claim physical iPhone keyboard verification.
- Cover enlarged dark/light layouts with a real route through Account, then reject and retry a mocked profile save and verify that the draft is unchanged. No production profile or roster data is written.

## Release 83.4, 13 December 2026

- In 320px WebKit, entering Andre hid an otherwise available André Bartolo, and the same no-results filter remained after closing and reopening New message. Match plain and accented spellings (including Maltese Ħ), keep original display names, and reset the search only when the picker closes. A refresh while searching keeps the query and focus.
- Follows [error prevention and recovery](https://www.nngroup.com/articles/ten-usability-heuristics/). Verify the existing match count, search failure text, the clear state on reopening, and that only mock directory reads occur. No recipient is selected, no chat is created or sent, and visibility and account rules are unchanged.

## Release 83.5, 13 December 2026

- In the 320px WebKit fixture the matching nurse started at y=615, below the simulated visible bottom y=420; at 440px the match started at y=804 below y=496. New message now anchors to the visible area and keeps the header, search and first match reachable. The results can still scroll, and closing the keyboard keeps the query.
- Give the picker a solid background so text behind the modal no longer shows through, align its status, and remove the duplicated chevron on each selectable row. Check [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and hit targets at 320px dark and 440px light, enlarged text, with mocked viewport movement. The check never selects a recipient or sends a message.

## Release 84.0, 13 December 2026

- In 320px WebKit the ordinary Night shortcut disappeared in Focus and Actions had no Full roster entry. Add a single Full roster action, available from any tab, with no change to Focus, the date or the roster. A date rollover does not block this read-only planning view; the existing checks still protect actions for a selected night.
- The [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) stays the same as the existing direct route: focus the Full roster title, and return to the Night heading when Focus hides its team shortcut. Test typed and fallback Actions, 44px targets, 320px dark and 440px light with larger text, and keep search/filter state. Updated the Actions and Full roster guides.

## Release 84.1, 13 December 2026

- In 440px WebKit, an unconfirmed overtime save left keyboard focus on the document body. In the 320px enlarged case, focus stayed inside but the message extended below the visible sheet (y=758 in a 740px viewport). Keep feedback just above the relevant button, associate it with that action, and only restore focus if it was lost. Keep the existing draft and request identity.
- Mock a rejected absence and an unconfirmed overtime request. Check the original fields, the visible explanation, keyboard retry, and successful closure without changing any save guard or roster rule. This checks [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), not physical-device or screen-reader verification.

## Release 84.2, 13 December 2026

- In 320px WebKit, a single accidental tap outside either staffing sheet discarded the chosen nurse or typed overtime name. Keep a changed draft open on backdrop taps. An empty form still closes with an outside tap; explicit close and cancel retain their existing behaviour.
- Use [error prevention](https://www.nngroup.com/articles/ten-usability-heuristics/) and the existing modal controls. Check touch activation, selected date, name and reason, including a reason change to an existing absence. Nothing is saved or transmitted by these interactions.

## Release 84.3, 13 December 2026

- In 320px WebKit, Connecting, Offline and Reconnecting all showed the same green dot (RGB 48, 209, 88). Use one indicator state for the dot and text. Green now requires the current subscription to confirm while online; an offline or obsolete callback cannot show Live. When the network returns, replace the previous subscription so Live requires a fresh confirmation. Reset this indicator at sign-out.
- Use [text as well as colour](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and expose the existing label as a [status message](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Verify theme tokens, waiting/offline/live states and session teardown in synthetic dark and light fixtures. No live chat or roster data is read or changed.

## Release 84.4, 13 December 2026

- In 320px and 440px WebKit, browsing January 2030 showed “No matches” and called all 138 published nights “matching” even with no search. Distinguish a month that has no published dates from a month with no filtered results. Keep search and staffing choices when widening to published months, and do not show shortage or review counts for periods without a roster.
- Keep the existing cross-month search and [recovery path](https://www.nngroup.com/articles/ten-usability-heuristics/) for genuinely empty searches. Verify dark/light enlarged layouts, the action target and results focus, and distinction between published and unpublished months. Month coverage is cached with the existing roster snapshot; staffing and publication rules are unchanged.

## Release 85.0, 13 December 2026

- Andre prioritised Night and Changes because Full roster gets less traffic. In both phone fixtures, Focus hid the working-night return when an older date was selected. Move the existing shortcut out of Team assignments and beneath the date, showing it only when not already following the working night. Focus and staffing policy stay unchanged. Changes had the same return button in markup but old styles hid it; make it visible when browsing another date there as well.
- Verify the date and [keyboard focus](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) on Night and Changes, enlarged 320px dark and 440px light, and both sides of 07:00 Malta. The Night and Changes guides point to the shortcut. Checks do not write roster data.

## Release 85.1, 13 December 2026

- Night’s settled dark greeting measured 1.11:1 against the page in 320px WebKit (RGB 28/28/30 on 17/17/19). Use the main text colour and check [contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) in both themes and with enlarged text.
- In Changes → Assignments, a rejected night-only role save put its message above the visible sheet (bottom y=−197; sheet top y=16). Move feedback just below the reason and ahead of Save; keep it in reach and do not steal focus from an active control. The role choices, reason, date and guarded retry are unchanged. Tested through synthetic requests with no production writes.

## Release 86.0, 13 December 2026

- On Night, the existing Changes tonight row went to the top of Changes with the Activity section collapsed. It provided no direct access to the saved entries. Rename it Night activity so it also makes sense on earlier dates. The same row opens and focuses the selected night’s existing Activity panel in one activation, removing the scroll and second tap. Read tracking and all roster rules are unchanged. Updated the Night and Changes guides.
- Exercise the old and new paths using a past night with six synthetic entries, a narrow dark view and larger light view with increased text. Check the original date, all six entries, visible keyboard focus on Activity above the dock, and a read-only request for the selected date. This checks [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) against both the compact header and dock, not physical-device behaviour or live records.

## Release 86.1, 13 December 2026

- At 320px with enlarged text, Activity’s side badge squeezed a reassignment title into 93px and the row measured 848px in Chromium. Give the entry the full line, put the type beside the author/time, and label the two positions Before and After. The same row measured 439px after the change. A literal arrow in a night-role note is kept as part of the note, not interpreted as an assignment comparison.
- Put the selected roster date in the Activity heading so it stays visible when opening Activity from Night. Check the original heading date, a change to the next date, author, reason, and before/after positions with synthetic history. Verify [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at 320px dark and 440px light with larger text. Existing guides already describe Activity; no workflow, records, permission or calculation changes.

## Release 86.2, 13 December 2026

- In a 320×475 enlarged-text Chromium fixture, a delayed rejection left focus on the document body and the Save button ended at y=472 below the sheet’s y=463 edge. WebKit also lost focus at both phone sizes. Keep the error beside the available retry action; restore focus only if the sheet lost it, and scroll enough to show both. Do not lose manual choices or bypass the confirmation for a redraw.
- Show the roster date inside the Pager sheet instead of relying on the underlying screen. Verify [error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) with mock failed saves and keyboard retry, enlarged dark and light phone layouts. The existing draw, roster dates, timing rules and save checks are unchanged.

## Release 86.3, 13 December 2026

- On the 320×475 enlarged-text phone fixture, the top of Close reached y=−218 in Chromium and y=−164 in WebKit after reaching the manual Save button. The roster date was also out of sight. Keep the header outside the scrolling content so Close and the date remain visible without covering form fields or feedback.
- Verify dark 320×475 and light 440×500 layouts, focus return to the Pager launcher, no write on dismissal, and that saving, failure, the random draw and redraw still work with synthetic data. This checks [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and does not change any staffing, timing or save guard.

## Release 86.4, 13 December 2026

- In the 320×500 enlarged-text Chromium fixture, a delayed plan confirmation without a verifiable saved revision left focus on the document body. The explanation extended down to y=570, outside the sheet at y=500. Keep the existing explanation with Confirm plan and return lost focus to the same-night button when it is safe to retry. Keep an existing active control focused, and do not make a disabled or different-night button actionable.
- Verify [error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) using the existing Pager-to-confirmation fixture, a delayed synthetic failure, and a verified retry. This does not change confirmation guardrails, revision checks, or any shared records.

## Release 87.0, 13 December 2026

- The confirmation error asked nurses to refresh but showed no refresh control inside Assignments. Add Refresh roster only for that same-night recovery state. It reads shared data without resubmitting the confirmation, and labels a saved offline fallback as a failed refresh, not a new verification.
- Cover the already-shared, still-to-confirm and offline fallback outcomes at 320px dark and 440px light, with increased text and keyboard focus. A delayed refresh cannot submit twice or move the pending action to another date. Follow [error recovery and system status](https://www.nngroup.com/articles/ten-usability-heuristics/) and keep the Changes guide current. No timing rules, data model or backend settings change.

## Release 87.1, 13 December 2026

- In the 320×300 enlarged-text Chromium fixture, reaching Save absence scrolled Close above the screen (y=−84) and the date off the sheet. Add overtime also partly obscured Close. Make only the form body scroll on all viewport sizes; keep the dated header and its 44px Close control outside that scroll area. Retain the existing keyboard offset and keep retry scrolling scoped to the form.
- Check [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and reflow at 320px dark, 440px light and a wider layout, including five- and six-nurse fixtures, earlier dates, keyboard return, failed saves and draft recovery. No staffing policy, mutation or backend changes. Browser emulation is not a physical iPhone test.

## Release 87.2, 13 December 2026

- In the six-nurse Changes flow with one absence and two overtime entries, the agreed Pager order was verified and Save disappeared, but the heading still asked staff to agree the parts. Show Pager parts saved when the matching pair and order are saved. If the order is edited but not saved, label it as such both inside the sheet and on the Changes entry. Show Plan confirmed on the entry only when the existing state says the plan is shared and no higher-priority action remains.
- Follow [visibility of system status](https://www.nngroup.com/articles/visibility-system-status/). Verify the save, draft, reopen and revert states, and adjacent Night and Breaks visibility, with isolated 320px dark and 440px light fixtures and enlarged text. No allocation, staffing, database, save-path or tutorial workflow changes.

## Release 87.3, 13 December 2026

- In a six-nurse Pager save with delayed mock failure, 320×475 Chromium lost focus to the document body and the error extended to y=526 below the sheet at y=475. At 440px the error remained visible but focus was still lost; iPhone-emulated WebKit retained focus. Put the existing explanation above the button, and recover focus only when it was lost and retry is available for the same date/account session. Do not retry on the nurse's behalf.
- Check [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and error recovery in small dark/light sheets, and verify that the draft and date survive an explicitly retried synthetic save. Keep existing conflict, save, staffing and Supabase contracts.

## Release 87.4, 13 December 2026

- At 320×475 with a 32px title, the Assignments heading wrapped the final letter onto its own line. The Chromium header used 159px and crowded the form. Reclaim space from padding and gap on screens 360px or narrower; keep text size, natural wrapping if needed at larger sizes, and the 44px Close button.
- Check [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at 320px dark and 440px light, selected date and Close during offline, focus return, and adjacent doubled-text and retry paths. This remains a layout fix in the existing sheet, separate from the undeployed redesign.

## 88.0 · Night and Changes · 13 December 2026

Paired the two theatre groups and kept Pager periods full width. Changes offers a direct first-part choice for an unagreed pair with complete cover. The existing assignment controls still handle drafting, saving and retry. Combined cover decisions stay in Assignments. Updated the guide and added a browser regression for offline controls and failed saves.

Checked release generation, layout contracts, night logic, property invariants and source budgets. A Chromium harness loaded index.html with synthetic profiles, local presentation modules and intercepted mutations at 320 and 390 CSS pixels. Verified six staff and five plus overtime, the selected nurse, offline disabling and one failed save into the original retry sheet. Local npm downloads were blocked. Physical iPhone, VoiceOver and authenticated production behaviour remain unverified.

## Release 88.1, 13 December 2026

- Andre's screenshots showed inconsistent headers and date controls, uneven menus and clutter in empty staffing. In five-nurse fixtures, Night showed two profile initials while the other tabs showed one. Breaks put Previous to the left of the date while Night and Changes put both arrows to the right. At 440px WebKit the theatre shortcut menus were 20px apart vertically. Reuse the same date rail, masthead typography and profile fallback across tabs, give the return link readable contrast on navy, and align side-by-side shortcut menus. Remove the filled background from empty staffing panels without hiding their add controls. The reported count glyph clipping did not reproduce in isolated 320/440 layouts; keep the staffing status able to wrap and allow clearance when scrolled into view.
- Verify five-nurse layouts in dark 320px and light 440px with increased text, independent browser engines, selected date and previous-night action, retained add controls, native date hit targets, and adjacent Pager and Breaks flows. This is presentation only; keep the Night hero, timeline, roster rules and save paths unchanged.

## Release 88.2, 13 December 2026

- In the Breaks screenshot follow-up, the separate Jump to me row disconnected the shortcut from Your break and took up space ahead of the actual groups. Put the existing action beside the personal break period and make it wrap when needed. Keep the existing visibility for assigned groups and do not invent a fixed break for full-night Pager cover.
- Verify [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), 44px touch height, no duplicate control, exact selected date, and keyboard focus on the correct name in dark/narrow and light/typical-width fixtures. Preserve break rules, times, coverage notes, Night hero and backend.

## Release 88.3, 13 December 2026

- Traced the earlier 320px WebKit focus-test failure to a race in the test: it read the previous profile's colleague before the new profile's Night card rendered. Wait for the displayed colleague to match the selected nurse before activating the shortcut. Separately reproduced a real landing error with synthetic Anna and Anna Maria rostered on opposite theatre parts: substring matching chose the wrong team. Match the complete displayed roster name and retain the existing fallback to the user's own row.
- Verify [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), selected date, and existing Night/Breaks navigation in Chromium and WebKit. No roster or rules change. This does not resolve or diagnose the earlier physical-iPhone staffing count clipping.

## Release 88.4, 13 December 2026

- In the 320×600 six-nurse fixture, Night's Set Pager order opened Changes but left keyboard focus on the document body. The decision appeared low in the viewport. Focus and scroll to the existing Pager question, with an Assignments entry fallback only when that same night's inline choice is no longer available. If the date or tab changed while opening, do not focus another night. No new mutation or duplicate save point.
- Verify [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), selection not prefilled by navigation, the next tab stop, and narrow/wider phone layouts in Chromium and WebKit. Update Night guide wording. Existing role, save, revision and compatibility checks remain authoritative.

## Release 88.5, 13 December 2026

- At 320×600 the Changes header overlaid the top of the selected date after opening the inline Pager chooser from Night. At 440px the options had uneven heights when one name wrapped. Put the exact roster date below the First Part question, remove the generic pre-selection line, and align the option rows without shrinking tap targets. The existing Second Part preview, dated confirmation sheet and protected save path are unchanged.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [input labels](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) at 320px dark with increased text and 440px light, including keyboard order, date changes, no automatic writes, and the original offline and save-retry path. This is a label and layout improvement, not a workflow or guide change.

## Release 88.6, 13 December 2026

- In the inline six-nurse chooser, selecting a nurse changed the displayed Second Part but left no visible draft cue, even after leaving and returning to the night. The separate Assignments summary is intentionally visually collapsed when this chooser is open. Put “Not saved” in the existing inline preview rather than adding a second status or badge. Update the live region only when the text changes so periodic refreshes do not repeat it.
- After adding the draft line, the Save button was still partially behind the bar when reached by Tab at 320px (Chromium bottom y=571 and WebKit y=556, dock y=544). Scroll the button into view only when keyboard focus would leave it behind the bar; don't move it on touch or change the action.
- Validate [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), date switching, retained drafts, no auto-save and the existing failure/retry path in narrow/dark and wider/light fixtures. Roster dates, confirmation, write guards and education flow stay unchanged.

## Release 88.7, 13 December 2026

- Night activity marked the original night seen before switching tabs, then focused the new night's history if the selected date moved during entry to Changes. Capture the selected date and account session, and only focus, acknowledge and scroll when that route stays valid. On interruption, preserve the original unseen updates. No change to date selection or history fetching.
- Include the visible total and new counts in the shortcut's accessible name without adding a card or a second button. Verify [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), same-date past history, interruption, acknowledgement and reflow on phone-sized Chromium and WebKit fixtures. The existing Night and Changes guides still apply.

## Release 88.8, 13 December 2026

- In 320px and 440px fixtures, Changes loaded the second page of Activity, but a failure on the third page made Retry activity request the newest page and replace the loaded rows. Preserve the existing cursor and show one specific loading or retry action for earlier pages, without replacing the read-only rows or moving keyboard focus to a new control.
- Verify [error recovery and system status](https://www.nngroup.com/articles/ten-usability-heuristics/) through a simulated interrupted third page, a successful retry of the same cursor, no duplicate reads while waiting, and the original first-page Retry activity. Requests remain read-only and bound to the selected date. No shared data, permissions, roster calculations or guide change.

## Release 88.9, 13 December 2026

- In the 320px and 440px Changes fixture, the timeline dots sat partly outside the clipped list. Move the track and dots inside the rows and stop the line at the first and last entries. Rotate the Activity chevron with its disclosure state. Remove the fixed “Overtime staffing” detail when the title and badge already say overtime; keep actual reasons, recorded-by metadata and before/after details.
- Check [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) with enlarged dark and light phone layouts, visible markers, disclosure keyboard focus and the existing retry and date-switch paths. No change to activity records, staffing rules or user guides.

## Release 88.10, 13 December 2026

- At phone widths, scrolling down past the date left only Night, Changes or Breaks in the compact header, making earlier and later dates indistinguishable away from the top. Show the exact selected date in the existing bar only after its full-size control is covered; keep the compact bar non-interactive and hidden from assistive technology to avoid duplicating the primary date.
- Verify [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) with enlarged dark and light phone layouts, date changes, tab transitions, header clearance and the existing Night activity/Pager shortcuts. This is display context only. The Night hero, DST calculations, date controls, staffing and guides stay unchanged.

## Release 88.11, 13 December 2026

- Reproduced Andre’s reported clipped staffing number in full-screen 320px and 440px Night Chromium fixtures with enlarged text. The text node and its bounds were correct, but the now-flat Team assignments container still had a rounded clipping edge. Removing only its border radius restored the leading digit in the same screenshot, font and scroll position. Keep the existing overflow behavior and do not touch the count or hero.
- Check [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) with the five- and six-nurse fixtures in light/dark Chromium and WebKit, selected-date persistence, and adjacent Night layout. This is not a physical-iPhone test.

## Release 88.12, 13 December 2026

- Changes help said Pager always took First Part and Reliever Second Part with six nurses. The same six-nurse fixture showed the current agreed-order chooser. Explain the existing controls conditionally: check the roster date, use Assignments for missing cover, save the agreed two-person Pager order, and use Set Pager times when offered for three. Distinguish saving the order from confirming the entire plan.
- At 320px with enlarged text, the Close label needed 66px but its button was squeezed to 44px, giving the sheet 5px of horizontal scroll. Let Close size to the label while the heading wraps.
- Check [match between the system and the user's language](https://www.nngroup.com/articles/ten-usability-heuristics/) through the actual help button, no horizontal overflow at enlarged phone widths, closing and focus return, the unchanged selected date, and no mutations. Check normal and fallback help rendering. This corrects guidance only; the tutorial and roster policy are unchanged.

## Release 88.13, 13 December 2026

- In the synthetic Actions review path, moving the selected night during the tab switch could open Assignments against the new date using the old date's chosen review step. Recheck the date, account session and destination immediately after navigation. If only the date moved, reopen Actions with its existing date-change notice and let the user choose again.
- Verify [error prevention](https://www.nngroup.com/articles/ten-usability-heuristics/) and the existing notice's keyboard focus and visibility in React and fallback Actions, including normal review on the confirmed date and no automatic write. This change does not rewind the roster date or alter any assignment, save or confirmation rule.

## Release 88.14, 13 December 2026

- In the mobile Changes overtime editor, recent suggestions included people the existing checks reject: nurses already rostered or already added for that date. Use the same exact-name checks for both suggestions and validation. Let React own the option list so a staffing refresh can remove an unavailable suggestion without rewriting the editor's DOM or dropping the draft.
- Mark rejected names as invalid and connect the inline explanation to the field, returning focus without clearing the name. Verify [error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) with the actual Changes button, enlarged dark/light layouts, suggestions updating while the editor is open, both kinds of duplicate, and zero attempted writes for blocked entries. The edit rules, guarded saves and tutorial are unchanged.

## Release 88.15, 13 December 2026

- In a 320px dark fixture with enlarged text and a 290px simulated keyboard viewport, overtime focused the rejected name but its explanation ended below the available sheet body. While the keyboard is visible, reclaim the decorative handle and spacing, use the standard scaled section text for the header, and keep the date and Close fixed above the scrollable form.
- Compare [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and focus visibility at 320px and 440px with the rejected draft still present, plus the existing no-error keyboard entry and absence retry paths. No change to save rules, date selection or tutorial.

## Release 88.16, 13 December 2026

- A four-person Breaks fixture opened Assignments for the next roster date when the selected night changed during navigation. Route Night and Breaks shortcuts with the date from the originating screen; only reveal the requested Changes review when the date, destination and account still match. If the date moves, focus the date control in Changes and explain why the review did not open. Do not rewind the roster date.
- Verify [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and deliberate review on the new date at 320px and 440px, dark/light and enlarged, with no writes. No change to already-open Assignments guards, staffing rules, the Night hero, or guide.

## Release 88.17, 13 December 2026

- A three-person fixture showed an Assignments link on Night and Resolve now on Breaks. Both opened Assignments even though its instructions sent staff back to Changes to record cover. Match the existing Actions route: when fewer than four nurses are recorded, the same shortcut is labelled Review staffing and opens Staffing on the selected date. Breaks says extra cover is needed before theatre positions can be assigned. No automatic form opening, assignment or save.
- Check [match between the system and the user's language](https://www.nngroup.com/articles/ten-usability-heuristics/) and keyboard focus at enlarged 320/440 layouts. Verify that three-person fixtures land at absences and overtime and four-person fixtures retain the existing review. Update the Night and Breaks guides without changing any staffing or break calculation.

## Release 88.18, 13 December 2026

- Changes record menus did not show the night. After a refresh, an absence edit could silently open newer details than the menu showed; after a date move, tapping Remove closed the old menu without explaining why the record was unavailable. Bind each menu to its source date and displayed record, reveal the date in its header, and keep a focused explanation in the sheet if the selected date or record has changed.
- Verify [error prevention](https://www.nngroup.com/articles/ten-usability-heuristics/) through the actual More button at 320px and 440px with enlarged light/dark text: same-date absence update, moved-date overtime, reopening the latest record, no write or removal confirmation from the stale menu. Existing valid edit, confirmation and guarded save paths are unchanged.

## Release 88.19, 13 December 2026

- In 320px and 440px historical Night fixtures, the colleague menu said “View tonight’s allocation” and scrolled without moving keyboard focus to the row. Show the selected date in the menu and label the action “Show in Team assignments”. Focus and scroll to the matching role without reopening Night or turning off Focus. If the date moves while the menu is open, return to the date instead of targeting the wrong row.
- Verify [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) with the actual team-row More button, both themes at enlarged text, a past night, a changed date and keyboard continuation. Chat and copying are unchanged. No staffing, Night hero, or tutorial change.

## Release 88.20, 13 December 2026

- In the enlarged mobile Changes activity fixture, a single moved overtime nurse showed both full positions in the title and repeated them below in Before and After. Use a short action and name as the Activity title, with the old and new positions supplied separately. The moved row shortened from 439 to 356 CSS px at 320px and 333 to 250 at 440px in Chromium. Preserve writer, timestamp and free-text notes verbatim, and retain the full sentences used by Night and other history consumers.
- Verify [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at 320px and 440px in light/dark, including allocated, moved and unassigned overtime, a literal arrow in a note, date switching, and earlier-page retry. Changes display only, no staffing change or guide update.

## Release 88.21, 13 December 2026

- At 320px and 440px the Night team list still showed a ready check when the connection had dropped and only saved data was available. Surface the existing offline, stale and sync-error states at the point where nurses read the team. Retain the Provisional cover label when it applies and show the connection warning beside it. Keep the successful plan behaviour, names, date and staffing rules unchanged.
- Verify [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and narrow-phone reflow through live → offline → stale → error → live transitions without extra roster loads, plus the provisional-cover case. The Night hero, staffing rules and guide remain unchanged.

## Release 88.22, 13 December 2026

- At 320px and 440px with enlarged text, tapping a Night Activity shortcut in the space normally occupied by a hidden navigation bar focused the shortcut, revealed the bar before the click, and lost the tap. Keep the bar hidden during ordinary pointer focus. Retain its return on keyboard or dock focus, input and dialog focus, screen changes and normal scroll behaviour.
- Verify the original failure with actual touch events in narrow and wider phone fixtures, then verify the exact same-date Activity landing, its focus, the returning bar, and neighbouring keyboard/scroll behaviour. Use [focus not obscured](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) as a keyboard regression criterion. No changes to roster data, rules, the Night hero or the user guide.

## 13 December 2026 — phone layout review on 88.21

- Compared Night, Changes and Breaks with the phone reports. Kept the shared header, return behaviour, connection warnings and break shortcut from main. Removed the heavy date background and grouped team details and staffing controls. The empty Activity message stays inline after a successful load. Recorded changes, errors, retries and pending work retain their own controls.
- Local Chromium loaded index.html with intercepted assets and synthetic data, bypassing login and network startup. Exercised 320 (125% root type), 375, 390 and 430 CSS pixels with five staff, plus six and seven staff at phone widths. Checked keyboard entry to absence, overtime entry, Jump to me, Pager offline and simulated save failure, stale date/session refusal and one mock save. Thirteen focused Node suites and verify:release passed. Full verify:ci stopped on missing deploy-pages.yml in the restricted copy.
- Follow-up checks include signed-in Safari and installed PWA safe areas, VoiceOver, keyboard and DST nights. The local harness substituted motion and parts of the shell. No live data or service verification. Follow up with the same list spacing on Chat and Settings and compact date groups in Full roster.
- Prepared 88.23 on top of 88.22. Consolidated duplicate timeline styles and Activity copy. Archived the earlier standalone fixture in commit history without adding its HTML to the production app. Rechecked release references and the 13 focused suites.

## Release 88.24, 13 December 2026

- After the Changes redesign the empty staffing actions looked like list rows, but a tap to the right of their label did nothing. Make each empty row one full-width button with a small plus sign (decorative for assistive technology), preserving its native focus and same-date dialog. In the enlarged phone fixtures, the 129/136 CSS px targets expand to the full 264/376 CSS px rows at 320/440 px. Nonempty staffing rows, record menus and saves retain their existing behaviour.
- Use [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and the [WCAG 2.2 touch-target guidance](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) as checks, with a stricter 44 CSS px height design aim. Test taps away from the label, accessible names, the selected date, and adjacent record-menu and editor paths. No staffing policy, backend, or guide change.

## Release 88.25, 13 December 2026

- In a blocked clipboard fixture, Night's colleague menu replaced the actual names in its heading and appended another plain paragraph on each failed attempt. Retain the heading and selected date and offer one labelled, preselected field for manual copying. Copy names signals that a theatre pair copies both names; the single name action is unchanged. An in-flight copy cannot be started twice or announce success after the menu is dismissed.
- Check [error recovery](https://www.nngroup.com/articles/ten-usability-heuristics/) and [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) with the actual team buttons, mock clipboard rejection and retry, narrow and wide layouts, and original keyboard focus on close. The real clipboard is never written in the fixture; no roster, staffing rule or user guide change.

## Release 88.26, 13 December 2026

- In the six-nurse Pager chooser, entering an offline or maintenance state and rerendering disabled the canonical order field. Returning online re-enabled the visible Save button but left that field disabled, so tapping Save did nothing until a new full render. Keep inline and sheet availability in sync using the existing lock, offline, compatibility and stale-draft rules. Present the existing reason beside the chooser without replacing the unsaved Second Part preview.
- Check [visibility of system status and error recovery](https://www.nngroup.com/articles/ten-usability-heuristics/) through offline → online and maintenance → available at 320px and 440px with enlarged text. Keep the date and draft selection, make zero automatic writes, and verify one explicit tap takes the existing guarded save/retry route. No new save path, staffing policy, backend or guide changes.

## Release 88.27, 13 December 2026

- In a six-nurse fixture with cover already allocated, Changes said Agree Pager parts but the dock had no badge. Include the already-calculated Pager decision in the existing one-item indicator. Expose the same count in the Changes button's accessible name and keep it through navigation enhancement; there is no new notification or staffing rule.
- Check [status visibility](https://www.nngroup.com/articles/ten-usability-heuristics/) and the [accessible name](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) on the normal and fallback docks, then mock a confirmed order and verify the badge clears when no other item is pending. No new saves, permissions or guide change.

## 13 December 2026 — interaction review from 88.27

- Adapted FullCalendar month grouping for multi-month results, Primer action rows for Help and sharing, React Aria keyboard navigation for appearance choices and Radix-style focus return for closing staffing entry. Breaks states the pending reason once. The date remains available to screen readers inside the entry dialog.
- Adapted the TanStack Query distinction between initial load and background refresh while keeping offline and stale warnings. Chat reuses its existing button for returning to the latest messages when reading older history. New messages take priority, following Zulip's unread navigation pattern. No new dependencies, storage, reads or mutations.
- Added Playwright comparisons before and after the add-absence dialog, with images attached on mismatch, plus cross-year grouping and keyboard checks. These compare within one run. Cross-release reference images are not configured.
- Local index.html harness with isolated data, React modules, reduced motion and substituted shell assets. Checked phone layouts at 320, 375, 390 and 430, and the changed interactions at 320, 390 and 1280. Verified status precedence, chat jump and counts with simulated scroll state, enlarged type, the single pending explanation, focus return and identical staffing captures. Thirteen focused Node suites and release alignment passed. Full chat suite depends on excluded workflow and database files. Run full CI, signed-in device, WebKit and VoiceOver checks and regenerate release metadata before shipping.
- Release preparation for 88.28 on main 986a4aef. Kept the existing asset size limit, shared the runtime reference in the sync indicator and regenerated the release files. Release consistency and 13 focused suites passed.

## Release 88.29, 13 December 2026

- In 320px and 440px fixtures, an old saved roster went from “Roster may be out of date” to the green “Plan ready” indicator on Night when live updates began reconnecting, without a new roster. Apply the same existing age and offline precedence to reconnecting as to background refresh. Changes says when the saved information still may be out of date. No changes to transport, timestamps, roster logic or save conditions.
- Verify [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) for stale reconnecting, stale background refresh, forced offline, and a fresh roster reconnecting. Confirm the selected date and team are unchanged, the old ready check is absent when stale, and the normal status returns when the roster is fresh.

## Release 88.30, 14 December 2026

- At enlarged text, the Changes list cropped the outside of its keyboard focus ring on the trailing More actions buttons. Use one solid inset outline instead of an outer ring and shadow. This keeps the entire focus indicator inside the existing 44 CSS px target without moving the button or opening another layer.
- Check [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) after dismissing the absence editor and the overtime record menu in 320px dark and 440px light layouts, with reduced motion. Assert the exact record and night remain selected, the ring fits, and no roster mutation is attempted.

## Release 88.31, 14 December 2026

- Night could briefly replace the full staffing calculation with “6 nurses → 7 nurses” after a same-date overtime update. Show and announce the updated breakdown immediately instead of running the 4.5-second count animation. Current/next dates, status and role actions still use the same underlying plan; role and phase announcements are unchanged when staffing headcount stays the same.
- Check [status visibility](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) in the synthetic five-person base with one absence and a third overtime arrival at 320px dark and 440px light. Verify the total and its component counts immediately, keep unresolved roles distinct from a ready plan, and make zero writes during the refresh.

## Release 88.32, 14 December 2026

- In the seven-nurse fixture with one theatre vacancy, Night had two buttons above the personal hero that both opened the same cover step. Put the specific vacancy on the existing date-guarded Assignments button, hiding the duplicate recommendation only when its task, date and destination match. Distinct warnings, the Focus toggle, the set-Pager-times action and the personal hero are unchanged.
- Check [recognition and visual simplicity](https://www.nngroup.com/articles/ten-usability-heuristics/) and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at 320px dark and 440px light, including enlarged text and Focus. Both touch and keyboard use the same selected night's assignment sheet without writes.
- Restored the existing five-nurse layout check after the accepted design changed its exact corner radius and return-link colour. Test the board's viewport fit and the return link's readable contrast instead of those old style values.

## Release 88.33, 14 December 2026

- In Focus, the team section is hidden. With a 90-minute-old roster and live updates reconnecting, the visible Night header said only “Reconnecting” even though the same date's team section carried an out-of-date warning. Use that existing warning in the compact header before generic connection text. Match its warning tone and support larger text without changing what is retrieved, hidden in Focus, saved, or assigned.
- Check [visibility of system status](https://www.nngroup.com/articles/ten-usability-heuristics/) and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at 320px dark and 440px light, covering old roster reconnecting and refreshing, offline, fresh reconnecting and successful refresh. Keep Focus, the personal hero and the selected date in place.

## 14 December 2026 — phone shift sheet review

- Reviewed against main 88.33. Kept the native date field over the visible day and month on Night, Changes and Breaks. The optional harbour drawing takes only spare space. Paired half-circle markers accompany text labels for both parts and breaks. The You marker uses a unique matching display name within the existing personal role, falling back to the original group badge.
- On phones, the Night count opens the existing team list and focuses its heading. Focus mode and wider layouts retain the non-interactive count. No new mutation or permission paths. The hero, time calculations and Pager actions are unchanged.
- Inspected index.html with intercepted local assets, synthetic five- and seven-person rosters, reduced motion and a partial shell at 320 (125% root text), 375, 390, 430 and desktop control width. Checked input hit testing, team navigation without date changes, both staffing sheets and Jump to me. The spring and autumn fixtures showed 04:00 and 03:00 handovers with the repeated autumn hour. Thirteen focused Node suites and release alignment passed. Run built-app CI, real Safari, PWA safe areas and VoiceOver before release. Review branch only.
- Prepared 88.34 from reviewed commit f1aa6ce on main 5ad5b2c. Regenerated the runtime and cache references. Release verification, source budgets and 13 targeted Node suites passed.

### Mobile walkthrough on 88.34, 14 December 2026

At 320 x 660 with 125% root text, the month field clipped the year and Jump to me hid the dock after centering the Breaks row. Give the native month field its own row in narrow containers and keep the dock visible during guided focus scrolling. Ordinary scroll hiding stays enabled.

Local Chromium touch walkthrough with synthetic staff covered Night, team shortcuts, Full roster, Changes, entry sheets, Assignments, Breaks and Actions. Checked five staff at 320, 390 and 430 px, seven at 320 and six at 390. Verified December to January and back, and opening Actions directly after the jump even after the highlight cleared. Release consistency and 13 targeted Node suites passed. Browser regression assertions added and syntax checked. Locked dependency installation stalled. Local screenshots use intercepted index.html, mocked startup and motion, and source CSS without generated utilities. Production bundle, full browser suite, installed iPhone, VoiceOver and live sync remain unverified. No live data or submissions.

### Dark shift walkthrough, 14 December 2026

At 320 x 660 with 125% root text, Settings scrolled horizontally to 403 px, the appearance selection was cramped, Normal split mid-word and the date showed two focus outlines. Constrain the Settings grid, wrap its descriptions and reading options, stack theme choices when necessary and indicate focus on the active date control. Make staffing labels and failed-save feedback scale with text size. On a pending break without a personal group, provisional advice or an account notice, show the name alongside Your break and keep the pending reason and action together. This kept Resolve now above the overtime confirmation in the tested case. Long names, shorter viewports, Undo and other confirmation lengths still warrant device checks.

Local dark Chromium at 320 and 390 px with synthetic data and mocked writes and refresh. Chose 19 December, moved to 23 December, simulated a sick leave timeout and retry, rejected duplicate overtime, added replacement cover, opened Breaks and hit-tested Resolve now during confirmation. Selected cover in Assignments without submitting. Verified the date across tabs, Settings and return to 15 December. Selected Dark, Extra large and Reduced locally. Corrected the local renderer to use React DOM portals and synchronous updates before evaluating the dock. Release consistency and 13 targeted Node suites passed. Browser test additions syntax checked only. Same local source and device limitations as above. No production writes or live records.

## Release 88.36, 14 December 2026

- At three nurses, Changes opened an Assignments sheet that could not allocate theatre positions. Point to existing overtime entry from Staffing, and restore Assignments when four nurses are present. A sheet already open when staffing changes stays open and explains the existing provisional limit. When closed, focus returns to overtime instead of a hidden control. Four nurses remain provisional; no staffing threshold, save or permission rule changed.
- Nurse journey: open the working night, check staffing in Changes, add cover before choosing positions, return after the shared headcount changes. Exercise three to four and back, the exact date, keyboard focus, and no shared writes. Check adjacent Night and Breaks entry points, save error/retry, and what happens when the date moves while an assignment draft is open. Uses synthetic fixtures and mocked writes; signed-in production, physical iPhone and VoiceOver remain untested. See [error prevention and recovery](https://www.nngroup.com/articles/ten-usability-heuristics/) and [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

### Nurse walkthrough coverage, 14 December 2026

| Journey | Fixture and entry point | Result |
| --- | --- | --- |
| Review a night with insufficient cover | 320px dark and 440px light, three present, then four, then three; Night / Breaks → Changes, overtime and Assignments through the normal controls | 88.35 reproduced the unusable entry. Retest checks that overtime is available for the same date, Assignments returns at four, and an open sheet remains provisional if staffing drops. |
| Find the right roster night | 320px and 440px; manually selected past night, Focus and Breaks return actions either side of the Malta 07:00 boundary | Check that the selected date and return label match the working or next roster night. |
| Record a change and recover | Simulated absence acknowledgment with refresh pending; overtime failure and retry; date move with assignment draft | Check that the draft and focus are retained, standard controls remain reachable, and the same night and single operation are used. |

Continue with start-of-shift and midnight recovery, both clock changes, and seven-person Pager → confirmation. No live roster writes or notification sends were used; browser emulation is not a real-iPhone test.

## Release 88.37, 14 December 2026

- The dock used fixed 11px labels even at larger text sizes. Give the five controls clearer system-font labels that grow within their available space, a stronger text cue for the selected screen, and a distinct inset keyboard focus ring. When the navigation enhancement is unavailable, the selected screen also keeps a visible fill. The central Actions control still opens its menu; it is not a fifth destination.
- Check [Apple's tab bar guidance](https://developer.apple.com/design/human-interface-guidelines/tab-bars) and [keyboard focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) against 320px dark and 440px light, enlarged text, reduced motion and blocked navigation enhancement. Check that the labels fit, touch targets remain at least 44 CSS px, and the menu returns focus without switching tabs. Scroll hiding, safe areas, badges and four destinations retain their existing behaviour.
- Corrected the existing scroll check to stop outside the documented 24px page-end reveal zone. The 440px light fixture ends near 323–325px, so its previous fixed 320px position incorrectly expected the dock to hide at page end in both the baseline and this release. The product scroll rules are unchanged.

## Release 88.38, 14 December 2026

- A dark-mode iPhone screenshot showed the selected Changes label crowding the bottom of its highlight. The layer used a fixed height and was positioned above the centre of the button. Derive the frame from the actual control in both the CSS and canvas renderers. The button sizes and the Home-gesture safe area are unchanged.
- Compare the visible icon and label bounds to the selected frame at 320px dark with 34px bottom inset and 440px light with no inset, both with Extra Large text. Allow the frame to use 1px of each tab gap so the bold Changes label fits at 320px. Verify the CSS/reduced-motion path and the real canvas worker in emulated Chromium and WebKit, including navigating through Changes, Actions, Breaks, Chat and Night. This checks rendered geometry with synthetic data; native iPhone and VoiceOver remain untested.

## Release 88.39, 14 December 2026

- A nurse could open the saved roster, then return to the app with connectivity available and still be stuck in offline mode. The normal revision check skips saved-roster sessions, and a transport can recover without a new device online event. On return, retry the normal protected roster read if the app is using a saved roster. Coalesce foreground events and wait for the same account and a verified snapshot before resuming live updates. If the read fails, keep the last roster clearly marked offline and edits disabled.
- Reproduced on 88.38 with a 320px dark and 440px light emulated standalone shell. Return from Changes with a saved snapshot, keep the selected night, verify only one read across focus and pageshow, then check Night again. Use fixtures for both a successful new revision and a denied read. Check the existing offline and failed-confirmation recovery paths. No roster writes, backend changes, or physical-device checks.

## Release 88.40, 14 December 2026

- Changes could show a removal success and offer Undo even when the roster failed to refresh and the old record remained visible. Confirm the selected date for both types of removal. Distinguish an acknowledged removal from an updated list and retry loading the list, not the removal. Offer Undo when the refreshed list confirms the removal. Discard delayed results and actions when the account changes; a retry will not act from another night.
- Compare a failed refresh with a verified refresh for both absence and overtime at 320px and 440px in mobile Chromium and WebKit. Check the original record ID, one simulated write, refresh/retry, visible row, and Undo. Check a delayed result after switching accounts and rerun stale edits, menu date guards and staffing draft preservation. No live records, notifications, staffing rules or backend settings changed.

## Release 88.41, 14 December 2026

- Night and Changes → Actions → Share night plan: adding breaks during a slow clipboard operation made Copy available before the first copy finished. A successful refresh did the same. Keep a single clipboard operation pending while the preview is revised, retain keyboard focus on Copy, and ignore old success or failure text rather than replacing feedback for the newer preview. A fresh copy uses exactly the reviewed text.
- Compare 320px dark and 440px light, a selected earlier night, break toggle, roster refresh, repeated Enter, and completion order. Recheck failed clipboard, failed roster refresh and exact-date handling; fixtures mock the clipboard and roster read and never send a message. The [system-status and error-prevention guidance](https://www.nngroup.com/articles/ten-usability-heuristics/) informed the check.

## Release 88.42, 14 December 2026

- Night and Changes → Actions → Share night plan: scrolling to Copy on a long preview hid the selected night and Close. Keep the date and Close above one scrolling body, so the exact night remains checkable where the copy happens. Keep keyboard targets out from under the header and preserve visible status, existing preview content and the two manual sharing options.
- Reproduce at 320px dark and 440px light, enlarged text, selected past night and a simulated bottom inset. Confirm date and Close remain visible from Copy, the message matches the reviewed text, keyboard focus returns to Actions and the origin date is retained. Recheck failed copy, roster refresh and small-screen reflow. No external sends or live data; emulated Chromium and WebKit only. See [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.43, 14 December 2026

- Opening a roster alert on launch waited for optional device-notification settings. The destination could stay on the default night indefinitely. Open after the authorised roster is ready without waiting for device settings. When a linked date is absent from the roster, say so and keep the selected night rather than picking a different shift. Do not change auth, sending, subscriptions, share controls or roster calculations.
- Simulate cold URL and warm service-worker message entry at 320px dark and 440px light, stalled device readiness, late roster authorisation, missing dates, and Night → Changes with the same date. Assert the fixture makes no writes and that late device readiness does not reopen Night. No native push was sent; the tests exercise the app's notification handling in Chromium and WebKit, not the iPhone system notification centre.

## Release 88.44, 14 December 2026

- Changes kept an unsaved entry on its original night during a roster refresh, but a disabled Save button gave no reason inside the staffing form. Show the existing connection or editing availability next to Save, as a polite status without moving focus or replacing errors. The overtime keyboard shortcut honours the same disabled button. Do not change any write guards or roster rules.
- Follow Night → Changes on a selected past night, draft an absence or overtime, then resume while a fixture holds the live read. At 320px dark and 440px light, check the draft and focus, disabled controls and local explanation, resumed editing, and one deliberate mock save for the original date. Also check a simulated editing pause and return to Night. This follows [status message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html); native VoiceOver and the physical iPhone were not tested.

## Release 88.45, 14 December 2026

- Night → View update details had no touch-friendly way back when an update was required: the only visible action installed it. Show Return to roster in place of Later for required updates. It closes the sheet, leaves the update visible and keeps shared editing blocked; it does not defer a required update or activate anything. Optional updates keep Later and its existing behaviour.
- At 320px dark and 440px light with larger text, simulate a waiting worker and an update-required state, open details from Night, then return to the same date and switch to Changes. Check the return target, focus, still-visible banner and read-only state, and zero installation commands. Also check the optional update deferral. No live permissions or update controls changed. This follows the [user control and freedom heuristic](https://www.nngroup.com/articles/ten-usability-heuristics/).
- Adjacent QA found intermittent visibility of the confirmation retry at 320px in WebKit on both 88.43 and 88.44. The standard five-nurse plan, six-nurse cover and Pager ordering, seven-nurse confirmation at wider widths and dock-hidden Activity passed. Follow up on narrow retry visibility; do not infer a production or physical-iPhone issue from the emulated result alone.

## Release 88.46, 14 December 2026

- Night → Assignments → Confirm plan. On a narrow phone, the sheet could grow after its first scroll correction, leaving the focused Confirm button below the visible area. In one 320×500 WebKit fixture it landed 73px out of view. Follow short layout changes within that open error state while its retry controls still own focus. Stop when the nurse interacts, the sheet closes, or the night changes. Do not retry any save automatically or change confirmation and refresh behaviour.
- Retest from Night with a seven-nurse synthetic plan, a delayed unverified confirmation, an additional preview reflow, and a manual retry or read-only roster refresh. Check focus, the error and actions within the scrollable body, the exact date, and unchanged mock write count at 320px dark and 440px light. See [focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated Chromium and WebKit only.

## Release 88.47, 14 December 2026

- After an unverified confirmation, Refresh roster checks whether the plan was shared without submitting it again. A failed read could put the focused Refresh roster button below the sheet when the preview reflowed. Reuse 88.46's focus and visibility handling only for a failed read that still owns focus on the same night. Preserve the existing save guard, account checks and recovery states.
- With a late preview resize, 88.46 reproduced the clipped refresh action at 320px dark and 440px light in mobile Chromium and WebKit. Retest failed read, the focused refresh action and visible feedback, then retry and check both shared and unconfirmed results. Verify two mocked reads and no additional write. No signed-in production or physical-iPhone tests.

## Release 88.48, 14 December 2026

- Night → Changes → Add absence or overtime. A same-night refresh could clear the visible absence selection without naming who was now recorded, or leave Add overtime enabled until pressed again. Name the already-recorded nurse inside the form, keep the draft and focus, and make the unavailable save action clear. This uses the loaded list, keeps the existing write checks, and does not change any staffing rule.
- At 320px dark and 440px light, simulate a colleague recording the same nurse, then choose another absence candidate or see the overtime option return when its conflicting row disappears. Check the original date, retained input and reason, disabled Save, readable status and zero mocked writes from Enter during a conflict. See [error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html). No live staffing records or physical device were used.

## Release 88.49, 14 December 2026

- Changes → Add overtime. With a small keyboard viewport and large text, validation kept focus on the name but left as much as 40px of its message below the visible sheet. Show the message by scrolling only the sheet and only as far as the focused field allows. Apply the same rule to incoming duplicate staffing notices while editing. Do not steal focus or submit anything automatically.
- Recheck input, exact selected date, error and Close at 320px dark and 440px light with a simulated keyboard. Also exercise the live duplicate, paused/offline and retry flows with synthetic records. See [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated Chromium/WebKit, not a physical phone.

## Release 88.50, 14 December 2026

- Walked a standard five-nurse night and a busy seven-nurse night in Night and Changes at 320px dark enlarged text and 440px light, then opened the outstanding assignment without saving. The Night freshness strip was fixed at 12px in ordinary live and reconnecting states even with larger text. Use the same scalable caption as the neighbouring controls without moving the date, action, Focus or personal shift card.
- Check fresh, reconnecting, stale and saved-roster states in both phone widths. Verify readable text, contrast, fit, the 44px Focus control, intact hero and exact selected date, and retest a busy change and a routine shift. See [Apple's iOS guidance](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios/) and [reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Synthetic roster fixtures; no real-iPhone or live changes.

## Release 88.51, 14 December 2026

- A busy Changes view used a full row for Add when empty, but after one or more entries only the label was tappable. The measured populated absence target was about 93–103px of a 264–376px row. Keep one full-width Add action in both states, leave the count at the far end, and read it as context for the button. Existing record menus, save guards and staffing rules remain unchanged.
- At 320px dark and 440px light, check absence and overtime with existing entries and enlarged text. Tap the far end, verify the existing editor and selected night, then close and verify keyboard focus returns. Also verify the empty Add rows and concurrent duplicate notices. See [Apple's iOS guidance](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios/). Synthetic fixtures, no real writes or physical device.

## Release 88.52, 14 December 2026

- Night → Shared Pager showed names next to calculated time slots before those turns had been assigned. At 320px dark and 440px light, both mobile Chromium and WebKit reproduced a nurse labelled 23:30–02:00 while Changes correctly said Pager times still had to be set. Make the Night team and personal duty read “Pager times not set” until the existing saved-order check succeeds. Keep the three planning windows on the personal timeline without marking one “Your turn” before a save. Do not change the calculation, the hero layout or the save and confirmation flow.
- Test from Changes → Save assignments → Night, including a stale reconnect, then assign a deliberately reversed order and verify each saved nurse and window, the correct personal turn and the same night in Changes. See [status message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Synthetic roster only; no physical iPhone, native VoiceOver or live writes.

## Release 88.53, 14 December 2026

- Extended the Pager walkthrough from seven to eight working nurses. The early display fix in 88.52 correctly protected seven-person drafts but also required a draw in the personal card when a separately allocated eighth nurse was present. The team list and Breaks already showed the allocated turn. Scope the saved-draw requirement to seven, keep unresolved Pager cover unlabelled, and leave the larger team's allocation rules unchanged.
- At 320px dark and 440px light, check an already allocated three-person Pager group plus additional cover, the same assigned window in the team and personal timeline, and the same night in Breaks, with no writes. Recheck seven-person unsaved and saved states, narrow layout, and connection status. See [visibility of system status](https://www.nngroup.com/articles/visibility-system-status/). Synthetic mobile Chromium and WebKit only.

## Release 88.54, 14 December 2026

- Andre confirmed seven is the maximum real staffing level. Routine workflow fixtures and product priorities use at most seven. No rules, records or enforcement changed.
- Walked an agreed two-person Pager night through six to seven, then opened the three-person manual editor. If a colleague's update went back to six, the open editor disappeared silently and keyboard focus was lost. Keep the dated sheet open with a clear staffing-change explanation, remove its outdated save controls, and focus Close. A return to seven does not silently reactivate the previous draft. Closing returns focus to the current Pager launcher when available or to Night's heading.
- Recheck at 320px dark and 440px light with larger text in emulated Chromium and WebKit. Verify the same night, no stale selections or writes, six-person Changes and a clean reopen after returning to seven. Follow [W3C modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). No physical device or live roster used.

## Release 88.55, 14 December 2026

- Used a six-person Pager draft, a colleague's update to seven, then a return to six with a different Pager nurse. In both phone browser engines Changes said “Agree Pager parts” even though it had correctly blocked the older draft and hidden the inline order. Show “Review changed staffing” when the existing draft guard detects a conflict, and start the Assignments sheet at its existing review action rather than scrolling past it. No change to discarding, writes or roster rules.
- At 320px dark and 440px light, check focus on the review action, disabled stale choices, selected date, and an empty order for the replacement pair after explicitly discarding. Test no writes from reviewing and allow ordinary paths to retain their existing controls. Follow [W3C modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Synthetic browser fixtures only.

## Release 88.56, 14 December 2026

- Night → Focus → Search & commands → App health failed to open when a refresh had previously succeeded: the freshness row called a removed formatter. Reuse Night’s real freshness signal instead, and make the timestamp or warning a direct touch entry point in Night and Focus. Keep Close, refresh and its feedback in view while the diagnostics scroll, distinguish an offline saved roster from a successful refresh, and leave the sheet closed if a pending read finishes after dismissal. Refresh still uses the existing read path.
- Test a simulated failed read returning a saved snapshot, a successful retry bringing in a colleague’s update, and cancellation of the dialog during a read. Check the same night in Night and Changes, keyboard focus/retry and no writes at 320px dark and 440px light with larger text in emulated Chromium and WebKit. See [WCAG status messages](https://www.w3.org/TR/WCAG22/#status-messages). No live records or real device.

## Release 88.57, 14 December 2026

- Night Focus kept the status at 14 px even with Extra large selected on a 16 px root. The size tokens had already resolved on the root before the saved profile's scale was applied on the body. Recompute the same sizes where the preference applies, so large and extra-large sizes reach newer labels, shared controls and sheets without changing Normal, the scale percentages or the profile save contract. A later selection from Appearance could also leave Save hidden because the comparison ran before the new draft reached the form. Recheck after the draft fields render, using the existing save guard. See [CSS custom property inheritance](https://www.w3.org/TR/css-variables-1/#defining-variables) and [WCAG resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html).
- Use Settings → Appearance on isolated phone fixtures, save Large, Extra large and Normal, check measurable Night and Changes label changes, return to the same date, and test at 320px dark and 440px light through Dock, Changes staffing sheet, Breaks and Chat. Use Chromium and WebKit, test no roster or chat writes, and check nearby long names and text resizing. No physical device or live account.

## Release 88.58, 14 December 2026

- Night → App health left open as the connection dropped still said “Online” on 88.57. The open sheet now follows network and roster sync changes. Its status announces offline, checking, or recovery without moving focus ([WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)); Refresh waits for the existing roster read rather than starting another one.
- Exercise actual browser offline/online events at 320px dark and 440px light with larger text, an isolated held roster response, successful automatic recovery and a failed automatic recovery followed by manual Refresh. Confirm the selected date and changed team in Changes; no backend writes, real accounts, physical iPhone or VoiceOver. Next: rotate to a staffing draft and Undo or retry across reconnect on the same night.

## Release 88.59, 14 December 2026

- Changes → Remove absence/overtime → Undo used to say “restored” after the undo write succeeded even when the visible roster fell back to the saved copy without the restored row. Distinguish saved Undo from an unverified list; use the existing roster refresh without re-sending the undo. Don't send an Undo after going offline or show a late result to a different account. Operation IDs, date and staffing rules are unchanged.
- Compare 320px dark and 440px light through their actual Changes menu and Undo buttons. Use mocked absence/overtime writes, stale and fresh snapshots, a connection pause, and account change during the read; confirm original date and no duplicate write. No signed-in production or physical-device checks.

## Release 88.60, 14 December 2026

- Night → Break left focus behind on the Night screen when opening Breaks. Move focus to the existing personal break card on the same roster night, so a keyboard user can continue directly to Jump to me. Identify the break outcome or pending explanation for assistive technology while leaving ordinary tab navigation and the team list unchanged ([WCAG focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)).
- Walk the touch and keyboard paths at 320px dark with larger text and 440px light, check focus and visibility, then jump to the right First/Second break row. Check the five-person Pager and six-person pending Pager variants keep their own wording and do not show a false group. Emulated Chromium/WebKit only; no roster or timing rules changed.

## Release 88.61, 14 December 2026

- In a six-person shift with theatre assignments already shown and only the Pager order pending, Night and the team list showed a theatre nurse’s First or Second break, but the personal Breaks card said only “Awaiting allocation.” Keep the already-known group in the heading, marked provisional, with the existing explanation. Don’t imply the plan or personal time is confirmed ([WCAG headings and labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html)).
- On 320px dark and 440px light, open Breaks from Night as a nurse in each theatre group, jump to the same-date row, and simulate the saved Pager order. Confirm that the provisional label and pending notice clear and the normal personal time returns. Check the Pager nurse with no group, five-person full cover and existing four-person handling; no staffing rules or writes changed.

## Release 88.62, 14 December 2026

- Night → Team assignments → colleague shortcuts had no Message action before Chat had fetched its directory. Reuse the signed-in directory read on opening the sheet. Announce loading and offer an explicit retry without leaving Night, keep Show in Team and Copy available, and offer Message only for a unique exact name with a ready private chat. A changed night, unavailable colleague, or ended session cannot start a stale shortcut. Nothing is sent from Night.
- Verify with 320px dark enlarged text and 440px light through actual team shortcuts, a held and failed directory read, retry, a longer similar name, change of night, sign-out, exact private thread focus and an unsent draft on return. Compare before and after screenshots privately using [W3C status message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and the [modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Simulated accounts and reads in mobile Chromium/WebKit; no production messages or physical iPhone checks.

## Release 88.63, 14 December 2026

- Left Night open from 18:58 Malta time through shift start. On the same roster date the card kept saying “Changed for next night” after 19:00, even while the clock showed the new shift. Refresh the personal card and date shortcut wording when the selected night’s time context changes, without rerendering a staffing editor, changing the date, or altering any duty, break or clock-change calculation. Automatic date advance and explicitly selected dates retain their existing behaviour.
- Checked the before/after screenshots at 320px dark enlarged text and 440px light, and the 07:00 boundary with both automatic and manual night selection. Check the same date across Night, Changes and Breaks, and keep an unsent Changes draft focused as the evening starts. Browser fixtures only, no writes. Follow [visibility of system status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.64, 14 December 2026

- Changes → Add absence/Add overtime stayed on “Offline · reconnect to save” while the connection was back but the shared roster was still being checked. If the check failed, the user had to leave the editor to refresh. Distinguish no connection, checking and a saved roster, and let the existing read-only refresh run from the draft. Keep Save blocked until verified roster data returns; retry never submits a draft.
- Use the actual phone editor with an authorised fixture and browser offline/online events, hold the automatic snapshot, return an older revision, then refresh successfully. Check the same draft and selected night across Changes and Night, keyboard focus, a repeated retry press, and zero writes. Compare 320px dark enlarged text, 440px light and representative desktop. Follow [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). No production data or physical-device checks.

## Release 88.65, 14 December 2026

- After mobile data returned but the automatic roster check failed, Night, Changes and Breaks still said “Offline.” App health also conflated the phone’s connection with roster freshness. Show “Saved roster · read-only” across those views while a connected phone still has only the saved roster, and keep the Offline label for an actual device disconnect. App health distinguishes Online from the unverified roster. Readiness, warning styles, write guards and the existing manual read remain unchanged.
- With isolated accounts, pass through actual browser offline and online events, a failed background read and successful manual retry. Check the same date, no writes, saved warnings in Night/Changes/Breaks, and honest status in App health. Compare 320px dark enlarged text, 440px light and desktop screenshots using [visibility of system status](https://www.nngroup.com/articles/ten-usability-heuristics/). Browser emulation only for phones.

## Release 88.66, 14 December 2026

- At 320px with enlarged text, opening App health for a saved roster previously put device diagnostics ahead of the recovery instructions. Keep the three roster checks and the relevant next step at the top. Put installation, notifications, service worker and local recovery storage under one native App and device checks disclosure. On an actual disconnect, suggest reconnecting rather than asking users to press the disabled Refresh button.
- Compare before/after in 320px dark enlarged text, 440px light and representative desktop. Check that the advice and Refresh are visible, the disclosure is at least 44px tall, Enter/Space toggle it, and a live roster update does not close it or steal focus. Recheck manual retry, offline/reconnection, Escape and reopening. Use the [W3C disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), with isolated browser fixtures only.

## Release 88.67, 14 December 2026

- Night → Changes → Assignments: a background rerender could drop focus on a cover choice, even when another night changed. If this night changed, the focused Save or choice became inactive without revealing the review control. Keep the same native cover control for the same role and selected night, and move focus to the existing review action only when the update invalidates an active cover control. Give the review action the visible reason as an accessible description.
- A role draft could also be hidden when incoming staffing made the plan incomplete. Keep the existing draft and discard action reviewable while blocking stale saves. Do not change any staffing, availability, Pager, clinical or write-guard rules. Check 320px dark enlarged text, 440px light and desktop using isolated five- and seven-person fixtures, including an unrelated date and exact-date updates, a retained selection, rejected saves, and discarding without a write. Compare before/after screenshots and follow [W3C focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.68, 14 December 2026

- In the optional role editor, a staffing change paused the draft but separated the warning from Discard old draft and could drop focus from the reason field. Put the existing discard action next to the warning. Only move focus when the update disables the active role control on that exact night. Keep the old fields read-only for reference, then return to the same Assignments view after the user deliberately discards.
- Test from Night through Changes using five- and seven-person fixtures at 320px dark enlarged text, 440px light and desktop. Confirm the warning and discard action are in view, attached to one another for accessibility, and focus returns to the current assignment controls. Recheck a save interrupted by a staffing update and a different selected date. Use [W3C focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), with mocked writes only.

## Release 88.69, 14 December 2026

- Changes → Assignments can cut off the end of the selected name inside a native picker on a small phone. When two names differ only near the end, this makes it difficult to confirm which nurse was chosen. Show the complete selected name on a wrapping line only when it would be cut off. Leave the existing picker, option value, focus, staffing rules and save safeguards unchanged.
- Compare cover and optional role fields with long similar names, then select a short name and verify the extra line disappears. Check the same identifiers and date, a background re-render, enlarged text at 320px dark and 440px light, and representative desktop. Follow [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) without duplicating the native select name for assistive technology. Simulated accounts and browser screenshots only.

## Release 88.70, 14 December 2026

- Night → Pager times → Assign manually clipped long, similar names in the selected turn. Use the same wrapping full-name display as Changes without replacing the native picker, altering the turn schedule or saving an incomplete order. A nurse already selected for another turn remains unavailable in that turn's choices.
- Check 320px dark enlarged text, 440px light and desktop with similar names in two of the three seven-nurse turns. Confirm each exact selection, the date and Close controls, and that Save stays disabled until all turns are filled. Recheck the existing draw/manual and staffing-change journeys and the Changes field. See [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Browser fixtures only, with no production writes.

## Release 88.71, 14 December 2026

- Night → Pager times used two lines for its heading at 320px with enlarged text. At compact widths, give the heading the whole row and align the complete date with the existing 44px Close button below. Chromium dark-mode screenshots at 320×475 show a header about 21 CSS px shorter (133 → 112px) with the same text size. Keep the date, Close and accessible dialog description while scrolling to Save. The 440px layout stays the same height.
- Changes → Assignments → four-nurse provisional Pager replaced the active picker on selection and sent keyboard focus back to the page. Return focus to the same turn after the existing draw-free manual editor updates its choices. Tab moves to the next turn, an already chosen nurse is excluded and an incomplete order cannot be saved.
- Follow [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). Test dark enlarged text at 320px, light at 440px, scrolling, closing and reopening, and neighboring normal and provisional Pager journeys. Synthetic fixtures and mocked writes only; no allocation, eligibility or timing changes.

## Release 88.72, 14 December 2026

- Changes → Assignments → four-nurse provisional Pager: a same-night refresh during a save replaced the original button. After a network failure it remained disabled, stranding the unsaved order. Keep pending status and form controls consistent through a re-render, then restore a usable Save and the same choices if the request fails. Do not retry automatically.
- If the save response contains another date or the same nurses in a different turn order, retain the draft and say that the save was not confirmed. Do not update the displayed or shareable order from that response. Validate the existing response in the browser only; no Supabase, roster data or policy changes.
- Reproduce at 320px dark with an in-flight refresh and failed request, then retry from the same date and turn order. Check at 440px with the wrong date or turn order followed by the exact mocked acknowledgement. Recheck both refresh and normal four-nurse flows and the neighboring six-/seven-nurse Pager. Use [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html); do not infer real-device or screen-reader behavior from emulation.

## Release 88.73, 14 December 2026

- Changes → Assignments → four-nurse provisional Pager: on narrow phones a selected native picker can clip the surname so similar names look identical. Apply the same full-name hint used by the other assignment and Pager pickers. Share the existing width measurement, clean up its observers on editor redraw and sign-out, and leave the native control as the only accessible field.
- Compare BEFORE and AFTER at 320px dark and 440px light with enlarged text. Verify exact selections, wrapping without horizontal scroll, a same-night refresh, no extra line for names that fit, and no incomplete saves. Recheck ordinary Night Pager and Changes assignments on mobile browsers and representative desktop. Use [W3C reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). No roster rules or backend changes.

## Release 88.74, 14 December 2026

- Changes → Assignments → four-nurse provisional Pager: a complete order disabled every other nurse in each picker and offered no way to release a turn, so an agreed order could not be changed. A filled turn can now be cleared in the draft; choose the new order and explicitly save. Duplicates and incomplete orders still cannot be saved.
- The editor will not copy or email a different saved order while a draft is open. An exact reversal to the saved order restores those controls without writing anything. A mocked clipboard test verifies both saved orders and their date; no message is sent. See [W3C input instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) and [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- Also walked Night → Changes → Breaks across midnight and 07:00 Malta with a synthetic shift on mobile. All three kept the same date through midnight, and at 07:00 an open overtime draft offered a return to the original night with the typed name intact. No real roster data or staffing rules changed.

## Release 88.75, 14 December 2026

- Changes → Add absence/Add overtime: when the selected date moved at 07:00 during a pending save, the draft values survived, but an error arriving while the form was away was lost. Keep the original form feedback mounted and hidden while another date is selected. Returning to the draft night reveals and focuses its save error; the new night has no save action for that draft. Keep all existing date and duplicate guards.
- In synthetic 320px dark and 440px light browser journeys, fail an in-flight save after morning rollover, return to its original date, read the error and retry from the keyboard. Both mocked calls stay on the original date. Closing and opening the form on the next night does not carry over the error or value. Follow [W3C error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). No production writes or schedule changes.
- Restored the short-viewport geometry check: measure the actual Save control, not a suffix that no longer matches its accessibility description. The original check failed before measuring on the unchanged baseline too.

## Release 88.76, 14 December 2026

- Night/Changes → Actions → Share night plan: when the same night changed after a long preview had been opened, the first Copy showed the review notice but left the actual updated text above the visible area. Focus and reveal the start of the updated preview. Keep its description linked to the status message, and the original date and Close controls visible. A second explicit copy is still required; no recipient, sharing policy or roster data change.
- Preview a long plan from Changes at 320px dark and Night at 440px light with large text. Change a fixture overtime name; confirm the first Copy writes nothing, shows and focuses the revised message, and the next explicit Copy takes exactly the displayed text. Recheck unsuccessful clipboard feedback, reconnect and saved-roster states. See [W3C focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and the [modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Clipboard writes are mocked.
- The existing 320px large-text test also reproduced a tall title block on the unchanged baseline. The header now gives the title its own row at compact widths and uses a 44px Close control, without shrinking the title or date. See [W3C reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).
- Restored the reconnect regression’s transport distinction: an online device with only a saved copy reports “Saved roster · read-only”; actual disconnected transport reports “Offline”. Both remain read-only until a fresh roster is available.

## Release 88.77, 14 December 2026

- Night in Focus and Full view: when the device is online but showing its saved copy, offer **Refresh roster** next to the freshness information instead of requiring a visit to App health. Use the existing authenticated foreground recovery path. Show progress and a retryable failure, keep the same selected night, and return keyboard focus to the freshness control when the action disappears. No control is added to a healthy or disconnected view.
- Reproduced the missing action before the patch in 320px dark with larger type and 440px light. Synthetic recovery exercises a failed read, duplicate activation, no transport, successful retry and resumed live updates. No shared writes, staffing rules, production data or backend changes. See [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). This is an additional shortcut for the same recovery task, not a new tutorial flow.

## Release 88.78, 14 December 2026

- Night and Changes → Actions → Share night plan: an already-open preview still looked ready to send when the roster went offline or became a saved read-only copy. The click guard already blocked a stale share. Now withdraw the preview as soon as the freshness warning arrives, disable Copy and Email, and explain how to recover. Move focus to Refresh roster only if it was in the disabled controls or withdrawn preview. The selected date and Close stay visible. Refresh is now the visually strongest action when there is no live preview; inactive share buttons are visibly muted. The break checkbox sits beside its text in a 44px label, not a separate oversized box.
- Reproduced both loss modes on the unchanged build. On recovery verify that going back online alone does not reopen the preview, a fresh read is explicit, and the next explicit Copy takes exactly the reviewed text. Clipboard and roster reads are synthetic; no message is sent. See [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.79, 14 December 2026

- Changes → Assignments: after a verified save, the Confirm button disappeared and keyboard focus could fall back to the page. Return focus to the confirmation status when the nurse initiated that save from the button and focus has not moved elsewhere. Reveal the whole confirmation result and its next action on compact phones. A failed or unverified save keeps its existing recovery path.
- Add View breaks to the confirmed result, so a nurse can check the same night's break groups without closing the sheet and finding the tab. Guard the action by the date of the open sheet and today's selection; no resubmission or break calculation changes. The Changes guide describes the existing recovery and the new shortcut without reopening the tutorial.
- Reproduced both gaps on the old build in the synthetic seven-nurse workflow. Recheck direct verification and verification by refresh independently, including 320px dark with larger type, 440px light, keyboard and touch, and leaving and returning to the original assignment date. Nothing writes when opening Breaks. See [W3C focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). No production data was used.

## Release 88.80, 14 December 2026

- Breaks: on a saved seven-person team whose Pager turns are not yet agreed, the only cue was in the coverage notes below the theatre groups. Show a separate Pager-times notice above the break plan and open the existing same-night Pager editor directly. Keep the assigned theatre breaks visible. Once the turns are saved, remove the notice and label the actual coverage rows as saved. No new assignment, calculation, notification or write path.
- Recheck light and dark phone widths, the seven-person pending-to-saved transition, and both ordinary five- and six-nurse paths. Account, rota and writes use synthetic fixtures. The existing Changes and Night shortcuts and date guards remain intact. The Breaks guide points to the shortcut without replaying completed onboarding.

## Release 88.81, 14 December 2026

- Changes → Assignments: after a verified save, the seven-person walkthrough showed two success messages, one of them a large mirrored banner separating the controls at 320px with enlarged text. Keep one dated **Plan confirmed** result next to **View breaks** when the user is still on the confirmation sheet. Reveal it after touch and restore keyboard focus if it was on Confirm. If the nurse leaves during the save, retain the existing confirmation notification. Verification, error feedback, Refresh roster, and the same-night guard are unchanged.
- Start from the Changes and Pager entry points and walk failed verification, refresh/retry, and verified confirmation with synthetic data. Check both direct success and verification by refresh, keyboard and touch, leaving a delayed save, and same-night Breaks. Compare screenshots in light and dark. See [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). No production data was used.

## Release 88.82, 14 December 2026

- Changes → Assignments: after a saved seven-person draw, the team list showed three names and a separate list of times, while still telling the nurse to draw or choose the order. The team list now pairs each name with its actual saved time and removes the setup copy after saving. View Pager times still opens the existing editor without making any writes. Before saving, the list still distinguishes the team from unassigned turns. This is presentation only; no allocation or save behavior changes.
- Reproduce the missing name-and-time pairing in the previous release. Walk save team, open Pager, save a draw, return to Changes, and compare the three displayed names and times with the saved sheet in both themes and across phone and desktop widths. Reopen without additional writes. Also test the manual order, confirmation, and five-/six-person neighbors. Screenshots and roster writes use isolated fixtures. See [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.83, 14 December 2026

- Sign-in: an expired saved session silently looked like the usual welcome form at 320px with enlarged text because the explanation was below the sign-in options. Move the status next to the heading and keep it in view after a failed sign-in, without moving keyboard focus or opening the keyboard on launch. Include a missing space in the welcome heading when it wraps on mobile. Do not change auth decisions, session handling, sync, or credential flows.
- Walk expired launch, a rejected password attempt and switching forms with a mock auth client. Check the message stays visible, does not clear the entered email, and resets when changing modes. Compare light and dark screenshots. See [W3C error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). No production users, credentials or identity providers were involved.

## Release 88.84, 14 December 2026

- Night → Changes: when the connection was live but the roster data was old, Night warned it could be out of date while Changes opened with “Live connection · last refreshed…”. Use the same plain warning on both screens, make it readable with larger text, and announce only changed status text. Keep distinct wording for reconnecting, actively refreshing, a saved read-only copy and no connection. No change to age, sync, retry or write rules.
- With a 90-minute synthetic snapshot, walk Night → Changes, reconnect, refresh, go offline and recover in dark 320px and light 440px with enlarged text. Check the warning is in view and readable with the date unchanged, then disappears after the fresh read. See [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). No live rosters were used.

## Release 88.85, 14 December 2026

- Changes → Edit absence: if the same absence is updated or removed while its Reason field is focused, the old form is correctly replaced with a review but keyboard focus went back to the page. Put focus on the review message only when focus was lost from the sheet. The next Tab reaches Load latest absence or Discard draft. Keep focus if the nurse was already on a remaining control, and do not change the same-night, concurrency or save guards.
- In synthetic seven-person nights, open the real record menu and edit the reason at 320px dark and 440px light, then update or withdraw the record in the fixture. Verify focus, action order, original date, and no write until the nurse explicitly loads the newer record and saves a fresh choice. See [W3C focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [error suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html).

## Release 88.86, 14 December 2026

- Changes: removing the focused absence or overtime row left the keyboard at the top of the app once the refreshed list removed its trigger. Focus the next row at that position, the previous row if it was last, or the matching Add button if the list is empty. Do not steal focus if the nurse moved elsewhere, changed night or opened another sheet. Keep removal confirmation, exact record/date guard, Undo and saved-but-not-refreshed feedback unchanged.
- Review buttons in the same staffing sheet had labels wrapping outside their fixed height at 320px with enlarged text. Let the buttons grow to contain the complete label, retaining their minimum tap height.
- Compare the confirmed-removal result before and after at 320px dark and 440px light, and check a busy list, a delayed refresh, and wrapping of Load latest absence. Verify focus, unchanged date, and one mocked removal only. See [W3C focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.87, 14 December 2026

- Changes → staffing removal: at 320px with enlarged text the verified overtime Undo notice occupied 185 CSS px in phone-sized WebKit and covered the focused More button. Use a short result above the full name and keep the existing Undo control. If the notice would still obscure the restored focus, scroll only enough to reveal it. Keep the 44px record action inside its own row at enlarged text and preserve the dock safe area, notice duration and saved-but-not-refreshed distinction. No change to confirmation, staffing rules, the selected night or writes.
- Compare 320px dark and light, including a long synthetic cover name, and a 440px light walkthrough. Verify the name reflows without clipping and the next action stays visible. Check verified, unverified, offline and cross-account Undo paths against mocked records. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.88, 14 December 2026

- Changes: at 320px with enlarged text, the **Add overtime** label and **3 recorded** both broke across lines in a busy seven-person fixture. Let the two complete phrases line up where space allows and use separate lines under larger enlargement, rather than squeezing the phrases into columns. At 320px with the 20px test font the overtime action is about 48px tall, down from 78–79px, while keeping the full recorded count and a 44px minimum touch target.
- Compare dark/light, busy/empty and wider layouts, open Add overtime and Add absence from the actual Changes tab, confirm the editor shows the same night, then close by touch or keyboard. No new behavior, save or tutorial change. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.89, 14 December 2026

- Night and Breaks: in a synthetic read-only night, the app resumed after the theatre handover with Night still saying First Part now and Breaks not marking the current Second break. The visible clock previously listened to visibility and tab changes but not a browser page restore or window focus. Both screens now use one visible-view clock that catches up immediately on either event, without waiting for the 30-second heartbeat or for a roster read. Keep the same authoritative clock, dates, handover, clock-change rules, hidden-view timer suspension and phase feedback.
- Reproduce at the existing handover in 88.88 using a 320px dark and 440px light emulated phone. Verify focus/pageshow in both directions, including the autumn clock change, with no change to the selected night, no duplicate phase event and no writes. No change to partial-duty or staffing rules. See [NN/g visibility of system status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.90, 14 December 2026

- Night stays on the finished shift when a saved roster is reopened offline just after 07:00, until the automatic-date timer fires. Reuse the established automatic-night refresh immediately on offline resume against the saved dates. Keep manual dates, the read-only status, existing next-rostered-night selection and draft protections; no data fetch or roster write is added.
- Walk a simulated installed app through a 07:00 page restore with a gap before the next published shift, a manually selected night on focus, and a Changes draft during a visibility return. Use mocked dates and offline state. Verify the draft can still be reopened and cannot be saved offline. See [NN/g visibility of system status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.91, 14 December 2026

- Night, Changes and Breaks: at 320px with extra enlargement, the count squeezed the shift name into broken words, the fixed-size Maltese cross was clipped, and a two-digit date pushed the year into the date-arrow lane. Let the identity and count wrap as intact elements, keep the decorative symbol inside its mark and reserve room for the date text and both 44px arrows. The shared date picker and Night team jump keep their existing behavior.
- Remove two unused legacy Changes helpers and the animation styles referenced only by the retired saved-row effect. This recovers startup headroom without raising the script budget or changing the active save/draft feedback.
- Compare the shared rail at 320 and 440 pixels in both themes and with enlarged text. Check the full shift/date labels, the symbol, keyboard date navigation and the same selected night on all three tabs. Baseline light-theme contrast for the measured first-screen controls was at least 5.97:1; no colour treatment or clinical logic changed. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Contrast Minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## Release 88.92, 14 December 2026

- Night: at 320px with extra enlargement the connection label and Focus toggle forced “Reconnecting” into two or three pieces. Let the status span the row and place the mode toggle below it when the available width is narrow for the text. Keep the two controls together at ordinary sizes. Status wording, refresh, health dialog, toggle and selected date are unchanged.
- Verify intact status text, separate 44px controls and keyboard return from the same health dialog in both themes and browser engines, with Focus on and off. Check the existing stale roster cue and independently exercise an online read-only saved copy and a device with no network. The prior fixture labelled the online read-only state “Offline”; the two distinct labels now have separate assertions. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.93, 14 December 2026

- Night → App health: on a 320px-wide phone at larger text sizes the dialog's default width clipped Connection and left little room for diagnostics above an oversized recovery button. Use the available safe width, let diagnostics wrap, and keep the controls compact while retaining at least 44px targets. On very short screens trim the repeated eyebrow and padding so the details have more room. The Close button, scrollable details and Refresh latest roster stay available without changing connection, retry or data behavior.
- Compare 320×400 and 320×480 in both themes and a 700×285 landscape viewport. Open the dialog from Night, read the connection checks without horizontal scrolling, expand the device checks, and use the mocked refresh failure path. Confirm the saved status, selected date and keyboard focus return. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.94, 14 December 2026

- Changes: a complete six-nurse walkthrough (one absence and two overtime entries) reproduced a short-screen error where the Add overtime nurse title broke inside a word and the beginning of a failed-save notice was above the visible area. Use the staffing sheet's safe available width and its compact heading on short phones. The ordinary unconfirmed editor message now says the entry is still there and can be retried, without asking the nurse to leave the form for diagnostics. Conflict, duplication, permission, update and other specialised notices stay unchanged.
- Under a held and failed mock save, keep the same date and typed name, verify the whole message and retry are in view, then finish the intended cover allocations and agreed Pager order on the original night. Verify one confirmed mock plan, same-night Breaks and no additional write. See [W3C Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html).

## Release 88.95, 14 December 2026

- Changes: after saving agreed Pager parts with six nurses, the verified result could appear above the visible Assignments area while the Save button went away. Bring the receipt into view only for the same open sheet and selected night, and leave focus alone if the nurse has moved to another control. Keep the header readable next to Close on short phones without changing the saved order, date or feedback for unverified writes.
- Repeat the staffing-to-Pager workflow with six synthetic nurses at 320px dark and 440px light, enlarged text, a held and failed overtime save, and a separate successful Pager save with focus deliberately moved to Close. Verify one confirmed mock plan write and the same night in Breaks; no live data or physical iPhone test. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.96, 14 December 2026

- Changes: after saving the seven-nurse team with Enter, the Save control disappears and focus falls away, even if Set Pager times is already on screen. On verified cover for the same open sheet, focus the next button if focus was not moved elsewhere. Do not open the editor, draw or write Pager order until the nurse explicitly chooses a next action.
- Reproduce at 320×568 dark and 440×850 light with enlarged type. Use the actual Changes assignment save, verify one cover write and no Pager write, then press Enter again to open the existing options without making a selection. The delayed save variant preserves deliberate focus on Close. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). No physical device or live staffing data used.

## Release 88.97, 14 December 2026

- Changes: the seven-nurse Pager preview clipped numbers 1–3 in the WebKit test at 320×568 with enlarged text. Keep the existing ordered list but draw markers inside the row, and reserve room below the focused Set Pager times button. The three time ranges and their order remain unchanged. When the saved team still needs Pager times, the verified success notice says so instead of implying the whole night was published.
- Compare the verified team-to-Pager workflow at 320×568 dark and 440×850 light with enlarged text. Check the three unchanged ranges, decimal markers inside the list, a visible focused button with room for its indicator, a receipt that distinguishes saved cover from pending Pager times, and an explicit Enter opening the picker without writing Pager order. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.98, 14 December 2026

- A saved roster shown just after 07:00 could stay on the finished night when the connection was back but the roster read was slow or failed. Recheck the automatic date on foreground return, then recheck it again after synchronising. The saved copy stays labelled read-only; a deliberately selected night remains selected.
- Use a held then unsuccessful mock read at 07:00 Malta, on a 320px dark and 440px light emulated phone. The dates on Night, Changes, the overtime form and Breaks agree; submitting stays disabled and no write is made. Verify existing offline and draft-return behavior. See [NN/g Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.99, 14 December 2026

- Changes: Assignments and the six-nurse Pager shortcut could say Offline while the device had a connection but the app was still using a read-only saved copy. Use the same connection notice as the staffing forms: reconnect when offline, show an in-progress check, or refresh when the app cannot yet verify a live roster. Permissions, date selection and save guards are unchanged.
- Verify at 320px dark and 440px light with enlarged type and a held read. Keep saves unavailable during offline, pending and saved-copy states, and clear the notice when live roster data returns. Separately retain the draft in the Pager brief under offline, saved-copy and maintenance conditions. See [NN/g Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.100, 14 December 2026

- Changes: a connected nurse reviewing a saved roster was told to refresh but had to leave Assignments to reach a refresh action. Offer the existing guarded read inside the sheet when a saved copy is shown. Keep the action on screen but unavailable during that read. A failure remains retryable; a successful read announces the result and keeps the selected night. Do not start a write or change focus if the nurse dismissed the sheet.
- Use seven synthetic nurses with enlarged text at 320px dark and 440px light, and a delayed response after dismissal. A held read, repeat Enter, fallback, retry and verified recovery use one read per explicit attempt and no roster writes. No change to staffing rules or edit guards. See [NN/g Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/) and [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.101, 14 December 2026

- Changes: the seven-nurse team preview split theatre ranges at the dash and names across tight columns on a narrow phone with larger text. Give each role, its time and its names a full row there, preserving the two-column view on wider phones or at ordinary type. The original list semantics, all seven assignments and the time calculations stay unchanged. In emulated WebKit at 440px, a focused Set Pager times could still end below the sheet edge after layout settled. Keep it in view briefly through the sheet reflow without interfering with a scroll, another focus action or opening Pager.
- Compare 320px dark, 375px light and 440px light with enlarged type. The two unchanged theatre times fit whole, all seven names stay present and the selected date is unchanged. Check the existing team-to-Pager workflow and no writes on review. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.102, 14 December 2026

- Night → Your break: the shortcut focuses the personal card, but the only saved-roster warning was lower down in Break plan. On a short phone, the card could show a break time without the warning in view. Repeat the existing warning alongside the personal assignment, use the same status in its accessible description, and clear the copy when roster sync recovers. Keep a single live connection announcement. No change to the selected night, timing cues, break rules or writes.
- Recheck the shortcut at 320px dark and 440px light with larger text, a saved snapshot, and a stale roster returning to synced. Confirm the warning and break are in view, focus remains on the card during recovery, Jump to me leads to the correct row and the selected date and write count stay unchanged. Cover the neighbouring provisional and Pager states using four to seven synthetic nurses. See [NN/g Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/) and [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.103, 14 December 2026

- Breaks: opening Set Pager times used to switch to Night even if the nurse dismissed the sheet. Use the same guarded Pager editor over Breaks for the selected date. Closing without saving returns keyboard focus to Set Pager times. After saving, Done returns the nurse to the saved Pager section on Breaks. Direct Night and Changes launchers still use their existing paths. No change to eligibility, turn assignments, saved data or clinical rules.
- Reproduce at 320px dark and 440px light with seven synthetic nurses. Open, dismiss, reopen and save a manual order. Verify the selected date is never changed, exactly one mocked save occurs and all three saved Pager turns appear. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [ARIA APG Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Release 88.104, 14 December 2026

- Actions → Share night plan: when a nurse retried Refresh roster with Enter, the native disabled state dropped keyboard focus while the read was pending. Keep the button focused and announce that it is unavailable, ignore repeat activation, and leave the keyboard where the nurse moved it. Use a short retry instruction that does not falsely diagnose a disconnected device. The preview, date, recipient note and copy/email guards stay unchanged.
- Reproduce at 320px dark from Changes and 440px light from Night with enlarged text. Hold the read, repeat Enter, simulate a failed result and then retry successfully. Verify the same selected date, one read per explicit attempt, no copy or send, and normal sharing only after a live preview returns. See [W3C Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) and [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.105, 14 December 2026

- Night: one absence and matching overtime could leave the total unchanged but replace the staffing breakdown with a short role-change animation. Tie transient status to the date and staffing breakdown it came from. Show the current rostered, absent, overtime and working counts immediately when composition changes, even when the working total stays the same. Preserve the existing feedback for role-only changes and handover.
- Reproduce at 320px dark and 440px light with larger text, using one mock absence and one assigned overtime replacement on a five-nurse night. Check the same-night records on Changes, the updated breakdown, and no writes. Recheck the six-to-seven case and a nearby role or clock transition. See [NN/g Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.106, 14 December 2026

- Actions → Share night plan: on short, narrow phones with enlarged text, the disabled Copy and Email buttons pushed Refresh roster out of the first view. Give Refresh roster the first full row, place the unavailable actions side by side below it, and keep the privacy instruction and retry notice in view. Keep the 44px action targets and existing copy, email and date guards. Once a live preview returns, use the usual layout.
- Reproduce at 320×420 dark and 360×470 light with 20px root text. Check the first failure and the held retry without scrolling, preserved keyboard focus, a successful refreshed preview and no copy or send. Check nearby 19:00, midnight and morning draft paths without changing roster logic. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.107, 14 December 2026

- Night → Review and confirm: closing Assignments could put focus on the correct control in Changes without making it visible above the dock on a short phone. After Close or Escape, reveal the focused Assignments button if it is obscured, only while the same night and Changes view are still open. Leave an already visible control and any deliberate focus move alone. No change to plan confirmation, date or staffing.
- Reproduce at 320×420 dark at a simulated Malta shift start; check both Close and Escape at 320/440 with enlarged text. Keep the date, focused button and zero writes consistent. Check neighbouring assignment/Pager recovery and draft flows in both engines. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.108, 14 December 2026

- Actions → Share night plan: after a successful retry, a long preview could push keyboard focus on Refresh roster below the scroll area. If that still-focused button is obscured, place focus at the start of the refreshed preview. Leave focus on Close or any other deliberately selected control. Initial loads, failed retries, selected dates and share guards are unchanged.
- Reproduce at 320×420 and 360×470 with 20px root type. The original 88.105 and the compact retry both allowed off-screen focus when a long plan returned. Hold the refresh, confirm its exact night, then verify the preview start and no writes or clipboard activity until an explicit share. Test focus intentionally moved to Close and compare the existing refreshed-preview and roster-loss paths. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.109, 14 December 2026

- Changes: a nurse reading a saved roster had a status but no direct way to retry the read from the staffing screen. Surface the same Refresh roster action as Night when connected and showing a read-only copy. Night and Changes share the same in-flight request, account checks and recovery messages. Do not start a write or change the selected night. On success, preserve focus elsewhere or bring focus back to the roster status when the button disappears.
- Reproduce at 320px dark and 440px light with larger text. Begin offline, reconnect to a saved copy, hold a failed read and retry, switch tabs during one pending read and verify one read per explicit attempt, no write, and the same selected night. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.110, 14 December 2026

- Changes: the ordinary Assignments row said “edit for this night” when a nurse could only inspect the saved roster. Say “Review saved assignments” while disconnected or viewing a saved copy. Restore the editing label only once the connected copy is available. Keep specific pending tasks and unsaved draft labels intact rather than overwriting them with the generic message. No permission, staffing or save changes.
- Reproduce at 320px dark and 440px light, using offline, saved-copy and verified live states without changing the selected night. Check the button’s accessible description, a neighboring pending staffing task and zero writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.111, 14 December 2026

- Breaks: a nurse reading a saved break plan could see the warning but had to switch tabs or use a gesture to refresh it. Place the existing guarded Refresh roster beside the personal break when the connection is back but the app is still read-only. Night, Changes and Breaks share a single pending read and retry result. Success returns focus to the break summary if the retry button disappears; moving away keeps focus where the nurse left it. Break groups, roster dates and writes are unchanged.
- Reproduce at 320px dark and 440px light with larger text. Check the offline label, saved-copy warning beside the personal break, held and duplicate retry, failed read, verified read, a deliberate move to Info and no writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.112, 14 December 2026

- Night, Changes and Breaks: the previous/next arrows could look available beyond the published range, and using the keyboard to reach an end could drop focus to the page. Dim the unavailable arrow and keep focus on the labelled selected night when the keyboard reaches that end. The calendar and reverse arrow remain reachable. No change to dates, staffing or writes.
- On 88.111, step to either end of a synthetic published range using the real date arrows. Repeat at 320px dark and 440px light with 20px root text, across all three tabs. Check the boundary, keyboard focus, next Tab, reverse and no writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.113, 14 December 2026

- At the end of the published roster, the working-night shortcut still described the last past duty as the next night. Call it the latest published night in the return shortcut, personal assignment, Actions, and fallback date label. Once the latest published night is open, say that this roster contains no upcoming night. Keep the existing fallback date and automatic/manual selection behaviour.
- Use an isolated published range ending on 12 October. At 06:55 Malta time on 13 October, the final shift is current; once it ends at 07:00, check that it is no longer labelled next. Use the existing shortcut from an older date on Night, Changes and Breaks, and check Actions, the resulting date and zero writes at 320px dark and 440px light. See [NN/g Visibility of System Status](https://www.nngroup.com/articles/visibility-system-status/).

## Release 88.114, 14 December 2026

- Changes → Confirm plan: for seven nurses, three Pager times appeared in one line and the three names appeared separately in another. Make each saved name and turn one line in the confirmation preview and expanded full plan, so a nurse can check cover without cross-referencing the two lists. Use the same ordered names and Malta periods as Night and Breaks. Preserve the rostered comparison, reasons, fallback preview and existing confirmation guards.
- Exercise the real Night → Pager → Changes confirmation handoff with reversed manual order, on 320px dark and 440px light phones with enlarged text. Check the three exact saved pairs in both views, narrow reflow, close/retry, and the fallback if the React confirmation chunk is unavailable. See [W3C Meaningful Sequence](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html) and [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.115, 14 December 2026

- Changes: if a nurse switched dates while a staffing entry was saving, the save and Undo notices did not identify the night they affected. Show the original night alongside the nurse and include it on the verified Undo receipt. Keep the action on the original night and leave the currently selected date alone. No write, validation or staffing-rule change.
- Hold a synthetic overtime or absence removal while navigating to the next published date. Check the original date and nurse on the receipt, restore once, and verify exact mock RPC targets and the unchanged selected date, at 320px dark and 440px light with larger text. Add a seventh nurse to a six-nurse night, check the dated Undo on Night, and restore the six-nurse Pager order on Breaks. Also check that long names, the Undo button and the dock remain readable after a same-night removal. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.116, 14 December 2026

- Breaks: a nurse looking at a saved six-person order saw names and times without a clear indication that those parts had been agreed. Show “Parts agreed” alongside Labour Ward / Pager, equivalent to “Times saved” for seven nurses. Keep the existing pending action and never reuse a saved badge when the active order is no longer valid. Break and Pager rules are unchanged.
- Follow a six-nurse plan into seven-person cover and back on the same night at 320px dark and 440px light with larger text. Check the visible state before and after the documented Pager save, no times while pending, correct dates, and zero writes apart from the one mocked Pager save. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.117, 14 December 2026

- Breaks: after a replacement nurse was recorded on a previously confirmed night, the break group changed immediately without saying that the plan needed review. Reuse the same selected-night confirmation status as Actions and the roster, and add a direct Review plan link to the existing Changes confirmation sheet. Keep Pager and staffing steps ahead of final review, leave the break assignments visible and never confirm or write anything by opening the sheet.
- Replace a synthetic nurse on a five-person confirmed night at 320px dark and 440px light with enlarged text. Check that the warning, review sheet, new name and original date match; reopening after another nurse confirms removes the warning. If focus was on Review plan when it goes away, move it to the visible Break plan heading; leave focus elsewhere alone. Recheck Pager-only and provisional flows. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.118, 14 December 2026

- Night → Focus → colleague → Back to Focus: focus returned to the right button, but nearest scrolling aligned it against the viewport edge underneath the compact Night header. Give this return target enough scroll margin for the fixed header and dock, including the installed-app insets, without moving the date or changing the focus order.
- Use the real colleague button and Back to Focus with keyboard and touch at 320×420 dark (simulated installed iPhone insets) and 360×470 light, with 20px root text. Check the full visible control, retained date, the Changes dock round trip and zero writes in Chromium and WebKit. Adjacent Team shortcut and coverage review keep their current behavior. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.119, 14 December 2026

- Changes: on a 320×420 phone with enlarged type, the overtime placeholder clipped and the absence sheet opened with Save partly under the fold despite having no feedback to show. Align the overtime heading with its launcher, use a short placeholder, and trim only the compact sheets' empty spacing. Retain the date, labels, touch targets, scrolling, errors and existing save guards.
- Verify both staffing sheets through their real Changes launchers at 320×420 dark and 360×470 light with 20px root text, in Chromium and WebKit. Measure that the heading and placeholder fit and that the empty-state Save action is visible. Open and close using keyboard and touch, select a 4-to-7-nurse fixture's existing option without saving, and recheck blocked duplicate entry, failed save and keyboard viewport with mock data. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.120, 14 December 2026

- Four-nurse provisional Assignments: on a short phone, four non-interactive name pills and two nested cards pushed the theatre controls far below the first screen. Use an actual list for the four present nurses and a compact wrapping two-column layout at short phone sizes. Keep the four names, duty guidance, individual choices, and existing provisional/no-confirmation rules.
- Follow the same four-nurse night into Assignments using the Night and Breaks shortcuts at 320×420 dark and 360×470 light with 20px root text. Compare scroll distance to the first theatre field, check all four names and keyboard order, and leave with no writes. Recheck the existing provisional Pager save/retry and standard five- and seven-nurse flows in Chromium and WebKit. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.121, 14 December 2026

- Night and Changes: when Refresh roster was already just above the dock, a failed read added an explanation below it, where the dock could cover it on short phones. Reveal the result beside the retry, like on Breaks. If a button disappears after a successful read, keep the restored focus visible. Do not scroll back for a dismissed or off-screen action or after the user has focused another control.
- On 320×420 dark with simulated installed insets and 360×470 light at 20px root text, open a different published night, use the actual Refresh roster action from just above the dock, fail one synthetic read and then retry successfully. Verify the complete error and action, the same date, no duplicate reads or write, and the same Breaks recovery behaviour. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.122, 14 December 2026

- Changes → Assignments: on a short phone after a failed roster refresh, the close control sat halfway down the header and narrowed every recovery line. Put Close next to the heading and date, and let the existing read-only notice, retry and result use the full width. This leaves more of the roster visible without shrinking type or targets.
- At 320×420 dark and 360×470 light with 24px root text, open the seven-nurse Assignments sheet, fail a synthetic read and check the date, visible retry and feedback, available body height, keyboard focus, and retry success. Check that the selected date and roles remain tied to the same night, no write occurs, and no roster warnings or write guards change. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.123, 14 December 2026

- Changes → Assignments: focusing a field inside the scrollable form could programmatically scroll the outer dialog too, hiding Close, the date and sometimes the offline warning. Keep only the form scrollable; the header remains visible as a connection is lost and the sheet shows the saved copy.
- Check a seven-nurse draft on 320×420 dark and 360×470 light with 24px root text. Open via Changes, choose cover, lose connection and then show the saved roster, with the original field and value in view and no writes. Check Close and return focus by touch and keyboard. Recheck Night’s entry into Assignments, read-only refresh and failed save recovery in Chromium and WebKit. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.124, 14 December 2026

- Night: the same “Review and confirm” shortcut appeared while the offline or read-only warning was visible. Offer “Review plan” while Night warns about freshness, without removing access to the selected night's roster. Restore the normal label when the warning clears. Use the same “Plan to confirm” status as Breaks rather than a second instruction. The button keeps its focus across the change, and confirmation availability still comes from the existing guards.
- Follow a five-nurse night with replacement cover at 320×420 dark (offline) and 440×600 light (online with saved copy). Open Assignments from Night, read the cover and reason for read-only mode, and return after reconnecting to verify that confirmation is available again. Check larger text, keyboard focus/date continuity and zero writes in Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.125, 14 December 2026

- Changes: if a colleague removed an absence during an edit, discarding the draft could return keyboard focus to the page body. An existing row could also regain focus underneath the dock. Return to the visible original action, or to Add absence if that row disappeared. Do not steal focus or move it across nights on dismissal.
- Absence and overtime: a failed explicit roster refresh used the same saved-roster copy as before the attempt. Show the failure beside the retry, preserve the draft and read-only state, and ignore results from a closed or different draft. Successful reads use the existing return to the field.
- Simulate a colleague changing or removing an absence and dismiss via the real Changes actions; exercise failed refresh, duplicate button activation, dismiss/reopen and retry with synthetic five-to-seven staffing. Check enlarged type and the selected night, visible focus, and no writes in phone-sized Chromium and WebKit. See [W3C Dialog Modal Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.126, 14 December 2026

- Night and Breaks: replacing a Pager nurse while a seven-person draft was open left the old names on screen, with the warning above the nurse's current scroll position. Hide the stale assignments and distinguish a staffing change from an order change. Keep the date, focus Close and let staff reopen a fresh review. A change back to the original team or order cannot revive the old draft; an in-flight save still follows the existing reconciliation and write guards.
- At 320×420 dark, 360×470 dark and 440×550 light, use the actual Night/Breaks Pager shortcut, choose three nurses, then replace one of the seven, receive a different order or simulate replacement during an in-flight mock save. Check the original night, fallback focus, fresh picks after reopening, no duplicate save, and successful manual/random/failed-save neighbours in phone-sized Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.127, 14 December 2026

- Night and Breaks: an already open seven-nurse Pager dialog could show an enabled Save button after the device went offline or shared editing was paused. Apply the same existing availability message inside the editor, retain all selections, and allow the shared roster to refresh without closing a read-only draft. A failed refresh stays beside Retry; it cannot start a second request or save automatically.
- Open from Night on a 320×420 dark phone and from Breaks at 440×550 light. Enter the three synthetic names, then go offline or pause editing while the Save button is focused. Check visible feedback and focus, failed read followed by a successful read, original date and intact draft, and no write until the nurse explicitly saves. Check ordinary Pager success and error states in Chromium and WebKit. See [W3C Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html).

## Release 88.128, 15 December 2026

- Six-nurse shifts: Actions → Agree Pager parts opened the full Assignments sheet even when Changes already showed the inline choice. Open that choice directly for the same selected night. When inline choice is unavailable, including for unresolved cover, keep the full Assignments route. Save still opens and uses the existing checked workflow.
- On the inline choice, if loss of connection or a shared-editing pause disables the currently focused control, focus its explanation and return to the same control when editing resumes. Leave focus alone if the user moved elsewhere. Retain the selected parts, night and all existing write guards.
- Test Actions in React and its fallback on 320×420 dark and 440×600 light, including one explicitly triggered mocked save and the same night in Breaks, plus offline and maintenance transitions from the inline Save with no mutations. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.129, 15 December 2026

- Actions: if the phone went offline or shared editing was paused after opening the sheet, Add absence and Add overtime could still look available. Show the existing reason and disable both actions in the enhanced and static menus. Keep viewing actions and the selected night intact. Move keyboard focus to the message only when a focused editing action becomes unavailable; restore it when editing resumes unless the user moved elsewhere.
- Exercise 320×420 dark with an offline transition and 440×600 light using the static menu and a maintenance pause. Check visibly disabled labels, readable focus, the unaffected Pager review action and unchanged date. Confirm that returning online can reopen the same night's absence form without a mutation. Recheck Pager connection recovery using the shared status reader. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.130, 15 December 2026

- Actions: on short phones and with larger text, scrolling to roster and communication controls could move Done entirely out of view. Pin the existing header within the sheet and leave scroll room for focused rows. Retain the same action ordering, safe-area spacing and return focus; nothing is sent by viewing or closing the menu.
- Check 320×420 dark and 430×490 light with enlarged type and simulated installed insets. Reach Share the app by keyboard without invoking it; verify that both the current row and the 44px Done target remain visible. Close by touch or Escape and verify the original dock control and date. Check both enhanced and static menus in Chromium and WebKit. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.131, 15 December 2026

- Opening Share night plan without a connection, or losing it during refresh, gave the same generic retry instruction as an online failure. Explain that the phone needs to reconnect. Keep the date, keyboard retry and approval to export unchanged; do not make a read or a copy while offline.
- Walk from Night to Breaks and through both Actions menus with a freshly changed synthetic plan; cover failed online reads, reconnect and explicit refresh, original date, updated cover, and focus returned to Actions. Check 320×420 dark and 440×600 light with enlarged type and no live writes or sends. See [W3C Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html).
- Keep the break option on one line at enlarged text on a 320px phone. The existing 44px label target and authorised-recipient reminder remain.

## Release 88.132, 15 December 2026

- Share: the enabled Include breaks option looked functional even when a provisional or unallocated plan could not include any breaks. In that case explain the existing limit in place of the option. After refreshing a completed plan, the option returns. Do not change which plans are eligible, what the message contains or what the nurse must do before copying it.
- Follow a six-nurse night from Breaks through Actions, verify the preview and explanation while Pager order is pending, then refresh a mock agreed order and explicitly include breaks. Check original date, no live reads or writes and no clipboard use at 320×420 dark and 440×600 light in Chromium and WebKit. See [W3C Labels or Instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html).

## Release 88.133, 15 December 2026

- Changes: after adding absence or overtime, Undo looked the nurse up again by name. A colleague could have replaced the absence or allocated the overtime in the meantime, and Undo removed that newer entry. Compare the saved entry shown when Undo became available with what is on the same night now. If different, explain that Undo did not run. Keep the existing guarded write and refresh only for unchanged records; do not touch anyone's newer edit.
- Exercise the actual Add absence and Add overtime forms and Undo with 320×490 dark and 440×620 light, enlarged type and synthetic four-to-six staffing. Reproduce the replacement absence and a same-row overtime allocation; require zero Undo writes and the original date in both cases. Continue to verify unchanged staffing Undo and date navigation in Chromium/WebKit. See [W3C Error Prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.134, 15 December 2026

- Changes: after removing an absence or overtime entry, Undo could resend the old data even if someone had already restored the same nurse. A restored absence could have its newer reason overwritten; overtime could send an unnecessary duplicate. Keep the existing guarded restore only while the entry is still absent. Report an entry already back at refresh, or explain that Undo did not run if it changed after the receipt.
- From the real Changes record menu, remove a test entry, then restore it with newer information on the same night either before Undo or while its freshness check is pending. Verify no second write, the newer entry and original date, and ordinary absence/overtime Undo on an unrelated selected date. Test 320×490 dark and 440×620 light with larger text in Chromium and WebKit. See [W3C Error Prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html).

## Release 88.135, 15 December 2026

- Activating the staffing Undo button with a keyboard could drop focus to the page body as the receipt disappeared. Return focus to the current dock tab without scrolling or changing the date. If the user then moves focus while Undo checks the roster, leave it where they moved it. Only staffing Undo opts in; other receipts and touch behaviour are unchanged.
- Verify unchanged Undo from Night after adding cover, Undo on a different selected night in Changes, and refusal after a colleague's update. Check that the selected date and tab remain stable, the dock focus ring is visible above the safe area, and a delayed result cannot steal focus from the date control in 320px dark and 440px light, Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.136, 15 December 2026

- Night-only assignments: after saving or restoring rostered roles, Undo could revert a later plan from a colleague. Only offer Undo for an outcome confirmed on refresh, and tie it to the same date and plan before and at the existing guarded write. If the plan changed, say no Undo was sent. Keep ordinary Undo working and label its result with the original date. No assignment, staffing or Pager rules are changed.
- Use seven synthetic nurses from the Assignments sheet. Verify saving roles, resetting roles, a colleague's replacement before Undo and during the mocked freshness check, and ordinary Undo with unchanged roles. Check absence of a second write for superseded plans, date continuity, and no movement of the current selection on 320px dark and 440px light in Chromium/WebKit. See [W3C Error Prevention](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html).

## Release 88.137, 15 December 2026

- At the 07:00 Malta rollover, an in-flight staffing save had no visible progress on the draft warning and keyboard focus could fall away when Return to draft night was disabled. Name the original night while the save is pending and focus that notice. On a failure, make Return reachable again without moving focus if the user moved it. On a successful save, close the old draft and return focus to Changes without jumping dates.
- Hold a synthetic overtime or absence save across 07:00 on 320px dark and 440px light, then reject or complete it. Verify the original write date, the failed draft preserved on return, and a delayed post-save refresh leaving the new night unchanged. Check neighbouring rollover and offline recovery paths on phone-sized Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.138, 15 December 2026

- Changes: dismissing an old staffing draft after rollover could put keyboard focus on Add overtime underneath the dock or the next-night notice. Keep the native return to Add when that button is visible; otherwise focus the current Changes tab. Do not scroll, change dates or submit the draft.
- Discard an old overtime draft on a short dark phone, where the normal return button was below the usable area. On a taller light phone press Escape to return to the visible Add absence button instead. Reopen on the new night with empty fields. Check both cases and ordinary pending-save recovery on Chromium and WebKit. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.139, 15 December 2026

- Night, Changes and Breaks: after the phone came back online, an automatic refresh disabled Refresh roster but did not show that a request was already running. Use the existing progress message for both kinds of refresh. The saved plan stays labelled read-only until it is actually live. Failed and successful reads keep their existing behaviour and cannot trigger roster writes.
- Restore connection with the background read held on 320px dark and 440px light, and switch between Night and Breaks. Check the visible feedback at larger text sizes, unchanged dates, no duplicate read on a repeated button press, and saved-versus-live states after failure or success in Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.140, 15 December 2026

- Night, Changes and Breaks: if the background refresh failed, its progress label vanished with no explanation. Observe the already-running read, use the same failure message as a manual refresh, and retain the saved/read-only status. Do not start a second read, duplicate an App health announcement, or transfer an earlier signed-in account's result.
- Interrupt automatic recovery on a 320×490 dark phone, verify failure beside Refresh roster, then switch to Night and explicitly retry. Check the same selected night, exactly two mocked reads and no write. Adjacent successful recovery must clear feedback and retain visible focus in 440×620 light. Check both engines. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.141, 15 December 2026

- Breaks: when a live refresh removed the focused Jump to me button, keyboard focus dropped out of the screen. On the same night, focus the updated Your break section if there is no replacement shortcut. Do not steal focus if the user moved elsewhere, chose another night or has a dialog open.
- Start from a saved plan, focus Jump to me while reconnecting and apply a mocked staffing change on the same night so the shortcut disappears. Check the visible heading and unchanged date in short 320px dark mode; at 440px light, move to Info before the read settles and verify the app leaves focus there. Exercise Chromium/WebKit and adjacent failed-refresh recovery without live writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.142, 15 December 2026

- Changes: opening Agree Pager parts from Quick actions puts keyboard focus on the inline heading. An incoming seventh nurse hides that panel; the existing focus recovery handled radio buttons and Save but missed the heading. Send focus to the updated Assignments entry on the same night, not back to the page body. Do not steal focus if the user moved elsewhere.
- Use Quick actions and the actual inline Pager choice, then update a synthetic six-person roster to seven. Check visible focus, access to the seven assignments from the current date, preservation of a previously selected draft for explicit review, and pending times in Breaks without writes. Check 320×490 dark and 440×620 light with enlarged text in Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.143, 15 December 2026

- Breaks: when a colleague's update replaces or removes a focused notice action, move focus to the replacement action or the Break plan heading. The previous fallback covered only a disappearing Review plan action. Leave focus alone if the user moved elsewhere, chose another night or has a dialog open.
- Focus Set Pager times with seven synthetic nurses, then apply a change back to an agreed six-person plan or an incoming saved seven-person order that still needs confirmation. Check focus location, dock/header clearance, the original date and no writes. Check the user who already moved to Info plus adjacent confirmation and Pager journeys at 320×490 dark and 440×620 light in Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.144, 15 December 2026

- Night, Changes and Breaks: the keyboard focus outline on Pager and Assignments was pale in light mode and hard to distinguish from the dark card. Use the existing opaque, theme-specific accent for those shortcuts and for the Break plan heading when it receives focus. WebKit does not always make the restored heading match focus-visible, so draw its ring whenever the app explicitly focuses it. No touch, staffing or navigation behaviour changes.
- Native Tab scrolling could leave the lower 56px of Assignments under the dock in both short portrait and landscape. Scroll the focused shortcut clear only if necessary, without changing layout or touch behaviour.
- Measure the rendered focus colour against the page, card and raised surfaces; require at least 3:1. Compare 320px dark, 440px light and 812×375 dark landscape with enlarged text. Check actual Tab entry into Assignments, screenshots in all three views, seven-to-six focus restoration and dock clearance without writes. See [W3C Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html).

## Release 88.145, 15 December 2026

- Changes: the existing similar-name confirmation appeared only after pressing Add overtime, even if somebody had just entered a likely match. Show the existing name beside the form before submission. This is a notice, not an error: similar names keep the same explicit confirmation, exact names still block the duplicate and no matching, staffing or write rule changes.
- Exercise a similar name already on the roster and a colleague's incoming similar or exact entry, on the same selected night. Verify the input is retained, no write on cancellation, the exact duplicate blocks Save, and the notice clears when the draft changes. Check narrow dark and larger light viewports with enlarged text in Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.146, 15 December 2026

- Changes: the existing guard rejected a rostered name only on submission. Show the same exact-name restriction at entry with the roster display name, keep the input editable and mark the action unavailable until corrected. Derive the cue from the same base roster as that guard, including a nurse already recorded absent; do not broaden the match rule or alter any write.
- Exercise the actual Add overtime sheet for ordinary and absent rostered names in 320px dark and 440px light, then correct the entry and check keyboard position and original date. Test adjacent similar names and already-recorded overtime with synthetic fixtures and no writes. See [W3C Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html).

## Release 88.147, 15 December 2026

- Night: focus dropped back to the page when a live two-person Pager order removed the focused Set Pager order shortcut. Only if the user was still there, keep focus on the updated Pager row for the same night, with a clear outline. Do not steal focus from another control, a different night or a dialog.
- Compare the actual Night shortcut before and after a colleague saves a synthetic order with six nurses. Check saved names, visible focus clear of the dock, unchanged date, no writes, and the light-phone case where focus was already moved to the date. Validate in Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.148, 15 December 2026

- Breaks: when the only missing decision is the six-person Pager order, the generic Resolve now label and full Assignments sheet obscure the next action. Name that action and open the existing inline Pager choice, as Night and Quick actions already do. The same date and save route apply. If the choice no longer fits the latest staffing, open the existing Assignments review instead.
- Compare the six-person prompt and sheet before/after in short dark, check the inline choice and recorded order in the live test fixture, and check a paused-edit read-only example in light mode. Switch from six to seven while the route opens and confirm the fallback review stays on the selected night without writing. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.149, 15 December 2026

- Breaks → Agree Pager parts → tap a nurse: Save was entirely below the dock at 320×420 and 812×375 with enlarged text. Keep the second-part preview in place and reveal just enough of the existing form to reach Save. Only assist a real touch that changed the choice. Never move keyboard focus, animate the page, or save on selection.
- Compare screenshots and control geometry at those widths and 440×620 light, where Save was already reachable. Check the same date, a visible draft before Save, zero writes before explicit confirmation, unchanged keyboard Tab, and the adjacent paused/read-only path. See [Apple Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios/) and [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) for the adjacent keyboard check.

## Release 88.150, 15 December 2026

- Night → Night activity → Changes: if the latest history cannot load but earlier results are still present, the list looked current and the retry was below it. Label those rows when checking, offline or after a failure, and put the existing retry ahead of the rows. No history data, pagination or shared writes change.
- With earlier results from a synthetic night, open Activity through Night and simulate a failed first page, then retry with a delayed success. Verify earlier entries stay while checking, the newer entry appears once, and the same night remains open. Check the offline path at 440×620 light and failure at 320×490 dark with enlarged text in Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.151, 15 December 2026

- Changes Activity: pressing Retry with the keyboard made the button disappear during the read and dropped focus out of Activity. Keep the existing button in place, unavailable while the request runs, and return focus to the dated heading when it is done only if focus was still on Retry. If it fails again, keep focus on the available Retry. Avoid scrolling when the heading is already reachable.
- Use the Night Activity shortcut with saved synthetic history. Test waiting, another failed read and successful recovery, no repeat while pending, mobile portrait and landscape, plus leaving focus on another control if the user moved it. No changes to reads or shared writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.152, 15 December 2026

- Changes Activity: loading the history successfully and then losing the connection left the earlier list unlabelled while the page stayed open. Listen to the existing connection state so the dated list keeps its rows and distinguishes being offline from waiting for the live connection to return. If using the saved roster while online, point to Refresh roster. No changes to the reads, authentication or shared data.
- Open Activity through Night at 320×490 dark and 440×620 light with enlarged text. Drop the emulated browser connection after loading a synthetic history row; restore the connection while verification is pending, then finish the existing mocked revision check. Check the same date, earlier rows, actionable copy and no writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.153, 15 December 2026

- Night → Night activity: after the app settled on the dated Activity heading at 320×490 and 812×375, its own scroll hid the dock, so returning to Night required a swipe. Rebase dock tracking after the existing navigation has settled; keep intentional scroll behaviour, date, focus and safe areas.
- With two synthetic Activity items and enlarged text, tap the Night shortcut, wait for the dated heading to settle, and use the actual touch point on Night to return without an intervening swipe. Compare those two short viewports with 440×620 light and check the existing hidden-dock gesture, date-change safeguard and installed iPhone safe areas in Chromium and WebKit. See [Apple Designing for iOS](https://developer.apple.com/design/human-interface-guidelines/designing-for-ios/) and [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.154, 15 December 2026

- Night’s personal hero showed a three-turn Pager timeline even while saying those times were not set. With a saved two-person plan and an incoming seventh nurse, this looked like an assigned replacement for the old plan even though the Night team and Breaks correctly withheld times. Use the existing saved-or-pending result to show the personal Pager timeline only when saved; the theatre rail and Pager setup remain available.
- At 320×490 dark and 440×620 light, start with a saved six-person order, add pending seventh cover with a synthetic update, use the Breaks shortcut to save the new order, and return to Night. Verify the same date, no unassigned times, and the saved personal turn. Replace the old eight-nurse browser fixture with a saved seven-person check; no staffing rules or writes change. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.155, 15 December 2026

- Breaks: after Jump to me moved keyboard focus to a nurse’s break row, an incoming staffing change could remove that row and leave focus on the page body. Keep focus on the replacement row for the same night when present, or give it to the updated Your break summary. Leave focus alone if the user moved elsewhere, changed date or has a dialog open.
- Start at the saved six-nurse plan, tab to Jump to me, and add synthetic seventh cover so the shared Pager nurse leaves the fixed break group. At 320×490 dark, check the focused identity and pending state clear of the dock; at 440×620 light, check focus already moved to Info stays there. At 812×375, swap the agreed Pager parts and keep focus on the nurse in the replacement group. Use both browser engines and verify the same date and zero writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.156, 15 December 2026

- Night: losing the seven-person Pager launcher during a same-night staff update dropped keyboard focus on the page body. Extend the existing same-night Pager focus fallback to include the three-person launcher and its cover shortcut. Focus the updated row if visible or the Night heading if the team is hidden, without changing Focus mode or stealing focus from other controls. Where scrolling is needed, keep the dock visible during the automatic jump.
- Focus the Night shortcut at 320×490 dark, return to a saved six-person plan, and verify visible focus and both saved turns. At 440×620 light, move focus to the date first and verify it stays there. At 812×375, close team details in Focus mode and retain focus on Night. Exercise Chromium/WebKit, the existing six-person shortcut and original date, with synthetic fixtures and zero writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.157, 15 December 2026

- Night’s personal hero showed the generic Night timeline directly below the Shared Labour Ward/Pager role while the three Pager times were still pending. Label those First and Second Part markers as the theatre timeline so they are not mistaken for Pager cover. Use the same label for assistive technology; preserve all timing, clock-change guidance, and the saved Pager rail.
- Compare the actual hero before/after at 320×490 dark and 440×620 light. Walk a saved six-person night into seven with unassigned Pager turns, then save an order from Breaks and verify the same date and saved personal turn. Exercise both browsers, including a six-person order reverting to pending, the five-person Pager rail and adjacent clock-change cases. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.158, 15 December 2026

- Start on an ordinary five-nurse night. Save a synthetic theatre absence in Changes, then open Breaks. At 320×490 dark with enlarged text the duration squeezed “Shared Pager and breaks” to four lines, and the card began with a stray period and said only that Pager was unsaved. Give the duration room to wrap independently and say to save the four theatre positions first when no valid theatre arrangement exists.
- Repeat on 440×620 light and in Chromium and WebKit. Verify the same absence and overtime night, removal of the four-nurse exception after adding relief, unchanged seven-hour duration, and existing saved autumn clock-change Pager turns. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html). No roster rules or shared writes change.

## Release 88.159, 15 December 2026

- Night’s staffing row put the working total at the end of a multi-line equation, and a temporary phase or allocation update could replace it. Lead with the current headcount beside plan status, preserve the full equation below, and keep transient feedback separate. Preserve one complete live announcement for a staffing change, including when relief replaces an absence and the total stays the same.
- Compare 320px dark and 440px light with enlarged text on an ordinary five-nurse night after an absence and overtime. Verify the count physically precedes the arithmetic, both stay visible during a phase update, and the same night remains open. Check 6→7 staffing, connection and the no-change five-nurse state; see [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.160, 15 December 2026

- Night’s four-nurse shared Pager card asked people to record the Pager order in “Arrangement” even when a theatre absence left roles that had to be saved first. State the correct next step and use the actual Assignments label. Reuse the dated Changes route so a night change during navigation cannot open a sheet for the wrong night; recheck date, session and four-person eligibility before scrolling to the editor.
- With a provisional four-nurse fixture and one open theatre role, test the Night shortcut at 320×490 dark with enlarged text, then simulate the selected date changing during navigation at 440×620 light. Verify theatre setup opens only for the original date, nothing is written, and settled Pager plans keep their existing controls and timing. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.161, 15 December 2026

- Changes: on an ordinary five-nurse night with an absence and overtime relief, the allocation service accepted the selected First Part cover but the immediate roster read failed. Changes said “No allocation saved” from the older snapshot. Distinguish the accepted write from the unverified display and point to the existing read-only Refresh roster; the genuine write error and already-verified states remain separate.
- Walk Assignments → Save assignments → Refresh roster → View breaks with a synthetic write, a failed read and then a fresh snapshot. Check the original night, no repeat write, and the relief name in the break group. Also test immediate refresh success in light mode. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.162, 15 December 2026

- Night: when a four-nurse Pager order was saved but the signed-in nurse was absent, the team card listed four turns while the personal shortcut said the order was unsaved. Distinguish a valid saved team order from having a personal turn. Preserve the existing pending theatre and unsaved-order states and the period shown for a nurse with a turn.
- Load an isolated saved order for the same night at 320×490 dark with an absent identity, and 440×620 light with the first Pager turn. Compare the personal shortcut with the team card and verify the actual shortcut opens the selected night without a write. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.163, 15 December 2026

- Changes: while the overtime field is focused in Assignments for an ordinary five-nurse night, a colleague's incoming confirmed plan removed the field and focus fell out of the workflow. Focus the existing dated Plan confirmed status only when the old field is actually gone and the user hasn't moved elsewhere. Next Tab reaches View breaks.
- Use the actual Changes sheet on 320×490 dark with enlarged text and apply a mocked confirmed plan. At 440×620 light, move to Close before the update and verify focus stays there. Test Breaks and Night on the same date, no writes, and both Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.164, 15 December 2026

- Night: if another nurse confirms an ordinary five-nurse plan, the focused Review and confirm shortcut disappears and focus drops to the page. For that same night, focus the changed readiness status only if the user was still on that shortcut. Keep it visible and do not steal focus or change the night.
- Compare a mocked confirmation at 320×490 dark with enlarged text and repeat at 440×620 light with focus already moved to the date. Check the dock and both viewport boundaries, the selected night, and no writes in Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.165, 15 December 2026

- Night’s four-nurse personal shortcut called Pager unsaved while its first read was pending or failed. Inside the same team view, a failed read could already be reported as unavailable. Distinguish checking, unavailable and a successful read showing no saved order. A successful Assignments retry updates the same Night shortcut.
- Exercise a held first read followed by failure. Open the real Assignments shortcut and use Retry refresh at 320×490 dark with an incoming saved first turn and at 440×620 light with a successful empty result. Check the original date, disabled Save on failure and no mutations. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.166, 15 December 2026

- Chat dock: a delayed unread response could re-add a cleared badge after a newer zero result or after sign-out reset the Chat state. Keep only the current read for the same account and client; invalidate pending reads during session teardown. Do not send messages or change read receipts, membership, notification policy or backend.
- Verify mocked 3 → 0 → late 2 → fresh 1 in the actual dock at 320×490 dark. At 440×620 light, clear the session with a request still pending, ignore its result, then show the next account’s count. Use both browsers and neighbouring Chat navigation and Settings tests. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.167, 15 December 2026

- Changes: the four-nurse Pager Retry refresh button appeared unchanged while waiting, then disappeared or was rebuilt, dropping keyboard focus. Keep the existing action focused and unavailable during the read. Return to Retry after a failure or focus the settled status after success, only for the same open sheet if the nurse stayed on the retry control.
- Run a delayed successful read on 320×490 dark, another failed read on 440×620 light and a case where focus has moved to Close. Check the original date, visible focus, one requested read, no writes, and Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.168, 15 December 2026

- Chat: on the 320px dark picker with enlarged text and a simulated 360px visual viewport, the first name’s row extended to y=422 below the picker’s y=420 cut-off. Trim only the small-screen keyboard layout spacing, without shrinking text or tap targets, so the first match stays fully inside the scrollable picker.
- Open Chat → New private chat, type a synthetic recipient, and simulate the keyboard. Check both row edges, centre hit target, opaque background and the 44px Done target in Chromium and WebKit at 320px dark and 440px light. Check the same search after the keyboard closes and no Chat writes. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.169, 15 December 2026

- Changes: a valid six-nurse confirmation was visible on a saved roster. When a refresh brought in seven nurses with staffing already saved, the same sheet displayed both Set Pager times and Plan confirmed, because the saved staffing receipt alone was sufficient. Only show the confirmation receipt for a sufficiently staffed plan that is not waiting for the seven-nurse Pager order. Keep the existing save path and the separate final confirmation.
- Open the actual Assignments refresh on 320×490 dark and 440×620 light with enlarged text. Complete a mocked refresh from saved six to new seven, check the still-pending Pager state in Changes, Night and Breaks on the same date, and verify zero writes. Recheck explicit staffing saves and saved Pager-to-confirmation. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.170, 15 December 2026

- Changes: the open Assignments sheet showed no warning when the live updates connection dropped but the phone remained online, even though Night and Changes were reconnecting. Show the reconnecting status in the sheet, distinguish it from true offline, and remove it when live updates return. Keep all existing save guards and the user’s selected cover.
- Test the actual cover selector at 320×420 dark and 440×620 light with enlarged text. Drop the mocked subscription, then simulate offline and recovery. Verify visible focus and the same field value, date and write availability, no writes, and both Chromium and WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.171, 15 December 2026

- Changes: if a fifth nurse arrives while a four-nurse Pager refresh is pending, the provisional Pager editor leaves the sheet. The old retry result could not restore keyboard focus because its entire section no longer existed. Link the same open sheet to its now-visible cover or confirmation section instead of returning to the obsolete editor. No automatic changes are made.
- Hold the actual Retry refresh, apply a synthetic fifth relief nurse, then finish the old four-person read. On 320×490 dark with enlarged text, check focus at Choose cover and Tab to the replacement field. At 440×620 light, move to Close before the result and verify it stays there. Use Chromium/WebKit, same date and zero writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.172, 15 December 2026

- Changes: a focused View breaks link on a six-nurse confirmation disappeared when a colleague’s update brought in seven nurses whose Pager times still had to be set. Transfer focus to the visible same-night task, or the cover/Assignments heading if no Pager action is available. Leave other controls and other dates alone, and do not open anything automatically.
- At 320×490 dark with enlarged text, keep focus on View breaks until an incoming seven-nurse snapshot removes it. Check the visible Set Pager times action, original night and no writes. At 440×620 light, move to Close before the update and verify no focus theft. Verify in Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.173, 15 December 2026

- Breaks: after a saved six-nurse night changes to seven, the Pager notice is visible but its update was not exposed as a status while focus remained on the date. Announce the same-night transition to pending Pager times without moving focus. Do not announce initial selection, another tab, or a change behind a dialog. Existing theatre groups and times are unchanged.
- Start with a synthetic agreed six and add a saved seventh staffing position without a Pager order on 320×490 dark with enlarged text. At 440×620 light, leave for Night before the same update. Check that the stable status changes only when Breaks is visible, the same date stays selected, and no mutations occur. Checked with Chromium/WebKit accessibility markup, not native VoiceOver. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.174, 15 December 2026

- Night → Actions → Share night plan: a ready draft stayed visible and Copy looked available while the app was reconnecting. Pause Copy and Email and clear the old preview when the roster loses its live connection. Keep the date fixed even if the automatic Night view moves on, and require a fresh read before sharing again. Move keyboard focus to Refresh only when the focused control became unavailable; keep Close focused if the user was there.
- Reopen around 07:00 Malta with the sheet open and a simulated loss of realtime. At 320×490 dark with enlarged text, check the automatic date advances behind the sheet and focus moves from Copy to Refresh. At 440×620 light, check manual selection and Close focus remain. Confirm the original preview can be restored by read only, no copy or writes happen, and retest the existing offline and changed-preview flows in Chromium and WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.175, 15 December 2026

- Changes → Actions → Share night plan: under a live connection, the old message stayed visible and selectable after a roster render changed the preview’s night. Invalidate the affected preview straight away and explain how to refresh it. If the date is no longer published, show the instruction to close and choose another night. Leave another night’s updates alone. Keep the existing final content check on Copy/Email.
- Start with a synthetic replacement nurse and the Include breaks choice active. On 320×490 dark with enlarged text, change another night, then the open night and verify focus moves from the erased preview to Refresh and the refreshed same-date message retains the break choice. On 440×620 light, remove the open night from the fixture and check focus goes to Close. No clipboard calls or roster writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.176, 15 December 2026

- Night → Share: for an already-open preview, the older separate browser listener could replace the reason for pausing with a generic Refresh prompt, even when the phone was offline. Use the same effective connection status as Night. Explain when to reconnect and when a saved copy can be refreshed, without relaxing the existing sharing checks or changing the roster.
- On 320×490 dark with enlarged text, disable the connection and dispatch the offline event while Include breaks has focus. Check that the warning says to reconnect, Refresh receives focus and makes no read while offline, then test recovery. On 440×620 light, simulate the saved roster while online and check the warning invites refresh. In both, restore the original date and break selection without copying or writing. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.177, 15 December 2026

- Night → Actions: if the app rolled to the next roster night with Actions still open, the sheet silently showed the previous date until a shortcut was used. Surface the new date in the sticky Actions header and announce it without taking focus. Keep the existing fresh-tap safeguard, including the dated notice with focus on the first attempt, and clear the warning when reopening the sheet.
- Reopen at 07:00 Malta with Actions already open and keyboard focus on Add overtime. Test 320×490 dark with enlarged text and 440×620 light using the fallback Actions, in Chromium and WebKit. Confirm the visible header warning precedes the first tap even when scrolled, the first tap opens no editor, and the second opens only the new date. Cancel without writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.178, 15 December 2026

- Night → Actions → Add overtime: if the form code was slow to load and the selected date rolled over, the old action silently stopped on Changes. Stop the old request and explain the new date in Actions while the user is still on Changes. Do not open an editor automatically or restore Actions after leaving, signing out or opening another sheet. In the slow-load retest the first mounted button could still carry an earlier rendered date; only use a button rendered for the requested date and mount the newest Changes view on import completion.
- Hold the staffing view while following the real shortcut, reopen at 07:00 Malta with an automatic date, then allow the view to load. At 320×490 dark with enlarged text, check the dated notice is focused and a deliberate new tap opens only the new date. At 440×620 light, leave for Breaks before the rollover and check no dialog reopens. Verify no roster writes in either case. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.179, 15 December 2026

- Breaks: the compact Labour Ward summary said Automatic when a seven-nurse night still needed Pager times, and after the names and times had been saved. Use the existing pending/saved Pager state in the summary, matching the action and schedule further down. Keep the existing action and break times.
- At 320×490 dark with enlarged text, return to Breaks across 23:30 Malta. At 440×620 light, return to Night then switch to Breaks. Neither shows a proposed time as saved. Use the existing manual assignment flow with a mocked write, and check the same date, all saved times and the updated summary. See [W3C Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

## Release 88.180, 15 December 2026

- Night: at the seven-nurse handover, the personal timeline distinguished the nurse’s turn but left the current turn to be worked out from the clock. Mark only the current saved turn, using the same numeric boundaries as the displayed times (including clock-change nights). Use words and the current-time semantic. When offline or reconnecting, keep the saved times but do not label them current.
- Reopen just after 23:30 Malta, then stay in Night through 02:00, in 320×490 dark and 440×620 light with enlarged text. Check no provisional timeline, no current label before the first turn or before reconnecting, and only one current turn at each exact boundary. Use Chromium and WebKit and the existing DST, clock and confirmation tests. See [W3C Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

## Release 88.181, 15 December 2026

- Breaks: the six-nurse order already marked Parts agreed in its detail but Automatic in the compact summary. Match the two. Reserve Automatic for the established automatic coverage, not unresolved staffing. Keep existing edit actions, group timing and order.
- Check 320px dark and 440px light through agreed six → pending seven → saved seven → agreed six with one mocked Pager save. Check genuinely automatic five-nurse staffing separately. Recheck Share offline/saved-roster recovery, bringing an older browser assertion in line with its newer, specific connection wording. See [W3C Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

## Release 88.182, 15 December 2026

- Night, four-nurse exception: the saved Pager card continued calling out a nurse “now” and moving its progress rail after the roster stopped being live. While offline, reconnecting or unable to refresh the Pager order, show the saved names and times without a live marker, countdown or progress rail. Keep the existing Assignments entry and provisional staffing wording.
- At 320×490 dark with enlarged text, disconnect mid-turn during the repeated October hour. At 440×620 light, hold the live connection in reconnecting. The OLD and NEW clock cues stay intact, and focus remains on Assignments. Resume a live snapshot and check the same date’s current turn returns. No real roster writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.183, 15 December 2026

- Night → Break shortcut: the personal break card could say “Now” alongside a saved or stale roster warning. Continue to show the recorded group and time but suppress the live cue until the roster returns live. The warning, Jump to me and focus are unchanged; no break groups or rules changed.
- Use the saved roster at 320×425 dark and a stale roster at 440×650 light with enlarged text. Keep focus on Your break as the connection recovers, then disconnect again into reconnecting. Confirm the cue appears only during a live snapshot, the date stays fixed and Jump to me still works. Recheck foreground clock updates on a live roster and related Night checks. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.184, 15 December 2026

- Night → Actions → Add overtime or Add absence: when live updates dropped but the phone stayed online, the open form gave no connection status. Show a reconnecting message there without clearing the draft or changing save eligibility. Keep the existing online, offline, saved-roster, saving and edit-paused safeguards.
- Open the actual dated shortcut on 320×490 dark and 440×620 light with enlarged text. Draft a name or absence reason, drop realtime while online, simulate offline and restore the connection. Check the focus, original night and draft stay put; save is unavailable offline and no mutations occur. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.185, 15 December 2026

- Night → Actions → Add absence or Add overtime: on an unusually slow first load, a pending staffing shortcut could finish after the nurse opened Account, putting a second dialog over the one they were using. Cancel that deferred opening when another sheet opens, even if it closes before the form is ready; a deliberate tap in Changes still opens the form for its current date.
- Hold the Changes bundle while using the shortcut. Open Account, then let Changes load at 320×490 dark with enlarged text and 440×620 light. Keep Account open on 320px and close it before the form finishes on 440px. Confirm nothing appears when it closes, and a fresh tap opens the intended date without a write. Recheck the existing slow-load and rollover cases. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.186, 15 December 2026

- Night → Actions → Add overtime or Add absence: a slow first load switched to Changes while the requested form was still opening, with no indication whether the tap had worked. Show a short, accessible loading message only for a noticeable wait. Clear it on opening, cancellation, timeout or navigation; do not move focus or add a new action.
- Delay the view on 320×490 dark with enlarged text and on 440×620 light. Check the message names the correct form and disappears on a dated open or after browsing to Breaks. Neither path writes to the roster. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.187, 15 December 2026

- Night → Actions → Add overtime: after a slow form timed out, the loading message vanished and only a brief generic toast appeared. Keep a plain next step in Changes instead, distinguishing offline from online. The timed-out shortcut never opens late; the notice clears when a form is deliberately opened or the nurse leaves the view.
- Hold the staffing view past its timeout on 320×490 dark with enlarged text and 440×620 light. Lose internet in the second case. Confirm the notice retains focus where it was, late module completion does not open a sheet, a new tap works for the selected date, and there are no writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.188, 15 December 2026

- Changes: tapping Undo after going offline threw away the checked receipt and its original date, even though no write was sent. Keep the dated receipt and offer a fresh tap when the connection is back. Do not retry automatically or bypass the existing check for another nurse’s newer edit.
- Remove synthetic overtime, then choose another date. At 320×490 dark with enlarged text, disconnect before Undo; at 440×620 light, simulate an online phone showing a saved roster. Check no mutation is sent until the user taps after recovery, and only the original night is restored. Check the existing concurrent-edit guards. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.189, 15 December 2026

- Changes: when Undo was accepted but the roster did not refresh, the confirmation lost the nurse and date. Include the same receipt shown before Undo. Keep the existing distinction between an accepted action and a refreshed list; do not offer a second write.
- Remove synthetic absence on 320×490 dark with enlarged text and overtime on 440×620 light. Choose another night before Undo, accept the original dated mutation in the fixture, and fail the subsequent read. Confirm the notice names the original entry, focus and selected date stay in Changes, and only one Undo was requested. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.190, 15 December 2026

- Changes Activity: Load earlier changes could request a new page when the phone was offline or the app was showing a saved roster. Keep the dated list available to read and make the page action unavailable with a reason. Do not fetch a page until the nurse taps after reconnecting or refreshing the saved roster. Opening the existing cached list still works.
- Open Activity from Night with an earlier page available on 320×490 dark with enlarged text and 440×620 light. Lose the connection or use a saved roster. Check focus stays on the page button and pressing it makes no read. Restore the connection, press again and check one read for the original date and cursor. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.191, 15 December 2026

- Changes Activity: the roster indicator could say the data was out of date while Activity offered no warning, or said there was no staffing history. Follow the same effective stale status, yet keep previously loaded rows visible. A verified empty night still shows the normal empty message.
- At 320×490 dark with enlarged text, retain an earlier activity row; at 440×620 light, start with a known empty list. Age the simulated roster without disconnecting the phone, then restore freshness. Verify the warning, focus on the same dated disclosure, no writes, and the correct empty-state transition. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.192, 15 December 2026

- Changes: if a keyboard user was focused on the staffing Undo button when it expired, focus fell back to the page. Return focus to the current tab as the app already does when Undo is pressed. Keep the existing timeout and respect focus if the user moved elsewhere.
- Remove synthetic overtime, switch to another night, and let Undo expire at 320×490 dark with enlarged text. At 440×620 light, move to the date control before expiry. Verify focus goes back to the tab only in the first case, no Undo is sent, and neither case switches the selected night. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.193, 15 December 2026

- Night: six nurses can have an agreed Pager order and still need final plan confirmation. If the team goes to seven while a nurse is focused on Review and confirm, that button disappears and the new next step is to set Pager times. Return keyboard focus to the updated Night status on the same date, whether it is ready or still needs a decision. Leave focus alone if the nurse has moved it.
- Start from Night at 320×490 dark with enlarged text and 440×620 light. Apply the seventh nurse in a simulated colleague update. Verify the replacement status and focus, then open Breaks for the same date and confirm Pager times are pending, with no writes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.194, 15 December 2026

- Breaks: the persistent status region previously announced a change to pending Pager times but not when the same night’s pending decision was resolved. Announce a saved seven-person order, or the agreed parts now in use after returning to six, using that same region. Keep visible badges plain so the same update is not announced twice, and do not announce changes on another screen or over an open dialog.
- Start from the Night dock at 320×490 dark with enlarged text and 440×620 light and go to Breaks. Replay a synthetic colleague’s save and a return to the agreed six-person plan, and repeat after going back to Night. Verify the status text and stable date/focus, no replay on re-entry and no writes. Browser semantics checked, not native VoiceOver. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.195, 15 December 2026

- Dock: Chat visually showed an unread count, but its fixed accessible label hid the count from assistive technology. Add the count to the button’s existing label and preserve it when enhanced navigation takes over. The visible badge remains capped at 99+. No changes to read state, message contents, or notifications.
- At 320×490 dark with enlarged text and 440×620 light, hold keyboard focus on Chat and feed synthetic counts of one, several, and over 99. Verify the count in the accessible name, reset on zero or sign-out, no restoration from a late read, stable focus and unchanged selected night. See [W3C Accessible Name and Description Computation](https://www.w3.org/TR/accname/).

## Release 88.196, 15 December 2026

- Night and Changes: a manually selected earlier date stayed pinned on reopening, but the return shortcut could still offer the current working night after 07:00. Refresh its label independently from the selected-night card. The date only changes when the nurse uses the shortcut.
- At 390×620 dark and 440×620 light, choose an earlier date and simulate the installed app reopening at 07:00. Verify the label changes without moving focus or date, then press it to open the next night. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.197, 15 December 2026

- Dock Actions: New private message could finish opening over Changes or after the account changed. Let Chat own the delayed open and cancel it after navigation, sign-out or another open dialog. This only changes sheet visibility; it does not send messages or mark them read.
- From Night at 390×620 dark and 440×620 light, delay the compose handoff, switch to Changes or simulate account rotation, then release it. Confirm the sheet stays closed, dock focus and selected night remain in place, and the same shortcut still opens New message when staying on Chat. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.198, 15 December 2026

- Night: at 07:00, the app may automatically move from a night with Activity to one without it. If the disappearing Activity control held keyboard focus, move focus to the new date control instead of the page body. Do not steal focus if the nurse moved elsewhere.
- At 390×620 dark and 440×620 light, start on Night with a synthetic Activity entry, then reopen after 07:00. Verify the new date is shown and visible, keyboard focus is on the date only when Activity held it, and no data is written. In the adjacent touch test, scroll down to the actual overlap point rather than using a fixed coordinate that could scroll back up and reveal the dock. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.199, 15 December 2026

- Shared date rail: a WebKit capture showed pale blue shortcut text on a light backdrop while the dark accent was in use, around 1.9:1 in the screenshot. Pair the label with its own matching opaque surface and an inset focus outline on Night, Changes and Breaks. Preserve date navigation and layout centring.
- Reopen a pinned earlier date across 07:00 at 320×620 and 440×620 with enlarged text and contrasting system/app themes. Check at least 4.5:1 text contrast on the button’s own surface, a 44px target and no clipping; then use the action to open the next roster night. See [W3C Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## Release 88.200, 15 December 2026

- Night: after someone else fills the last open part, the focused Available parts button can disappear. Keep focus on the same night’s next review action, or the plan status if it is already confirmed. Do not steal focus after the nurse moved it or changed the date.
- At 320×490 dark with enlarged text and at 390/440×620 light, apply a synthetic replacement to the sole outstanding theatre part. Confirm that the focus destination is visible, the review shows the correct date and replacement, and opening it does not save anything. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.201, 15 December 2026

- Changes: saving a reason correction could return keyboard focus to the right row without moving it clear of the confirmation message or fixed controls. Use the same guarded focus return on save and dismissal, revealing the row when needed. Never move focus back to a different night or over another open sheet.
- Edit a synthetic record through More at 320×490 dark with enlarged text and 440×620 light. Verify that only the original absence changes, the date stays fixed, and the focused row can be hit and seen above the receipt and dock. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.202, 15 December 2026

- Assignments: while loading Night’s Pager shortcut, the delayed sheet could open over a Night brief that the nurse opened in the meantime. Cancel the delayed handoff if a newer sheet is open or the session changed. The normal same-night shortcut still opens Pager times; no changes to timing, rosters or save rules.
- At 320×490 dark with enlarged text and 440×620 light, open Set Pager times from Assignments and delay the launcher. Open the Night brief in one case and wait on Night in the other. Verify only the intended sheet opens, the selected date stays fixed and no writes occur. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

## Release 88.203, 15 December 2026

- Night: at 390 CSS pixels with enlarged text, the two-column theatre groups broke realistic similar names across six lines each. Stack the two groups at enlarged text on phone widths. Keep ordinary-size two-column comparison at wider widths and leave role shortcuts in place.
- At 320/390 dark enlarged and 440 light standard, test two synthetic same-night replacements whose first names differ by one character. Verify names fit in at most three lines on enlarged text, shortcuts retain 44px targets, and Changes shows both on the same night. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.204, 15 December 2026

- Night: the colleague sheet could clip the end of a compound surname in its heading or in a Message action. Let text in this sheet wrap before it can spill out, keeping the date, controls and full names.
- Open role shortcuts on 320×490 dark and 440×620 light with enlarged text and a synthetic directory. Check the name and Message button fit, Done returns focus, the date stays fixed, and opening the sheet does not send anything. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.205, 15 December 2026

- Changes: a compound surname in an absence record could stretch beyond its own row and crowd the More button. Give absence and overtime the same wrapping rule and keep the action’s separate tap target. No names or staffing logic are changed.
- At 320×490 dark and 440×620 light with enlarged text, check both rows with synthetic similar names. Verify the last letters stay inside the text area, More remains 44px and opens the correct dated sheet, and cancelling leaves focus on the same row. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.206, 15 December 2026

- Night, Changes and Breaks showed “Saved roster · read-only” even while the automatic read after reconnect was in flight. They now say “Checking roster · read-only” until the read settles, preserving the prior saved-only message on failure. The same status reaches App health and the existing status announcements, without moving focus or changing write guards. At 320px with enlarged text the Night label gets the full row sooner, keeping it to at most two lines. See [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
- Open a saved five-nurse night while the service is unreachable, go offline, pick another night using Changes, reconnect with the roster response held, and verify pending then live states on the same night. Drop and restore the connection while editing overtime and check the same unsent draft and save guard. Use 320px dark and 440px light with larger text in phone-sized Chromium/WebKit. No live records, backend settings or real device.

## Release 88.207, 15 December 2026

- In 320px dark mode with enlarged text, keyboard focus landed on Refresh roster at y=651–695px while the dock started at y=639px. Pressing Enter updated the error below the dock, so neither the focused control nor the message was visible. Reveal the focused retry just above the dock and keep its failure visible without moving focus; leave a different screen or an open sheet alone. See [WCAG Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- Test the saved Breaks → Refresh roster → failed read → successful retry path by keyboard, plus the same-date Night and Changes recovery and live transition in phone-sized Chromium/WebKit. Check the button and feedback fit the actual space above the dock. Synthetic data only.

## Release 88.208, 15 December 2026

- At 390×844 with a 34px bottom inset, a horizontal gesture in the blank home-indicator area was cancelled by the app and switched from Night to Changes. Limit dock swipes to the actual row of controls, excluding the bottom and landscape side insets. Keep all existing taps, keyboard access and Actions behaviour. See [Apple's gesture guidance](https://developer.apple.com/design/human-interface-guidelines/gestures) and [WCAG Pointer Gestures](https://www.w3.org/WAI/WCAG22/Understanding/pointer-gestures.html).
- Test installed-style portrait at 375×667, 390×844 and 430×932 and notched landscape at 844×390, including enlarged labels, selected destination, Actions focus return and at least 44px square targets. Replace the old 64px assumption with fit and safe-area checks. Chromium/WebKit emulation with isolated data; operating-system gestures on a physical iPhone are not verified.

## Release 88.209, 15 December 2026

- After a dock swipe, the app correctly blocked the follow-on click from that gesture, but also swallowed a new tap within 240ms and could swallow a keyboard activation. A fresh touch ends suppression from the previous swipe; keyboard or assistive activation does not count as a swipe-generated click. Retain the protection against a second activation from the same gesture. See [WCAG Pointer Cancellation](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html).
- Reproduce at 375×667 light and 430×932 dark, stepping Night → Changes → Breaks: reject the stray click, accept the new touch immediately, and open Actions with the keyboard while Changes stays selected; Escape restores focus. Repeat Chromium/WebKit installed-style safe-area, resize and reconnect checks. Synthetic fixture, no real device or live roster writes.

## Release 88.210, 15 December 2026

- After adding overtime, going to Breaks and opening and closing Assignments could put the focused Assignments button behind the “Overtime added” receipt. When the same-night button receives its usual focus back, reveal it above the receipt and dock, respecting the sticky header. Keep Undo visible and leave focus and scroll alone if another sheet or destination has taken over. See [WCAG Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- At 320×490 dark and 440×620 light, record a synthetic absence and cover, move through Night and Breaks, and keep the in-app receipt visible while closing Assignments. Verify the focused centre can be tapped, Undo remains visible, and the same night and two expected synthetic writes are preserved. No production writes or device claims.

## Release 88.211 — keyboard navigation in seven-person Pager

- Night → Pager times: opening manual entry, cancelling an edit, opening or cancelling a redraw, and completing a verified save each replace the previous control. Follow the meaningful next control instead of restarting at Close or the sheet boundary. Touch opens manual entry at the first turn without focusing a native picker. A failed save keeps the existing retry and choices; a successful save does not take focus from another control or surface.
- Reproduce with Enter on the dated sheet at 320×490 dark and 440×620 light with enlarged text. Check focus and visibility, redraw cancellation without a write, saved names in the same night’s Breaks and the adjacent manual-failure/retry journey. Uses synthetic seven-person data and mock writes in phone-sized Chromium and iPhone-emulated WebKit. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). No roster rules, data, or backend settings changed.

## Release 88.212, 15 December 2026

- Night → Pager times: a seven-person save followed by an unsuccessful verification read could say “Refresh the roster” yet offer no refresh while connected. Offer the existing read-only roster refresh in the sheet, keep the same date and edits, and pause further edits there until the read succeeds. A failed refresh stays retryable without resubmitting. If the refreshed order changed, reopen the sheet to review it; if it did not, return to the unsent draft and let the nurse decide whether to save. The same mutation and revision checks still own every save.
- Exercise both an unchanged and a newly saved order with the first post-save read and first explicit refresh failing, at 320px dark and 440px light with enlarged text. Check focus, draft retention and one write request only. Adjacent checks cover definite errors and manual retry, offline recovery, redraw confirmation and same-night Breaks. Check the warning against the modal’s scroll bounds; WebKit sometimes reported no intersection for the visible top-layer status. See [W3C Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html). No live data, staffing rules or backend settings changed.

## Release 88.213, 15 December 2026

- Changes → Assignments: after a colleague redraws the seven-person Pager order, a focused View breaks link disappears and the fallback sent the nurse to the team heading instead of the newly available review. Move focus to Confirm night plan (the heading, not the save button), with the updated Pager rows in view. If a colleague confirms while the nurse is focused in the old full-plan preview, follow the disappearing control to Plan confirmed; Tab reaches the existing View breaks action. Do not move focus if the nurse has changed date, moved to another control, or opened something else.
- Reproduce both directions with 320px dark and 440px light phones plus a deliberate move to Close at 390px. Check visible focus, the exact date, current Pager names and turn times in Breaks, and zero writes. In the six-to-seven pending-Pager handoff, the focused action also stays above the bottom of the sheet after a late WebKit layout adjustment. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html). No roster rules or production data changed.

## Release 88.214, 15 December 2026

- Breaks: replacing an already saved seven-person Pager order updated the names on screen but had no status announcement because the badge was still “Times saved.” Announce the first changed turn including the displayed name and time. Only announce for the same selected night on visible Breaks with no open sheet. Do not move focus, repeat on an unchanged render, or announce on a different tab or when first opening Breaks.
- Reproduce at 320px dark and 440px light with enlarged text. Verify two different mocked redraws, the unchanged render, the other-tab case, same-night focus, and zero writes. Compare the announced turn with the displayed pair and retest the existing pending-to-saved and six-nurse paths. Browser retest of the previous release: at 320px with enlarged text in WebKit, the confirmation heading takes focus and remains visible, but the first Pager pair can still sit below the fold. A small scroll shows it in the same review. Keep this as an open compact-layout observation; no review or confirmation behavior is changed here. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). This checks browser status text, not native VoiceOver.

## Release 88.215, 15 December 2026

- Changes → Confirm night plan: at 320px with enlarged text an interval such as 23:30–02:00 could break after the dash. Keep the two clock times together and allow the whole interval to move onto the next line, without clipping long names or changing any stored times. Applies to the changed-assignments comparison, full plan and simple fallback if the React chunk is unavailable.
- Measure each interval’s text range at 320px dark and 440px light, and verify exact saved nurse/time pairings, no horizontal overflow and the normal confirmation flow in Chromium and WebKit. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.216, 15 December 2026

- Changes → Assignments: on a 320×720 phone with enlarged text, the reconnect warning sat beside Close and used three lines, making the sticky header about 183 CSS px high. Let the warning span the whole header on narrow phones, below the date and Close, even if the screen is tall. Shorten it without losing that live updates are reconnecting and the plan may change. The offline, saved-roster, and refresh states retain their existing copy and controls.
- Measure at 320×420 and 320×720 dark and 440×620 light. Verify at most two lines, a 44px Close, more visible form space, the same date and retained draft, and no new writes. Recheck offline-to-live transitions and five-person cover. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.217, 15 December 2026

- Night → Breaks: on a four-person provisional night, recording a fifth nurse and assigning their cover are separate steps. When five are recorded with cover not yet assigned, show a specific Cover not assigned notice and label the existing same-night action Review cover. When the active, dated view updates, announce which one happened: cover still needs assigning, or the break groups were updated. Announce returning to provisional when the fifth nurse is removed. Do not call an unconfirmed plan confirmed, move focus, replay an update on another tab, or make a write.
- Exercise 320×490 dark and 440×620 light with enlarged text, a synthetic fifth nurse, first unassigned and then assigned, and the return to four. Check same-night keyboard focus, the actual cover name, no write from Review cover, no replay on re-entry, and adjacent saved/Pager break announcements. Walk the full mocked absence → overtime → Review cover route. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Browser status semantics only, not native VoiceOver.

## Release 88.218, 15 December 2026

- Night, Changes, Breaks and Chat: on a 320px phone with enlarged type and the ordinary account control, Main Operating Theatres used three lines and pushed the actual screen title down. Give the name more horizontal room by taking a little width from the neighbouring logo and reducing the gap, without making the text smaller or hiding it. Preserve the hospital image’s text alternative, all controls and shared top safe-area behaviour.
- Measure all four real tabs at 320px dark and 440px light with enlarged type, including text line count, intact name, 44px account control and no overlap. Recheck installed-style app header and Account layout in Chromium and WebKit. Update the older broad layout fixture to first check that unsaved Pager turns have no assigned times, then explicitly seed a saved order and check its three periods. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.219, 15 December 2026

- Night, Changes and Breaks: at 320×490 with extra-large text, the date stacked weekday, month and year even though the picker cue could share the weekday row. Give the month and year the whole second row beside the day without shrinking their type. At the 20px test root the date rail is about 18 CSS px shorter (82→64 in Chromium); at stronger zoom it can still reflow naturally.
- Verify all three actual tabs at 320/390/440px with light/dark, 16–32px stress roots, complete date and shift name, visible inset focus, the native date picker’s accessible label and target alignment, and distinct 44px night arrows. Check forward and back to the same date and review the 320px dark and 440px light screenshots. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). No date logic or staffing behaviour changes.

## Release 88.220, 15 December 2026

- Night → Team assignments: tapping Show in Team assignments moved focus to a row that was often already visible, but touch did not show the keyboard focus indicator. Rename the action Highlight assignment and show an outline and tint around only the focused assignment. Keep the outline outside the text without changing layout. The highlight clears on blur or if a live refresh changes the names or date while that same row is focused. The existing date, view and unique-row checks remain in place, including the warning instead of jumping to a row on a different date.
- Recheck actual touch and keyboard at 320px dark and 440px light, in Team assignments and Focus. Assert the exact date, one highlighted row, ample space around the name, visible focus, and no stale highlight after tabbing away or moving dates. Recheck Back to Focus, the colleague copy fallback and wrapping compound names in the action sheet. See [W3C Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html). Browser emulation with isolated data only.

## Release 88.221, 15 December 2026

- Night → colleague in Focus → Back to Focus sometimes restored browser focus behind the dock on a 320×420 installed-style phone. Reproduced on 88.219 and 88.220 in WebKit. In one reproduction the button spanned y=364–462, the dock started at y=330, and the finger would hit Breaks instead. The standard nearest scroll only considered the viewport, not the fixed app bars.
- Keep the same dated colleague focused and bring it between the existing header and dock if necessary. Recheck after the Team area collapses, only while the same target is still focused on the same date and tab, with no modal. Use instant positional correction, with no new navigation or roster writes.
- On 320×420 simulated installed insets, 360×470 browser and 440×620 simulated installed layout, check touch and keyboard through both directions, the full target footprint and hit testing, unchanged date, and adjacent route/dock state. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Reference fixture data is isolated; verify physical iPhone separately.

## Release 88.222, 15 December 2026

- Changes → Assignments → Refresh roster: on a 320×420 phone with enlarged text, a failed read displayed two overlapping warnings around the refresh button. The header used 288 CSS px, leaving 115px of the form visible in Chromium. Show one warning above Refresh roster: “Refresh failed. Saved roster is read-only.” Describe the still-focused button with that status. Keep the existing offline and reading notices, and clear the failure when retrying, disconnecting, or leaving the original sheet.
- Exercise short 320×420 and 360×470 plus 440×620 in light/dark, saved read-only state, failure, explicit retry, successful load, dismissal and focus. Measure usable form height, a 44px Close and Refresh, the same date, and no mutations. The final form area at 320×420 was 185px in Chromium and 190px in WebKit. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html). No backend changes.

## Release 88.223, 15 December 2026

- Changes → Assignments can stay tied to a draft on the original night while the automatic date advances at 07:00. At 320×320 enlarged text with a reconnect warning, Return to assignment night was focused below the visible sheet. At 440px, the transition also took focus away from Close if the nurse had already reached it. Keep the original date in the header, show the different-night notice in place of the editing connectivity banner, and bring Return into view when focus must move. Leave Close focused if it is already selected. The date guard, drafts, saved data and all write rules stay unchanged.
- Simulate actual 07:00 resume from the dated fixture in dark 320×320 and light 440×620. Verify the app selects the new night without exposing editable content for it, focus and hit bounds in both paths, the draft’s original date and allocation after returning, and zero writes during recovery. Recheck the existing allocation and night-only drafts. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.224, 15 December 2026

- Changes → Assignments: after a network drop adds a warning above the form, the selected field could keep keyboard focus but sit below the visible scroll area. At 320×420 with enlarged text the previously visible field ended 65 CSS px beyond the sheet in Chromium and 30px in WebKit. When the same dated sheet shrinks, keep an already-visible focused field in view by scrolling only the form. Do not shift focus, change a selection, move a field the nurse has already scrolled past, or change connection and save guards.
- Verify connection loss and recovery at 320×420 dark and 440×620 light, including a field near the bottom, a simultaneous late layout above it, Close already focused, and a field already scrolled out of view. Check date, unchanged choice, read-only save state and zero writes. Recheck old connection-loss case and same-night recovery paths. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Browser emulation only.

## Release 88.225, 15 December 2026

- Changes: on a 320×490 phone with extra-large text, the seventh-overtime Undo notice used a narrow column for the nurse and date, separating the year onto its own line. The old 88px bottom offset also left 32px of empty space above the dock. Put Undo beside the existing result and use the full row underneath for the exact nurse and an unbroken date. Position the dated notice relative to the actual dock and safe area. Do not change the clinical rules, timeout, guarded Undo, or status-only notices.
- Use the actual 6→7 staffing entry then Undo from Night and revisit Breaks, at 320×490 dark, 375px installed-style with a longer name and 34px bottom inset, and 440×620 light. Check exact dates and names, no overflow, a visible tappable 44px Undo, reachable dock, correct six-person order and expected mocked writes only. Recheck dated receipt retry, refusal and unchanged focus paths. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.226, 15 December 2026

- Breaks: when a fifth nurse was recorded but cover was still unassigned, Review cover measured y=452–496px on a 320×490 phone with extra-large text, while the dock began at y=434px. Keep the personal break summary first, but move the existing attention action above its extra detail on short, narrow screens. Preserve the heading and guidance, the same dated Assignments route, and the wide-screen arrangement.
- At 320×490 dark, 360×560 light with simulated installed insets, and 440×620 light, exercise the synthetic fifth-nurse → pending cover → assigned cover flow. Check full-size visible action and actual hit test before scrolling in the compact layout, open the dated Assignments sheet without a write, and verify the existing status announcements. Cover the adjacent six- and seven-person Pager paths and keyboard focus when a different nurse resolves a task. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.227, 15 December 2026

- Breaks → Jump to me: on a 320×420 installed-style phone with extra-large text and a staffing receipt open, the correct break row took focus but its centre was underneath the receipt. On 88.225 in Chromium the row extended to y=235px and the receipt began at y=208px; in WebKit y=234px vs y=209px. Reveal the same focused row in the area actually visible between the header, dock and receipt. Preserve Undo and respect a change of focus, date, tab or sheet.
- Use the actual Jump to me from a six-nurse fixture in 320×420, 320×490, 360×490 and 440×620 with light/dark and simulated installed insets. Test keyboard with a persistent synthetic receipt plus touch without a receipt. Check the focus target, whole row and actual hit point, exact date, no mutation or Undo invocation, and adjacent personal break row changes. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulation, not a physical iPhone or VoiceOver test.

## Release 88.228, 15 December 2026

- Night → Colleague: the correct assignment received keyboard focus on a short phone, but the staffing Undo notice covered part of it. At 320×420 in Chromium the name began at y=215.6px and the notice at y=207.6px. Share the dated Breaks reveal logic with Night. Keep the whole focused row in view where it fits; otherwise position the named colleague in the space between the compact Night header and Undo. Keep Undo available, respect the selected night, and keep the beginning of the original Colleague button in reach when returning to Focus mode.
- Exercise the actual Colleague shortcut at 320×420 and 320×490 dark, and 440×620 light, enlarged text, installed insets and reduced motion. Check the named colleague or complete row, visible hit points, same date, Undo still present, no writes, and the unchanged Breaks and same-night colleague paths. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated phone browsers, not device or VoiceOver testing.

## Release 88.229, 15 December 2026

- Changes: the Save Pager order button scrolled above the dock after choosing a nurse, but stayed behind a long staffing Undo receipt. In 88.227 at 320×420 and enlarged text in Chromium, the button lay at y=264–321px while the receipt began at y=208px. Use the actual space between the compact header and the receipt for touch and keyboard. Scroll only far enough to reveal Save; preserve the choice, Undo and draft, and follow neither a changed date nor moved focus.
- From the actual Breaks → Agree Pager parts route in a six-nurse fixture, choose the second option with touch, then test Tab after revisiting the choice. Check Save bounds and hit points, unchanged date, no automatic save or Undo, and the neighbouring cases without a receipt and with mid-flight headcount changes. Test dark/light at 320×420, 375×510 and 440×620 with installed insets and enlarged type. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Phone emulation, not real-device verification.

## Release 88.230, 15 December 2026

- Night plan sharing: when the clipboard is unavailable on a short phone, the status asks for manual copying while the start of the message remains above the scroll area. On 88.227 at 320×420 with enlarged type, the first message line was offscreen by more than 450px in WebKit and 1,000px in Chromium. When the original Copy attempt is still in view, show the instruction next to the start of the same selected night's preview, focus that preview, and keep Close available. Do not capture or send anything automatically. Preserve focus and reading position if the nurse or phone already moved elsewhere.
- Exercise the actual Changes → Actions → Share night plan entry at 320×420 and 320×490 dark, 375×510 and 440×620 light, simulated installed insets and increased text. Reject the first mocked clipboard call with keyboard and touch, check the exact preview and retry payload, no writes, and no movement after focus or reading has moved. Recheck provisional breaks, reconnect at 07:00, and read-only refresh. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated phone browsers only.

## Release 88.231, 15 December 2026

- Night → Break: the selected personal break card took focus, but the fixed Breaks header clipped the assignment heading when a staffing Undo notice was open. At 320×420 with enlarged type, Chromium positioned the heading from y=117.3px while the compact header extended to y=121px. Reveal the dated card within the usable height; when it cannot fit, keep the break assignment in view rather than centring the full card. Preserve the selected night, existing staffing notice and focus after the nurse moves elsewhere.
- Exercise the actual Break button with a saved six-nurse fixture and the personal Second break at 320×395/420 and 375×510, plus touch without a receipt at 440×620. Verify the entire assignment heading, its hit point, selected date, and no roster writes or Undo activation. Also test focus already moved to the Breaks date control. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Phone emulation, not real-device or VoiceOver verification.

## Release 88.232, 15 December 2026

- Changes → Activity: after Retry finished, focus returned to the correct dated Activity summary but the fixed staffing Undo notice covered it completely at 320×420 with enlarged type. WebKit laid the heading at y=246–306px while the receipt began at y=209px. Use the same receipt-aware reveal as Night and Breaks without hiding the notice or moving focus if the nurse has selected another control or night.
- A loaded but empty Activity list also said “Loading activity…” while the live connection was reconnecting. Name reconnection instead of implying a read is still underway. Show the empty result only when online data is available. The neighbouring long-list test explicitly establishes realtime before asserting the empty next night.
- Exercise Night → Activity in Changes with a previously loaded long staffing name, a failed read and successful retry, simulated installed insets, 320×420 dark, 375×510 light, plus a changed focus and changed date. Check focus, hit points, same date, no duplicate read during retry, no writes, and no Undo activation. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated phone browsers only.

## Release 88.233, 15 December 2026

- Dock → Actions: after scrolling to the last action, closing the sheet, and changing the date in Changes, opening Actions again kept the old sheet scroll. In Chromium at 320×420 with enlarged type and installed insets, the selected-date block was at y=−201px and hidden; in the 440px fallback it was at y=−392px. Start a newly opened sheet at the top so the date and first actions are visible. Do not reset a sheet already open while its rollover notice is being reviewed. On a short, narrow phone give the complete date enough room to sit on one line at the tested larger type; avoid squeezing both day details and staffing into equal visual weight. The fallback removes its duplicate labels and puts the full context above its staffing line on the shortest screens.
- Test the actual dock and Done/Escape flow at 320×420/490, 375×510 and 440×620 with keyboard, touch and the built-in fallback. Check selected date after opening on the same and changed nights, the actual date hit area, no automatic edits, and focus returned to the dock. Recheck that an already-open sheet guards a changed date and that saved shortcuts still use the correct night. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated phone browsers only.

## Release 88.234, 15 December 2026

- Night → Return to latest published night: the app focused the correct date after the last published shift ended at 07:00 Malta, but the date control extended to y=347px under the dock beginning at y=330px on a 320×420 installed-style Chromium viewport. Reveal the focused date above fixed chrome on Night, Changes and Breaks without changing night selection or stealing focus after the nurse moves. Keep the dock visible during the automatic reveal rather than treating it as a user scroll.
- Use the actual return action from an older night across 07:00. Check keyboard/touch at 320×420, 375×510 and 440×620 with enlarged text and installed insets, exact selected date, no false upcoming shift, visible focus/hit points, and no records written. Retest the published boundary and ordinary date navigation. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Phone emulation, not real-device or VoiceOver verification.

## Release 88.235, 15 December 2026

- Changes → Add absence: when a colleague had already marked the selected nurse absent while this phone reconnected, Refresh returned focus to the now-empty picker. The correct warning was underneath Reason and almost entirely below the sheet viewport at 320×420 (Chromium y=366–476px, usable bottom y=369px; also reproduced in WebKit). Put the warning above the nurse picker, and focus it after a successful owned refresh that discovers the duplicate. Tab goes directly to choosing another nurse. Do not steal focus if the user moved or re-opened a sheet, or change which absences can be saved.
- Start from the saved-roster screen, mock a failed refresh then apply the same dated change from a colleague during retry. Test absence and overtime, short 320×420/375×510 and 440×620 with larger text, keyboard focus and preserved Close focus, exact date, no writes, and still-disabled Save for the duplicate. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Phone emulation, no real data or VoiceOver test.

## Release 88.236, 15 December 2026

- Dock → Actions: when scrolling to lower choices, an 8px opening above the sticky header let clipped labels peek through in Chromium and WebKit. Move the initial top spacing to the grabber instead of the scrolling container, so sticky Actions and Done cover underlying content without changing opening spacing.
- Check dark 320×420 with keyboard, light 375×510 with touch, and 440×620 with the fallback menu. Verify the header covers the inside top edge, lower focus and Done/Escape still work, opening still shows the selected night, and the dock selection remains unchanged. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated phone browsers only.

## Release 88.237, 15 December 2026

- Night → View Pager times → Assign manually: the editor erased all three choices even when an order had been saved. Start edits from the saved turn order and let a different nurse selection swap their two draft turns. Make the saved vs unsaved state explicit, and do not enable Save until the order changes. The first-time manual assignment remains blank. The roster, period rules, sharing and guarded save do not change unless the existing Save action succeeds.
- Exercise all seven nurses on an older published night. At 320×420 with enlarged type and installed insets, change a turn, go offline, close, and reopen to the original saved order. At 440×620 verify an intentional mocked save writes exactly once; in 812×375 landscape confirm cancelling restores the saved order without a write. Revisit scroll, focus and explicit status. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Synthetic fixtures, not a physical iPhone or VoiceOver test.

## Release 88.238, 15 December 2026

- Night → Pager times → Close: when the sheet closed onto a visible staffing Undo notice, the original focused button extended from y=153–268px while the receipt began at y=208px in 320×420 Chromium. Its centre was not tappable even though it held focus. Reveal the original dated action above fixed chrome; when the whole action cannot fit, keep its main label and hit area visible. Cover the same return from Breaks, preserve the receipt and current dock, and do not move focus into a different night.
- Exercise the actual editor then close with a draft at 320×420 dark, 375×510 light, and 440×620 by touch. Check same-night keyboard focus, a real hit point, no Undo invocation, no write, and the equivalent return after a save or a colleague’s update. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Emulated phone browsers only.

## Release 88.239, 15 December 2026

- Chat: showing the near-limit character count took width from the message composer. On a 320×420 phone in enlarged text, the composer narrowed from 235px to 49px in Chromium when the 75-character count showed beside the draft. Put the existing count below the writing row in both chats, keeping full typing width and a 44px Send button. On short screens reserve room for that count and keep the draft scrollable. Leave limits, draft storage, recipients, send behaviour and authorisation unchanged.
- Open the actual Team and private threads through a mocked directory and read a synthetic long draft without sending anything. Check 320×420 dark, 375×510 and 440×620 light and larger text, unchanged width, count and focus on entry/deletion, and that Send remains in reach. Recheck long-transcript and simulated keyboard neighbours. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Phone emulation, no actual conversations or messages.

## Release 88.240, 15 December 2026

- Changes → Assignments → Confirm: the existing “View full plan” row had no expanding/collapsing indicator because its flex layout suppressed the browser marker. Add a chevron that turns from right to down, a visible keyboard outline, and the same scalable caption size as the rest of the app. Keep the existing native disclosure, preview, same-night workflow and confirmation guards unchanged.
- Compare 320×420 dark at enlarged text and 440×620 light after an absence changes the team from four to five with mock relief cover. Open with Enter, close with touch/Space, check arrow state and target size, and confirm the same night with no test writes. Revisit pending, read-only and verified-confirmation paths. See [W3C Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). Emulated phone browsers only.
- The same Changes entry said “Review and confirm plan” even when its confirmation action was disabled offline, on a saved roster, or by the client write guard. Show “Review plan · read-only” while writes are blocked, without changing the state machine, accessible button name, or route. Check the label and focused entry after recovery (including a rerender), review access on the original date, disabled confirmation beforehand and no mocked writes. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.241, 15 December 2026

- Changes → Confirm night plan: “Rostered” / “This night” labels were 8px and the compared nurse names 11px in both ordinary and enlarged-text settings. Use app caption and body sizes, wrap names without truncation and stack the compared values when space or larger text calls for it. Preserve side-by-side comparison at ordinary 440px width and keep the three seven-nurse Pager periods paired with their nurses.
- Check mock absence plus named relief cover on a 320×490 dark phone with enlarged type and a 440×620 light phone; measure label and name size, text fit, stacking, date, and unchanged confirm guard. Retest seven-person appointment and confirmation/retry journeys. See [W3C Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html). Phone emulation, no live writes or rules changed.

## Release 88.242, 15 December 2026

- Changes → Confirm plan with an overtime nurse already filling a theatre position: the confirmation request also carries the recorded allocation. If the read after Save failed, the UI went down the assignment-save path, could lack the dated Refresh roster control, and could treat retained cached data as live confirmation. Require a live, newer revision for this Confirm plan action, show its existing dated retry on uncertainty, and never announce or notify that this confirmation succeeded on the cached result. Do not change the guarded request, role choices, policy or ordinary Save assignments flow.
- Test five-person fixtures with an absence and named cover. Mock exactly one original-date command; test an unsuccessful follow-up read, cached fallback, later verified confirmation, cover no longer present, and review of another night while refresh completes. Check current date and focus, truthful receipt, no repeated write or simulated notification. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). No production data was used.

## Release 88.243, 15 December 2026

- Changes → Confirm plan → Refresh roster: on a 320×420 phone in enlarged text, the cached-roster header cut the first line of the failure copy (text started 3.7px above the scroll viewport), even though the Retry button was tappable. On short phones, use the whole width for the instructions, trim redundant wording and padding, and cover the plain fallback. Keep both controls and hand focus to the dated retry when WebKit has not yet blurred the now-disabled Confirm button. Preserve focus if the nurse moved elsewhere, and leave save/refresh behaviour unchanged.
- Use the actual Confirm entry with recorded five-nurse cover and mock the post-save read failure. At 320×420 dark and 390×540 dark enlarged, measure that all instructions and the 44px retry are visible together, with a real hit target. Retest successful, changed and different-night recovery, normal-size and seven-nurse confirmation plus Night/Breaks navigation. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). No production data was used.

## Release 88.244, 15 December 2026

- Changes → Confirm → View full plan: without the enhanced renderer, a harmless rerender or an incoming same-night update closed the expanded disclosure and detached its focused control. Keep the native disclosure connected while updating its rows for the same date; build a fresh collapsed view on another night. Preserve familiar controls, existing permissions and save behaviour.
- Use the actual Changes entry and keyboard disclosure on 320px dark with the enhanced chunk blocked. Simulate an unchanged render and a newer synthetic cover assignment; verify the disclosure stays open, focus remains, and the changed nurse is shown. Repeat at 440px light with the enhanced renderer, check another night and adjacent seven-person Pager pairings. See [W3C Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). No production data was used.

## Release 88.245, 15 December 2026

- Night/Changes → record staffing, then open a second entry while the first save refreshes: the second Save control was disabled without an explanation even with a valid draft, including after choosing another night. Explain that the previous change is finishing, associate the status with the editing fields and preserve the existing serialization of guarded saves, unsent draft and current night.
- Mock a slow post-save read after an absence and after an overtime entry. On 320×420 dark and 440×620 light with enlarged text, move to the next published night, enter the other staffing record, verify a usable explanation and no second write before recovery, then save independently without losing focus, text, date or issuing duplicate requests. Adjacent draft rollover and Night/Pager checks remain synthetic. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.246, 15 December 2026

- Changes → Add overtime: on an emulated 320×420 phone with a 232px visual viewport after the keyboard appears, the duplicate-name reason extended about 28px below the scroll area while focus remained on the name. Put checks beside the field and avoid repeating the name the nurse just entered. Keep the matching name for an advisory similar-name check. Do not change rostered/duplicate prevention, separate-name confirmation or any save policy.
- Test the actual editor against exact and similar synthetic names with short and ordinary mobile visual viewports. Check both name and complete warning inside the scroller, preserve focus and date, block only an exact match, and clear the warning on correction without writing. Retest same-name and rostered-name journeys across Chromium/WebKit. See [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.247, 15 December 2026

- Night, Changes and Breaks → saved roster reconnect: “Refresh roster” and “Refreshing roster…” occupied two rows at 320px with enlarged text even though the button could not start a second request. Show progress on the existing control while keeping one off-screen live status; make failure guidance visible again and associate it with the retry button. Keep the 44px target and focus hand-off, and do not change the read, write or date-selection behaviour.
- Use the actual dock and reconnect event with synthetic 320×490 dark and 440×620 light rosters. Inspect pending screenshots, measure the target and check a single request, selected date, recovery, focus and associated failure reason. Revisit saved-launch and staffing-draft recovery in phone Chromium/WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Real iPhone and VoiceOver are not verified.

## Release 88.248, 15 December 2026

- Night → Focus → Colleague → Back to Focus: if a shared roster update removed the nurse's assignment while the team was showing, the usual return target disappeared. Going back left focus on the document and showed the bottom of the screen instead of the updated personal card. Return to the updated assignment summary when the shortcut is gone, retain the regular colleague return when present, and reveal it clear of the header and dock on the same night. Keep it visible through late panel growth; stop once the user interacts again.
- At 320×420 dark with the enlarged-text and installed safe-area fixture and at 440×620 light, open Colleague, simulate a same-night absence arriving from another device, and use Back to Focus by keyboard or touch. Check the visible “Not working for this night” message after delayed panel growth, focus and date, plus unchanged returns with a colleague and normal Changes navigation. No live reads, writes or policy changes. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.249, 15 December 2026

- Night → four-person provisional cover: the personal card showed “Shared Pager” even alongside the nurse’s recorded leave. Use “Team Pager” when the current identity is outside the working group, retain “Your Pager” with a saved personal turn, and keep the shortcut, editor and read/write guards unchanged. The access path is useful for colleagues viewing a team, not an assignment.
- Compare absent and working nurses on 320px dark and 440px light phones with enlarged text. Check the readable label and accessible name, a still-unassigned theatre position and a saved shared order, existing window/times and same-night Assignments entry. Test with simulated records and no live writes. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).
- Breaks could show all four turns from the previous night after the date header changed, until the read for the newly selected night completed. Night could instead imply the new plan needed agreement before the read had returned. Replace any previous-date Pager surface immediately, show “Checking Pager order” for an unread plan, and wait before showing choices or claiming an order is absent. Leave the guarded save contract and five-, six- and seven-person rules alone. A completed read for another night must not replace the current one. Do not replace identical same-night editor controls after repeated reads, so keyboard focus does not leave Retry.
- Check 320×490 dark Breaks and 440×620 light Night/Assignments after selecting between two synthetic four-person nights with different orders and holding the second read. Check the original night when returning before refresh, the delayed loading message, correct names and order after refresh, and no writes. Revisit saved, failed and unsaved flows in Chromium/WebKit. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.250, 15 December 2026

- Night and Breaks → a four-nurse provisional plan: “First Part” and “Second Part” were embedded in one long paragraph. Make them two labelled groups with whole names and move the loading or next-action guidance above the teams in Breaks. Keep both theatre groups, four saved Pager turns, existing time and clock cues, coordination guidance and Assignments unchanged.
- Compare 320px dark and 440px light, with enlarged text, on the same saved and delayed four-nurse journeys. Confirm correct labels and names, no horizontal overflow, guidance first while checking and failure/unsaved distinctions intact. Synthetic roster only. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) and [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).

## Release 88.251, 15 December 2026

- Night → Focus → Colleague: the temporary team preview correctly closed at 07:00 Malta, but keyboard focus fell back to the page, with no stable point to resume. When the rollover closes a preview, bring the new date into view if focus was inside it. Keep Focus enabled and preserve the preview and active control when a nurse has pinned the same night.
- Exercise the actual Colleague shortcut, simulated background return and Night/Changes/Breaks navigation at 320px dark and 440px light with enlarged text. Check the date is visible between the header and dock when focus moves, the pinned date does not move, no roster write occurs and ordinary Back to Focus still works. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Browser emulation only.

## Release 88.252, 15 December 2026

- Night → Focus on a phone: with no Colleague button (for example after recording leave or when not working), reviewing the team required switching to Full view and enabling Focus again later. Keep the existing nurse-count shortcut usable in Focus. One tap opens Team assignments; Back to Focus returns to the same control and date. The ordinary colleague shortcut and Full view are unchanged. The Night guide now explains both entry points. The before screenshot at 320px with enlarged text also showed the Back to Focus label clipped off the right edge. Allow the heading and exit to wrap onto separate lines when needed and keep the dock visible during the automatic jump.
- Exercise synthetic leave and no-assignment states in 320px dark and 440px light, enlarged reading size and simulated standalone insets. Check the existing 44px target, the team heading and both exit paths, keyboard focus clear of the dock/header, and Night → Changes → Night without a lingering preview. No writes or staffing-rule changes. See [W3C Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.253, 15 December 2026

- Night's visible “Focus” and “Full view” button was named “Toggle Calm Mode” in the accessibility tree. Use ordinary text for the visible action and its accessible name; the native button describes the next view, while a polite status announces the view just selected. Match the terminology in Search & commands, but continue to find it by searching for “calm”. Keep keyboard focus visible above the dock on a short phone when the control sits on its own row. No mode, preference, roster or timing behaviour changes.
- Verify both labels at 320px dark and 440px light with larger text, keyboard and touch, using the button and actual command palette. Confirm focus, touch size, no clipping, stable selected night, team preview and no writes. See [W3C Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and the [ARIA button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/). Browser accessibility-tree checks are not a physical VoiceOver or Voice Control test.

## Release 88.254, 15 December 2026

- Changes → Assignments → Save assignments: when staffing for the same night changed during the connection check, the existing guard correctly prevented the write. On a 320×490 phone with larger text, keyboard focus disappeared and the enabled review action was below the active view. Bring the changed-staffing review and its explanation into view after the check when the nurse has not moved away. Do not steal focus from Close or restore focus on a different night. The older selections stay unsent until the nurse explicitly discards them.
- Use the actual Changes dock and Assignments entry on emulated 320×490 dark and 440×620 light phones. Pause the mocked save; replay a same-night change; check the visible and accessible review, the original date, explicit discard, no write, and Night/Breaks navigation. Retest ordinary stale drafts and unchanged successful paths. No change to plan, staff, data guards or backend. See [W3C Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.255, 15 December 2026

- Changes → Assignments: a changed-staffing warning could say “Nothing was saved” before the in-flight save had returned. Show that the app is waiting for its result; let the separate result message report when the guarded save actually stopped. When confirming a plan with no additional allocations, say “Confirming plan” instead of “Saving 0 allocations”. Keep saved, failed and unverified outcomes, dates, retry and guards unchanged.
- Verify paused cover and confirmation through their normal controls at 320px dark and 440px light, and neighboring stale-draft, retry, saved-plan and Breaks journeys using only mocked writes and at most seven nurses. Ensure the status changes without stealing keyboard focus. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.256, 15 December 2026

- Night and Changes reused “Tonight” labels when a nurse pinned a previous or future shift. Name the Night overview for the selected night and use “Team assignments” and “Present” within the already dated sheet. Keep explicitly live indicators, the date itself, staffing counts and controls unchanged.
- Walk Night → Changes → Assignments → Breaks with a prior four-nurse provisional arrangement and a future seven-nurse draft. Check that the selected date, count, heading and accessible overview agree and that the controls remain usable at 320px dark and 440px light with larger text. Synthetic data only. See [W3C Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

## Release 88.257, 15 December 2026

- Night/Changes → Actions → Share night plan: closing a dialog while its clipboard request was pending and opening a different date allowed a second request. The simulated first request could finish after the second and leave an older plan where the nurse expected the newer one. Keep one app share copy pending across dialogs, explain the wait in the next preview, and only copy the new text on explicit activation after the first finishes. Do not copy automatically, change recipients, or relax the current date and freshness checks.
- Open the actual share action twice, hold the mock clipboard, change the selected date, and verify both payloads and statuses at 320px dark and 440px light. Check disabled Copy and preserved focus until the first resolves, and ensure the old success cannot overwrite new status. Retest within-dialog refresh, invalidated previews and manual copy. No actual clipboard, messages or records touched. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

### Night colleague shortcuts, reconciled with 0acbfef1

Removed the round trip from an assignment back to itself, its highlight observer and styles, and the redundant private chat success line. Keep copy, available message actions, Done, retry and stale-night warnings. Local Chromium touch checks at 320 px dark and 390 px light exercised the menu module with fixture events, a simulated clipboard and a synthetic directory. Release consistency, product interaction, layout, performance budget and Night tests passed. Full built app and physical iPhone were not tested.

## Release 88.259, 15 December 2026

- Opening Share the app after a roster copy was started could leave two clipboard requests pending. In an isolated test, the earlier roster copy could finish after the public link copy. Apply the same one-copy guard in both directions. The app-link sheet gives its own wait and copied status, near its actions. It still copies only the public install link, and native sharing remains an explicit separate action. On browsers without native sharing, remove the duplicate copy-only button. Replace the repeated QR steps with one instruction. Keep the QR and all share controls inside the sheet at enlarged text on a 320px phone.
- Walk both actual Actions share routes and use the exact roster text and public URL as synthetic payloads. Complete each mock request separately, require a second tap after the prior request, preserve the date, and do not send or modify any data. Cover 320px dark and 440px light, enlarged text, keyboard and neighboring Share recovery. See [W3C Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.260, 15 December 2026

- Night → Changes → Assignments → Confirm night plan: on a five-nurse night with a theatre replacement and the same full-night Pager nurse, the changed-assignments comparison also repeated that nurse under both “Rostered” and “This night”. Omit the unchanged Pager row so the nurse can review the theatre change first. Keep real Pager changes (including a move from two nurses to one), the full plan, breaks and the guarded confirmation action unchanged.
- Compare an unchanged full-night Pager on a 320px dark phone with a changed Pager on a 440px light phone using larger text and the real Night/Changes/Breaks navigation. Check the names, shared date, enabled confirmation and full plan without making a write. Guard the two-to-one comparison deterministically.

## Release 88.261, 15 December 2026

- Night and Changes used different wording for the same confirmed five-nurse plan. Night now says “Plan confirmed” when the saved confirmation still matches the changed roster. An ordinary automatic plan remains “Plan ready”; later staffing edits still require review. Verification/freshness warnings and provisional staffing still take priority. No allocation, save or confirmation rule changed.
- Reproduce on a narrow dark phone and a wide light phone with larger text: start in Night, view a confirmed plan, check the same date and status in Changes, then return to Night and simulate a later staffing edit. No write expected. Also check keyboard focus following a colleague's cover save. Use Apple HIG Feedback's guidance on keeping system state clear.

## Release 88.262, 15 December 2026

- A five-nurse assignment draft closed without saving made Actions say “Standard plan ready” directly under “Review unsaved assignments”. Now the status explains “Draft on this device”; genuine staffing decisions and shortages retain priority. The return action restores the selected night's draft unchanged. No change to saved or shared allocations.
- Reproduce by editing a role, adding a draft note, closing Assignments, and opening Actions from Night. Verify the note remains on the original night and that cancelling editing clears draft status without a write. Exercise both enhanced and fallback Actions at 320px dark and 440px light with larger text.

## Release 88.263, 15 December 2026

- In Actions, a pending Pager decision or final confirmation used two successive lines to say the same thing. Use “Agree Pager parts”, “Set Pager times” or “Review and confirm plan” once on the button. Keep distinct draft, shortage, reconnection and save notices, and preserve the action targets.
- On a 320×420 dark emulated phone with enlarged text, check that losing connectivity still focuses the offline notice, its text is visible and not covered by the sticky header, and the Pager action stays reachable. Use the actual painted bounds/test point: this WebKit environment reported an empty IntersectionObserver result for the visible dialog notice. Check the light 440px fallback, view the new screenshots, and exercise seven-person Pager and five-person draft routes with fixtures. No real roster writes.
- Design checks: [NN/g #8: Aesthetic and Minimalist Design](https://www.nngroup.com/articles/ten-usability-heuristics/) for removing information that competes with the current task; [WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) for the visible focused notice in the scrolling sheet.

## Release 88.264, 15 December 2026

- A same-night staffing replacement could cause Breaks to require renewed confirmation without telling someone using a screen reader. Announce that change once through the existing polite status region on the selected Breaks night, without moving focus or adding another visible banner. Existing Pager and understaffing announcements take priority, and date/tab changes do not announce the previous night.
- Exercise the five-nurse confirmed-to-updated-to-confirmed journey in 320px dark and 440px light emulation, preserving the selected date, local focus, still-visible review and exact updated cover, with no writes. Adjacent Pager transitions stay intact. See [WCAG 4.1.3: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

## Release 88.265, 15 December 2026

- In mobile WebKit, changing appearance with Reduce Motion could briefly leave dark-mode text on the old light page background. The blanket tiny transition duration inadvertently created colour transitions on the page root. Use zero transition duration for the existing Reduce Motion rule, so the canvas and text change together. Keep the existing animation handling and leave normal-motion settings unchanged.
- Verify actual Appearance buttons with reduced motion: dark, light and dark again, including the first style update. Check short Breaks and Changes, screenshots in Chromium and WebKit, and contrast between the text and its canvas. See [WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

## Release 88.266, 15 December 2026

- Changes → Add overtime: at 320px with enlarged text and a 225px simulated visible area, opening the keyboard after a rostered name appeared clipped the two-line warning below the focused input. Preserve the title, selected night and Close while revealing the existing warning after viewport resize. Keep the same duplicate block, draft, field focus and no-write behaviour. Correct an old browser assertion that expected a separate error on pressing Enter even when the name had already been rejected inline.
- Test against [Apple accessibility guidance](https://developer.apple.com/design/human-interface-guidelines/accessibility) and [WCAG reflow](https://www.w3.org/TR/WCAG22/#reflow): dark 320px and light 440px phone layouts, simulated keyboard (not real iOS), screenshot, real hit targets and selected date. Exercise the same warning and focus when correcting a name; rotate through adjacent Night, Changes, Breaks and staffing forms with synthetic state. No new conditions for staffing or saved records.

## Release 88.267, 15 December 2026

- Changes → Add overtime in landscape: at 852×393, the form began at y=253px while the shortened visual viewport ended at y=200px, leaving even Close behind the keyboard. Use the same visual viewport placement already used on narrow phones when a staffing keyboard is open. In a wide landscape layout, keep the short title and date on one row when they fit. This does not change ordinary dock, desktop, portrait or Assignments modes.
- Use actual Changes and staffing controls, a short synthetic visual viewport, installed side insets, enlarged type and light/dark landscape at 852×393 and 956×440. Check the original date, real hit points for Close, name and warning, and typing/focus as the keyboard moves away. Confirm no writes. Revisit portrait staffing and Changes validation, keyboard recovery and the dock. See [WCAG Orientation](https://www.w3.org/TR/WCAG22/#orientation) and [Focus Not Obscured](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum); physical iPhone remains unverified.
- The adjacent short-sheet and read-only recovery fixtures now activate the staffing button only after it carries the fixture's selected date. An immediate synthetic date assignment can leave the asynchronous form rendering the previous fixture for a frame; the app already blocks writes and shows the old-date draft warning in that case. No product date guards changed.

## Release 88.268, 15 December 2026

- Night → nurse count in Full view: the automatic scroll hid the bottom dock, leaving Changes or Breaks unreachable until another swipe or keystroke. At 320×420 with enlarged text and installed insets, the heading also started partly under the compact header. Use the existing dated focus reveal used by the same shortcut in Focus view. Retain the selected night, team assignments disclosure, destinations and ordinary scroll hiding.
- Try the actual shortcut by keyboard (320px dark) and touch (440px light), including a real hit point on the heading and Changes tab before following the latter to the same date. Recheck the existing Focus/Full transitions, leaving Focus unchanged; align an old expectation with the previously shipped Focus nurse-count shortcut. No records written. [WCAG Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and Apple tab bar guidance inform the checks. Emulated phone browsers only.

## Release 88.269, 15 December 2026

- Changes → Assignments: while keyboard focus is on Confirm plan, a colleague confirming the same night could hide the button and drop focus from the sheet contents. Extend the existing confirmation handoff to controls in the review card, including Confirm plan. When a focused control disappears, the visible receipt gets focus and the next Tab reaches View breaks for the same night. Moving to Close beforehand must leave focus there.
- Night → Pager times: closing after starting a manual draft while a staffing Undo is displayed could bring back only the lower caption of the launcher, with “Pager times” concealed by the compact header on short dark screens. Let the guided return position the title instead of re-centring the whole button in the dock's keyboard fallback. Recheck briefly after browser scroll restoration, but stop when the nurse starts a new interaction. Preserve Undo and the selected date.
- Recheck against [WCAG focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and preserve the existing [live status](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Use phone Chromium and WebKit, 320px dark to 440px light, larger type, keyboard and touch, and synthetic staffing. No live writes or physical iPhone test.

## Release 88.270, 15 December 2026

- Changes → Assignments: at 390px dark with enlarged type, the full-night Labour Ward / Pager break detail wrapped to five lines beside unused space. Use the full sheet width for the current plan in that range and retain the compact side-by-side layout on wider/default-size displays. The collapsed Edit assignments control no longer sits inside a second bordered panel (16px inset down to 1px); its open editor and safety guidance are unchanged.
- Verify [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) at 320px and 390px dark with enlarged type and 440px light, using a realistic five-person replacement and a confirmed night. Retain the nurse, times and break guidance, at least 44px for Edit assignments, and same-night View breaks. Exercise opening and cancelling the editor without writes and check adjacent cover, confirmation and seven-person Pager flows in Chromium/WebKit. Emulation, not a physical iPhone test.

## Release 88.271, 15 December 2026

- Night → Actions → Add absence/Add overtime on a slow first load: choosing a different date in Changes reopened Actions over the screen and took the nurse away from their chosen date control. Explicit selection via the arrows, date picker or current/next shortcut now cancels the unfinished shortcut and clears its progress. The nurse can use either staffing row on the newly selected night without dismissing another modal. Automatic 07:00 rollover still asks for review before opening anything; open drafts and write/date guards are unchanged.
- Verify [NN/g user control and freedom](https://www.nngroup.com/articles/ten-usability-heuristics/) in phone Chromium/WebKit, 320px dark to 440px light, via keyboard and touch. Delay the real staffing module, change the selected date, allow the module to arrive, open the dated form deliberately and then switch to Breaks. Compare 07:00 rollover, staying/leaving Changes during a slow load, original-date draft protection, and zero production writes.

## Release 88.272, 15 December 2026

- Night, Changes and Breaks: after saving a staffing removal on an earlier date, Return to current night used to replace the dated Undo with the generic date confirmation. Keep the existing actionable, dated receipt and expiry timer in place when using the date shortcut; move and focus the selected date as usual. Preserve the normal date confirmation if there is no visible dated Undo.
- Against [NN/g user control and freedom](https://www.nngroup.com/articles/ten-usability-heuristics/), remove a synthetic absence in Changes, use the three real date shortcuts, verify the very same Undo and date are present, then undo and assert the guarded write targets only the original night while the UI stays on the newly selected night. Use 320px dark to 440px light, keyboard and touch, Chromium/WebKit. No live writes.

## Release 88.273, 16 December 2026

- Night, Changes and Breaks: the dated staffing Undo could cover a focused Refresh roster button and the failure message. Reveal the row above the existing Undo notice. On a very short screen keep the retry button reachable first and retain its accessible failure description; do not dismiss or reset Undo.
- Verify [WCAG focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) in portrait and landscape with larger type. Remove a synthetic absence in Changes, simulate a saved read-only roster and a failed refresh, then retry with a real touch hit point. Retain the selected night, the same Undo and expiry, and one mocked removal only. Check adjacent Night, Changes, Breaks, and cached launch. Phone emulation, not physical iPhone or VoiceOver.

## Release 88.274, 16 December 2026

- At 320px with enlarged type, the compact date used almost all the scroll header and turned Changes into “Cha…”. The title was allocated 44px for roughly 70px of text in Chromium. Narrow dated headers remove extra inner padding and retain a 10px minimum gutter outside either safe area, without reducing text size, changing height, or dropping the selected date and year.
- Verify [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) by scrolling Night, Changes and Breaks past their actual date controls at 320px, in installed-style portrait and landscape, and on a wider light phone. Check that the real text bounds fit, including a wider September date, the same dates are linked across tabs, and the duplicate compact heading is still hidden from assistive technology. Phone Chromium/WebKit emulation only.

## Release 88.275, 16 December 2026

- Resuming just after 07:00 in automatic mode used to replace a staffing removal's dated Undo with the next-night notice. Keep the original Undo, original date and expiry alive while the selected date moves forward normally. Keep the usual rollover notice when no dated Undo is visible.
- Exercise [user control and recovery](https://www.nngroup.com/articles/ten-usability-heuristics/) through a synthetic absence removal in Changes, an installed-style resume across 07:00 on Night, Changes or Breaks, and real keyboard/touch Undo. Check the original Undo and timer are unchanged, only the previous night's absence is restored, and the next night stays open. Check neighbouring manual/automatic transitions, reconnect and failed staffing reads in phone Chromium/WebKit. No live writes or physical iPhone test.

## Release 88.276, 16 December 2026

- Night: after removing a staffing entry in Changes and tapping Night, a waiting app update and the dated Undo could occupy the same space. The notice underneath was still keyboard-focusable but some buttons received taps on the wrong notice. When both are present, place them in one stack above the dock, with Undo below the update, distinct hit areas and room for the update's controls at larger text. One notice alone keeps the existing position. Tapping Later from either update surface still defers the update, but no longer replaces the staffing Undo with a generic toast. This does not change automatic installation, the Undo deadline, or required-update safeguards.
- Verified against [WCAG focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) using phone Chromium/WebKit, short 320px dark portrait, 440px light, and 956px safe-area landscape. Exercise the real staffing removal, dock, update details, Close, Later and Undo across optional and required updates. Check hit points, fixed safe space, original Undo/date/timer, correct guarded restore, and no worker activation or real records. Physical iPhone not tested.

## Release 88.277, 16 December 2026

- A signed-in, read-only view receiving an account-edit restriction showed “Important update required” above a permission message. The banner now distinguishes account access, temporary maintenance and a required update. The clearer, shorter account notice also describes why Save is disabled in an open Changes draft. The write guard, sign-in rules, required-update flow and selected date are unchanged.
- Verify [error identification and recovery](https://www.nngroup.com/articles/ten-usability-heuristics/) with isolated compatibility responses at 320px dark and 440px light, enlarged text in phone Chromium/WebKit. Start a real Changes overtime draft, vary the mocked restriction, check the accessible explanation, disabled Save, same date, intact draft/focus and zero writes, then visit Night and Breaks to compare real maintenance and required-update notices. No live permissions or records touched.

## Release 88.278, 16 December 2026

- A persistent permission or maintenance notice floated over roster controls, including the keyboard-focused Return to current night shortcut on short phones. Place the same notice in the scrolling roster content instead of over buttons, and keep focused date shortcuts above the fixed dock without hiding it during the keyboard scroll. Keep existing access reasons, live announcement, write guards and separate required-update workflow.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) in phone Chromium/WebKit at enlarged text and short viewports: open a historical Night, verify real hit points and tap Return to current night under an account restriction or maintenance, then use Changes and Breaks on that date. Keep the roster read-only, save no records, and retain notice content. Browser emulation only.

## Release 88.279, 16 December 2026

- Night and Breaks: on a selected upcoming night with three nurses working and several absences, Review staffing scrolled to Absences when overtime cover was the next action. At 320×340 with larger type, Add overtime started more than 160px below the visible content. The shortage shortcut now brings the existing Add overtime row into focus and view, without opening a draft or changing the date. The absence list stays in place. If the date changes during navigation, the shortcut stops at the new date.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) and [recognition over recall](https://www.nngroup.com/articles/ten-usability-heuristics/) through Night and Breaks in narrow dark portrait, larger light touch and safe-area landscape. Check hit points, selected date and dock, opening and cancelling the dated overtime form, and nearby date/confirmation paths in phone Chromium/WebKit. Synthetic staffing only; no real records, staffing rules, or physical-device assumptions.

## Release 88.280, 16 December 2026

- Changes → Activity: before its first successful read, loading, reconnecting and failure used a success tick. Their text was also outside the existing live status element, which remained blank until history records existed. Keep one polite status for both first load and refreshes, use a clock while checking and an information symbol when a read cannot be confirmed, and only say no changes after a successful read. Existing dated history, earlier rows, Retry activity and focus behaviour are unchanged.
- Verify [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) through Changes on a selected night with a failed first read, delayed Retry, and a confirmed empty result. Check visible wording/icon, one non-duplicated atomic status, same date, no repeat while pending, no writes, and the original retry focus behaviour. Compare reconnecting, earlier rows, and dated Undo in Chromium/WebKit at enlarged text; this does not verify physical VoiceOver.

## Release 88.281, 16 December 2026

- Changes → Activity: tabbing to Retry activity after a failed first read could leave the focused button below the dock, including while a staffing Undo was visible. Use the existing dated focus reveal above the compact header's lower edge, Undo and dock. The same Undo and deadline remain intact; retry the same date once and return to the Activity heading after verification. No change to touch routing, history requests or staffing actions.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) with the real Changes entry and sequential Tab at larger text: 320px dark portrait and short safe-area landscape with Undo, plus 375px and 440px light with and without Undo. Use actual hit points, check retry reachability and date, and compare the prior Activity and overtime shortcuts in Chromium/WebKit. Synthetic data only.

## Release 88.282, 16 December 2026

- Changes: on an upcoming night, adding overtime and waiting for the saved roster could leave keyboard focus on Add overtime below the viewport after the dated Undo appeared. Keep the existing focused staffing row in view above the receipt and fixed dock after closing a successful new-entry form and when the receipt is verified. Don't pull the nurse back if they choose another date, move focus, or start scrolling. The receipt and guarded read/write flow are unchanged.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) with the actual Changes staffing form, delayed saved read, dated Undo, and hand-off to Breaks at narrow and landscape phone sizes in Chromium/WebKit. The accepted action writes once to the original night only; no live writes. Keep the keyboard name-match test tied to visible text and the simulated keyboard boundary, rather than a fixed inner-scroller height.

## Release 88.283, 16 December 2026

- Changes: a failed save and reconnect notice each said the entry was still there. Keep the reassurance in the save error and leave just the reconnect status until the error clears. Ordinary reconnecting drafts still get the original reassurance, but an empty form now reports only the connection state so it does not push the Save row out of view. Remove the decorative handle from absence and overtime forms; it had no drag action and used 10px on a 320×420 phone layout. Tighten only the gaps on the shortest portrait sheets so Save absence fits without reducing text or tap targets. Keep the dated title, Close control, draft, retry and write guards.
- Verify [minimal, useful feedback](https://www.nngroup.com/articles/ten-usability-heuristics/) through both actual staffing forms. In dark short portrait, light and safe-area landscape, compare first reconnect, a failed save, and editing again. Verify one reassurance, same selected date, reachable Close, the draft and no extra mocked save. Check real sizing and neighbouring keyboard, offline and delayed-read flows in Chromium/WebKit, not a physical iPhone.

## Release 88.284, 16 December 2026

- Breaks: on a six-nurse night, a verified reversal of the two Pager parts updated the visible plan without an announcement. Use the same polite status as a revised seven-nurse order and name the first updated part from the saved plan. Don't announce it on an inactive tab or a different night.
- Verify [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) through the real Breaks tab with a synthetic saved order, then a later same-night confirmed reversal. Check the revised coverage text, active-only announcement and no repeated announcement for identical data. Keep selected date, focus and write rules unchanged. Browser emulation is not a native VoiceOver test.

## Release 88.285, 16 December 2026

- Night → personal Breaks: if the automatic date advances at 07:00 during the shortcut, the old target is correctly rejected but keyboard focus was left at the browser body. Focus and reveal the new selected date instead of the wrong personal break. Keep the rollover notice, any dated staffing Undo, and the same-night shortcut; don't override a nurse who focuses another control.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) through the actual shortcut at the simulated Malta rollover. Check the focused date and hit area, dock, unchanged old-night Undo, normal personal-break entry, touch and user-moved focus in Chromium/WebKit. No writes or physical-device assumptions.

## Release 88.286, 16 December 2026

- Night and Breaks → two-nurse Pager setup: centring the question at 320×410 put part of its date and heading behind a staffing Undo. Reveal the existing question above the dock and Undo as the compact header appears. Night no longer moves focus away from a control the nurse already selected, and if the automatic date changed, the focus goes to the new date instead of the old Pager choice. The same saved staffing, Undo deadline, choice and write guards are unchanged.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) through real Night and Breaks shortcuts with six-person synthetic staffing, a dated Undo, deliberate focus movement, simulated 07:00 rollover, and touch on a larger phone. Check that the question fits, old Undo stays actionable, and no record is sent in Chromium/WebKit. No physical iPhone test.

## Release 88.287, 16 December 2026

- In the two-nurse Pager choice, Tab and arrow keys could focus a radio button while all or part of the nurse’s name was obscured behind a staffing Undo or the compact header. Reveal the entire focused option for keyboard navigation; keep the native radio interaction, dated Undo, and touch-to-Save behaviour.
- Check the label’s bounds and unobstructed hit area during Tab, arrow navigation and Shift+Tab on short dark and larger light synthetic phone views. Verify the selected nurse, Save and original dated Undo stay available without sending a record. No change to Pager decisions or staffing rules.
- Fix the existing keyboard-outline test’s dependence on the real time of day: pin its synthetic clock after Malta handover so the expected next-night shortcut is consistent.

## Updates prototype on 88.287 (2da9864)

The fifth destination now opens the selected night's existing activity. Changes retains a disclosure backed by the same dated list. Updates restores its prior disclosure state on exit. Chat and its unread count remain in the Updates header. The feed only covers events the history already records. No new read receipts, notifications, break events, database operations or staffing rules were added.

Local validation used synthetic staff and an isolated Chromium harness loading the HTML, CSS, navigation, history renderer and extracted routing and date functions. At 320 and 390 CSS pixels in dark mode and 375 in light mode, checked newest-first rows, previous and next dates, empty history, dated retry dispatch, keyboard Chat entry, explicit Chat opening only and disclosure restoration. The narrow run used enlarged root text. The harness supplied synthetic state, simulated safe areas, a reduced-motion substitute and partial utility styles. It did not load a signed-in session. Release verification, syntax checks and 13 targeted local suites passed.

Before release reconcile with latest main, run the full build and browser suite including the new integration test, and verify on an installed iPhone with VoiceOver, swipes, safe areas, larger text, offline recovery and unread messages. Dependency installation was unavailable for this local run. No production or backend access.

## Release 88.289, 16 December 2026

- Updates → Chat opens an inbox with both the team conversation and direct messages. Its accessible name now starts with the visible label, and the unread count still covers both. Team Chat is a single shared conversation; the row, thread and guide previously implied the selected or current roster set its audience. Explain that it is shared across shifts, and keep the selected night and its count as separate roster context. No permission, staffing, message delivery or database change.
- Verify [descriptive labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) and [label in name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) in synthetic phone keyboard and touch flows. Reach Updates and Chat, open the team conversation, keep direct messages distinct, and change the selected night without changing the audience wording or sending a message. Recheck unread counts, fallback and the guide.
- The full guide assertion now expects its existing Night heading; it still checks lesson count, progress and keyboard focus.

## Release 88.290, 16 December 2026

- Changes on a short phone: an enlarged Pager Save button physically fit between the compact header and a staffing Undo, but fixed extra padding kept part of its tap area behind the receipt. Reduce that padding only when space is tight. Give dated staffing Undo a solid surface so underlying buttons and text do not show through. Keep its exact date, name, timer and action.
- Reproduce at 320×420 with an installed safe area, a six-person fictional roster and a dated long-name Undo. Recheck actual choice touch and keyboard Tab, longer landscape/portrait date and staffing flows, Undo hit areas, the 44px target and [text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Preserve all staffing and Pager rules; fixture-only writes.
- The wide no-scroll test now reserves the actual rendered preview height instead of a fixed 48px; it still asserts no scroll when Save already fits.

## Release 88.291, 16 December 2026

- Updates shares Activity with Changes, but the keyboard Retry activity reveal assumed it was always opened in Changes. In Updates, the focused Retry button could therefore be covered by a staffing Undo. Reveal the button for the active view and selected night, without replacing Undo or moving the user elsewhere.
- Follow actual dock → Updates → failed Activity read → Tab → Retry using synthetic data on narrow dark and larger light phones and landscape. Verify the full focused control is above Undo and the dock, retry requests that night once, focus returns to its summary, the same dated Undo and timer stay in place, and no records are written. Retain the adjacent Changes checks and a no-Undo case. See [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## Release 88.292, 16 December 2026

- Updates and Changes → earlier Activity: keyboard focus could land on Retry earlier changes behind a staffing Undo, and a successful page append could move the same focused control out of view. Reveal that control when focused and after a page settles only if the nurse is still there; a deliberate scroll, input or focus move takes precedence. Preserve the same cursor, dated Undo, previously loaded rows and selection.
- Verify [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) through failed earlier-page reads, real Retry and successful append in synthetic phone dark/light and landscape. Check hit areas, loading duplicate guard, unchanged original Undo, no mutation and intentional scroll/focus. Browser emulation only.
- The delayed focus recheck also stops on new input; a dedicated test distinguishes app scroll calls from browser-native re-anchoring.

## Release 88.293, 16 December 2026

- Night → Night activity now hands keyboard focus to the selected date if the automatic night changes during the shortcut, instead of leaving focus at the browser body. It does not mark the previous night's update as read or move focus away from a control the nurse already selected. The normal same-night shortcut still opens and acknowledges that night's activity.
- Exercise the actual shortcut in dark/light phone emulation through a simulated Malta 07:00 rollover, the same date, and deliberate focus movement, checking [focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), and the unchanged dated staffing Undo. No live writes.

## Release 88.294, 16 December 2026

- Updates uses the same native date input as Changes. It was still announced as managing staffing changes, although that tab only shows activity. Name the control for viewing activity in Updates and restore the usual wording in Changes. Preserve one date control, the selected night, previous/next actions, and Chat access.
- Verify [descriptive labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html) on the real Updates dock path with synthetic enlarged dark/light phone layouts, use previous night, compare the dated history, visit Chat and Changes, and return to Updates. No staffing policy, layout or database changes.

## Release 88.295, 16 December 2026

- Updates → Chat → team or private thread: at 320px with larger text the empty composer hints needed 230px and 216px respectively, but the field allowed 211px. The team hint was clipped as it wrapped. Use the same short one-line hint in the enhanced and fallback UI, leaving the full contextual field names, safety notice, drafts and button semantics intact.
- Follow actual inbox and team/private routes in enlarged synthetic dark and light phone layouts. Check the measured available hint width, contextual accessible names, 2,000-character limit, drafts, counter and send target without sending. Use the [Apple text fields guidance](https://developer.apple.com/design/human-interface-guidelines/text-fields) and [W3C resize text guidance](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) as criteria, not device/compliance claims.

## Release 88.296, 16 December 2026

- Changes exposed a screen-reader-only connection label in the header as well as the visible live Staffing status. The accessibility tree showed the same warning twice. Remove the obsolete header copy and retain the visible [status region](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22.html) for the detailed message and live feedback.
- Exercise stale, refreshing, saved read-only, offline, reconnected and live states in phone engines, checking that the warning is still visible and appears once in the accessibility tree. Align the adjacent three-nurse review test to the shipped shortcut: focus goes directly to Add overtime on the same night, not the Staffing container. No production data or staffing logic involved.

## Release 88.297, 16 December 2026

- At 320×420px with enlarged text, the reconnecting absence sheet extended its Save button below the form's visible edge. The compact grid already has its own gaps, so remove inherited vertical margins from its labels and Save action only in the short, narrow absence sheet. Keep normal input and button heights, date, feedback, and scrolling.
- Verify Save visibility and hit testing, native controls, and return focus. Exercise mocked save failure and retry at the same size, compare overtime and larger sizes, and keep production writes blocked.

## Release 88.298, 16 December 2026

- An installed roster notification correctly opened the linked night from Breaks or Changes, but focus in the hidden tab fell back to the page body. Map that lost focus to the selected date, keeping an existing visible focus or open dialog where it is. Use the same exact-date check; don't refocus cold launch links or unavailable nights. This follows [logical focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) after a user-initiated route.
- Mock the installed service worker message, push settings and shared read in resized dark/large-text and light phone layouts. Verify that focus and selected night match, visible focus stays in place, cold/unavailable routes are unchanged, and no notification or staffing write is sent.

## Release 88.299, 16 December 2026

- The [service worker can see uncontrolled same-origin windows](https://www.w3.org/TR/2026/CRD-service-workers-20260312/#clients-matchall). On GitHub Pages this includes sibling applications. With only a visible Shiftly tab, the Night Roster worker sent it the event and skipped the system notification. Clicking an alert could also navigate that sibling away. Scope both paths to Night Roster's origin and path before checking visibility or navigating, while retaining same-app uncontrolled windows for startup.
- Execute the built worker's handlers with synthetic sibling, lookalike-path, hidden and visible roster windows. Verify native alert fallback, existing/new roster window, same-app in-app update, and ordinary Chat routing. Retest the app's linked-night opening separately in mobile Chromium/WebKit. No notification was sent to a person and no production records, permissions or backend settings changed.

## Release 88.300, 16 December 2026

- A notification tap reloaded any existing roster window before delivering its in-app route. The existing warm message also moved to Night while an overtime dialog was still open, hiding the draft and leaving an invisible modal. Prefer a bounded [message-port handoff](https://www.w3.org/TR/2025/CRD-service-workers-20250306/#client-postmessage) to a ready, same-app window. The existing URL route remains the fallback if the window is cold, busy, older or unavailable. A roster alert stays in memory while a dialog is open, then opens the linked night after dismissal in the same authorised session. No form is submitted or closed by the alert.
- Test the built worker with acknowledged, declined, expired/no-answer and no-window clients. In installed phone fixtures, inspect an open overtime draft before and after the message, include waiting while a save can finish, and confirm the alert does not survive account loss. Check the linked date and focus, cold routes, and no notification or staffing writes to production.

## Release 88.301, 16 December 2026

- At 320×550px with enlarged text, the open theatre-cover action in Night was 205px tall in Chromium and 176px in WebKit. It repeated the instruction and a lengthy description of where it leads. Use a short action-led label following [Apple’s button guidance](https://developer.apple.com/design/human-interface-guidelines/buttons), keep the exact Part and theatre position, and retain the Assignments destination in the accessible name. The generic no-task entry keeps its explanatory line.
- Measure the action on the first screen above the dock, prove it is hittable and at least 44px tall, keep Focus mode and the generic fallback intact, navigate into the same selected night's Assignments, and verify no staffing write. Test narrow dark and larger light emulated phones with larger text.

## Release 88.302, 16 December 2026

- In Breaks, ordinary Labour Ward / Pager notes repeated a generic “Coverage note” label. At 320px the useless left column cost 72px plus the column gap even though the actual guidance was short prose. Let ordinary notes use the full row and [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) at larger text. Keep the words and structured Pager part/turn labels, names and times intact.
- Test narrow dark and larger light emulated phones with the six-nurse Pager decision pending, plus agreed parts and saved seven-nurse turns. Confirm the full-width guidance is unchanged, there is no horizontal clipping, and the same dated Agree Pager parts route remains available in live, paused and concurrently changed fixtures.

## Release 88.303, 16 December 2026

- Night’s small “1 role to assign” warning measured 4.28:1 in light mode in both phone browser engines. Use the existing contrast-checked warning text colour for this chip while preserving its background, text and non-colour symbol. This addresses the measured label against the [4.5:1 minimum for small text](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), not an overall conformance claim.
- Compose the actual flat backgrounds and text colours in both themes on the synthetic dated coverage case; assert the ratio, maintain the exact role count and selected date and check keyboard/phone routing next door. No change to clinical data or rule logic.

## Release 88.304, 16 December 2026

- Breaks said “Complete the remaining staffing allocation” even when Night knew the exact theatre slot that needed a nurse. Reuse the already-calculated next task in pending six- and seven-person plans, and name the existing destination “Review assignments”, following [the purpose of a button label](https://developer.apple.com/design/human-interface-guidelines/buttons). The plan stays visibly pending; no staffing calculation, role, time, permissions, or save behavior changes. Four-/five-person, shortage and Pager-order cases retain their existing explanations.
- Check dark narrow and larger light phone paths with enlarged text. Verify the precise unfilled role, a 44px-or-larger button, the same night's assignment picker and no writes. Rerun shortage and six-person Pager agreement next door.

## Release 88.305, 16 December 2026

- Night’s upcoming clock-change preview could open its guide after the nurse had already stepped to another date, because the delayed opening checked only the requested guide, not the selected night. Verify that the chosen context still matches before opening. For a manually opened upcoming guide, preserve the origin night until the dialog opens; for an automatic guide, require the affected night to be current. This prevents a stale context without changing times, break rules or staffing data.
- Exercise synthetic March forward and October rollback shifts on small dark and larger light phones. Open and dismiss the upcoming guide, switch away within the animation delay, then open the correct live Breaks guide and verify the selected date and displayed handover. Block all production writes and system notifications. Keep the compatibility asset within its existing budget.

## Release 88.306, 16 December 2026

- A clock-change notice or the redundant confirmation after dismissing its guide replaced the active dated staffing Undo. Use the existing preserve-Undo behavior for the passive notice and remove the extra dismissal toast. Preserve the existing Undo action, scope, timer, replay guide and clinical timing.
- In synthetic spring and autumn fixtures, remove an absence, open and close the dated Breaks guide or raise the passive notice, then verify the exact same receipt and Undo timer are still present. Undo restores only the originally selected date. Mock writes, notifications and clock behavior; no production data is touched.

## Release 88.307, 16 December 2026

- Leaving the App Guide or completing a feature tip produced a generic toast that displaced a dated staffing Undo. Remove the redundant main guide-dismissal message, and preserve the original Undo if a feature-completion message would cover it. The original timer, selected night, access checks and guide preferences are unchanged.
- Replay the guide and the Account & Personalise tip via Settings after a synthetic absence removal. Check that the exact original receipt and timer survive, and restore only the original date. Test phone Chromium/WebKit, retaining the clock-change and app guide routes. Production writes and notifications are mocked.

- Fixed an offline reliability issue in the same release: [CacheStorage is shared per origin](https://www.w3.org/TR/2026/CRD-service-workers-20261211/#caches), so activating the roster worker previously deleted sibling caches such as Shiftly's. Remove only stale versioned Night Roster cache names, leaving every other named cache alone. Test real worker activation in isolated Chromium/WebKit contexts with older roster, sibling and lookalike names; confirm the latest roster cache replaces only its own old entry and sibling cache contents are still readable with the context offline. Existing offline release-history behavior remains covered. No other app or production settings changed.

### Changes: staffing actions before recorded changes (88.308)

- The two actions now sit together above either list. On phones with room they are side by side; narrow screens and enlarged text can stack them. The staffing totals remain above the buttons rather than repeating on each button, and are still available in each button’s accessible description. Empty records no longer add a heading. Both buttons keep the existing date, form, validation and editing flow.
- Test fixture: a night with two absences and two replacements in mobile Chromium and WebKit. Verifies reading/tab order, tap size, both dated sheets, focus return and zero writes. Design references: Apple Human Interface Guidelines, Buttons; WCAG 2.2, Reflow.

### Night: staffing shortages stay visible in Focus (88.309)

- Focus hid the regular staffing panel and with it the existing Review staffing action on the tested three-person night. Show one explicit provisional staffing notice and that same dated route in Focus rather than repeating the generic Cover required recommendation. The existing threshold, normal Night layout, draft protections, clinical logic and writes are unchanged.
- Verify on narrow dark and larger light phones with single visible action, both touch and keyboard, exact-night focus, recovery back to normal staffing (including returning keyboard focus only if the shortcut had focus), and zero writes.

### Night: open the pending cover decision (88.310)

- On a six-person night with two vacancies and unassigned overtime, a placeholder in the personal Colleague button led to the team list rather than the open role. The personal card uses its existing pending role state to offer Review cover, opening the same night's guarded Assignments. A named colleague still opens the matching role; an uncovered shortage is not rerouted into Assignments.
- Baseline: both mobile engines on 320px dark Focus and 440px light full view stayed on Night after activating the placeholder. The new flow goes to Assignments in one tap, including keyboard use, selected-night preservation and no roster writes.
- References: [Apple HIG: Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) and [WCAG 2.2: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html). Button copy names the actual action; the existing notes and rights are unchanged.

### Night Focus: review a changed plan (88.311)

- If a colleague replaces previously confirmed theatre cover, Focus can hide the existing confirmation shortcut while the updated roster is visible. Show the same plan-review action in Focus without showing the full staffing section. Retain the offline/stale review label, guarded same-date route and explicit confirmation in Assignments.
- Regression is visible in a five-nurse synthetic night with a same-night replacement after publication. Check initial confirmed state, changed roster review on the same date, no writes by opening, and focus recovery when another session confirms it. Adjacent shortages and Breaks review are covered. Apply [Apple HIG: Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) and [WCAG 2.2: Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

### Night: keep team times separate when off duty (88.312)

- A recorded absence still displayed the full duty timeline in the personal card, directly under Not working for this night. Keep leave status clear, but move the same team timeline behind a clearly labelled, keyboard-accessible disclosure. Preserve the on-duty timeline, DST cues and handover guidance.
- Review narrow dark and typical light phone layouts, the original date, touch and keyboard use, returning to an on-duty roster, and a synthetic clock-change shift. No changes to roster data, assignment calculations or timings. See [Apple HIG: Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls) and [WCAG 2.2: Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html).

### Night Focus: keep keyboard context at rollover (88.313)

- At 07:00 Malta, automatic following correctly selected the new shift but an active Focus review action could disappear and drop keyboard focus to the page. A different shift now gets a distinct dated review button. If the old action actually held focus and disappears, put focus on the new roster date rather than letting Enter act on a different shift or returning to the top of the page.
- Keep manual date selection, focus the nurse moved elsewhere, same-night focus recovery, draft protections, timing and date guards. Verify with a synthetic Malta clock across 07:00 in both phone engines and with a pending review on either or both nights. See [WCAG 2.2: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html).

### Changes and Updates: keep the selected Activity date clear (88.314)

- When the automatic morning date change removed an active Activity retry, keyboard focus dropped to the page. Return focus to the new selected date only if the previous night’s focused Activity control disappeared. Already-moved focus, same-night retries, the roster date, cached results and write protections are unchanged.
- Verify using the Malta clock across 07:00, both with a failed read and with a reply still in flight, plus a user who moved focus, shared Updates, and old results arriving after the date change. See [WCAG 2.2: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

### 88.315 · Night staffing at a glance

- Friction: after a replacement restores the same headcount, Night displayed both “5 present” and “= 5 working” in the same compact block. At 320 px with enlarged text, the visible equation competed with the plan state.
- Keep the result once in the existing prominent count and show the actual staffing inputs as a shorter separate line. The same canonical equation stays in the Night live region and visibly in Changes, including replacement cover when applicable. No headcount, dates, confirmation, staffing rules or writes changed.
- Criteria: [NN/g minimalist design and status visibility](https://www.nngroup.com/articles/ten-usability-heuristics/) and [WCAG reflow](https://www.w3.org/TR/WCAG22/#reflow). Before/after paired Chromium/WebKit screenshots on narrow and typical widths in light and dark plus dark landscape, with enlarged text and reduced motion. Check the same-net cover case, same-date Changes, contextual phase feedback and zero fixture writes.

### 88.316 · Staffing record actions

- Friction: the names and details in Changes looked like one list row, but taps only worked on the 44px overflow button. Tapping the name did nothing in a synthetic absence or overtime record.
- Each row is now one full-width, named native button with the existing overflow cue and status/reason as its accessible description. The exact record and date still drive the existing options dialog. Edit, remove, stale-record guards, Cancel, keyboard focus return and signed-in checks retain their original scope; a row tap does not write.
- Criteria: [Apple accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) and [WCAG target size and reflow](https://www.w3.org/TR/WCAG22/#target-size-minimum). Before/after phone Chromium/WebKit coverage for narrow/enlarged and typical dark/light and dark landscape. Exercise left-edge name taps, keyboard open and Escape, correct dated record, compound surnames and existing edit/removal recovery.

### 88.317 · Four-control dock

- Andre confirmed removing Updates from the dock. The dock has three actual destinations and one Actions launcher: Night, Changes, Actions and Breaks. Activities stay in one place under Changes; Night opens and focuses that same date’s Activity directly. If 07:00 rolls over during a tap, do not acknowledge a different night.
- Actions opens the existing Chat inbox; keep its private-message shortcut, unread counts and read rules. Chat is not an active dock tab. Intentional roster/Chat notifications, staffing functionality and backend access are unchanged.
- Verify narrow/typical phones, dark/light, landscape, safe area and reduced motion; confirm the options fit without clipping and the Actions dialog never becomes a selected page. Cover both React navigation and static fallback, dated Activity from Night, recent versus historical saved changes, equivalent Chat audience and awaiting-result isolation.

### 88.318 · Centre the + without a filler tab

- Andre requested the + at the centre after Updates was removed. Four equal columns put it 1/8 of the width to the right of centre. Keep the two left-hand destinations, centre Actions and give the right-hand space to Breaks. Use symmetrical safe padding, including when landscape has different side insets.
- Check the centre of the actual + against the dock centre (within one CSS pixel), labels inside their hit areas and at least 44 CSS pixel dimensions. Night/Changes/Breaks navigation, selected highlights, Actions, Chat, same-night Activity and touch gestures remain; no new tab or clinical/backend changes.

### 88.319 · Separate the centred action from the tabs

- Andre reported an awkward gap after centring + in an even-numbered row. Keep the requested four controls, and don’t add a filler tab: Night, Changes and Breaks sit on an even line, with Actions centred in its own short tier. That tier is transparent and non-interactive outside the launcher, and the same dock safe-area budget keeps lower content and receipts clear of both levels.
- Check actual centres at narrow and typical widths in dark/light and in landscape with uneven side insets, minimum 44px targets, fallback without enhancement, swipe between actual pages and not across the extra tier, and same-date Night Activity and Chat under Actions. No staffing policy, backend, notifications or data changes.

### 88.320 · Restore a single-line dock

- Andre explicitly rejected the raised launcher and asked that it stay in the same row. The existing read-only Roster overview supplies the second right-hand destination, so all five controls fit one evenly spaced line and the + is precisely centred. No Updates tab or duplicate history is restored; Chat is still under Actions.
- Roster reuses the existing overview opener and retains the selected date and Focus preference. Test restored row height, equal centre gaps, native labels, at least 44px targets, landscape/asymmetrical safe padding, static fallback, direct Roster entry and same-date Night Activity and Chat. No roster or backend mutations.

### 88.321 · Make the unsaved seven-nurse review shorter

- In Changes, the proposed team review showed a second block with three Pager times and a setup heading before it was possible to use them. The 320px dark review required more scrolling before reaching Save assignments. Keep the proposed names and a short note explaining what happens next. Show Pager scheduling and its action after an acknowledged team save; retain all saved-time displays, labels, effective periods and staffing rules.
- Follow [NN/g minimalist design](https://www.nngroup.com/articles/ten-usability-heuristics/) and [WCAG reflow](https://www.w3.org/TR/WCAG22/#reflow); exercise 320px dark and 440px light, touch and keyboard, the same-night team save and Pager handoff, random and manual setup, no premature publication or mutation, and the same dated Night and Breaks views after saving. Fixtures use at most seven people and mocked writes.

### 88.322 · Keep focus on the seventh-nurse choice

- In a seven-nurse fixture in Changes → Assignments, using Enter on Keep original role kept the draft but replaced the focused button. The delayed smooth scroll also moved the sheet after the choice. This reproduced in Chromium and WebKit at both 320px dark and 440px light.
- Restore focus to the selected button without forcing a scroll; Tab advances to the next cover selector. No action is saved by selecting the draft and the same night stays open. No staffing policy, mutation, permissions or backend changes.
- [WCAG focus order and visibility](https://www.w3.org/TR/WCAG22/#focus-order): repeat keyboard selection and Tab, verify the original date and zero mocked allocation mutations, and retest touch allocation and adjacent cover recovery.

### 88.323 · Keep both choices visible on Pager redraw

- On a seven-nurse night with saved Pager times, opening Redraw focused Confirm while Cancel sat 27–43 CSS px below the visible sheet in 320px dark and 440px light emulation. Group the replacement warning with both choices and bring them into view as a unit. Focus Cancel initially; Tab moves to Confirm, which describes the warning. Closing or cancelling never changes the saved times.
- Follow [W3C’s modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) and [focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Use synthetic seven-person nights for a first saved draw, redraw/cancel, keyboard focus return, a deliberate second draw, same-date Night and Breaks, and neighbours with manual saves or failures. Confirm no write happens merely from opening or cancelling redraw. No clinical logic, write scope, data, backend or permission changes.

### 88.324 · Keep the changed Share notice beside the preview

- A stale attempt from Changes or Night correctly blocked Copy for Messenger and refreshed the selected night's preview. It then scrolled to the preview and left the warning below the fold. Bring the review notice and preview start into view together; keep the dated warning and focus on the preview. Successful copying still puts its receipt beside the Copy controls.
- Follow [visibility of system status](https://www.nngroup.com/articles/visibility-system-status/) and [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Check 320px dark and 440px light emulated phones with larger text, touch/keyboard flow, the same dated shift and revised copy content, one explicit retry after a stale attempt, and no clipboard use on the first attempt. Also retest failed copy recovery, provisional Pager and Breaks inclusion. Clipboard is mocked; nothing is sent, and no roster, staffing, permission or backend changes.

### Release 88.325: phone sign-in starts sooner

- At 320 × 550 CSS px in dark mode with enlarged text, the expired-session warning and tabs left the email input below the first screen. Replaced the slogan, repeated product label and descriptive paragraph with the app name as the existing accessible heading. Preserved Mater Dei identification, account instructions, form actions, authentication paths and errors.
- The email field now fits in the initial viewport with the expired-session warning at 320 × 550 dark and 440 × 720 light. The focused browser test retains the expired-session and invalid-password checks and explicitly checks the heading and initial email visibility. Checked compact layout against Apple's accessibility guidance and WCAG 2.2 reflow. Browser emulation and synthetic sessions only, not a physical iPhone or live accounts.

### 88.326 · Bring roster dates above the dock

- At 320 × 740 with enlarged text in both mobile engines, Full Roster opened on filters with the first night fully below the fold. Put the publication range after the date list, shorten secondary labels without changing their meaning, and tighten narrow-screen gaps without reducing text or the 44px controls. Keep the date, month arrows, search, staffing and workload tools in the existing flow.
- Follow [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html): keep all content available and check the first night and its disclosure, filter and Clear filters, all months, workload and return navigation at narrow and typical widths in emulated Chromium and WebKit. Staffing logic and live data are unchanged.

### 88.327 · Recover after a staffing form fails to load

- When the first Changes module download failed, the staffing controls stayed empty. Actions suggested trying again, but Chromium and WebKit kept the failed import cached for that page. Changes offers an explicit retry via a separate lazy module when that download genuinely fails; an ordinary slow download still shows progress and still respects cancellation or a newer dialog.
- Follow [WCAG status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Check direct Changes and Actions entry, the alert and keyboard-reachable 44px retry action, and recovery without leaving the selected night. Isolate the simulated network delay from worker precaching so both engines exercise the intended delay. No automatic reload, staffing writes, permissions, or rule changes.

### 88.328 · Include the selected night in the personal break summary

- Opening Break from Night focused the correct personal result, but both browser engines exposed only “Second break” as its description, without the selected shift date. Associate the exact model date with the focused summary, including settled, coordinated and pending breaks. Keep the existing assignment, pending guidance and read-only warning; no new visible labels or controls.
- Follow [WCAG information and relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html). Check the calculated description through Night → Breaks and after changing the selected night, alongside 07:00 handling, stale plans, focus and staffing Undo. No changes to break logic, names, times, permissions or roster records. Emulation checks browser accessibility semantics, not VoiceOver on a physical iPhone.

### 88.329 · Show the first theatre cover choice sooner

- Night → Assignments on a seven-nurse fixture repeated the instruction already given by each named picker. On a 320 × 490 dark phone with enlarged text, the first picker extended below the sheet viewport. Keep the distinct information that the other three nurses share Labour Ward / Pager, but stop repeating the picker instruction. The choice labels, night date, assignments and save behaviour are unchanged.
- Apply [Nielsen Norman Group’s guidance on removing redundant content](https://www.nngroup.com/articles/aesthetic-minimalist-design/) and [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) without decreasing type or target size. Check the first picker, close and reopen across Night and Changes for the same night, keyboard and touch, narrow dark and short landscape alongside typical light. Synthetic staffing only; no roster or backend changes.

### 88.330 · Keep the saved-roster warning with the personal break

- After a failed reconnect, opening Break from Night focused the correct assignment but could leave the first line of “Saved roster · read-only” behind the sticky header. In 320 × 420 emulated WebKit with enlarged text, the warning started at 115 CSS px while the header ended at 121 px. With a staffing Undo banner, the gap left for content was smaller still.
- Keep the warning immediately after the break heading and reveal both as a unit when possible. On an exceptionally short viewport, show the result first and leave the warning directly below. The focused summary still describes the shift date, decision and connection status. The retry remains available without changing nights.
- Follow [WCAG focus visibility guidance](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum). Exercise the failed reconnect, same-night Break shortcut, warning visibility, retry and keyboard focus at enlarged text across short portrait, typical portrait and landscape in mobile Chromium and WebKit. Synthetic staffing and reads; no change to roster logic, rules or data.

### 88.331 · Label the last loaded Pager order in Breaks

- When the individual Pager read failed on a four-nurse night, Breaks kept showing all four turns without a qualifier, even though Night identified the same order as the last loaded one. Distinguish the saved turns from the successful main roster sync. Place a short warning above the order, with the established Assignments recovery route. Keep the saved turns, durations and theatre groups unchanged; remove the warning after a verified Pager read.
- Apply [WCAG status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html): update the existing status without moving focus. Check a failed read after returning to the app, continued visibility of the saved same-night order, and explicit retry through Assignments in enlarged portrait and landscape mobile Chromium and WebKit. All data and failure responses are fictional. No changes to clinical rules, sharing, permissions or backend.

### 88.332 · Avoid resubmitting an unchanged absence

- In Changes, Edit absence allowed Update even if the existing reason had not changed. The UI sent the same nurse, night and reason through the save workflow again. Disable Update until a different reason is selected and explain why. Reverting the reason disables it again. Keep the existing availability and stale-record safeguards; adding an absence and recording a changed reason work as before.
- Apply [WCAG instructions guidance](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) at the point of action. Test the same nurse with two different dates in portrait and landscape mobile Chromium/WebKit, keyboard and touch, unchanged and reverted reasons, a failed save and explicit retry, then verify the other date is untouched. Synthetic data only. No permissions, server-side changes, or staffing rules changed.

### 88.333 · Update the Night timeline at the theatre handover

- With Night open before an ordinary 03:30 Malta handover, the timeline could still say “First Part now” at 03:30 because its regular clock tick was not yet due. Schedule the existing visible screen clock at the already calculated theatre handover, alongside any Pager boundaries. This changes when the label refreshes, not the handover time, assignments, date, personal break group or staffing rules.
- Follow the [visibility of system status heuristic](https://www.nngroup.com/articles/visibility-system-status/). Simulate a clock crossing the exact boundary without opening another tab or tapping anything, then use the personal Break shortcut on the original date. Test enlarged portrait and landscape in mobile Chromium and WebKit and review adjacent clock-change and Pager flows. Simulated only; no production writes or physical iPhone test.

### 88.334 · Keep the tutorial readable on short screens

On a short portrait or landscape phone, decorative previews could push an entire tutorial heading outside the scroll area immediately after Continue, even though focus moved to that heading. On screens up to 500 CSS px high, omit decorative previews from the tutorial body while preserving all text, navigation, identity choices and the clock-change illustration. Verify typical-height previews remain. This follows the visible-focus intent of [WCAG 2.2 focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html). Isolated phone Chromium/WebKit only; no physical iPhone or VoiceOver verification.

### 88.335 · Show roster Activity in Malta time

The same staffing update appeared as 18:17 on 8 October in New York and 07:17 on 9 October in Tokyo, although the roster in Malta recorded it at 00:17 on 9 October. Format Activity timestamps using the roster's Malta timezone, including the detail view. The selected roster night, stored timestamp, ordering, author and note remain untouched. This follows the [match between the system and real world](https://www.nngroup.com/articles/match-system-real-world/) heuristic. Check the Night → Changes handoff with synthetic history, enlarged dark portrait and light landscape in mobile Chromium and WebKit; a physical iPhone and VoiceOver are not part of this test.

### 88.336 · Keep navigation available after opening team assignments

Activating the staffing count on a short phone in Night moved focus to the correct team heading, but emulated WebKit delivered the resulting scroll event after the highlight ended. The dock misread the jump as a downward swipe and stayed hidden, blocking a direct tap to Changes. Synchronise the dock only when the app itself scrolls a dated destination into view. Ordinary scrolling still uses the existing show/hide rules. Follow the [WCAG focus visibility principle for fixed headers and footers](https://www.w3.org/WAI/WCAG22/Techniques/failures/F110). Verify touch, keyboard, selected date and dock reachability on narrow dark and larger light screens in mobile Chromium and WebKit. No clinical logic, live data or physical device involved.

### 88.337 · Keep the new plan status reachable when cover is removed

A synthetic five-nurse plan in Changes could lose keyboard focus when a colleague removed its overtime cover while Confirm plan was focused. Confirmation was correctly blocked, but focus landed outside the remaining controls. When the review card disappears, move focus to the existing provisional notice or the next available assignment control for that date, without moving focus from Close or another active control. If staffing is restored while the notice is focused, focus the confirmation heading for the refreshed plan. This follows [WCAG focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html) and [focus not obscured](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum). Exercise the real Changes entry with five → four → five on the same night at 320px dark and 440px light, enlarged text, emulated Chromium and WebKit, visible focus, restored confirmation and zero writes. Staffing rules and data are unchanged. Physical iPhone and VoiceOver remain unverified.

### Share continuity · Leave during a roster refresh

Exercise Night → Actions → Share night plan during a pending roster refresh, then close, open Changes on the next date, and reopen Share while still waiting for the same read. When the read finishes, only the new date’s preview becomes available; closing it keeps Changes on that date and returns keyboard focus to Actions. Check narrow dark portrait and typical light touch layouts with enlarged text in Chromium and WebKit. Clipboard and roster mutation are mocked and remain unused; this does not verify physical devices or Messenger delivery.

### 88.338 · Keep the nurse and night on a completed staffing Undo

The original Undo receipt identifies the nurse and date, but a successful restoration kept only the date. This is ambiguous when the user has left Changes to look at Breaks on another night. Reuse the existing dated receipt in the live status after verified completion, without moving focus or changing guardrails. Follow [WCAG status-message guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Verify a delayed absence or overtime Undo while changing the Breaks date in dark short portrait and light phone landscape, with enlarged text, in emulated Chromium and WebKit. Confirm the old record alone is restored and the next date and its control are preserved. No real writes or sends.

### 88.357 · Compact notice when the night advances

At 07:00, the automatic notice could cover Activity details on a short phone at enlarged text; the next-night notice wrapped to two lines at 320px. Shorten it while preserving the separately worded latest-published case, existing status announcement, timing and dated Undo. Verify the one-line notice and Night → Changes Activity on the right date, with the old date still accessible and late history kept off it. Tested with synthetic mobile Chromium and WebKit fixtures only. See [W3C guidance on status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).

### 88.358 · Match update notes to the waiting app version

When a newer release was published while an earlier update was still waiting, the Night update sheet paired the waiting version label with the newer release's notes and automatic-install policy. Use release metadata only when it matches the identified waiting worker. When matching notes can't be fetched, say they're unavailable and leave the existing Update and Return to roster controls intact. The optional deferral and required-write gate remain separate; no staffing or backend changes. Synthetic mobile coverage uses a waiting worker stub and controlled matching, mismatched and unavailable release metadata.

### 88.359 · Name the action when the right night is already open

Opening the current, next or latest published date from Full roster pins that date. The ordinary Return button implied a move even though the same date was already on screen. When the pinned date is the same as the automatic date, label the action “Follow roster automatically”. Keep the existing destination labels when the dates differ. The action still resumes automatic selection, focuses the date and leaves roster data unchanged.

### 88.360 · Review a colleague’s saved Pager order in place

When the same three nurses have a different saved Pager order, the open editor still blocks the old draft. After the shared roster reconnects, offer an explicit action to discard the old draft and review the saved order without closing and reopening the sheet. The action never saves or changes staffing, checks the selected night, and is not offered for changed staff or an unverified save. Normal close/reopen and staffing recovery remain available.

### 88.361 · Keep staffing actions tappable while notices show

After returning to the next roster night on a short phone, the informational notice could intercept a tap on an overtime record while scrolling. Shorten this notice and let informational notices pass through touches. Dated Undo remains interactive and retains its date. Verify with synthetic staff, enlarged text, keyboard and touch in mobile Chromium and WebKit.

### 88.362 · Return to a staffing record that changed while its menu was open

When a colleague assigned the same overtime record, its taller row could land behind the dock after closing the stale-action notice with touch. Reuse the dated focus reveal for a stale menu regardless of input method, without stealing focus if another view or date opens. Verify the updated record is tappable on small portrait and landscape screens, other dates do not invalidate the menu, and no removal is submitted from the stale menu.

### 88.363 · Return focus when your own break is removed

After an unrelated roster refresh, recording an absence for the focused nurse could remove their break row without repeating the focus recovery effect. Recheck after the actual break plan changes, so focus moves to the same-night personal status unless the reader already moved elsewhere. Verify with a different-night update first, same-night absence with theatre cover, and a later same-night restoration in emulated phone browsers.

### 88.364 · Return to the updated Full Roster results

When a night no longer matches an active staffing filter, Back to Full roster could focus the old card before it disappeared or jump back to the header. Restore focus after the refreshed results render: keep the original card in view if it still matches, otherwise bring the results count and active filters into view. Test a future four-nurse night that returns to five while Changes is open, with accent-insensitive search, All months and a mock-only refresh. Confirm the same date stays selected and the search and short-staffed filter are preserved.

### 88.365 · Keep manual clock-change help on the tab that requested it

When the clock-change help was requested on Night or Breaks and a nurse switched to Changes before the sheet opened, the modal could interrupt Changes because the date had stayed the same. Check the original tab as well as the date before opening manual timing help. Normal opening on the original tab and the automatic clock notice are unchanged. Verify spring and autumn examples, same-date tab switches, and a fresh open and close on the original tab without any roster writes.

### 88.369: Full roster return after a result disappears

- Returning from Night to a filter with no matching nights retains focus on the live count and keeps the empty-result explanation visible below the sticky header where both fit. An existing match still restores focus to its original card.
- Covered the loss of a relief shift under My nights while the nurse views Changes, retaining date search and month scope. Synthetic mobile browser check only; no staffing or data changes.

### 88.370: Clear stale Night navigation feedback

- Returning to the current night and immediately browsing away could leave “Current working night opened” over the next night's assignment. Dismiss only an obsolete navigation notice; a later warning or dated Undo is not that notice.
- Browser coverage uses synthetic nights, compact dark and landscape layouts, and emulated touch or keyboard. No staffing policy, backend, or clinical records changed.

### 88.371: Put the off-duty break message first

- The personal break card on an unlisted night now leads with the status instead of repeating it under a generic label. The section keeps its accessible name and date, and working, absent and provisional states are unchanged.
- Checked browsing between assigned and off-duty nights in synthetic narrow dark and landscape mobile views, including Jump to me on an assigned night.

### 88.373 · Keep Undo while browsing dates

Picking an unrostered date still opens the next published shift across Night, Changes and Breaks. Its shorter notice retains the full date and no longer replaces a visible dated Undo. Verified with synthetic mobile browser fixtures and enlarged text, without live roster writes.

### 88.374 · Warm roster alerts for newly published nights

A warm notification for a date outside the locally loaded roster now checks the refreshed roster before declaring it unavailable. A result cannot open the alert's night after the user browses away, opens a sheet, or signs out. Existing published dates still open immediately. Tested using in-browser notification messages, mocked read results, and blocked live writes.

### 88.375 · Recognise roster aliases in Add overtime

Use the existing roster identity comparison for the inline warning and before saving. A staff member already on this night's roster is recognised by either the roster name or their known display name, including when a colleague records their absence. Distinct names and a previous night's overtime remain allowed. Synthetic browser checks only; no backend changes.

### 88.376 · Keep Review plan on screen

The assignment and review sheet follows the visible phone viewport even when no text field has focus. A reduced or offset viewport previously left the modal below the browsable area with only the backdrop visible. The same-night preview, read-only safeguard and Close remain available; the app does not confirm merely by opening the sheet. Verified in emulated Chromium and WebKit with reduced, shifted and restored viewports. No physical iPhone verification or staffing and Pager rules changed.

### 88.384 · Keep contextual guidance readable on narrow phones

Give the introductory text the full sheet width below the title and Close. This brings more instructions into view in Changes and Breaks without reducing text size, changing guidance, or changing the selected night or any staffing logic. Verified against synthetic mobile Chromium and WebKit fixtures only.

### 88.385 · Reveal the manual share preview after rotation

A clipboard denial after changing to a short landscape viewport could clip the first line of the focused preview. Make space for the first line while retaining the dated preview, original focus and scroll guards, and explicit retry. The roster and clipboard content rules are unchanged. Tested using emulated phone viewports and mocked clipboard results only.

### 88.390 · Clarify startup recovery without a saved roster

An uncached phone no longer sees the read-only saved-information note after a connection failure. The only available recovery action, Try again, uses the full width. Cached roster handling, access checks and the retry itself are unchanged. Verified with synthetic mobile browser fixtures, not a physical iPhone.

### 88.391 · Handle a lost response when restoring rostered roles

Route a rejected restore command through the existing assignment error feedback, and ignore the result after the account session changes. The command still uses the existing fresh-roster and uncertainty checks. No optimistic change or success message is shown when the request cannot be confirmed. Tested with mocked reconnect and explicit retry on mobile browsers.

- 21 Dec 2026: Check larger-text landscape absence controls after rotation. Baseline mobile WebKit clipped Reassigned elsewhere; wider absence-only sheet keeps both fields together and preserves the unsaved date, nurse and reason. Synthetic browsers only.

### 88.393 · Make direct-message names easier to scan

On a 320px phone with extra-large text, the inbox timestamp narrowed a colleague's name enough to split a word. Put the timestamp under the name on narrow screens in both inbox renderers. Keep the unread count, timestamp, keyboard focus, filtering and per-thread draft intact. Coverage uses synthetic conversations and does not send messages.

### 88.394 · Preserve keyboard position after break-group updates

A same-night theatre role swap could move a nurse to the other break group and leave keyboard focus on the page body. Keep the pending focus return through a subsequent render, targeting only the focused nurse’s original night and never overriding a newer focus choice. The change does not alter duty, staffing, break periods or shared writes.

The Night-to-Breaks shortcut now cancels its pending focus handoff once another control receives focus, even if a refresh subsequently removes that control. This stops delayed navigation focus from overwriting the newer Jump to me action.

### 88.396 · Focus on your new allocation

Rebase the selected-night focus fix onto the published assignment-sharing release. When live cover removes the Review assignments shortcut or the team timeline, return keyboard focus to the new personal role only on that date. Preserve focus the nurse has moved elsewhere. Synthetic mobile Chromium and WebKit checks cover nearby Night and Share flows without roster writes or external sends.

### 88.397 · Pager, assignment and workflow recovery

Reconcile the remaining eighteen locally verified front-end fixes onto 88.396, preserving the new native night-plan share and authenticated live links. Coverage includes unverified Pager saves, keeping the reviewed order, visible Pager timing, draft invalidation on later saved orders or staffing changes, narrow-phone workload labels, Actions loading and reconnect, confirmation refresh and cancel focus, private Chat error contrast, deferred navigation focus, and narrow role labels. No changes to staffing rules, shift calculations, permissions, production records, or notification sending. Node 22 verify:ci and 296 synthetic Chromium/WebKit mobile regression cases passed, including the new share flow. Browser emulation only; no real phone verification.

### 88.398 · Discover night-only assignment swaps

A future five-nurse night with an absence and unassigned overtime cover hid Edit assignments without explaining the prerequisite. Reproduced through Changes → Assignments in small-phone emulation. Add a short cover-first instruction only while sufficient staffing exists, cover is pending, the role editor is unavailable and role overrides are supported. Label the existing edit disclosure as night-only, with scalable text. No extra action, no change to staffing rules or dated save guards. Guidance: [WCAG 2.2 labels and instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html) and [visibility of system status and error prevention](https://www.nngroup.com/articles/ten-usability-heuristics/). Node 22 verify:ci and all 68 adjacent mobile Chromium/WebKit cases passed, including synthetic future-date cover failure/retry, role swap, required reason, unavailable override capability, 4–7-person flows, and adjacent-date isolation. 320px dark and 430px light screenshots confirm the hint and scaled disclosure; physical devices not tested.

### 88.399 · One share at a time

Reproduced with an unresolved, mocked native Share promise: image/text/live link remained enabled and another action could start a second request. Keep these controls unavailable until the system share or clipboard operation settles, show concise pending status, restore the original state after cancel, and never overwrite status from a freshly reviewed plan. Preserve native share targets, copy/email fallback, and refreshed date/authorization checks. Node 22 verify:ci and all 36 adjacent Chromium/WebKit cases passed, including cancellation, refresh during sharing, duplicate invocation, clipboard fallback, focus and selected date. Initial old WebKit 5s actionability timeout passed isolated and the complete two-worker rerun. No external sends or real-device verification.

### 88.400 · Align reviewed share actions

At 390px mobile the reviewed plan had an uneven flex-wrap of image, text, live link, clipboard, email and refresh, including an isolated row with wasted space. At 320px with enlarged text the buttons had inconsistent widths. Align actions in an even grid while preserving the original DOM/keyboard order: image primary and refresh full width, related secondary options paired on typical phones; use a single full-width column on compact phones or extra-large text. When image sharing is unsupported, the native text action spans the main row; copy/email and authenticated link remain useful. Keep offline/refresh behaviour and all reviewed-plan guards unchanged. Node 22 verify:ci and all 54 adjacent synthetic Chromium/WebKit mobile cases passed. Reviewed 320px dark enlarged-text, 390px dark and 430px light text-fallback screenshots; visible equal columns, 44px targets, no horizontal overflow, existing offline retry compact. Confirmed native actions, clipboard, and keyboard order. A refresh may move focus to the newly reviewed preview when the button scrolls offscreen; old share completion preserves whichever focus the refresh chose. No real external sends or physical-device checks.

### 88.401 · Show plan status first in shared images

The original rendered PNG put provisional and review status below all duty assignments. Move only the known exact status and existing clinical coordination notice beneath the title/date, without changing text, duty times, or the reviewed text preview. Mark provisional/review status with readable warning text and a high-contrast accent band; completeness remains the original wording, not a confirmation claim. Node22 verify:ci and all 48 adjacent synthetic Chromium/WebKit mobile cases passed. Actual PNGs preserved every reviewed sentence across four-person provisional, five pending/review, six complete and seven pending, and the warning is above duties. No external sends or physical-device checks.

### 88.402 · Keep the nurse's assignment above the dock

At 320 × 490 with enlarged text, the calm routine freshness control reserved a whole second row for Focus, leaving the nurse's duty period clipped by the dock. Reproduced against 88.401 with the longer afternoon greeting. Allow routine status to wrap beside Focus, keeping the complete label and minimum 44px targets, while preserving a full-width warning and stacking both controls at larger text scales. Freeze actual browser time in the regression fixture so the greeting no longer depends on the test runner's local clock. Reflow guidance: [WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). No changes to night selection, staffing, clinical timing or live data.

Node 22 verify:ci and all 56 adjacent synthetic mobile Chromium/WebKit cases passed, including 320px and 390/440px first fold, light/dark, 26px/32px root text, visible full-width stale warnings, accessible controls, actual Focus and App health opening/closing, dated staffing edits, rollover, and update arrival. Before/after screenshots confirm the full duty period now fits above the dock in the reproduced case. No real device or production writes.

### 88.403 · Keep fallback Actions compact

When the enhanced Actions code is slow or unavailable, the fallback added redundant explanatory subtitles, an extra visual group label and tall gaps. On 320 × 510 with enlarged text Add overtime was clipped; at 375 × 590 and 440 × 620 View breaks and Share night plan required additional scrolling. The old Messenger-only share subtitle was also inaccurate for the current multi-option sharing flow. Match the enhanced menu's short action labels, grouped 52px rows and decorative, inaccessible-to-announcement chevrons. Keep the date, staffing/plan state, blocked editing notice and group semantics, and leave all actions and guards unchanged. [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) supports reflow without losing information or functionality. Test the actual fallback from the dock with the enhancement deliberately blocked.

All six new baseline geometry checks failed on 88.402 and passed on 88.403. Node 22 verify:ci and all 104 adjacent emulated mobile Chromium/WebKit checks passed, including actual dated overtime and shared-image preview openings, slow enhancement, fallback/offline transitions, Night/Changes, notification-denied guidance, sign-in retry, uncached startup, update waiting and private Chat. Dark 320px and light 440px screenshots show the shortcuts without unnecessary scrolling or reduced text. No external sharing, real writes or physical-device checks.

### 88.404 · Keep Settings colour choices readable

At 320px with 26px root text, the Amber and Graphite labels escaped their own touch targets; at 32px Violet also escaped and the Appearance heading broke mid-word. Four focused checks reproduced the overlapping labels in both Chromium and WebKit. Give personal and shared shift colour choices a responsive grid: three columns when there is room, fewer columns for enlarged text, and compact horizontal icon/name rows when only one column fits. Keep the header title legible by recovering horizontal padding without reducing type or hit areas. The selected swatch remains identifiable and all existing preference saves stay unchanged. [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) supports enlarging text without losing information or functionality.

Node 22 verify:ci and all 86 adjacent emulated browser checks passed, including 10 new focused checks covering both personal and shift accent labels, 44px targets, keyboard/touch selection, small/large phones and light/dark. Reviewed before/after 320px screenshots at 26px and 32px root sizes. Night/Changes/Breaks navigation, account subpages, pending and failed preference saves, keyboard, and sign-out were covered. Retain the independently tested New Year's midnight/07:00 operational-date regression in the suite. No live data or shared writes; no physical iPhone or VoiceOver verification.

### 88.405 · Keep selected absence reasons readable

At 320px with enlarged text, the native Add absence select clipped “Reassigned elsewhere”; at 32px the nurse name could also clip. Six focused checks reproduced insufficient space in Chromium and WebKit. Reuse the established assignment-selected-name component for the actual nurse and reason values, showing their full text only when measurement detects clipping, and restore the native selector's visible chevron. Preserve the existing controls, keyboard focus, selected date, field values, validation, save and cancel guards; no duplicate text for selections that fit. [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) supports legible information at narrow widths and enlarged text.

Node 22 verify:ci and all 102 adjacent emulated browser checks passed on the final build. Eight new tests check full values and conditional removal of the helper, accessible names, 44px targets, actual selection and cancel, and no roster writes. The initial wider chevron padding regressed four Chromium landscape room checks; corrected padding, all 16 focused selection/rotation checks passed and the complete 102-case rerun passed. Reviewed 320px dark/light before and after plus 440px light, and retained the original portrait/landscape safe-area, edit/retry, long-name, duplicate-overtime, date/role/confirmation safeguards. No live data or physical-device checks.

### 88.406 · Put personal break times first

For a five-nurse night with two named relief nurses, the personal Breaks card placed the actual time below both full names. With 320px and enlarged text, the time started 204–509 CSS pixels below the break heading; the user had to read or scroll through identity details first. Put the existing regular-group period (including the same live Now cue) directly below the heading, ahead of names. Remove the redundant visual “Your break” eyebrow only for that regular group, retaining the region's accessible name, all names, the existing Jump to me position, warning, selected date and every provisional/off-duty state. No changes to timing, staffing or data.

Node 22 verify:ci and all 126 final emulated Chromium/WebKit cases passed, including eight new five-person, long-name tests at 320/440px and 20/26/32px root sizes. All eight baseline priority checks failed; final strengthened geometry checks place the time no more than 12px below the heading while all names remain readable. An initial move of Jump to me exposed a dock/scroll hit-target regression; keep Jump at its original position and remove the redundant heading to recover space. Final 18 focused priority/off-duty/warning cases and full 126-case suite passed; one previous WebKit startup timeout passed isolated four-test retry and complete final rerun. Reviewed actual dark/light screenshots; no live roster writes or physical-device checks.

### 88.407 · Reliable jump to new chat messages

In the existing team/private Chat tests, WebKit could remain 72px short of the end after activating New message while the keyboard closed. The transcript viewport grew by 218px; the button stayed visible or the latest message was left below the visible transcript. Reproduced both in a single-worker rerun; an explicit second scroll restored the end. Use a short-lived, resize-aware follow only for the nurse's deliberate jump, with a bounded fallback and cancellation on the next pointer, touch, wheel, key or view change. Verify the signed-in session and thread token before each correction, so it cannot pull a different conversation or interrupt a new reading gesture. Existing passive arrival, drafts, notification, read-receipt and privacy logic unchanged.

Node 22 verify:ci and all final 138 emulated Chromium/WebKit cases passed. The stable simulated visual-viewport regression emulates the observed WebKit scroll-range drift; all four team/private browser cases fail against 88.406 and pass against 88.407. They check focus, unread clearing, visible latest message, cancellation when the nurse scrolls again, and private-thread replacement. The original fixture's manually toggled keyboard class sometimes raced viewport updates in Chromium; drive the existing viewport listener with a synthetic visual viewport as in other keyboard tests. Adjacent privacy, failed-send/retry, receipt, recipient-picker, keyboard, inbox, navigation and roster selection checks pass. No real messages, roster writes, external notifications or physical-device checks.

### 88.408 · Keep password-reset feedback in context

A delayed password-reset request showed the old response even after entering a different address, switching to Create account, returning to Sign in, or encountering a newer sign-in error. That could tell the nurse to check the wrong inbox or replace guidance for the current form. Preserve the address/session-screen revision at the start; on completion, show the result only when the original sign-in context and pending message remain current. If the address changed, tell the nurse to request a reset for the current address. Leave the existing generic account-existence wording, approved-email validation, actual reset request, permissions and sign-in/recovery behavior unchanged. No additional reset is issued automatically.

Node 22 verify:ci and all final 134 emulated Chromium/WebKit checks passed, including ten focused mocked-reset checks (email edit, success/failure, mode switch and return, newer sign-in error, retry). Eight initial baseline cases reproduced the stale response. The extra newer-sign-in-error case protects its current status. All tests use example.test addresses, blocked external traffic and mocked auth; no emails, credentials, production account changes, or physical-device checks. Adjacent recovery, notification settings, update/Undo, offline saved roster, access restriction and version history checks passed.

### 88.409 · Keep the Night brief tied to its date

A nurse viewing the team information on a second rostered date could see the completed brief for the first date until a delayed response arrived. Four baseline tests reproduced the wrong-day brief after using the actual Next roster night control on 320px and 440px phones. Discard the previous brief on date changes, retain the existing request-generation check and verify the response date too. Reuse its source line for the explicit date and preparation/result status; use a polite status role and avoid rewriting unchanged text. [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) supports conveying this state without moving focus. The deterministic allocation, staffing, break and sharing rules, AI request contract, and access controls are unchanged. Test the actual info button, next/previous navigation, delayed responses, reopening, return to the original night while another response is pending, and both light/dark modes. No real AI call or roster write.

Node 22 verify:ci and the final full 104-case Chromium/WebKit browser rerun passed, including all four new date-context cases and adjacent Night brief, assistant, Focus, health/checking, offline, dock, calendar rollover and personal assignment tests. A transient empty-activity assertion in an earlier run passed six isolated repeats and the final complete rerun. Before/after screenshots at 320px dark and 440px light confirm the brief displays the selected date and preparation state instead of the previous night. No real device, external request or roster mutation.

### 88.410 · Identify the unavailable nurse in a stale four-nurse Pager draft

When one nurse in an already-edited provisional four-person Pager order was replaced by a colleague, the disabled control for the departed nurse displayed the ordinary action “Clear turn”. This concealed the affected person, although the existing conflict guard correctly prevented saving or sharing. Preserve the old name strictly as a disabled selected option in the read-only, conflicting draft, and indicate “unavailable” in the same visible and accessible turn label. Keep the existing conditional full-name helper, warning, review action, and staffing/validation/guarded save paths intact. No changed roles or timing. Eight baseline Chromium/WebKit cases reproduced the missing name at 320/375/440px and landscape 812px. Test the actual draft edit, synthetic incoming staffing replacement, disabled save/copy/email, discard/review, subsequently saved or unsaved new order, and correct Night display. [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) supports preserving the full name at enlarged text.

Node 22 verify:ci and all final 116 emulated Chromium/WebKit cases passed. Eight focused baseline cases failed, and all eight final cases pass with the disabled old name and readable turn status, no duplicate status inside the value, conflict/recovery and copy guards, and no roster writes. The initial QA rotation passed 86/86 after correcting temporary network isolation to leave local fallback-resource blocking intact. Final suite also validates four-person pending theatre and late responses, five-person personal break swaps, six/seven-nurse role and Pager timing review, confirmation fallback, and six-to-seven shared plan refresh. Screenshots reviewed in dark 320px and light 440px; no real device or clinical data changes.

### 1 January 2027 · Browser regression maintenance (88.410 unchanged)

The 220-case operational, accessibility and navigation rotation on the verified 88.410 build exposed obsolete expectations: 12 tests treated Full roster as a secondary screen with paused dock feedback, despite its approved primary dock destination, and two fallback tests attempted to click the retired direct Chat tab. Update those assertions for the current active Roster destination and Actions → Chat, exercising each primary destination in fallback. Six Chromium date-reflow checks also incorrectly required Range ascent/descent bounds (2–4 CSS px beyond an overflow-visible line box) to stay within the inner month span; the visible date, including its month and year, remained completely within the focused date control and its own horizontal column. Retain all outer target, column, focus, single-line where required, arrow and horizontal containment checks; only omit the inner vertical constraint where overflow is explicitly visible, preserving it where clipping could occur. Screenshots in both browsers show the complete date. One WebKit launch timeout passed the targeted rerun. No application, staffing, database, version or release-history change: 199 initial other cases passed, and the final 28-case corrected adjacent rerun passed, including explicit fallback aria-current assertions on each primary dock destination. Node 22 verify:ci passed and all rebuilt runtime files were byte-identical to the already verified 88.410 deployment.

### 88.411 · Prioritise roster work in Actions

On a small 320×510 CSS-pixel phone with enlarged text, the optional AI shortcut preceded Add absence and overtime, and View breaks and Share night plan required scrolling. At 375 and 440 pixels every roster action fitted but the assistant interrupted their order; fallback put the assistant after communication. Put the existing assistant directly after the dated roster-action group in both enhanced and fallback Actions, retaining the assistant, search/commands and communication. Reduce only the enhanced narrow-phone context padding and inter-group spacing; retain row sizes, labels, date, notices and guarded actions. DOM and keyboard order follow the task hierarchy ([WCAG focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)). The six enhanced baseline cases failed on order or reachability and two fallback cases failed the differing order. On the final 320×510 screen all four roster actions are reachable immediately above the sheet edge (Share night plan ends at about 493 CSS px, formerly 568–598), with no smaller text or targets. Both the actual share preview and assistant remain accessible and live staffing refresh retains focus. No staffing policy, timing, production data or messaging changes.

Node 22 verify:ci and all final 84 Chromium/WebKit browser checks passed, including eight tested priority cases, fallback and delayed enhancement, staffing refresh and focus, share preview/retry, Night brief and AI entry points. The optional fallback Search & commands remains keyboard-reachable between the roster group and assistant. Inspected before/after dark 320px and light 440px screenshots. In the preceding baseline staffing rotation, 93 of 94 initial cases passed; the single WebKit replacement-row focus timeout then passed 18 isolated repeats and all 28 adjacent rerun cases. No reproducible staffing defect established. No actual roster writes, external AI requests, sends, or physical-device checks.

### 88.412 · Show which saved Pager start changed

The seven-nurse Pager dialog correctly prevented saving an obsolete draft when a colleague changed only the start time, but the message merely said the start changed. The actual agreed time is especially important during the handover near midnight. If the existing same-team latest-saved-order review is available and the older order was saved, identify both the old and new starts (23:30 to 00:00 or the reverse) in the existing live status and accessible description. Retain the generic message when that review is unavailable (such as an offline roster); retain the explicit draft-not-saved warning, selected date, mandatory review, disabled save, and original timing and order rules. [WCAG status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) supports conveying a meaningful status update. The eight focused baseline cases failed on missing actual times. The final tests require the readable new status, a reachable review control, correct resulting intervals and unchanged names, no stale save, and a 320px reconnect path that does not present unavailable review data as live.

The broad adjacent run exposed six stale test selectors in the saved-order next-night check: the added start-time selector now precedes the three nurse selectors. The old test selected the already-selected first nurse and incorrectly expected Save to enable; all six also failed on 88.411. Select only labelled nurse-turn controls, assert a real swap, also set an unsaved midnight start, then reopen the next night and verify the original saved 23:30 start, names, times and disabled Save. All 44 focused and adjacent checks passed, including the strengthened next-night guard and both start-change directions. No application change to the date-switch path.

Node 22 verify:ci and the final full 134-case Chromium/WebKit rerun passed, including six corrected next-night tests, eight improved start-conflict tests, failed/unverified saves, time-only and ordering conflicts, staffing withdrawal, four-nurse provisional plans, six-to-seven shared plan refresh, both clock-change nights, and five-nurse break updates. The preceding 110-case operational pass against 88.411 also passed. Reviewed 320px dark and 440px light screenshots; the two times and review control fit, including safe-area fixtures. No clinical logic, live data, sends or physical-device checks.

### 88.413 · Make timeline disclosure controls recognisable and easier to tap

Existing Night screenshots showed an orange emoji-like closed disclosure marker in WebKit for Team timeline, rather than a consistent app chevron. On the normal-sized seven-person Pager screen the Theatre timeline target was 41.19 CSS px tall in both emulated browsers. Keep the native details/summary semantics, visible labels and all date, timing and personal-vs-team separation. Use a decorative aria-hidden chevron aligned at the trailing edge, matching the familiar disclosure direction and rotating down when expanded, with a full-width minimum 44px target and visible keyboard focus for both timeline types. No motion imposed. This uses [WCAG enhanced target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) as an aspirational touch-size criterion, not a claim of full conformance. All 12 initial new tests failed on the native marker or sub-44px Theatre target. The first 12 candidate cases passed, preserving native keyboard/touch expansion, accurate duty-time labels, and no roster writes. Extend final coverage to 375 and landscape, direct chevron taps, and no horizontal overflow.

Node 22 verify:ci and the final full 194 mobile Chromium/WebKit cases passed, including 16 focused disclosure checks with native touch/keyboard activation, accessible labels, expanded indicator, safe width, direct icon tap, 44px geometry, absence/off-duty and seven-nurse contexts and no timing/roster mutations. Reviewed 320px dark and 440px light before/after screenshots; the closed chevrons are now consistent and expanded chevrons indicate the actual native state. Adjacent 4–7-person allocation, Night→Breaks, focus/reconnect, notifications denied, ready vs confirmed, dated assignments and read-only protections passed. The preceding 94 browser cases against 88.412 had also passed. No live records, notifications or physical-device checks.

### 88.414 · Make Notification devices recoverable and compact-phone preferences easier to scan

The initial 22-case 88.413 mobile review of Night late cover, date-specific focus, Changes/Breaks help and device-notification actions passed, but opening Notification devices after a failed device-list read exposed a misleading registered-device empty state. All four strengthened 320px dark/440px light Chromium/WebKit baseline checks reproduced that false empty result. Distinguish checking, confirmed empty and failed reads; provide a read-only Retry scoped to the current account, with pending feedback, duplicate-press prevention and focus recovery. Apply a request revision and current-user check so an older or other-account response cannot replace the most recent list. No subscription, preference, access or roster-write contract changes.

In the 320px enlarged-text screenshots, the bold help text was squeezed beside the switches: Private messages used a 156.6–158.3px description column with two lines and a 136px row. Give explanations the full 252px row on compact phones, regular-weight secondary copy and clear primary labels; the same description now occupies one line and the row is 111.5px (24.5px shorter). Retain text On/Off/Muted cues and 44px switches; the native Notification devices disclosure has a trailing directional chevron and visible keyboard focus. Criteria: [Apple HIG Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) and [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Reviewed 320px dark and 440px light screenshots in emulated browsers.

Full Node 22 verify:ci and all 86 final mobile Chromium/WebKit cases passed, including eight device-list cases across 320/375/440px and 812px landscape, thrown/returned errors, delayed retry, repeated press, successful empty and populated results, a delayed previous-account read, same-account refresh, correct device switch state and turn-off failure/retry. Adjacent Night/Changes/Breaks, notifications from Chat, notification permission guidance, roster-alert date navigation, preference saves, Team mute, Settings navigation and enlarged appearance controls passed. All account, subscription and roster fixtures were isolated; no live sends, device registrations, staff changes or physical-device checks.

### 88.415 · Identify the originating night in staffing removal feedback

The 72-case 88.414 follow-on staffing review passed all write, date and focus guards, but the screenshot after a failed 25 November removal and navigation to 29 November showed a red “Removal unconfirmed” under the later night's Staffing heading. Only the short-lived Retry toast subsequently mentioned 25 November. Eight strengthened cases against the exact published 88.414 dist reproduced the missing date. Include the originating full date in removal-in-progress, unconfirmed removal, refresh-pending status and failure toast. Preserve the existing retry-to-original-night guard, current-date navigation, immediate confirmation, Undo and saved/refresh-pending distinctions without changing writes, staffing or access. This follows [Nielsen Norman Group's system status and error recovery guidance](https://www.nngroup.com/articles/ten-usability-heuristics/) and the reflow criterion; longer feedback wraps rather than truncating, and remains visible after the transient toast.

All eight initial candidate cases passed. A stronger pending-status assertion across a date switch was too broad: the existing change of night restores that night's connection status while the other night's operation runs. The previous night must not look as though a current-night removal is pending; verify its date when the late failure actually appears, keeping both safeguards. Final 72 mobile Chromium/WebKit cases passed, then 10 additional saved/refresh-pending and late-account removal cases passed. Eight focused final reruns passed with the persistent, dated status confirmed after the toast disappeared, including 320px dark, 375px, 440px light and 812px landscape at enlarged text; no horizontal clipping. Before/after screenshots reviewed. Node 22 verify:ci passed. All staffing records, notifications and saves were synthetic; no clinical rules or live writes, and no physical-device claim.

### 88.416 · Protect an in-flight role restoration from another edit

A 68-case follow-on staffing/assignment review of the exact 88.415 build passed, but a delayed Restore rostered roles action left the same button and nurse selectors enabled. Eight strengthened baseline cases reproduced this. Reuse the existing role-save lock for restore, its disabled selectors and cancellation controls, and the original guarded RPC, confirmation, refresh and Undo. Keep the existing shared mutation deduplication and prevent a second UI confirmation/notification path from joining the same operation. In the assignment sheet, show “Restoring roles…” while waiting and style the disabled actions with the existing neutral disabled tokens. The close button and date navigation remain available; the next night is unaffected. Remove the obsolete schema-specific missing-RPC toast and redundant imperative save-button state, retaining the existing React-owned lock and failure feedback.

An initial candidate left the pending text in the reopened editor after success; all eight strengthened checks reproduced this, so clear the transient status before processing the response, preserving the existing error and retry feedback. Eight cross-date scenarios also verify that the existing pending role-edit disclosure lock prevents opening a different editor until the result, then releases it with the unchanged next night's roles and no stale pending message. The earlier broad run had two WebKit fixture startup errors: the synthetic client was installed before the intentionally disconnected startup finished. Wait for that startup response in the review helper, rather than suppressing page errors. The final 118-case Chromium/WebKit run and 16 adjacent save, conflict, failed-save and Undo cases all passed. Before/after 320px dark and 440px light screenshots reviewed, also 375px and 812px landscape, enlarged type. The same confirmation and clinical rules remain; no live writes, actual sends, data or permissions changes, or physical-device checks.

### 88.417 · Keep the personal break interval visible while staffing Undo is present

A 78-case operational review of the verified 88.416 build passed all dated staffing Undo, cover-conflict, focus, reconnection and handoff guards. However, the actual 320×395 enlarged-text standalone screenshot when using Night's personal Break shortcut showed only “Second break”; the interval was behind the dated Undo receipt. The original automated check only measured the heading. Strengthen it to require the group heading and actual interval together, unobscured and hit-testable above the receipt and dock. Four baseline cases reproduced clipping at 320×395 and 320×420 across Chromium and WebKit; six other cases passed. Group the existing break period with its heading and existing freshness warning as the reveal priority. On a very short installed-phone Breaks screen only, reclaim the extra 24px decorative compact-header inset, keeping the actual safe-top inset, full 50px date row, exact date, original font sizes and all receipt content and controls. This does not change calculation, timing, staff or Undo semantics. At 320×395 enlarged text the previously obscured 03:30–07:00 is fully readable above the unchanged receipt in both themes.

Initial 18 focused cases passed. Add 320×395 light and 440×420 dark, verify the date lies within the safe header, exact period, Undo name/date and 44px action reachability. An initial strengthened header hit test was inappropriate for the deliberately non-interactive scroll header with pointer events disabled; use geometric containment and visibility there, while retaining actual hit tests on the period, heading and Undo button. Final 22 focused cases passed, followed by all 178 adjacent Chromium/WebKit cases, including personal-break navigation, reconnect with saved read-only state, clock rollover, 4–7-person Pager states, staffing refresh/Undo, assignment confirmation, active-date changes and the dated receipt. Reviewed actual before/after 320 dark/light and 440 light screenshots, including the complete timing and preserved safe area. No live writes/sends, clinical logic changes, or physical-device checks.

### 88.418 · Reveal the permanent team preview at the point of review

The 62-case 88.417 roster/planning rotation passed, including effective-dated membership previews and synthetic writes, month filters, workload, refresh/retry, published boundaries and compact dates. In a realistic administrator flow, however, tapping Preview permanent change when the button was just above the dock left the proposed dated period underneath the dock and focus on the trigger. All eight stronger exact-baseline cases reproduced the obscured result, at 320/375/440px and 812px landscape in both browsers. Bring the proposed period heading into view and focus it, not the consequential Confirm button; use a visible keyboard outline and keep the dock reachable after the deliberate scroll. Retain the established preview and confirmation guards, validation, exact dates, history, starting assignments and separation of account access. Hide the panel's duplicate title and decorative pawn only when the generated detail navigation already names the section; retain the fallback heading and explanation.

The initial eight candidate cases and eight existing establishment cases passed. A stronger keyboard test then found Chromium gives its scrollable preview list a tab stop, while WebKit skipped it. Explicitly label the existing scroll region Preview nights and give it a tab stop and focus indicator so both browsers allow keyboard scrolling through the full list before reaching Confirm. Check cancelling the existing dated confirmation sends no mutation and editing the reason invalidates that preview. The final focused 16 and full 90-case mobile Chromium/WebKit runs passed; final Node 22 verify:ci passed. Actual 320px dark and 440px light screenshots show the proposed date, joining/leaving summary and dock instead of the unchanged form alone. All roster records and confirmation tests were isolated and synthetic, no clinical rules, schema, live account/staff records or notifications changed, no physical iPhone claim.

### 88.419 · Simplify expanded Night timelines

A 78-case personal Night review of the exact 88.418 release passed: saved-versus-pending identity, off-duty and absent states, current assignment, late cover, date navigation, Focus, adjacent Breaks, timeline disclosures and slow staffing entry. The 320×420 enlarged-text off-duty screenshot nevertheless showed the Team timeline keyboard outline crossing the descenders of “No personal assignment.” Opening either timeline disclosure also repeated its title inside the expanded region above the useful duty information. All 20 strengthened baseline disclosure cases failed the redundant-heading assertion; keyboard clearance was negative in the affected personal states. Keep the primary disclosure label, native button semantics, region name, current phase, actual clock, full rail and exact timing. Hide only the inner repeated eyebrow within a disclosure, leaving the ordinary timeline unchanged; give the Team timeline separation from preceding role details and reduce the outline offset without removing the visible two-pixel focus border. This follows [Apple's disclosure guidance](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls), [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow) and [focus-visible guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible).

All 82 final Chromium/WebKit mobile cases passed, including 20 focused 320/375/440px and 812px landscape cases with normal/enlarged text, light/dark, keyboard/touch, accessible names, 44px targets, at least two CSS pixels clearance from the preceding text, unchanged timing and zero mocked writes. Actual 320×420 dark/light and 440 light screenshots reviewed; the expanded rail takes less space and text no longer meets the focus border. Node 22 verify:ci passed without relaxing bundle limits. No staffing, clock logic, write contracts, live data or actual device checks changed.

### 88.420 · Keep the full colleague name clear of a dated Undo receipt

Another 52 isolated 88.419 colleague-menu, private-chat navigation, team count, Focus return/rotation and dated Undo cases passed. The actual 320×420 short standalone screenshot showed the colleague's long name partly covered by Undo after Back to Focus; the previous check only required the label and top of the control. Strengthen coverage to include the full name and label and the original dated Undo action. Eight initial strengthened cases failed at 320×395/420 and 440×420, four ordinary cases passed. At very short viewport sizes reclaim the same 24px decorative header inset already removed from short standalone Breaks, retaining the hardware safe area and dated header. At no more than 360×430 use one column for the existing personal shortcuts, and at no more than 440×430 reduce vertical padding, gaps and line spacing while retaining font size and 44px targets. Earlier prototypes that prioritised only the name made the label partly obscured at the shortest height, so preserve the original focus return and use compact reflow rather than changing navigation or hiding information. The final prototype's 22 focused checks passed; 320×395 dark screenshot shows the complete colleague label and name above the unchanged Undo name/date/action, without changing selected night or staffing. Criteria: [Apple layout](https://developer.apple.com/design/human-interface-guidelines/layout) and [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). All synthetic, no clinical rules, writes or real-device verification.

Final release gate Node 22 verify:ci and all 58 colleague-menu/Focus plus 82 personal identity, timeline, current Night, staffing, date and Breaks mobile Chromium/WebKit cases passed. The 440×420 initial baseline's whole-row measurement exceeded the short available area; use the actual named person as the reveal priority for that short viewport, retaining the stronger full-row check on tall phones. The final short return also requires both label and full name, a dated 44px Undo button and unchanged date; no actual sends or writes. The final implementation is CSS-only, leaving focus handlers unchanged.

### 88.421 · Keep staffing record warnings visually isolated

58 isolated 88.420 activity and staffing cases passed, but the 320px dark WebKit screenshot of a stale overtime-record action showed the underlying Assignments, Add absence and Add overtime text bleeding through the warning. Ten strengthened baseline overtime cases measured 235/255 surface alpha in both ordinary and stale-warning states. Use the existing solid secondary surface theme token for the staffing record sheet rather than translucent glass; retain the dimmed backdrop outside the sheet. Use the existing primary surface on the light action group and Close button (dark action surface remains unchanged), so the controls remain visually distinct. No dialog structure, labels, dated record checks, confirmation, focus restoration or mutation logic changes. This follows [Apple's materials guidance](https://developer.apple.com/design/human-interface-guidelines/materials) and [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum): underlying content should not compete with the consequential warning.

All 62 final Chromium/WebKit mobile cases and 26 adjacent interactions passed. Ten focused cases across 320/375/440px and 812px landscape verify solid surface alpha, at least 4.5:1 computed contrast for the record name, date and warning, distinctly surfaced 44px Close action, unchanged stale and other-night guard, reopening and zero unintended writes. Before/after 320 dark/light screenshots inspected; background roster text no longer shows through the sheet. Adjacent activity paging and late responses, absence re-creation, role change, staffing record focus, long names, date and update guard all passed. Node 22 verify:ci passed. Synthetic fixtures only, no live staff or notices changed and no physical iPhone claim.

### 88.422 · Keep transient notices clear without intercepting taps

All 62 baseline Night/Changes/Breaks navigation, date-gap, automatic-following, New Year rollover, notification arrival and delayed staffing shortcut mobile cases passed. Actual 440px light Changes and 375px light failed-notification screenshots nonetheless showed the underlying roster text through the transient date/refresh status. With an update waiting, the notice stack also gave a non-action status pointer events, undoing its deliberate touch-transparent behavior. Eight strengthened exact 88.421 cases failed (alpha 214/255 and pointer-events auto while stacked). Use the same solid surface already used by dated Undo receipts for ordinary transient toast feedback, and make only the update banner and actual action toast in the shared stack pointer-active. Preserve all timing, text, dates, status announcements, Undo, update deferral, writes and release behavior. Criteria: [Apple materials](https://developer.apple.com/design/human-interface-guidelines/materials) and [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).

Final 64 mobile date/navigation cases passed, including eight 320/375/440px and 812px keyboard/touch scenarios checking opaque notice, actual hit-testing through non-action text, reachable Update button without activating it, cross-tab selected date and protected separate-date Undo. 32 adjacent update and Undo cases also passed. The first adjacent run had four obsolete expectations for offline-before-Undo: exact 88.421 reproduced the same current text “Showing saved roster. Refresh before undoing.”, so update the test to require that existing warning, original name/date, retained Undo and no extra mutation rather than the older generic “Undo wasn’t sent.” No runtime write behavior was changed. Node 22 verify:ci passed. Reviewed 320 dark and 440 light screenshots, including the stacked update; no roster copy bleeds through the status. All tests isolated and synthetic, no live notifications, staffing or physical iPhone claim.

### 88.423 · Persist an unsent status beside the fallback Team Chat message

62 isolated 88.422 session-recovery, sign-in, password reset and private/chat fallback cases passed. Inspecting the fallback Team Chat after sending while disconnected showed a red timestamp and Retry, with the explicit “Not sent” only in the composer. On returning to the group, that transient composer feedback is cleared, while the failed message remains. Eight strengthened exact-baseline cases across 320/375/440px and 812px landscape reproduced the missing per-message status. The enhanced Team Chat and private chat already have the explicit label; use the same terminology for the fallback group line. Keep the compact sender/message line and put the existing Retry next to the persistent “Not sent” text in a separate wrapping action row, instead of taking away space from the message. The normal timestamp/group layout, recipient, conversation, failed queue, explicit retry, idempotency key and send behavior remain unchanged. This follows [visibility of system status](https://www.nngroup.com/articles/visibility-system-status/) and [WCAG use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color).

The initial stronger test also expected the old composer error after reopening, demonstrating that the composer alone is insufficient. Verify it immediately after the failed send, then reopen and assert it is cleared while the inline status persists. Initial candidate displayed the status inline where it crowded the message; final layout keeps sender/body together and groups status with Retry underneath. All 66 final session/Chat cases and 60 adjacent mobile Chromium/WebKit cases passed, including eight focused fallback group failures: no send while offline or on reopen; one explicit mocked retry after reconnect; same conversation/body and no residual failed label. Text and action remain readable and within width, Retry at least 44px and measured contrast at least 4.5:1. Actual 320 dark and 440 light screenshots reviewed, and Node 22 verify:ci passed. No actual user messages, notifications, roster data or permissions changed, no physical iPhone claim.

### 88.424 · Review status first in every shared night plan

All 72 baseline 88.423 share flows passed, but the reviewed text, copy/native text and Email plan body listed the staffing and theatre/Pager assignments before the provisional or awaiting-review status. The image already put that same status at the top. On the enlarged 320px preview a nurse could initially see only the title, date and staffing count. Ten strengthened exact-baseline cases across four to seven nurses proved the text status was after duties and that the image and original text used different ordering. Move only the existing exact status (including the existing provisional clinical-coordination sentence) to immediately after the title/date, before staffing and duties, in the single canonical summary. The image retains its existing warm warning/highlight and heading style, recognises the early status and still accepts the legacy tail-positioned format. Do not equate complete allocations with confirmation, change the text or introduce any new staffing rules, timestamps or share permissions. [Nielsen Norman Group's status/recovery guidance](https://www.nngroup.com/articles/ten-usability-heuristics/) supports showing the plan state upfront.

Final 72 mobile Chromium/WebKit cases all passed. Ten focused cases across 320/390/430/440px and light/dark check 4-person provisional, 5-person pending/awaiting review, 6-person complete and 7-person pending: exact warning/coordination, matching normalized image and text order, native text request and clipboard both equal reviewed preview, no writes. Other coverage includes shared seven-person saved midnight order, unchanged staff after retiming and DST, stale/failed/share guard, image preparation, preview refresh/close, simultaneous native action and copy and explicit breaks opt-in. The first candidate full run passed 71/72, one Chromium locator detached during scroll as Actions rendered; all 16 repeated clock-change cross-screen cases and the final full 72-case run passed. Actual 320 dark provisional preview shows its full review warning before any duties; generated image preserves original warnings and order. Node 22 verify:ci passed without relaxing bundle limits. All sends/clipboard and roster operations were mocked, no real email, external share or physical-device checks.

### 88.425 · Keep delayed authentication feedback with the submitted form

The 78 isolated 88.424 launch, standalone dock, onboarding, Appearance, sign-in, password reset, update details, account restriction and history checks passed. A stronger mock delayed password sign-in or account-creation failure after switching tabs, switching back, changing email or password, or receiving a rejected promise. Twelve of fourteen baseline cases failed because the old error appeared against the new form. The unchanged form still reported its correct error.

One submission now owns its pending feedback and button until the request/authorisation finishes. A later unsuccessful response cannot replace a different form or another status. Changed email/password gets an explicit retry instruction instead of a misleading credential rejection. The five identical connection messages share one constant; the existing source budgets remain intact. Successful sign-in, confirmation-email instruction, recovery errors and retry behaviour continue through existing auth functions. No permission, account, roster, backend, schema or notification changes.

22 focused and 78 adjacent Chromium/WebKit mobile checks passed on 88.425, with synthetic auth only and external requests blocked. The 320px dark review shows the new retry instruction beside the current details. Node 22 verify:ci passed. These checks do not establish physical-device or live authentication behaviour.

### 88.426 · Bring verified publication preview into view

62 isolated 88.425 Full roster search, live staffing filters, workload, published boundaries and permanent-team scenarios passed. A new stronger read-only publication review found eight failing baseline cases: actual 320px dark enlarged-text screenshot showed the verification result below the dock, focus stayed on Preview, and five-person rows displayed an empty Reliever label. The narrow range buttons also spilled their enlarged labels past their borders.

Share the existing permanent-team reveal routine so the verification result is focused and scrolled into view. Give the preview rows a named keyboard-focusable scrolling region, show full-night cover instead of an empty Reliever only where no reliever exists, and let publishing ranges reflow without reducing text. The existing reference and establishment checks, published data, date calculation, confirmation and write handling are unchanged. Verification failures still cannot publish; cancelling the explicit confirmation or changing the date leaves the original publication and rotation untouched.

Final 74 mobile Chromium/WebKit cases passed, including 12 focused checks for five- and six-person preview, date change, cancellation, failure visibility, keyboard scrolling and enlarged-label fit. Actual 320px dark screenshot shows verification status in view. Node 22 verify:ci and source budgets passed. Synthetic fixtures with external blocked; no real roster or administrative write, and no physical-device claim.

### 88.427 · Simplify and clarify changed assignment comparisons

54 isolated 88.426 confirmation, refresh, draft and update cases passed. Actual narrow and enlarged-text confirmation screenshots revealed role names flush against the painted edge and fallback compared names only 13px despite enlarged typography. Fourteen strengthened baseline cases failed. In the React comparison, the two extra bordered cards also took space without adding information; at 320px enlarged text the example was 267px high.

Canonical CSS gives each comparison 12px horizontal insets, removes redundant inner borders while keeping explicit Rostered and This night labels and current accent, and applies the established body font to fallback names. Stack narrow and enlarged fallback names with the arrow pointing down. Focus, full-plan contents, reasons, existing times and all mutation/confirmation rules remain unchanged. The 320px example uses 22.5px names in fallback instead of 13px and React comparison is about 28px shorter, without changing React text scale.

Final 68 confirmation and 58 adjacent Night/Changes/Breaks cases passed (126 total, 14 focused). Actual 320px dark React and fallback screenshots show the complete long incoming name, clear hierarchy and inset text. Node 22 verify:ci and source budgets passed. Synthetic fixtures, external requests blocked; no physical-device claim or live roster writes.

### 88.428 · Make notification-device removal understandable

Six strengthened exact 88.427 baseline cases failed on mobile Chromium/WebKit: a failed remove request appeared to do nothing, success silently changed the list, a pending button looked available, and focus disappeared after rerender. The generic notification header immediately replaced the result. In 320px dark enlarged-text screenshot the same device row remained with no visible reason.

Show named pending, failed and successful results in the existing device disclosure, without another card or permanent message. Prevent repeated removals and mark their buttons unavailable while a request is pending. Restore focus to the same row for retry, the disclosure after a confirmed remote removal, or Enable after removing this device. Scope completion to the original account and clear its feedback and pending action when switching accounts. Preserve the existing owner-scoped delete, device registration and notifications preference contract. No changes to permissions, roster data or backend policy.

Final 68 isolated mobile checks passed (14 focused across 320/440px and 812px landscape). They cover failure, retry, repeat prevention, named result, current subscription removal, account switch during removal, unchanged other devices, adjacent preference/device actions, notification routing, and account/keyboard navigation. Actual 320px dark failure and success and 812px landscape failure screenshots reviewed. Node 22 verify:ci and source budgets passed. No actual subscription or live staff data changed; no physical-device claim.

### 88.429 · Restore clear dropdown cues in Assignments

102 baseline role editing, staffing records and overtime scenarios passed, but the actual 320px dark enlarged-text assignment sheet showed nurse pickers with no dropdown affordance. The earlier layered select gradient was erased by the themed background shorthand; the native arrow was also suppressed. All 24 strengthened baseline checks across four to seven nurses and a seven-person cover vacancy failed; custom arrow was absent, and the cover picker had only 17.5px right padding.

Restore the existing themed dropdown indicator in the canonical information-layout CSS for enabled role and cover selectors. Preserve the role picker’s 35px gutter and give the cover picker the same space so long selected names cannot overlap the arrow. The existing conditional full-name preview still shows the entire name only if clipped. Preserve disabled appearance, role choice options, current focus, selected date, save/cancel and all staffing and Pager rules.

All 24 focused tests and 124 adjacent Chromium/WebKit mobile checks passed (148 total). They cover four to seven nurses, 320/440/812px, dark/light, enlarged text, selected nurse swap and return without saving, long cover names, absence reasons, stale records, pending Restore, Pager order and failed theatre save. Actual 320px dark role and cover and 440px light Pager-role screenshots reviewed. Node 22 verify:ci and source budgets passed. No live data or physical device changes.

### 1 January 2027 — 88.430: share recovery

- Reproduced eight failures across Chromium and WebKit: when the reviewed night changes while Share as image, Share as text or the live-link control has focus, focus does not move to Refresh roster; the disabled sharing choices still occupy the recovery view. On a 320px dark enlarged-text phone, unused disabled choices were clipped below the dialog.
- While the preview is withheld, show only the full-width Refresh roster action, keeping the date, authorised-recipient note, disabled breaks choice and existing recovery status. Restore focus from any invalidated preview/choice to the existing refresh or unavailable-night close action. Once a fresh preview exists, the normal sharing choices return. No change to sharing permission, data contents, clinical rules, read/write guards, timing, duplicate protection or send behaviour.
- Fresh Node 22 `npm run verify:ci` passed. 152 Chromium/WebKit mobile sharing and adjacent checks passed, including eight new recovery cases with mocked native sharing/clipboard and no production writes; 74 earlier baseline cover/review/absence/overtime cases passed after reconstructing the exact prior release. Reviewed actual 320px dark and 440px light WebKit screenshots. Physical iPhone/VoiceOver not verified.

### 1 January 2027 — 88.431: Chat delivery

- Isolated synthetic realtime callbacks reproduced eight inbox failures: callbacks from a removed channel or prior signed-in session could still update the inbox, and repeated delivery of the same two messages showed five unread (including the removed-channel event) and replaced the latest preview with an older message. Four further active private/team cases reproduced a badge of three from one delivered message whilst reading older history; transcript already contained one copy.
- Guard all realtime callbacks by the current channel, transport and account, and invalidate the channel before removing it during teardown. Track a bounded session-only set of recent incoming IDs; ignore repeated deliveries and known transcript rows, count unread only for new unread messages, preserve the newest preview, and clear the set on teardown. Already counted overview messages and older acknowledged messages cannot inflate unread. Late asynchronous reply preview renders remain tied to their originating cache. The existing message-send, read receipt, RLS, retention and staffing contracts are unchanged.
- Fresh Node 22 `npm run verify:ci` passed, including a deterministic transport replay/current account test. 150 mobile Chromium/WebKit cases passed, including the 12 reproduced inbox and active-thread failures. Actual 320px dark and 440px light screenshots show two unread and the latest preview. The older broader baseline was 141/142; pinned the historical date as an explicit manual selection in the intermittently failing Night colleague shortcut fixture, then independently verified all four fixture cases against unchanged 88.430. Tests use synthetic sessions and mocked transport; no real messages, clinical writes, or signed-in production data accessed. Real-device/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.432: live Chat refresh

- Twelve isolated mobile cases reproduced an older overview/count response clearing a just-delivered unread count, replacing a newer conversation preview or bringing back a deleted preview. The deterministic adapter test also reproduced the lost unread count. These were synthetic timing races, not evidence that a specific production message was lost.
- Extend the existing overview/read-receipt revision guard to accepted deliveries, successful sends, visible edits, new conversations and directory changes. Stale overview responses do not replace newer local state; reuse a newer valid request or retry once immediately, then schedule the existing debounced refresh if a new change arrives during retry. Stale count responses schedule refresh as before. Check originating transport and session generation. An older send completion cannot replace a newer conversation preview. No changes to server data, access policies, clinical rules, message-send rules or read-receipt contract.
- Fresh Node 22 `npm run verify:ci` passed, including deterministic stale count, deleted preview, send completion and bounded retry cases. All 162 mobile Chromium/WebKit Chat and adjacent cases passed, including 12 new reproduced races. Reviewed actual 320px dark enlarged-text inbox screenshot showing the latest arrival with one unread. No real messages, actual sign-in, patient data or production writes; physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.433: Chat transcript loading

- Twelve isolated mobile cases reproduced an earlier Team/private recent-page request replacing a live message delivered meanwhile. Team preview could regress to the earlier message. In the synthetic account replacement case, an outstanding Team query blocked the new query and then populated the old session's transcript and reply cache. This is a reproduced fixture timing failure, not evidence that a real user's messages were disclosed.
- Merge fetched rows with newly delivered/changed rows by message ID, in chronological order; fresh Team recent pages still replace unchanged older history. Preserve unresolved sends and remove only failed placeholders with a matching confirmed client ID. Overlapping pages do not duplicate messages. Keep the latest preview monotonic. Scope Team query results to their exact current request/transport/account/generation, checking before and after the reply lookup; private recent query retains its existing thread token plus account/transport/generation guard. Clear session-specific paging state, transcript hosts and outstanding Team request on teardown so a new session can load immediately. No messaging, RLS, retention, clinical or staffing contract changes.
- Node 22 `npm run verify:ci` passed, with deterministic page-merge/overlap/confirmed-send cases. All 174 mobile Chromium/WebKit Chat and adjacent cases passed, including the 12 reproduced load races. Actual 320px dark screenshots show both fetched and newly arrived messages and only the current account's synthetic transcript after changing sessions. No real data, messages or production writes; physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.434: clearer staffing recovery

- 192 baseline staffing cases passed. Ten strengthened mobile tests reproduced cramped connection feedback and a secondary-looking Refresh roster action; at 320×420 and 812×390 the actual retry button was below the visible scroller after focus moved from a disabled Save action. Actual 320px dark screenshot showed the warning without a usable Refresh button.
- When a saved-roster recovery is available, reveal the focused warning and Refresh roster together if the viewport accommodates both; keep focus and selected date/draft unchanged, otherwise prioritize the existing focused element. Style the enabled retry as the primary action and give focused conflict/connection feedback an inset, padded ring. Preserve offline, maintenance, checking, save protection and all existing staffing/clinical rules.
- Node 22 `npm run verify:ci` passed. All 202 Chromium and WebKit mobile staffing cases passed, including 10 new focused recovery cases; actual 320px dark portrait and 812px light landscape screenshots visually confirm the entire reason and full-width Refresh control visible without a separate scroll. Mock refresh preserves the chosen nurse, reason and date and re-enables save; no roster write. Physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.435: confirmation recovery

- Six strengthened modern/fallback mobile cases reproduced an unverified confirmation footer showing an unusable disabled Confirm plan button between the warning and a secondary-looking Refresh roster. Actual 320px dark screenshot confirmed the unnecessary full-height action.
- While the confirmation-specific refresh is shown, hide only the already-disabled Confirm button and make the enabled Refresh roster the primary action. Keep the existing warning, date, verification, pending/duplicate protections, full-plan disclosure and guard unchanged. Confirm returns only when the existing live state permits it; this does not change confirmation logic.
- Node 22 `npm run verify:ci` passed. 154/162 adjacent cases initially passed; eight seven-nurse fixture cases reproduced the same failure on unchanged baseline: the setup lacked an active mocked subscription and expected a second direct Confirm write after an unverified result. Corrected the fixture to set a live synthetic account and require the established refresh-first guard, assert the disabled action cannot create a second write, and retain all dated/reflow/refresh and handoff scenarios. All eight corrected cases pass independently on unchanged 88.434 and on 88.435, for 162 final checks. Actual 320px dark and light fallback screenshots show the warning, single clear refresh and more available plan context. No real roster data changed; physical device/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.436: readable Pager coverage

- Five of ten strengthened synthetic mobile cases reproduced an overlong Pager surname clipped by the coverage list. Actual 320px dark screenshot showed the same truncation in all three saved Pager turns, obscuring the distinction between similar names.
- In Breaks, allow full coverage names and notes to wrap across the row. At phone widths, put the turn/part label and interval together on a scan line, with the full name below; full-night cover notes retain their natural reading order. Preserve five-, six- and seven-person allocations, dates, saved times, headings, status, coverage notes and the existing Pager calculations.
- Fresh Node 22 `npm run verify:ci` passed. All 140 Chromium and WebKit mobile cases passed, including 12 new four-width and landscape cases with long similar names, 5/6/7 staff, midnight turn checks, and zero writes. Actual 320px dark screenshots confirm the full names and times are readable and full-night cover remains distinct. No real roster data changed; physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.437: readable Night Pager timeline

- Six of twelve strengthened mobile layout cases reproduced split Pager intervals at narrow widths or enlarged type. Actual 320px dark screenshots showed start and end times wrapping onto separate lines in the seven- and six-nurse timelines.
- The timeline now adapts to its own available width and text size. Use compact labelled rows if full ranges cannot fit side by side; retain the horizontal timeline when enough space exists. Use tabular numerals and keep each range intact, with the original selected-turn colour and live marker unchanged. No timing, role allocation, clinical guidance or connection logic changes.
- Fresh Node 22 `npm run verify:ci` passed. The first strengthened candidate run incorrectly expected a current marker on one- and two-part schedules; those existing models do not supply timeline bounds, and the fixture now verifies that unchanged behaviour. All 136 final Chromium/WebKit mobile tests passed, including 16 strengthened cases for 5/6/7 staff, midnight and 23:30, stale/live marker, narrow portrait and landscape. Actual 320px dark and 440px light screenshots show complete ranges with the appropriate layout. All synthetic writes blocked; no real roster data changed. Physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.438: staffing record action sheets

- Ten strengthened mobile cases reproduced an absence reason / record author set at a fixed 11px even when the selected date and actions enlarged. Actual 320px dark screenshot showed the tiny reason and author under the date, and indistinguishable filled backgrounds for Edit and destructive Remove.
- Use the existing scaled caption for the reason, actor and timestamp; name uses the section type, remove the redundant visual eyebrow, and use neutral grouped action rows with distinct edit/accent and destructive text. Cancel remains separate and the keyboard focus ring is inset. Keep record identity, selected night, reasons, timestamps, conflict and removal safeguards unchanged.
- Fresh Node 22 `npm run verify:ci` passed. All 146 final mobile Chromium/WebKit cases passed, including 10 strengthened cases with dark/light, 320px through landscape, enlarged type, 4.5:1 minimum reason and destructive-action contrast, visible cancellation and zero writes. Actual 320px dark screenshot confirms the more readable reason and separated actions. Existing record conflict, dated absence, overtime reassignment and removal tests remain green; no real records changed and physical iPhone/VoiceOver verification is outstanding.

### 1 January 2027 — 88.439: immediate staffing record review

- Eight of ten strengthened mobile cases reproduced an open staffing record menu continuing to show the old reason or available Edit/Remove choices after a colleague edited, removed or reassigned that record, or the selected night changed. Two unrelated-night controls remained valid. Actual 320px dark screenshot confirmed the stale metadata and choices remained until a tap; the existing click-time guard still prevented the unsafe action.
- Recheck the existing record signature and dated/session guard on the already-published Changes render event while the menu is open. If invalidated, immediately show the existing warning with the original nurse/date, remove obsolete metadata and choices from view and accessible description, and focus the warning. Keep the click-time check to catch mutations arriving before render. Clear the open-menu callback on close; a new menu gets only its own context. Return focus to the surviving row / staffing entry or new date after close, with the established focus-and-scroll helper. No shared-data, clinical or permission changes.
- Fresh Node 22 `npm run verify:ci` passed. Initial targeted testing caught three focus-return regressions; repaired and all corresponding cases passed. Broad mobile run passed 152/156; four historical tests required an extra tap of the now-hidden stale action. Updated those tests to verify the immediate warning plus explicitly queued hidden-button activation is blocked, keeping original date, reopen, reason, and no-write/confirmation checks. Retained a pre-render click-time race test. All 40 focused rechecks passed, yielding 156 final mobile Chromium/WebKit cases. Actual 320px dark screenshot confirms the dated warning and single Close choice. No real roster data changed; physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 88.440: predictable screen and dock navigation

- Twelve of sixteen initial synthetic gesture cases reproduced an in-progress content or dock swipe overriding a newer route, modal or selected day; four normal swipe controls passed. Eight additional cases reproduced a secondary Chat/Activity screen being silently treated as Night, both causing an unexpected swiped page change and preventing intentional dock return to Night.
- Tie gesture completion to the actual starting screen and selected date. Invalidate gestures interrupted by a route/date/modal change, including brief dialog openings, and suppress their compatibility click. A normal same-night refresh does not interrupt the gesture. Content swiping remains available on the four primary roster destinations; other screens keep their own gesture context and deliberate dock swipes can reach any core tab. No tab, clinician workflow, date or data policy changed.
- This follows Apple's toolbar guidance on consistent navigation and common actions (https://developer.apple.com/design/human-interface-guidelines/toolbars). Fresh Node 22 `npm run verify:ci` passed. Final 147 Chromium/WebKit mobile tests passed (one CDP-only case skipped in WebKit), plus seven Chromium touch smoke checks, including actual emulated touch and a subsequent intentional dock swipe. Two old smoke fixtures reproduced the same failures on unchanged 88.439: absent synthetic staffing controls and clicking an intentionally hidden dock after scrolling. Use the existing synthetic review fixture and reveal the dock by a small upward scroll while remaining scrolled; corrected tests passed on both baseline and candidate. All 154 final checks passed. Actual 390px dark screenshots show the intended newer screen retained and Chat dock return works. No production writes or messages; physical iPhone and VoiceOver unverified.

### 1 January 2027 — 89.0: next listed night from Night

- Four read-only baseline mobile journeys (320px dark and 440px light, Chromium and WebKit) confirmed that a nurse absent on two consecutive published nights had to leave Night, choose Full roster, enable My nights, navigate to the next month, expand the matching date and open it. The off-duty card offered only Team timeline. Before screenshots captured the dead end. This is a practical shortcut inspired by When I Work's personal-schedule view (https://help.wheniwork.com/articles/viewing-your-personal-schedule-computer/) and Apple HIG Buttons (https://developer.apple.com/design/human-interface-guidelines/buttons).
- Show a single Next listed night row with its full date only for a named nurse who is absent or not listed on the selected night and has a later published team membership. Use the existing effective working-name calculation, including replacement and overtime entries and excluding recorded absences. Open the exact date in Night in one tap, keeping the Changes and Breaks dates aligned. It is not a prediction of all duties or a confirmation of the future allocation. Retain the Team timeline, Focus and existing current/next roster shortcut. Hide the new row when already working, no name is selected, or no future published match exists. No backend, staffing, clinical or permission changes.
- Fresh Node 22 `npm run verify:ci` passed. All 120 mobile Chromium and WebKit checks passed: 48 focused cases (absence, cover, replacement, working, no identity, no match, Focus and last published night; 320/390/440px, enlarged type, dark/light, keyboard/touch, date sync and zero writes), two guide/quiet-navigation checks and 70 adjacent Night, Breaks, timeline and Full roster cases. Inspectable 320px dark and 440px light screenshots show the labelled readable date and existing team timeline. Night lesson and complete guide use generation 27 without replaying on ordinary navigation. Physical iPhone/VoiceOver verification remains outstanding.

### 1 January 2027 — 89.1: compact everyday controls on smaller screens

- Four read-only Changes walkthroughs covered a quiet five-person night, absence/replacement, seven-person overtime and the existing short-staffing warning. At 320px with enlarged text Chromium wrapped the long return action; at 390px both staffing add rows wrapped because the decorative plus duplicated the word Add. At 320px standard text the two rows occupied separate lines despite fitting more compactly. Ten of fourteen strengthened baseline mobile cases reproduced Changes layout failures; four direct Night/Breaks navigation controls passed. Screenshots captured the excessive vertical space.
- On short phone viewports, show the complete selected date on a compact native-picker rail, preserving enlarged text, full-date reflow, touch targets, previous/next arrows and the distinctive date hero on taller screens. Use a return arrow and shorter visual label, retaining the existing full accessible name, exact destination and automatic-follow behaviour. Remove the redundant plus from Add absence and Add overtime, use adaptive columns when their text comfortably fits, and retain stacked actions at larger text. This follows Apple HIG Buttons and WCAG 2.2 reflow/target-size guidance (https://developer.apple.com/design/human-interface-guidelines/buttons; https://www.w3.org/TR/WCAG22/).
- At 320px / enlarged text, the date rail decreased from 64 to 44 CSS px and the wrapped return action from 67 to 44px in Chromium. At 390px the staffing entry row decreased from 81 to 52px (after an initial Chromium overtime wrap prompted 8px horizontal padding). At 320px / standard text the two actions fit side by side, removing a 60px row. Larger text still wraps without clipping. Actual dark 320/390 and light 440 screenshots confirm readability. Fresh Node 22 `npm run verify:ci` passed. Fourteen strengthened mobile cases and 124 adjacent Chromium/WebKit checks passed, including large and short viewports, date input/arrow geometry, following the selected roster, focus/receipt return, staffing dialogs, contrast, the new next-listed-night shortcut and guide. No live writes, staffing rules or backend changes; physical iPhone and VoiceOver unverified.

### 1 January 2027 — 90.0: share a ready plan directly from Night

- Four isolated baseline mobile journeys confirmed that both untouched standard nights and completed manual plans required opening Actions then Share night plan to get the existing preview. The team assignment status card displayed Plan ready or Plan confirmed without an action for sharing. No sends or writes. Apple's sharing guidance recommends a convenient share placement and reuse of system sharing (https://developer.apple.com/design/human-interface-guidelines/collaboration-and-sharing).
- Add a single share-icon and Share plan action inside the existing team status card only for a complete ready or confirmed night with no warning or required allocation/confirmation work. The accessible name Share plan from Night distinguishes the contextual action from the existing Actions entry. One tap opens the existing authorised, dated, live-refreshed preview; it does not copy, send or share anything automatically. All existing image/text/link/email/Messenger options, the explicit authorised-recipient instruction, warnings, Focus and Full roster flow remain intact. Pending, provisional and stale states keep their existing priority actions; the share preview remains reachable from Actions. No staffing policy, clinical calculations, backend or permissions changed.
- Fresh Node 22 strict CI passed. Initial direct feature checks passed but adjacent sharing tests found the identical accessible label could select two entry points; distinguish the shorter contextual Share plan label from Actions, then run all checks again. Actual dark 320px and light 440px screenshots show a clear, familiar share action without another card. Night guide generation 28 describes the shortcut with no automatic tutorial replay.
- Final 18 feature/guide and 128 adjacent mobile Chromium/WebKit checks passed (146 total), including ready five-person, confirmed five/six/seven, pending and stale controls, exact dated preview, keyboard/touch, close and focus, and existing image/text/link/copy and break/Pager paths with mocked sends. No live sharing or roster writes; physical iPhone and VoiceOver unverified.

### 1 January 2027 — 90.1: bring assignment actions into view

- Four isolated baseline Changes → Assignments walkthroughs identified a concrete issue: after opening a normal five-nurse plan, Edit assignments was below the complete role list, and a saved seven-person team displayed its full list before the required Set Pager times action. Eight of twelve strengthened mobile baseline cases reproduced the buried actions; four vacancy/four-person cases were unaffected. At 320px with enlarged text Edit assignments started roughly 689px down in a 490px viewport; at 440px the six-person Edit action started ~988px down; the seven-person Pager action started ~1176px down at 320px and ~1000px at 390px. The existing enlarged-role-list styling only targeted one summary container, leaving the seven-person review in cramped columns at 390px.
- Move the existing collapsed Edit assignments control before the current assignment list, but still after cover/Pager prerequisites. The saved seven-person team awaiting Pager setup gets its existing Set Pager times action immediately below the status summary; keep team allocations immediately after the action, with the original proposed intervals and explanation later. A saved draw retains View Pager times in the review below its list. Extend the existing enlarged-text single-column rule to the actual seven-person review. Do not duplicate actions, change confirmation placement, preselect cover, change roles or period calculations, remove clinical detail or move user data. This follows Apple HIG Buttons and the standing WCAG reflow criteria.
- Final 320px screenshot shows Edit assignments at ~139px, six-person action at ~353px, seven-person Pager action at ~365px (390px ~321px). All actions fit in the initial sheet viewport and the first role group follows the seven-person action within 18px. A first candidate passed but placed the entire Pager explanatory list before the role groups; final ordering keeps roles close. Strict Node 22 CI passed. Twelve focused, 106 adjacent and 46 workflow mobile Chromium/WebKit checks passed (164 total); vacancy, four-nurse setup, saved/unsaved cover, role editing, Pager redraw/loading and confirmation flows included. The initial focused test incorrectly required a disabled Save action in an untouched editor; actual established behaviour hides Save until an edit, so the final test retains that invariant. No real roster data changed; physical iPhone and VoiceOver remain unverified. Existing Changes guide describes the same buttons and required steps accurately.

### 91.0 — Recall previously added overtime names (2027-01-01)

On the 90.1 build, four read-only phone reviews (320px dark and 440px light, Chromium and WebKit) showed a blank overtime sheet despite available historical suggestions. Typing was necessary to discover the native datalist. The existing date-specific suggestions are now presented as up to three explicit, tappable names while the input is empty. The existing filter excludes nurses already rostered or recorded as overtime for the selected night. Choosing a name fills the editable input and focuses Add overtime; it does not save. Typing hides the shortcuts; clearing restores them. The original datalist remains available for additional names. No change to clinical rules, permissions or the save path.

References: [Apple HIG: Entering data](https://developer.apple.com/design/human-interface-guidelines/entering-data), [Searching](https://developer.apple.com/design/human-interface-guidelines/searching). Before/after screenshots checked for narrow dark and wide light layouts; tests cover 320/390/440px, keyboard and touch, date filtering, no writes before explicit confirmation, cancel, and excluded/empty suggestions. Synthetic test save targets exactly the selected date and nurse. Initial adjacent regression exposed an ambiguous accessible group name; final group label is "Previously added names". Final built candidate: 12 focused + 54 workflow + 84 adjacent browser checks passed; strict Node 22 CI passed. No production roster writes.

### 91.1 — Clearer assignment review (2027-01-01)

Four isolated 91.0 mobile audits at 320px dark and 440px light, enlarged text, in Chromium and WebKit showed the year omitted in the selected-night assignment header despite the date picker containing it. The two theatre names were joined with a plus sign, so a long name wrapped into the next name. The generic "Assignments" subheading occupied 32.9 CSS px and was the only visible child in the completed cover section, duplicating the sheet title. For the completed standard review, hide only that generic subheading, retaining specific cover, Pager and team headings. Display the full date with abbreviated month and semantic time value. Show each theatre nurse on a separate line using the existing seven-person group presentation, without changing role order, break details, clinical calculations or writes.

References: [Apple HIG: Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [W3C WCAG 2.2 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Actual before/after 320px dark and 440px light screenshots show the complete date, distinct names and Edit assignments about 38px higher in the narrow fixture. Node 22 strict CI passed. 6 focused 320/390/440px mobile checks, 92 adjacent assignment/Pager/Breaks/confirmation checks and 4 dated-review regressions passed on Chromium and WebKit (102 total). Synthetic fixture writes blocked; no production records touched.

Next ranked workflow: four read-only synthetic walkthroughs on this build found no shortcut from Changes to the next recorded staffing change. The first changed night was three roster dates away and the next was overtime only. Users had to step through three dates, or leave for Full roster. Consider a single conditional "Next recorded staffing change" row after staffing records, before Activity, using the existing published dates and saved absence/overtime snapshot with no new queries. Keep Add absence, Add overtime and Assignments above it. Test dated navigation, exact absence-only/overtime-only evidence, no match, current/earlier/unpublished records, narrow/enlarged layouts and zero writes; preserve the current selected date picker route and avoid additional cards or claims about unrecorded future changes.

### 92.0 — Next recorded staffing change (2027-01-01)

Four isolated 91.1 phone walkthroughs showed that a nurse reviewing Changes had to step through three published dates to find the next recorded absence and then another date for overtime, or open Full roster. Add one conditional, neutral "Next recorded change" row after the existing staffing actions and records, before Activity. It displays the next later published date and counts of existing absence/overtime records, using the already-authorised snapshot and canonical date ordering with no extra queries. It navigates through the existing date picker change handler, retains the Changes view and date context, and shares the selected date with Night and Breaks. If no later published night has a record, display nothing; current, earlier and unpublished records do not produce the shortcut. No staffing policy, writes, permissions, filters or history changes.

References: [Apple HIG: Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles/), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Before 3 date taps, after 1 shortcut tap in the fixture. The initial proposed title wrapped in the 320px dark enlarged-text screenshot, so it was shortened to one line in the final design. Final 10 focused checks (320/390/440px, dark/light, keyboard/touch, actual 2027 fixture, combined and overtime-only changes, no match, date/dock focus, zero writes), 2 guide checks and 100 adjacent browser checks passed on Chromium and WebKit (112 total). Strict Node 22 CI passed. No production roster records touched.

Next ranked Breaks review: 4 read-only 92.0 synthetic seven-nurse journeys at 320px dark/midnight and 440px light/23:30, Chromium and WebKit, confirmed the personal "Coordinate your break" card omits the nurse's own saved Pager duty period even though the same date's Night card and lower Breaks coverage board display it. A nurse must scroll past both theatre break groups to locate their period. Consider showing their own saved, explicitly labelled Pager turn and interval near the personal Breaks heading (not as a fixed break). Reuse the canonical coverage rows and keep the coordination guidance, no new timing calculation. Check pending/no assignment and theatre/full-night controls, both start times and clock-change formatting.

### 92.1 — Personal Pager duty on Breaks (2027-01-01)

Four isolated 92.0 phone journeys confirmed that a seven-nurse Pager team member's personal Breaks card said only "Coordinate your break" and their name, even though Night and the lower coverage board already showed the nurse's saved turn. Show the matching saved coverage row and interval immediately beneath the personal heading, explicitly labelled "Pager duty · turn N". This is not a fixed break time; retain the existing coordination guidance, name, full team coverage and same selected date. Reuse the same coverage-row parser as the team board; do not calculate or alter clinical timing. Show nothing extra for pending Pager times, theatre nurses, full-night Pager cover or incomplete plans.

References: [Apple HIG: Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Actual 320px dark/midnight and 440px light/23:30 enlarged-text screenshots show the labelled personal duty interval without searching the team board. Use wrapping for narrower type and clock-change annotations. Strict Node 22 CI passed. 16 focused browser checks cover turn 1/2/3, both start times, synthetic spring/autumn DST, pending, theatre and full-night controls, equality with Night and team coverage, 320/390/440px and zero writes. 90 adjacent Night/Pager/Breaks/share/assignment checks passed, 106 total on Chromium and WebKit. No real roster data changed.

### 93.0 — Direct staffing records from Night (2027-01-01)

Four isolated 92.1 phone walkthroughs showed the existing team staffing breakdown (e.g. 5 rostered · 1 absent · 1 overtime) was not actionable, despite summarising the records nurses were looking for. Tapping it did nothing; using Changes in the dock opened the top of Changes, and actual records were below the dock even at 440px enlarged text. Replace the existing breakdown with a single full-row target and disclosure chevron only when recorded absences/overtime exist. The existing dated Changes route opens the matching records; focus the existing absence group first when present or overtime group otherwise, with the selected date and dock still visible. No new card, duplicate control, clinical logic, write or query. The original plain count remains unchanged on quiet nights.

References: [Apple HIG: Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Actual 320px dark and 440px light screenshots show the same breakdown with a chevron, direct arrival on the dated record with the nurse/reason visible, compared with the dock route opening the header. 12 focused/guide checks (320/390/440px, dark/light, keyboard/touch, four-to-seven staffing, quiet night, full row targets and zero writes) passed. 90/94 adjacent checks passed initially; the four failures reproduced on exact live 92.1, at the end of the three-way cover test: it expected the old generic recommendation in Focus after dropping to four nurses, although the existing dedicated Review staffing control replaced it. Updated only that assertion to verify the actual dedicated control, hidden generic recommendation, correct dated destination and no writes. Four on unchanged live and four on candidate then passed. Final 106 mobile checks, strict Node 22 CI passed. No production roster data changed.

### 93.1 — Saved night-only role reasons (2027-01-01)

Four isolated 93.0 phone journeys with a confirmed future-date five-nurse role swap showed a Plan confirmed status and changed names on Night, but the reason was absent. The Assignments sheet's Edit assignments subtitle said only Custom five-nurse roles are active, requiring history or the Full roster to learn why. For a confirmed complete night with a valid saved manual role override and nonempty reason, show one conditional compact "Night-only change" row in the existing team status with the actual saved reason and a disclosure indicator opening the same date's Assignments. The Edit assignments summary uses the saved reason rather than the generic subtitle while no draft is active. The same canonical validity check used by the role editor gates the stored value. Routine Pager draw/turn reasons, invalid or missing overrides, quiet nights and unsaved draft reasons do not create the new row. No roster or timing calculation changed and no new writes, records, queries or share content.

References: [Apple HIG: Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Actual 320px dark and 440px light screenshots show the reason inline; shortened the initial two-line title to one line at 320px and allowed long reasons to wrap. 12 focused checks include confirmed five- and six-nurse role changes, long reasons, routine seven-nurse Pager, invalid and quiet controls, future date, touch/keyboard, open/cancel and zero writes. 106 adjacent Night/Changes/assignment/role browser checks passed on Chromium and WebKit; 118 total. Strict Node 22 CI passed. No production data changed.

Next ranked compact Night glance: four isolated 93.1 walkthroughs at 320px dark enlarged text and 440px light standard found the healthy "Live · just refreshed" App health signal occupying 79.16 CSS px (two lines plus 12px vertical padding) while Focus is 44px on the narrow phone, pushing the personal break/colleague facts below the dock on initial view. At 440px the same status fits one line (44.89px). Consider a compact healthy label ("Live · now") and modest padding on constrained width/large type, preserving full accessible label, App health detail, warning/offline/stale copy, focus and 44px target. Compare initial hero position and ensure the first practical details are visible without weakening enlarged text.

### 93.2 — Compact healthy Night signal (2027-01-01)

At 320 CSS px with 20px root text, the healthy freshness button used 79.16px of vertical space, including a two-line routine message. Preserve the full accessible name, exact freshness semantics, disclosure and App health dialog while showing “Live · now” only for the just-refreshed state in a constrained Night controls container. Reduce padding without shrinking type or the 44px target. The original complete label remains on larger layouts, and all warning, offline, reconnecting and older freshness states retain their existing copy and layout. The compact text is redundant and hidden from assistive technology; the button's existing accessible name remains authoritative.

References: [Apple HIG: Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Actual 320px dark initial screenshots at enlarged text show 79.16px → 44px in both engines, giving 35.16px back to the assignment card; at 440px light the full one-line 44.89px button is unchanged. The narrower 26px-text cases and unchanged warnings still reflow. 8 focused browser checks passed on Chromium and WebKit at 320/375/440px, dark/light, with full App health access, keyboard/focus, read-only and reconnecting states, same date and zero writes. Strict Node 22 CI passed. An initial implementation wrapped all labels, adding extra geometry rectangles in a reconnecting word-fit test; the final implementation adds spans only for the healthy just-refreshed label and leaves all other states as plain text. 145 of 146 adjacent checks passed. The one WebKit off-duty Focus rotation test intermittently lost programmatic focus on the fallback text. Exact live 93.1 reproduction failed at the same assertion twice in three attempts; candidate failed once in three attempts. The pre-existing intermittent result is recorded, not treated as a fresh regression or a passing full suite; all affected freshness and connection layout checks and the separate strict CI gate passed. No production data changed.

Next ranked Changes workflow: four isolated review journeys on the 93.2 candidate at 320px dark enlarged text and 440px light found that tapping a recorded overtime nurse's ellipsis opens a menu with only “Remove overtime nurse” and “Cancel”; on the 320px screenshot the destructive action was initially focused. To see the nurse's allocation, a nurse must cancel, scroll back above the record list, and open Assignments. A non-destructive “Review assignments” action in the existing menu could use the existing dated assignment route, making this a direct workflow without another card. The seven-nurse unscheduled Pager team record also shows a green success badge for “Pager team · times to set” even though a timing decision is pending; use the existing amber warning tone for this condition and unsaved allocation cues, retaining the assigned-state green and exact timing rules. Confirm full-size touch targets, first focus, short-screen scroll, saved/awaiting allocations, existing absence/remove/cancel behaviour, zero writes and education before publishing. No clinical logic or data changes.

### 94.0 — Useful overtime record actions (2027-01-01)

Four isolated 93.2 walkthroughs confirmed that opening an overtime nurse record showed only Remove overtime nurse and Cancel, focusing the destructive action even when the nurse wanted to see the allocation. Reaching Assignments required cancelling and returning to the top of Changes. The seven-nurse pending Pager time also appeared green despite a timing decision remaining. Add Review assignments as the first non-destructive choice in the existing record menu, opening the existing Assignments entry for the same date; closing returns focus and scroll to the record when it remains available. When Assignments is unavailable, the route is hidden and Cancel receives focus rather than Remove. Keep the existing record/date/permission checks and removal confirmation unchanged. Unsaved allocation and unscheduled Pager team use an amber warning badge with the existing explicit pending text, while saved turns and valid assignments retain the green badge. The Changes guide explains the menu and the lesson version advances without replaying completed onboarding. No new query, clinical rules, assignment calculation or write path.

References: [Apple HIG: Pull-down buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons), [W3C Focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [W3C Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color). Actual before/after screenshots at 320px dark enlarged text and 440px light show the previously destructive-only menu, the new first focused Review assignments control and pending amber badges. 14 focused browser checks passed on Chromium and WebKit across pending and saved seven-nurse Pager, six-nurse role, awaiting assignment, absence, three-nurse shortage (unavailable review), long name, landscape, touch/keyboard, 44px targets, at least 4.5:1 computed badge contrast, dated assignment entry/cancel/return and guide. 36 adjacent staffing record, removal, absence, overtime and direct-record checks also passed; 50 final mobile checks. Strict Node 22 CI passed (updated expected lesson generation to 26). An initial local adjacent config pointed at the wrong port; corrected and ran all 36 successfully. Legacy asset budget preserved (app-ui 378875 bytes, core 102396 bytes). No production data changed or shared.

Next review: rotate to a different everyday path, such as the full Night-to-share preview on current and future dates with four through seven nurses, and inspect what nurses must scroll through on short phones and at enlarged text; or compare Breaks duty and team overview cues. Reproduce concrete remaining friction before changing. Avoid repeating conflict-recovery polish unless a new consequential failure emerges; existing separate intermittent off-duty Focus rotation test remains known.

### 94.1 — Reach sharing controls without a long scroll (2027-01-01)

Four isolated 94.0 walkthroughs confirmed that the ready Night share preview placed the first Share as image button 806–808 CSS px below the visible dialog body on 320×490 at enlarged text and 594–595px below on 440×620 with a saved seven-person Pager plan. Move the existing native image/text actions above the complete preview only for an all-required-allocations-complete plan. If native sharing is unavailable, the existing Copy for Messenger action occupies that same primary location; if image sharing is unsupported, the text route leads. The authorised-recipient note, Include breaks option and exact complete selectable preview remain; secondary live link, clipboard (when native sharing is available), email and refresh remain below the preview. Provisional and awaiting-review plans retain preview-first ordering, so cautions stay prominent before sharing. Neither export content nor sharing authorization, clinical calculations, recipient selection or write behavior changes. For an unavailable preview, the primary group is hidden and the existing Refresh roster recovery remains the only available action. Feedback follows whichever action was used, and a failed clipboard attempt still focuses the complete selectable preview only if the user has not moved away.

References: [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [W3C Focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Actual 320px dark and 440px light screenshots in both engines show the primary controls in the first viewport (0px below view, 0px scroll to first button) with the full plan continuing below; no smaller type, duplicate action or additional tap. 14 focused layout/browser cases validated image, text and clipboard-only fallback, 320/390/430/440px, dark/light, 44px targets, hit testing, exact copy and live-link behavior and ready/unavailable states. Four comparison journeys and four explicit provisional-to-ready journeys passed, preserving the initial provisional preview and no real send. The first implementation moved all plans' controls above the preview; a regression test identified that a provisional plan could push its first text line out of view, so the final layout keeps provisional/awaiting-review preview first. Updated older tests to check the user-facing outcomes (visible Copy without requiring scroll; visible feedback adjacent to the actual Copy location rather than assuming it always follows the preview) and restored existing WebKit changed-preview feedback/first-line reveal. 178 adjacent sharing, preview, clipboard and roster browser checks passed on Chromium and WebKit; 192 final focused and adjacent checks passed, plus four measured comparison journeys (the targeted rechecks were subsets). Strict Node 22 CI passed. Legacy budgets unchanged at app-ui 378875 bytes and core 102396. No production data changed or shared. Real iPhone/VoiceOver not verified.

Next review: rotate to Breaks and the team coverage board, compare current/next night and saved/pending 4–7-person cases at narrow and typical widths. Look for useful time/group clues and avoid duplicating a control or already-present personal Pager information.

### 95.0 — Pager nurse's saved coverage shortcut (2027-01-01)

Twelve isolated 94.1 phone walkthroughs found that theatrical break members can use Jump to me and see a You badge, but saved seven-nurse Pager duty members must scroll to the coverage board and find their own unmarked turn. The relevant row was 407–673 CSS px below the dock at 320/390/440px enlarged text. Use one canonical own-Pager-coverage matcher for the personal card and the same saved team row. Add Jump to my Pager duty to the existing personal break actions only when the nurse has a saved exact Pager turn and no personal break group; it focuses and reveals their dated coverage row above the dock, with an explicit You label, readable name and interval, and existing surrounding team coverage. Theatre group jumps, pending/unallocated, full-night and off-duty behavior are unchanged. The label is for duty, not a fixed break, and no new break or pager timing is inferred. Reuse the current dated focus helper and extend existing focus restoration to the matching coverage row. The Breaks guide describes the shortcut with its generation advanced, without replaying completed onboarding.

References: [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [W3C Focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [W3C Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Actual 320px dark/midnight and 440px light/23:30 before/after screenshots show the exact saved turn highlighted and the adjacent team visible with one action; prompt focus, full readable labels, at least 4.5:1 You marker contrast, 44px action and zero writes. 14 focused Chromium/WebKit cases passed across turns 1–3, both start times, 320/390/440px, dark/light, keyboard/touch, theatre, pending, full-night and guide. 64 final adjacent checks passed, including large and long-name layout, both DST transitions, changes to break groups and existing date/focus behavior. One earlier landscape fixture timed out opening the personal Night shell before fixture setup; the exact candidate isolated recheck and all final adjacent cases passed. 78 final mobile checks total. Strict Node 22 CI passed. No production data changed or shared, no real device/VoiceOver verification.

Next review: actual Night glance during a saved seven-person Pager turn. Determine whether the correct currently active Pager nurse is discoverable in the existing team row without interpreting start/end times manually. If an actual gap exists, use only canonical UTC turn boundaries/current time and saved validated order with proper freshness/selected date gating; no new timing rules or suggestion that an unsaved plan is active.

### 95.1 — Current saved Pager turn on Night (2027-01-01)

Eight isolated 95.0 phone journeys confirmed that the team Shared Pager row lists all three names and their saved intervals but does not indicate who is currently scheduled to carry the Pager, even while the theatre role above has a Now badge. Add one inline Now marker beside the matching saved interval, with aria-current=time on that person's existing row. Use the same canonical threeWayPagerBounds UTC boundaries and product clock already used by the personal Pager timeline; require the selected date and complete confirmed saved order, matching name and interval, no unresolved cover or pending Pager decision, and the existing live transport/freshness signal. The indicator moves at the exact existing boundary, is absent before the chosen start, at/after 07:00, on another date, in offline/stale or unconfirmed/pending states, and uses no new time or staffing calculation. This is the scheduled duty, not a claim that a physical handover has been observed. No additional card or repeated names; the other two intervals remain unchanged. The clock stops off the Night surface as before.

References: [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color/), [W3C Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color). Actual 320px dark/midnight and 440px light/23:30 screenshots show the marker beside the interval; an initial placement beside the name caused wrapping at enlarged text, so the final layout places it beside the time. 14 focused browser checks passed on Chromium and WebKit at 320/390/440px, dark/light, both start times, all turns, exact boundaries and timer-driven handover, spring/autumn DST, before/after duty, selected night change, online/offline/stale and unconfirmed/pending, with at least 4.5:1 marker contrast and zero writes. 94 adjacent Pager/Breaks/share/assignment checks and 24 existing Night Pager/timeline checks passed; 132 final mobile checks total. Strict Node 22 CI passed. An initial artificial focus-event test triggered a real reconnect path in the isolated fixture; mocked transport and explicit simulated view-clock updates removed that fixture interference, while separate tests assert real boundary timer behavior and offline/stale suppression. No production data changed or shared. Real iPhone/VoiceOver not verified.

Next review: rotate to a different Changes workflow rather than another Pager feature. Inspect the collapsed Activity summary for a loaded selected-date history, with zero and multiple actual entries, pagination, and disconnected/loading states. Consider whether a concise truthful activity count would be more useful than repeating the date already in the Changes calendar; preserve the date context for assistive technology and unknown/loading states. Reproduce actual friction first.

### 95.2 — Activity count at a glance (2027-01-01)

Eight isolated 95.1 phone walkthroughs showed that the collapsed Activity row in Changes repeated the selected date already visible in the sticky date header, giving no indication whether there was anything to review. Use the existing selected-date loaded-history model and native expandable row to show No changes, 1 change, a known count, or a lower-bound count with + for paginated history. The date remains semantic and accessible to assistive technology; if the history is not yet known or the connection is unavailable, retain the previous date label rather than a misleading total. Existing count, paging, row details and actions are unchanged. No new query, card, action or write path. Screenshot comparison at 320px dark enlarged text shows Activity 3 changes in place of Activity 08 Oct 2026 with the date retained above; 440px light, zero, singular and paged screenshots confirm the same hierarchy. Ten focused browser checks passed on Chromium and WebKit across those scenarios, the native expansion, connection fallback and zero writes. Strict Node 22 CI passed. An initial unpublished release description exceeded the existing legacy source budget; shortened only the new release title/description and kept both budgets unchanged (app-ui 378870, core 102396 bytes). No production data changed or shared. Real iPhone/VoiceOver not verified.

All 30 adjacent Chromium/WebKit checks passed, covering selected-night Activity navigation, long names and text, matching Night shortcut, known/unknown history and paging focus. 40 final mobile browser checks passed in total.

Next review: rotate to ordinary staffing entry rather than further Activity or concurrency work. Walk through Add absence and Add overtime on narrow and typical phones from Night/Changes, with four to seven synthetic staff. Measure actual number of taps, readability, form fields and useful defaults; preserve staffing limits, role rules and deliberate save confirmation. Look for an observable convenience or usability problem before changing code.

### 96.0 — Complete overtime names while typing (2027-01-01)

Six isolated 95.2 phone walkthroughs from Night → Changes → Add overtime, with six current synthetic nurses, verified that the three visible previously added picks disappear once any text is entered. For a fourth previously recorded name, typing Conr showed no visible app suggestion although the full Fixture Overtime Conrad remained in the native datalist. The same issue occurred for a long first name. The existing native text entry may offer suggestions depending on browser, but the nurse has no dependable in-sheet pick. Keep the existing initial three choices, native input/datalist, user-entered names and explicit Add overtime save. When the nurse types, filter the existing available-name list to up to three matching choices, including partial names in any word order and accent-insensitive search; each choice still fills the exact full name, never changes identity resolution or adds by itself. After selecting, focus the existing Add overtime action and hide the matches. Already rostered/recorded names remain excluded; unmatched custom names remain possible. No new query, permission, clinical rule or workflow mutation. The guide now explains typing or choosing a matching overtime name, advancing the Changes content generation without replaying completed onboarding.

References: [Apple HIG: Searching](https://developer.apple.com/design/human-interface-guidelines/searching), [Apple HIG: Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced), [W3C Labels or instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions). Actual before/after screenshots at 320px dark and 440px light enlarged text show a previously invisible completion appearing directly below the input, allowing four characters plus one tap instead of typing all 23, without faking native iPhone keyboard behavior. Fourteen focused Chromium/WebKit cases passed across initial/partial/long/multi-token/accent/custom/blocked name scenarios, touch and keyboard selection, 44px choice targets and readable full names, explicit save from six to seven with a mocked write, and no writes on selection or cancellation. Two additional constrained simulated software-keyboard cases at 390px passed, including a scroll-reachable choice, focus on existing Save, then a reachable action when the keyboard closes. Strict Node 22 CI passes. Existing legacy size budgets preserved (app-ui 378866, core 102396 bytes). No production data changed or shared. Real iPhone/VoiceOver not verified.

All 62 adjacent browser cases (existing overtime picks, known names, menu, pause, absence, and date/guide paths) and 28 core staffing interaction checks passed on Chromium and WebKit. 106 total final mobile checks. The absence sheet already presented the selected nurse, reason, date and Save legibly in the reviewed narrow dark and larger light fixtures, so no change simply for the sake of changing was made.

Next review: return to the Changes opening and staffing overview after a recorded absence or overtime, with four to seven nurses and no/ready/pending assignments. At narrow and typical widths, measure how quickly the nurse can identify the staffing decision and reach the primary action, and inspect information hierarchy before adding or moving anything. Rotate away from further overtime-name or concurrency refinements.

### 96.1 — Compact Changes actions (2027-01-01)

Twelve isolated 96.0 phone journeys from Night to Changes with 4, 5, 6 and 7 nurses found that the current assignment card used 120 CSS px at 320px with 20px root text for the four- and five-nurse cases because its subtitle repeated the headcount or longer edit wording. Preserve the same dated entry point, status meanings and read-only warning; shorten only routine labels (Provisional cover, View or edit this night, Ready to review, Saved · Set Pager times). Keep other task, warning and confirmation wording unchanged. Trim the assignment row's horizontal/vertical padding, preserving its large touch target and all labels. A proposed two-column staffing action layout at 320px with enlarged text reclaimed 31px but six existing one-line action-label regressions correctly flagged the wrapping. Discard that experiment; keep the existing adaptive action grid, full one-line Add absence/Add overtime labels at 320px where they need to stack, and text-scale reflow. Do not trade legibility for density.

References: [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [W3C Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). The measured assignment row itself changes from 120→84px at 320px with enlarged text (36px reclaimed) in the four/five examples, and 92→84px in the seven-person and 390/440px examples. Date, staffing calculation, headcount, one-line action labels and native sheets remain intact; 26/32px stress examples retain the existing stacking. Strict Node 22 CI passes after updating the intended text contract (including case-insensitive provisional assertion); legacy budgets preserved at 378834 and 102384 bytes. No production data changed or shared. Real iPhone/VoiceOver not verified.

Final exact candidate: 18 focused walkthroughs covering four through seven, manual and automatic selected dates, 320/390/440px, dark/light and 20/26/32px roots, both Add sheets and Assignments on the correct date, full-width readable targets, cancellation and zero writes. 68 adjacent and 62 core Chrome/WebKit checks passed, including every previously failed one-line action-label case, seven-person assignment/Pager state, read-only label, and plan confirmation. 148 final browser checks, all passed. Exact before/after screenshots confirm shorter assignment cards without shrinking typography or introducing two-line Add labels at enlarged 320px. Final strict Node22 CI passed. No feature-level education change needed for abbreviated copy and spacing; existing workflow is unchanged.

Next review: rotate to a nurse's Night → Actions journey and the communication choices when there is a settled plan versus decisions still pending. Inspect real phone-sized screens, prioritise practical quick access, clear dated context, and meaningful actions before making a change. If the existing layout is satisfactory, move to Chat list/recipient discovery or Breaks rather than repeating the staffing adjustments. Keep no-send fixtures and all existing clinical/data guardrails.

### 96.2 — Practical staffing and communication first in Actions (2027-01-01)

Twelve isolated 96.1 phone walkthroughs from Night → Actions confirmed two actual usability problems. At 320px with four synthetic nurses and enlarged text, the large "Recommended · Cover required" card consumed 167 CSS px and repeated the same cover explanation in the 170px Review assignments card, hiding the ordinary staffing entry behind the sheet scroll. At 440px with five nurses, optional Ask Night Roster appeared before Full roster and Chat, pushing Chat entirely below the visible sheet; the fallback additionally put Search & commands above communication. View breaks used the same checklist icon as review, and Chat and New private message had the same plus-bubble icon.

Keep the existing critical-cover action and route to dated staffing with the full existing accessible warning, but show an aligned amber-accent Cover required row with the explicit "Plan must remain provisional." message. Condense the separate review subtitle to Provisional cover, retaining the existing cover-required semantics and distinct assignment action. The fallback shows the concise "Cover required · provisional" text and the same warning route. No roster rule or clinical status changed. Put the optional assistant and fallback command picker after the existing communication actions rather than between staffing and Chat. Distinguish the existing View breaks clock and Chat inbox/plus-bubble compose symbols, without adding actions or changing destinations. All labels, native preview and existing manual review paths remain in place; no messages sent.

References: [Apple HIG: Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts), [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [W3C Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html), [W3C Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Actual 320px enlarged dark four-nurse card height 167→106px and review height 170→115px together bring Add absence from y=545 to y=429 (116px earlier), now fully visible in the 490px test sheet. Keep the full-size readable subtitle rather than making it tiny to meet an initial overly aggressive 100px height goal. At 440px enlarged light five-nurse, Chat rises from y=603–656 to y=541–593, becoming fully visible without scroll. 16 focused browser checks passed on Chromium and WebKit across 4–7, 320/390/440px, dark/light, enhanced and fallback paths, at least 44px targets, at least 4.5:1 computed warning text contrast, unique break/chat/compose icons, unchanged critical route/date, and zero writes. Strict Node 22 CI passes. No feature-level education change needed: the guide's established Actions destinations remain unchanged. No production data changed or shared. Real iPhone/VoiceOver not verified.

Final 70 adjacent and 34 core browser cases also passed, including live staffing context, keyboard order through Chat/private message/optional AI, exact share preview, fallback recovery, and unchanged assistant access with mocked responses. 120 final browser checks total. Legacy source budgets remain within existing ceilings (app-ui 378818 bytes, core 102384 bytes).

Next review: actual Actions → New private message in the recipient picker, using a mixed synthetic registered/unregistered directory. Measure how quickly a nurse sees available colleagues and can find a name written in a different order; keep the roster inclusion/registration rules and explicit conversation selection. If no meaningful issue, rotate to another Night or Breaks journey. No real messages or contacts.

### 97.0 — Find a private-message recipient sooner (2027-01-01)

Six isolated 96.2 walkthroughs from Actions → New private message with a mixed synthetic directory confirmed that selectable recipients were interleaved with nonregistered people in roster order. The sixth-row registered fixture nurse was below four unavailable entries; at 440px enlarged text only one of three messageable nurses was initially visible. Searching for the existing first and last names in reverse order ("zammit marija") also returned no match even though the same spelling in first-name-first order matched the correct full Maltese name. Stable-partition the picker directory with registered people who have a preferred user ID first, maintaining existing roster order within both groups, in React and native fallback. Keep every nonregistered person visible and explicitly unavailable, and do not modify registration, directory access, identity, mentions, or selection rules. Search normalised name tokens in any order, retaining the existing case/space/accent/Maltese ħ handling. The full exact person's identity remains selected only through their existing explicit button, and the guide now explains registered-first search without replaying completed onboarding.

References: [Apple HIG: Searching](https://developer.apple.com/design/human-interface-guidelines/searching), [Apple HIG: Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields), [W3C Labels or instructions](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions). In the actual 320px dark enlarged-text screenshot the registered fixture recipient moves from row 6 y=829–948 to row 2 y=431–551; at 440px from y=816–897 to y=447–528, and all three registered people are visible initially rather than one. At 320px native fallback row 6→2 and target y=477–521→301–345. Ten focused Chromium and WebKit checks passed, including mixed registered/unregistered directory, both input orders and accent/space variations, multiple matches with explicit unavailable state, no-match, clearing search, correct existing synthetic direct conversation opening without sending or inserting, dismissal, and updated tutorial. Strict Node22 CI passed (app-ui 378839 bytes, core 102384 bytes, chat.js 87580 bytes within unchanged budgets). No new query, real contacts or messages, clinical rules, backend or permissions. Real iPhone/VoiceOver not verified.

Final 28 core and 56 adjacent Chromium/WebKit checks passed, including Maltese name matching, keyboard visibility, directory load/error and fallback paths, exact private recipient discovery, inbox navigation and existing private-thread/message recovery using mocked transport. Total 94 browser checks passed. User-visible result verified in both phone emulations; minimum changes to workflow.

Next review: return to Night as the highest-traffic surface. Inspect four-nurse provisional and six/seven pending staffing with Focus off and on, including the first viewport, useful live role information, and whether warning/action content is duplicated. Preserve the existing clear warning and all routes for provisional coverage. If no concrete friction, rotate to Breaks team group readability and actual duty/scroll behavior. No additional recipient-search refinement unless a new problem is reproduced.

### 97.1 — A clearer provisional warning on Night (2027-01-01)

Twelve isolated 97.0 phone journeys with 4, 6 and 7 synthetic nurses, Focus off/on, confirmed that the normal Night four-nurse Cover required card repeated the count in the date header, wrapped a long critical explanation into a 120px card at 320px with enlarged text, and pushed the top of the nurse's own duty to y=409 behind the dock. Focus already had a distinct concise warning and review route. Apply the same readable amber warning palette as the Actions sheet on the existing normal Night button, with the explicit "Provisional plan only." subtitle and full existing accessible name, keeping the original critical route and all existing staffing enforcement. The visible count remains in the header and the full detail remains accessible. Do not remove the warning or hide critical information; leave Focus and other recommendations unchanged, removing the cover-specific accessible label when that recommendation changes. At 320px normal Night, actual card height is 120→80px, personal role starts at y=369 rather than 409, reclaiming 40 CSS px without smaller type or extra interactions. Wider screens remain readable; screenshots compare 320 dark and 440 light. References: [Apple HIG: Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts), [WCAG Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) and [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced). Strict Node22 CI passed. No clinical logic, new action, backend, permission or production data change. Real iPhone/VoiceOver not verified.

12 final focused Chromium/WebKit browser cases passed, including explicit cover-only warning text/contrast of at least 4.5:1, dated staffing route, Focus's independent accessible warning, and six/seven-person states with no stale cover label or writes. All 40 adjacent cases passed, including Focus provisional-state transitions, existing Actions cover/communication behavior, Night staffing navigation and glance. 52 final browser checks, all passed. Exact before/after screenshots show the personal duty starts 40px sooner on narrow phones. The shorter visible warning must stay explicit; the full critical explanation is retained for assistive technology.

Next review: rotate to Breaks team group readability and personal duty access on current/future nights. Inspect 4–7 actual synthetic staffing cases at typical and narrow widths, measure useful first-viewport information and scrolling, avoid further warning/label work unless a concrete issue emerges.

### 98.0 — Scheduled break group at a glance (2027-01-01)

Sixteen isolated 97.1 phone journeys through Breaks with four to seven synthetic staff confirmed that the team schedule displayed both times but did not identify which group was currently scheduled on break. The personal card could identify the nurse's own group, but a full-night Pager nurse or someone in the other group could not tell at a glance. In pending four-nurse plans, both group headings already said Awaiting allocation yet each repeated Pending final allocation in a large empty row. Add a single readable green Now cue beside the matching team's saved interval, with aria-current=time and accessible Scheduled Now wording. Require a complete confirmed, non-provisional plan with both groups, resolved Pager, valid existing UTC intervals, the selected night, and live transport/freshness; use the existing roster clock and canonical handover boundaries. This indicates the scheduled window only, not a physical handover or observed break. Preserve existing personal card behavior, times, names, clinical rules and actions. Omit only the duplicate empty rows; group headers retain intervals and Awaiting allocation plus the existing primary pending explanation. Guide explains the scheduled marker.

References: [Apple HIG: Color](https://developer.apple.com/design/human-interface-guidelines/color/), [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout/), [WCAG Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color). 440px light screenshots show the current second group on the same row; 320px dark enlarged-text may wrap the period to the next line without clipping, and 26px stress retains a readable marker. In the 320px pending fixture the next header begins 91px earlier, removing two redundant empty rows (approximately 182px together). 30 final focused browser checks passed on Chromium and WebKit, covering five/six/seven, four pending and provisional, full-night Pager, not-yet-started/future/offline/stale/unconfirmed/pending, exact start/handover/end, automatic timer handover without a view event, both Malta DST transitions, enlarged 20px/26px, marker contrast at least 4.5:1, visible text containment and no writes. An initial expanded geometry assertion incorrectly included the clipped screen-reader-only prefix; the final test explicitly measures all visible text nodes in the time line while excluding only that hidden prefix. 86 adjacent and 50 core mobile cases passed; 166 total. Strict Node22 CI passed. No production data changed or shared. Real iPhone/VoiceOver not verified.

Next review: rotate back to Night/Changes before deep-diving another timing feature. Reproduce ordinary nurse navigation from opening a night through the personal duty and relevant future-night information, then inspect one useful missing shortcut or repeated information in the highest-traffic view. If no meaningful issue, review the full-night Labour Ward/Pager nurse's break-coordination navigation to the existing coverage row (no new inferred timing). No more conflict-recovery refinement unless a consequential new defect arises.

### 98.1 — Correct the usual evening breaks (2027-01-01)

Andre clarified directly at 17:20–17:21 Malta: breaks are usually 20:00–21:00 and 21:00–22:00; First Part duty takes Second break. The 98.0 Breaks data incorrectly reused the midnight-to-07:00 theatre duty intervals as the break times. Correct the data model: the usual evening break bounds are independently generated for the selected Malta night at 20:00, 21:00, 22:00 and formatted in Europe/Malta. First break remains Second Part duty; Second break remains First Part duty, including the existing agreed six-nurse Pager mapping. The existing full-night and shared Pager coordination guidance stays unchanged; four-person provisional allocation has no fixed evening window and continues to coordinate with clinical cover. Keep actual overnight theatre duties, Pager order/timing (including 23:30 versus midnight), DST duty handover, staffing, clinical cover and saved records unchanged. Both personal and team Now cues follow the exact usual evening boundaries, not midnight duty. One concise board note explains usual times subject to clinical cover; the active marker does not represent an observed break. Update the tutorial without replaying completed onboarding. User-confirmed correction, not a new inferred rule.

30 focused phone-emulation cases passed, checking both usual periods, actual Malta dates and both DST nights, selected-date navigation, exact evening start/handover/end, no overnight Now, 4–7, pending/unconfirmed/offline/stale and full-night Pager coordination. The same role-swap regression now verifies First Part duty taking Second break at 21:01 local rather than using the overnight theatre handover. 86 adjacent, 54 targeted core and six compatibility cases passed, including original independent theatre clock transitions, same-night focus, staffing arrival, existing Pager times, personal break visibility and read-only warning behavior at the corrected evening time. 176 total, all passed. Screenshots at 320px dark and 440px light, enlarged text, confirm correct labels and readable usual-time cue. Strict Node22 CI passed. No production data changed or shared. Real iPhone/VoiceOver not verified.

Prior read-only current/future Night → Changes → Assignments review of 98.0 (eight cases, all passed) found the manual-current date return action wraps to two lines on 320px Changes, hiding direct staffing actions lower down. After this urgent break correction is live, assess a compact and unambiguous date-follow control or another concrete everyday Night/Changes friction, without touching unrelated clinical rules.

### 98.2 — Recognise your own name in Assignments (2027-01-01)

Sixteen isolated 98.1 phone walkthroughs of Night → Changes → Assignments showed all names in the five-, six- and seven-nurse plans with identical presentation, including similar and very long names. In the 390px six-person Pager example the viewer's name was in a later row around y=931, below a 620px sheet, and the seven-person Pager preview had three unmarked name/time pairs. The app already identifies the viewer in the personal Night and Breaks views, but it did not do so on assignment review. Resolve the saved roster identity against the existing working names for the selected date, using the existing canonical identity comparison. Pass only the resulting professional name to the existing current/proposed assignment model, then emphasise that exact name and add the same compact accent You badge used elsewhere. Do not mark an unselected or off-duty identity, a partial-name match, or another similarly named nurse. Keep groups, overnight theatre periods, saved Pager periods, pending/proposed/confirmed language, actions and actual roster state unchanged. No new button, card, query, mutation or permission. The seven-nurse proposed plan remains explicitly not saved; the marker describes the nurse's identity, not finality.

References: [Apple HIG: Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables), [Labels](https://developer.apple.com/design/human-interface-guidelines/labels), [WCAG Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) and [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Actual 320px dark first-part and long-name screenshots plus 320px light seven-person Pager screenshots show a single visible text badge and complete names/times. 24 final focused Chromium/WebKit cases passed across 5–7, current/future, no chosen name, off-duty, named relief, similar long names at 26px stress, full-night and shared Pager, saved and proposed review, badge contrast at least 4.5:1, visible text containment, no additional controls and zero writes. An initial unselected fixture left the synthetic profile's default name populated, which correctly selected the identity; explicitly clearing the fixture profile and verifying no selected roster name resolved the incorrect setup. 84 adjacent and 30 core mobile browser checks passed, including original assignment preview, explicit save/Pager handoff, role editing, name visibility and personal identity. 138 total final checks. Strict Node22 CI passed. No production data changed or shared. Real iPhone/VoiceOver not verified.

Next review: improve the concrete small-phone date-follow control from the previous 98.0 current/future date walkthrough. Measure its effect across Night, Changes and Breaks when the correct date is manually selected versus automatic, and keep the original accessible meaning and explicit current/next/latest return. If no practical improvement, rotate to another high-traffic flow.

### 98.3 — Reach date controls directly from the scrolled roster (2027-01-01)

Twelve isolated 98.2 walkthroughs of real assigned seven-nurse fixtures across Night, Changes and Breaks confirmed that the compact sticky date correctly stayed visible but was completely passive. After reading the actual team and staffing lists, scroll offsets ranged from approximately 787 to 2,138 CSS px; the full date control was well above the viewport and a nurse had to scroll manually back before choosing another night. Reuse the existing date text as an underlined accent button only while the real date control is covered, with a 44px-minimum hit target and date-first accessible name explaining Return to date controls. Touch or Enter focuses and reveals the existing dated control on the same view, with the original selected night and manual/automatic mode unchanged. The rest of the compact header remains pointer-transparent; the sticky button is hidden/disabled when the date controls are visible, and omitted for non-operational screens. It does not silently select a different night or open an untested native date picker. The ordinary date arrows and date picker remain available. Shorten the manual-current visible label from Follow roster automatically to Follow roster, keeping its full accessible name, exact behavior, and distinct current/next/latest return labels. The actual 320px Chromium Changes button previously wrapped to two lines at enlarged text (67→44px, 23px recovered); WebKit was already 44px. Update Night guide to explain the shortcut without replaying completed onboarding.

References: [Apple HIG: Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons), [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars), [WCAG Target size enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced), [Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name), and [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Actual light/dark screenshots show an underlined date in the same header and the full selector after one activation; sampled screenshot accent/background contrast was 5.97:1 light and 9.17:1 dark. 20 focused Chromium/WebKit cases passed, including 320/390/440 and landscape, 20/26/32px, current/future, Focus, same-date jump and cross-tab next-date/automatic navigation, hit-test only within date button, visible focus, full readable labels, and zero writes. 97 adjacent and 50 core browser checks passed; one existing WebKit CDP-touch-injection case is intentionally skipped because Chromium is required. 167 total passed, one intentional skip, no failures. Strict Node22 CI passed (app-ui 378870, core 102384 within unchanged budgets). No clinical rules, backend, permission, actual roster or message changes. Real iPhone/VoiceOver not verified.

Next review: rotate away from date/assignment presentation. Inspect an ordinary nurse editing an existing absence or overtime record, including whether the familiar menu and currently displayed role/reason are sufficient to tell what can be changed without extra navigation. If no concrete friction, review a distinct Night→team/Chat task or account settings used by nurses. Continue practical improvements and verified QA, not repeated concurrency work.

### 98.4 — Clearer absence editing (2027-01-01)

Ten isolated 98.3 walkthroughs of an existing absence or overtime record on Changes confirmed that Edit absence shows the fixed nurse in a disabled dropdown with the same border, text and chevron as the actually editable Reason field. It looks like both fields can change, even though only Reason can be updated. At 320px with enlarged text the initial form pushed Update absence below the visible sheet. Show the recorded professional name as static, plainly labelled Absent nurse text instead of a misleading control. Keep the existing hidden disabled canonical select value within the same dated sheet and the same verified mutation path, including all safeguards and reason/record checks. Add absence continues to use the normal selectable Nurse field. Preserve the editable Reason, full long reason preview where necessary, unchanged-reason hint, save, cancel and retry; do not touch current overtime review.

References: [Apple HIG: Labels](https://developer.apple.com/design/human-interface-guidelines/labels), [Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [WCAG Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). Actual 320px dark enlarged 20px Chromium: Reason starts 124 CSS px below the sheet body rather than 156px, and the unchanged Update action is fully visible (bottom 463px vs sheet bottom 473px, previously 478px). 320px WebKit 20px: Reason offset 156→92px; 26px stress Chromium/WebKit 191→151px without shrinking the name or reason. At 26px the update remains scrollable, not clipped horizontally. Ten final focused Chromium/WebKit cases passed, including absence reason-only edit/cancel, hidden disabled canonical value, active reason, unchanged and changed update state, and overtime assignment review; zero writes. An initial assertion compared the entire static identity group to the old select alone (omitting the previous separate label); corrected to measure actual Reason position relative to the sheet. Strict Node22 CI passed. No clinical logic, production data, backend or permissions changed. Real iPhone/VoiceOver not verified.

74 adjacent Chromium/WebKit cases passed, including existing mocked dated absence save with exact original identity/reason, write pause and resume, recreated record refusal, add-absence picker, record menu readability, overtime review and removal. 84 total final mobile checks, all passed. Next review: rotate to a different everyday Night/Chat or settings journey, not more absence or simultaneous-edit work unless a fresh consequential defect is reproduced.

### 98.5 — Find existing direct conversations by name (2027-01-01)

Ten isolated 98.4 read-only product walkthroughs of eight existing direct conversations, plus a short-list control, reproduced the need to scroll through every earlier conversation or start a new-chat search to find a colleague. The eighth conversation was well below the dock even at 440px. Add a native, labelled name search to the existing Direct messages section only when there are at least five conversations (or an active query), keeping shorter lists uncluttered. Match all search terms against the existing conversation title alone; support any order, case and accents including Maltese ħ, and intersect with the existing Unread only filter. Preserve original ordering, direct thread identity, unread/read behaviour and group-chat separation. A query stays in the inbox when returning from the thread and clears on account/session teardown; it is never persisted. Clearly distinguish no name matches from no unread conversations or an empty inbox; announce the filtered result count without shifting focus during typing. Reuse the authorized local conversation model; no additional directory, message search, server request, permissions or production data access is introduced. Modern and fallback rendering share the same model and native search input. The guide explains name search in longer inboxes.

References: [Apple HIG: Searching](https://developer.apple.com/design/human-interface-guidelines/searching), [Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields), [WCAG Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages). At 320px dark enlarged-text Chromium, the last of eight rows was previously y=1504 to 1648, compared with the filtered row at y=220 to 364 (dock top 434). WebKit originally y=1406 to 1550, filtered y=279 to 423. At 440px the last row was originally below y=1082; after search the sole result starts y=510 Chromium or y=539 WebKit, requiring at most a short scroll to fully reveal it. The fallback route similarly condenses the eight rows into one. Actual screenshots confirm an accessible native input, clear control, one result and visible dock. Sixteen focused cases passed including 320/390/440px, dark/light, 3/4/5/8 conversations, React/fallback, accented and reordered name matching, unread-only intersection, no matches, no message-body search, no new overview call during filtering, exact direct-thread navigation and return, reset after sign-out and the guide. Strict Node22 CI passed. Clinical rules, staffing data, backend and permissions unchanged; all chat reads and receipts mocked, no live messages or data. Physical iPhone/VoiceOver not verified.

92 adjacent private/team Chat delivery, refresh, transcript, focus, picker and receipt cases and 36 core inbox, unread, Night colleague shortcut, typing space and dock-navigation cases passed. 144 total final Chromium/WebKit mobile cases, all passed. Next review: compare the optional Breaks lines in Share night plan with the user-confirmed 20:00–21:00 and 21:00–22:00 Breaks presentation. Check the actual reviewed/copied preview and preserve the distinction between ordinary break windows and overnight theatre/Pager duty; do not infer new coverage rules.

### 98.6 — Include usual evening break times in shared night plans (2027-01-01)

Andre confirmed first break 20:00–21:00, second break 21:00–22:00 and First Part duty takes Second break. The 98.1 Breaks screen implements these distinct usual evening windows; 98.5 Share night plan's opt-in Include breaks still listed only the group names. Fourteen isolated phone-emulated read-only walkthroughs confirmed the omission across five, six and saved seven nurses and both Malta DST nights. Provisional four and unsaved seven already withheld break groups; preserve that behavior. Use one shared evening-hours constant for the existing Malta-date timestamp model and share preview. Include “Breaks (usual times, subject to clinical cover)” and both time ranges next to the exact existing group names, only when Include breaks is selected and allocations permit. This does not reassign any nurse, change overnight theatre or Pager times, alter clinical cover or imply that a break was actually taken. Copy, text share, email and image already consume the same reviewed preview; no new share destination or external send is added. No change to schema, permissions or staffing data.

An initial local candidate exceeded the unchanged app-ui 370 KiB budget. Keep the scheduling source in one compact constant and shorten existing shipped comments without dropping their retry/guard rationale, not relax the limit. Strict Node22 release gate passed with app-ui 378874 bytes and core 102384 bytes. The deterministic unit assertion now checks both usual intervals and the coordination caveat; its focused run also passes. Physical iPhone/VoiceOver not verified.

14 final focused cases passed: both exact labels match the Breaks model on 5/6/7-person fixtures, including both DST nights; unavailable provisional groups remain excluded; unchecked option omits the lines; copied preview, mocked native text share and PNG image rows match the reviewed plan (no external sends). Dark 320px and light 440px screenshots show both ranges and the clinical-cover explanation; narrow text wraps without clipping. 34 selected core cases passed. Broad adjacent run: 163/164 passed; one existing asynchronous image-ready assertion after refresh timed out once. Repeating that exact test against unmodified 98.5 reproduced the same hidden-image timeout at the same line (5/6 passed); 98.6 exact repeats passed 6/6 and the entire 14-case in-flight file passed in a clean rerun. The test did not select Include breaks; the relevant preview/rendering path is unchanged. All 212 distinct product cases passed in final runs, with the pre-existing intermittent result transparently recorded; no timeouts were relaxed. Exact staged strict Node22 CI passed and staged built files match the tested working build. Next review: investigate whether the pre-existing share-image readiness symptom is reproducible in ordinary nurse use; if not, rotate to a different everyday workflow, e.g. date/name search for future roster nights. Preserve Night/Changes priorities.

### 98.7 — See the usual personal break interval directly on Night (2027-01-01)

Andre confirmed the usual evening breaks in 98.1. Fourteen isolated 98.6 Night → Breaks walkthroughs showed the personal card still only said “Break / First break” or “Second break”, while its theatre duty displayed 03:30–07:00 or 00:00–03:30 prominently. To find the actual evening interval the nurse had to tap through to Breaks. Reuse the already existing authoritative BreakSummary model and the same exact personal group and valid Malta-date evening bounds. Share only a date/group/period snapshot with Night's React personal card, matched to the currently rendered date and personal assignment group, rejecting pending/unresolved assignments and mismatched date/group. No additional queries, identity data, clinical rule, button or action. For an eligible regular group, the existing shortcut now has the group name as its small label and the usual interval as its bold value. Keep the existing tap and accessible purpose; the accessible name includes the interval and clinical-cover qualification. For coordinated full/shared Pager, pending/provisional or absent/off-duty identities preserve the existing no-fixed-time or unavailable display. A saved theatre allocation may still have its existing regular group while a seven-person Pager draw is pending; do not infer a different clinical rule. The usual interval is not a real-time observation, and actual overnight theatre/Pager intervals remain unchanged.

References: [Apple HIG: Labels](https://developer.apple.com/design/human-interface-guidelines/labels), [WCAG Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name), [WCAG Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow). In the 320px dark enlarged-text screenshot the familiar two-column personal fact row now reads First break / 20:00–21:00 beside the colleague, clearly separated from Second Part theatre 03:30–07:00. No extra row or tap. At the 26px stress size the interval wraps rather than clipping, and both the visible hit target and dock remain reachable. 22 focused phone-browser cases passed, including 5/6/7, six-person agreed both Pager parts, six-person pending, seven-person awaiting draw, four-person provisional, coordinated full Pager, both DST nights, 320/390/440px, dark/light and enlarged text. Actual shortcut opens the same dated personal Breaks model, which agrees with its time. Strict Node22 release gate passed with unmodified source budget (app-ui 378877 bytes; core 102384). No production data changed or shared. Real iPhone/VoiceOver not verified.

Four additional final identity/date/role tests passed, including a partial personal model arriving before the Breaks model, exact different-date/group rejection, same-night theatre swap with focus preserved, coordinated Pager, unselected identity, reset and navigation back to the same personal Breaks decision. The first test fixture incorrectly expected the app not to restore a matching signed-in profile name when the local selection was cleared; explicitly supplied an unmatched synthetic profile for the unselected scenario without changing production behavior. 112 adjacent and 54 targeted core browser cases passed, including live role swaps/absences, existing Pager/time boundaries, Night/Breaks navigation, focus, narrow layout and reconnect. 192 total final cases passed. Exact staged strict Node22 CI passed and all staged built assets matched the tested working build. Next review: rotate away from break presentation after the user-confirmed timing, sharing, and Night card are aligned. Inspect a different high-value everyday workflow such as finding future nights by ordinary Maltese date input in Full Roster (lower traffic but previously requested manual future-date changes), or another reproduced Night/Changes usability issue. Do not repeat share/edit-recovery reviews absent a fresh symptom.

### 98.8 — Find roster nights using ordinary date formats (2027-01-01)

Andre has previously asked how to swap assignments on a future date. In four isolated 98.7 phone walkthroughs of that entry point, searching Full Roster for 04/01/2027 or 4/1/2027 returned zero results on 320/440 Chromium/WebKit, although the exact published date 2027-01-04 returned one card. Accept the familiar day/month/year forms with slashes, dots or hyphens, padded or not, whilst preserving ISO and existing textual date/name search. Validate full calendar dates (including leap years) and interpret complete numeric/ISO date queries as the actual roster date, not an incidental update timestamp elsewhere in the plan. Mixed-separator and invalid complete date queries cannot produce a false dated match. Preserve explicit month / all-month scope, My nights, staffing filters, workload, selected roster and Open night → Changes flow; no automatic date change or additional network query. Normalize Maltese ħ and other accent/case differences in the existing local search text, preserving the original names displayed and stored. Keep the optional-domain fallback's ordinary text search. To fit the unchanged source budget, use an equivalent map/join for the existing JSON search text (same four inputs, same separating spaces); the actual date predicate stays in the pure domain module.

References: [GOV.UK Design System: Recover from validation errors](https://design-system.service.gov.uk/patterns/validation/) (accept unambiguous alternative formats), [Apple HIG: Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) (make search scope clear), [Design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles). Final four Chromium/WebKit 320/440 product checks demonstrated seven familiar date strings, including ISO and 04 Jan 2027, each identify exactly the same one dated card, even with synthetic other-night overtime containing the target date in its update timestamp. Invalid dates return none, plain 'hamrun' matches synthetic Ħamrun, My nights and 5/6 staffing filters work, and Open night → Changes preserves the exact date. Screenshots reviewed. Pure domain tests also cover invalid complete dates, leap day, same query not matching a different night sharing an update timestamp, and ordinary text. No clinical logic, live data, backend or permissions changed. Strict Node22 CI passed (app-ui 378875 bytes, core 102384, unchanged source/build budgets). Physical iPhone/VoiceOver not verified.

38 adjacent roster/period/filter/return/workload and 32 selected core browser checks passed, including unchanged staffing scope, search snapshot reuse, exact return and focus, and existing module recovery. All 74 final mobile cases passed; exact staged strict CI passed and staged dist files match the tested working build. Next review should return to Night/Changes, especially checking the maximum-seven-nurses rule Andre explicitly confirmed: the current Add overtime UI and save handler appear to lack a cap guard, while legacy historical additional-staff representation exists. Reproduce using synthetic seven-person and six-person fixtures, preserve historical records and don't change backend or staffing policy without the agreed scope. If confirmed, prevent ordinary new overtime additions at the user-confirmed maximum with a clear actionable message; keep absence/record corrections distinct.

### 98.9 — Respect the seven-nurse maximum in overtime entry (2027-01-01)

Andre explicitly stated that there cannot be eight nurses and the maximum is seven. Eight isolated 98.8 synthetic walkthroughs confirmed that the Add overtime form remained available at a seven-person recorded team via Changes and Actions and attempted the guarded mutation on submission. The six-person control did the same as expected; every actual outbound write was blocked and the actual hospital roster was never read or changed. Enforce the agreed maximum on normal new overtime additions in the updated client: Changes and Actions show the existing Add overtime action as visibly disabled with Max 7 in the title when count is at least seven. Absence and record-review actions remain available. If an open six-person form receives updated staffing that reaches capacity, retain the entered name and give one readable capacity explanation; disable Save and prevent the direct save handler from attempting a new addition. Recheck the selected date's effective count in the guarded mutation callback after freshness checks. When the originally requested nurse is already recorded, keep the same-operation replay/verification behavior; never add a distinct eighth nurse because of the retry. Apply the same cap to restoring a removed overtime record through Undo; correction of other existing factual records remains available. Prefer the actual duplicate/rostered identity explanation if the chosen person is already recorded, rather than mislabelling that as a capacity error. Modern and fallback Actions retain the disabled state after connection/review updates. A synthetic legacy snapshot already above seven remains fully visible, is labelled Above 7 / review staffing on Night and Focus, and offers the exact dated staffing review action. It is not silently discarded or treated as complete in the shared plan; preserve all recorded names, show the over-limit warning, and withhold the optional break groups while the over-limit plan needs review. No staffing rotation, allocation rule, saved record, clinical coverage or actual database/schema/permission changes. This is the updated app's client guard; it is not a new server-side constraint and an old client is not claimed to enforce it.

The raw startup artifact was within five bytes of its unchanged budget. Instead of removing useful safeguards or raising the threshold, the generator now removes only standalone developer comments, empty lines and leading indentation outside protected Acorn AST literal/template/regex ranges. Editable modular source remains readable, license/preserve comments are retained, and deterministic source-architecture checks compare complete executable AST fingerprints of the original concatenation and shipped output (only source positions ignored), with startup metadata/header checked separately. Acorn was already locked transitively and is now explicit at the existing version; dependency lock dry run passed. Formatting-dependent onboarding test now selects the function boundaries and preserves its order assertions. Actual staged app-ui 372790 bytes (was 378875), despite the new guards; core 102384 bytes. Strict Node22 staged CI passed and source/build budgets are unchanged. Screenshot review at 320px dark enlarged text shows Add absence blue/enabled, Add overtime · Max 7 neutral/disabled, a single capacity message in the retained draft, and a visible over-limit warning and Review staffing action in Focus. Real iPhone/VoiceOver not verified.

Final regression evidence: 20 final focused Chromium/WebKit cases passed, including modern and fallback Actions, count transitions between six and seven, direct pre-save and refreshed callback guard, same-name original-operation replay, permitted below-cap restoration, rejected above-cap Undo, and visibly flagged legacy over-limit Night/Focus/share review without deleting or concealing its records. Initial 262 adjacent cases had 261 passed and the one prior-date overtime suggestions fixture appropriately corrected to six effective nurses (a synthetic absence, retaining its two previous overtime records); the corrected cases passed. Initial 72 targeted core cases had 68 passed and four duplicate-after-refresh cases revealed precedence of the new generic capacity notice over specific duplicate-name feedback; restored the specific feedback and retested the entire selected 26-case core subset, all passed. Exact adjacent 114-case rerun and exact final 68 share/Pager/break preview cases all passed. The focused case's initial test-driver timeout after tapping an already-active dock was corrected to reuse the current Changes view; the final focused suite passed. 422 distinct mobile browser cases passed across the broad and final corrected runs, without relaxing timeouts. No production staffing reads/writes or external shares. Exact final staged release gate and artifact verification passed. Next review: verify the user-confirmed maximum also remains clear when correcting absence records and when an existing over-limit snapshot needs review. Do not hide historical records or change database guarantees without separate approval. Otherwise rotate to another high-value nurse workflow, keeping Night/Changes priorities.

### 98.10 — Preview headcount before removing a staffing record (2027-01-01)

A phone walkthrough on 98.9 confirmed that removing an absence while seven nurses are recorded can return an eighth nurse to the calculated plan; the existing action menu and confirmation did not communicate this consequence. The normal six-to-seven correction and a legacy replacement removal also reached the existing mutation entry point. All eight baseline scenarios used local fixtures and stopped before the mocked write. The owner has confirmed a seven-nurse maximum but has not yet decided if a factual absence correction that would exceed it should be blocked until overtime is removed. Do not change staffing enforcement, existing Undo rules, clinical coverage or database guarantees without that specific decision.

The Changes record action sheet now shows the projected headcount in the existing menu without adding a tap. Removing overtime shows the resulting lower count; restoring a rostered nurse shows the higher count. A no-change correction (including a recognised legacy replacement or duplicate absence for the same roster position) does not add a redundant line. The projected count follows the same recognised raw allocation keys, legacy replacement count and overtime records as the established staffing calculation. When removal would increase headcount above seven, the sheet and existing confirmation include a concise warning to review overtime. No new hard block or write guard is imposed, and current records remain editable. Existing above-limit plan review and new overtime guards are unchanged. The forecast uses the currently loaded roster, not a promise of the eventual saved result. No production data, schema, permissions, or staffing rules changed.

References: [Apple HIG: Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback), [Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts), [WCAG 2.2 status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html). The preview is text, not colour alone, uses a status role, and is associated with the existing removal action. Dark 320px with enlarged text and light 390px screenshots show a concise readable forecast and available Edit/Remove/Cancel controls. Ten focused Chromium and WebKit mobile cases passed: ordinary six-to-seven and seven-to-six, warning before seven-to-eight, no-change legacy replacement and duplicate, cancellation before mutation, readable contrast >= 4.5:1, 44px targets, no horizontal overflow. An initial Chromium launch used an unavailable system wrapper; the final repeat with the unpacked browser passed. The 96 adjacent record menu/refresh/removal recovery/overtime/cap cases passed in both engines, all 106 distinct exact-candidate browser cases successful. Strict Node 22 CI passed and exact independently staged build was identical to the tested build. No live system writes or production messages; physical iPhone and VoiceOver remain unverified. Next review: keep the staffing policy decision separate, then rotate to a different everyday Night or Changes visual and workflow improvement.

### 98.11 — Distinguish overnight theatre duty from usual evening breaks on Night (2027-01-01)

Andre clarified that First Part duty takes the second break, and that usual breaks are 20:00–21:00 and 21:00–22:00 rather than 03:30. Earlier releases corrected Breaks, Share and the personal shortcut. The team assignment rows still read “00:00–03:30 • Second break” and “03:30–07:00 • First break”, a visual association that can be misread as the break hours. Fourteen read-only baseline Chromium/WebKit cases inspected the actual team rows and their corresponding Breaks groups for five, six and seven-person plans, saved and pending Pager arrangements, provisional four and both clock-change nights. The dark 320px screenshot made the ambiguity particularly clear. The first review driver tried to tap the intentionally hidden dock mid-scroll; the successful rerun revealed it by scrolling back to the top, with no change to dock behavior.

Night now uses a separate “Duty” line and a labelled “Usual second break 21:00–22:00” or “Usual first break 20:00–21:00” line below the existing names. Reuse the same evening-hours constant, Malta-date bounds and existing formatter as the Breaks screen. The exact times appear only when the canonical plan is non-provisional, within five to seven nurses and the existing Pager allocation condition permits the regular break view; provisional four, incomplete staffing and unresolved Pager order display the existing group label with “Coordinate with cover”, not a newly invented clock time. The existing theatre duty periods including actual elapsed clock-change labels, Pager turns, personal break model, review/share, staff names and clinical policy stay unchanged. “Usual” does not assert that a break was taken; the existing explanatory title reminds users that clinical cover decides. The change replaces ambiguous information in the same row, with zero extra taps, rather than adding a card.

References: [Apple HIG: Labels](https://developer.apple.com/design/human-interface-guidelines/labels), [Typography](https://developer.apple.com/design/human-interface-guidelines/typography), [WCAG 2.2 Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Before/after screenshots: dark 320px enlarged text now separates the duty and break periods with the time kept intact on its own wrapped line where necessary; light 440px shows both labelled times clearly on two lines without another interaction. An initial suffix “(usual)” orphaned at 320px; the final prefix reads naturally. Exact final 16 focused Chromium/WebKit cases passed, including regular 5/6/7, six-person pending Pager order, seven-person pending/saved scenarios, four-person provisional and both DST nights. They compare the actual role rows with the Breaks model, assert correct duty and usual break labels, no horizontal overflow, text containment, contrast at least 4.5:1 and zero mocked write attempts. All 138 adjacent Night, Focus, timeline/Pager, personal-break, Breaks, share-preview and five-person swap cases passed on the exact built candidate; 154 distinct final browser checks, no physical iPhone/VoiceOver claim. Strict Node 22 CI and exact independent stage artifact comparison passed. No backend, schema, permission, actual roster or message changes. Next review: the Available parts row for an open theatre position still concatenates the overnight range and break group. Verify the related Changes entry point and improve duty-versus-break wording in a separate coherent workflow batch if useful; do not imply an unallocated break is final. Otherwise rotate to a different high-traffic workflow. Do not spend repeated cycles on staffing conflict work.
