/* GENERATED FILE. Edit the source modules under src/, then run npm run generate:runtime. */
/* Retained release notes. Data only; presentation stays in foundation.js. */
var RELEASE_HISTORY=[
  ["79.6","13 December 2026","Keep focus in Chat",["Scale the shortcut label."],"normal"],
  ["79.5","13 December 2026","Clarify Your break",["Show Pager guidance only for the relevant nurse."],"normal"],
  ["79.4","13 December 2026","Show when Breaks is using an offline roster",["Replace the always-green Breaks label with the actual roster connection status, without implying the break plan is confirmed."],"normal"],
  ["79.3","13 December 2026","Make Full roster easier to reach",["Move View full roster above the names in Team assignments, with a larger-text label and a visible keyboard focus outline."],"normal"],
  ["79.2","13 December 2026","Make team names readable in dark mode",["Restore contrast for team names in dark mode, including individual names within theatre pairs."],"normal"],
  ["79.1","13 December 2026","Keep Pager assignments available while Night updates",["Keep keyboard focus on Assignments when the Pager card refreshes in the background.","Give the Assignments action a distinct, comfortably sized target."],"normal"],
  ["79.0","13 December 2026","Find roster matches across months",["See when matching nights are in other months and search them without retyping.","Find This month and All published months together above the roster results."],"normal"],
  ["78.9","13 December 2026","Keep the sharing preview clear while it refreshes",["Show the selected night while loading or retrying the preview.","Prevent a slow copy from replacing the status of a newer preview."],"normal"],
  ["78.8","12 December 2026","Show when roster refresh could not finish",["Keep the roster and search in place if a refresh fails, without reporting the saved copy as up to date.","Keep the status of each refresh separate so a late reply cannot replace a newer attempt's status."],"normal"],
  ["78.7","12 December 2026","Review shared cover changes before saving",["Keep the old cover draft visible without letting it overwrite newer staffing.","Discard the old draft to review the latest assignments and choose cover again."],"normal"],
  ["78.6","12 December 2026","More responsive Full roster search",["Reuse loaded staffing results while typing or changing filters.","Refresh the search results when shared staffing changes."],"normal"],
  ["78.5","12 December 2026","Load provisional Pager details on demand",["Keep provisional Pager details inside the expanded roster night.","If the order can’t load, reopen the night to retry."],"normal"],
  ["78.4","12 December 2026","Lighter Full roster lists",["Build each night's details only when you open it.","Calculate staff workload when you open the workload panel."],"normal"],
  ["78.3","12 December 2026","Safer recovery for cover and confirmation",["The recovery action reopens the original night without saving.","If the shared plan changes during a save check, the app stops and asks for review."],"normal"],
  ["78.2","12 December 2026","Review shared assignment changes before saving",["Show when shared assignments changed while a draft was open.","Discard an older draft to review the latest assignments before editing again."],"normal"],
  ["78.1","12 December 2026","Keep newer Settings edits while saving",["Keep Save available for edits made while an earlier save was pending.","Show when a save is pending, when newer edits remain, and when to retry."],"normal"],
  ["78.0","12 December 2026","Keep Assignments on the right night",["Return to the original night and continue your assignment selections.","Close the sheet to work on the newly selected night without moving your previous draft."],"normal"],
  ["77.9","12 December 2026","Easier Settings and Chat on small screens",["Return to the same Settings row and scroll position after opening a subpage.","Keep focus inside Settings when coming from Chat notifications.","Keep Send beside the message field if the basic Chat composer loads."],"normal"],
  ["77.8","12 December 2026","Keep private chats and drafts separate",["Unsent private messages stay with the conversation where you wrote them.","Returning to the inbox brings you back to the same conversation row.","A slow send or older message load no longer changes another open conversation."],"normal"],
  ["77.7","12 December 2026","Keep staffing drafts on the right night",["Return to the draft night with your original absence or overtime details, or discard the draft.","Review the latest absence before saving when someone else changed it while you were editing."],"normal"],
  ["77.6","12 December 2026","Quicker navigation between Night and Full roster",["Open a night from Full roster and go back to the same list and date card.","Build the Full roster list only while it is on screen, and clear the list when returning to sign-in."],"normal"],
  ["77.5","12 December 2026","Clearer Full roster filters",["Short staffing and review counts stay visible while you switch filters.","Tap an active count again to clear that filter. Five nurses now means exactly five.","Previously calculated Pager parts stay visible while the overall night plan awaits confirmation."],"normal"],
  ["77.4","12 December 2026","Fewer taps in Actions",["Open assignments, set Pager times or review and confirm directly from Actions.","Find Share night plan beside the other shift actions, separate from sharing the app link.","Open staffing forms reliably even when Changes takes longer to load."],"normal"],
  ["77.3","12 December 2026","Consistent night status across the app",["Actions and Full roster distinguish outstanding Pager times from a plan ready to confirm.","Breaks and Full roster avoid displaying unsaved seven-person Pager times as agreed.","Opening a night from Full roster follows its date even if the published list changes."],"normal"],
  ["77.2","11 December 2026","Clearer night plan confirmation",["Night distinguishes Pager setup from final plan confirmation.","Review and confirm opens the confirmation action directly."],"normal"],
  ["77.1","11 December 2026","A simpler Pager sheet",["Pager times use a simple list and a quieter draw animation."],"normal"],
  ["77.0","11 December 2026","Choose or redraw Pager times",["Choose one of the three Pager nurses for each turn and save the agreed order.","Reopen saved Pager times to redraw, with confirmation before the shared order is replaced."],"normal"],
  ["76.0","7 December 2026","Share the live night roster",["Share night plan includes effective staffing, absences, overtime, theatre parts and saved Pager order.","Refresh the live roster before sharing; review the preview and copy the message into Messenger.","Break arrangements are optional and unresolved plans are clearly marked."],"normal"],
  ["75.0","25 November 2026","One place for assignments",["One Assignments sheet replaces the scattered cover and role controls.","Required cover appears first; optional edits are available after saving.","Overtime rows show their status without repeating allocation buttons.","Saving the team stays in the sheet. Draw Pager times is a separate next step."],"normal"],
  ["74.0","25 November 2026","Clear overtime assignments",["Each overtime nurse has a visible Review assignment action.","The seven-nurse review shows four theatre assignments and all three Pager nurses before saving.","Saving opens the Pager time review. The draw only starts when you choose Draw Pager times.","Pager results show the effective saved team and its times."],"normal"],
  ["73.0","23 November 2026","A quieter interface with smoother controls",["Available parts and roster details use clear rows and separators instead of nested cards.","Settings, Chat and Actions use quieter icons, consistent type and simpler surfaces.","Buttons and segmented controls use browser-driven motion, with fewer list animations and full Reduced Motion support.","Fixed navigation feedback repeatedly updating itself when Full roster is open."],"normal"],
  ["72.0","22 November 2026","Clearer account settings and Google photos",["Settings opens with your profile card, grouped app settings and a separate Our shift page.","Appearance brings theme, text size, colour and motion together, with draft changes retained between pages.","Your Google account photo appears by default when you have no uploaded photo. Initials remain available."],"normal"],
  ["71.0","22 November 2026","Smoother navigation feedback",["Navigation uses OffscreenCanvas for the selection highlight on supported browsers, with a CSS fallback.","Animation work pauses after each transition and when the app is hidden. Reduced Motion keeps the selection feedback still."],"normal"],
  ["70.1","22 November 2026","Save cover after the Pager team changes",["A stored seven-nurse draw no longer prevents saving valid cover and agreed Pager parts after staffing changes.","Swap assignments shows active arrangements for the current team."],"normal"],
  ["70.0","22 November 2026","Agree Pager parts with six nurses",["Six-nurse nights show a shared Pager vacancy while cover is open.","Once the two Pager nurses agree, choose who takes First Part in Changes. The app shows who takes Second Part and saves both together."],"normal"],
  ["69.1","20 November 2026","Clock change notice one shift ahead",["Night flags the next rostered shift when its clocks change.","Timing details shows the adjusted theatre handover and the three equal elapsed-time Pager turns for seven-nurse cover."],"normal"],
  ["69.0","20 November 2026","Quiet startup and remembered tutorials",["Removed startup music, audio settings and the bundled track.","The introductory tutorial stays dismissed after completion, Skip or Escape.","App updates and tab changes keep guides available through Account without reopening them."],"normal"],
  ["68.1","19 November 2026","Clearer type and spacing",["Larger Pager names and times with room to wrap.","Aligned staffing, roster, chat and account text and controls.","Removed a width limit that squeezed roster status labels."],"normal"],
  ["68.0","19 November 2026","A clearer night view",["Compact headers, grouped staffing and individual nurse rows.","Shared Pager times, clearer draw controls and expandable roster nights.","Hero progress, live timing and clock-change behaviour retained."],"normal"],
  ["67.1","19 November 2026","Pager draw saves correctly",["Fixed the database error that rejected Pager draws and left the three turns pending.","Made the close button circular and clarified the status if a draw fails."],"normal"],
  ["67.0","19 November 2026","A simpler Pager draw",["On a seven-nurse night, the Pager draw has a shortcut above your assignment and a direct route back from saving cover.","When theatre choices determine the Pager team, the remaining overtime nurses are grouped before the draw.","Night and Changes show fewer repeated vacancy notices and assignment controls."],"normal"],
  ["66.1","19 November 2026","Clearer staffing and cover saves",["Night and Changes explain the staffing count when there are absences or overtime.","Save and share cover beside the role choices, with one nurse per role.","Night explains when the seven-nurse Pager tombola is waiting for staffing or cover assignments."],"normal"],
  ["66.0","18 November 2026","Pager tombola",["On a complete seven-nurse night, the Pager tombola shuffles the three Pager nurses and reveals their turns in order.","The app saves the draw in the shared roster, with optional reveal sounds and a reduced-motion mode."],"normal"],
  ["65.1","18 November 2026","Pager timeline matches staffing",["The Pager timeline starts at midnight with five or six nurses and at 23:30 for the three-way Pager split.","The full roster and copied plan show the Pager duty times alongside the theatre timings."],"normal"],
  ["65.0","18 November 2026","Pager turns from 23:30",["On normal nights, the Pager turns run from 23:30 to 02:00, 02:00 to 04:30 and 04:30 to 07:00.","Night, Changes, Breaks and the shared plan show the assigned turns. Clock-change nights divide the time equally by real elapsed time."],"normal"],
  ["64.0","18 November 2026","Three-way Pager cover",["From the night of 21 November, the Pager is shared by three nurses and the seventh-nurse rotation choice is retired.","Night, Changes, Breaks and the shared plan show who is on the Pager team. The three nurses agree their turns and breaks together."],"normal"],
  ["63.1","14 November 2026","Mundian To Bach Ke opening tune",["Includes an eight-second clip of Mundian To Bach Ke as the default opening tune, with no separate download.","Keeps the sound switch and all saved track preferences."],"normal"],
  ["63.0","14 November 2026","Longer opening riff and your own audio",["Extends the built-in Bollywood-style riff to about four seconds.","Adds a local audio file option in Account → Appearance, with an eight-second playback limit.","Enables opening tunes by default for devices without a saved preference."],"normal"],
  ["62.0","14 November 2026","Pick an opening tune",["Adds two original opening tunes, a Bollywood-style riff and a softer Night chime.","Account → Appearance lets you preview tracks, choose one and turn opening playback on or off for this device."],"normal"],
  ["61.1","14 November 2026","Tap the date to open the calendar",["The date on Night, Changes and Breaks opens the browser’s native calendar directly.","The previous and next night arrows and the shared selected date continue to work alongside the calendar."],"normal"],
  ["61.0","14 November 2026","The roster at a glance",["Changes puts absence, overtime, cover, sharing and Activity on one page.","Add absence and Add overtime are always visible at the top of the staffing list, and both forms show the selected date.","Night brings personal duty, break and colleague together above compact team assignments. Open Shift timeline when needed.","The main roster tabs reopen at the top, and the guide reflects the shorter workflow."],"normal"],
  ["60.1","13 November 2026","A cleaner iPhone roster and reliable staffing saves",["Uses quieter light and dark colours, simpler segmented controls and a shorter bottom tab bar across the roster.","Keeps the compact title hidden until the in-page header has scrolled out of view.","Shows one confirmation status for a shared plan and groups People controls into a single list.","Keeps staffing entries during slow saves, retries a lost response once using the same operation ID and confirms successful saves independently of the roster refresh.","Opens Edit absence with the recorded nurse and reason already selected."],"normal"],
  ["60.0","1 November 2026","A clearer night roster",["Consolidates open parts and allocation choices into one summary, with supporting overtime names on demand.","Compacts absence and overtime entry; recorded details remain under each nurse’s More menu and in Activity.","Shows break times beside their groups and makes full-night Pager break guidance explicit.","Replaces large Actions tiles with a readable list, simplifies roster name rows and removes repeated Chat availability labels.","Groups profile previews, photos and accent settings into expandable sections, and shortens the app guide."],"normal"],
  ["59.1","1 November 2026","Show where the seventh nurse moves from",["Shows the proposed seventh nurse’s current role directly in the Night decision card and Changes guidance.","Keeps the existing allocation choices and overtime cover rules unchanged."],"normal"],
  ["59.0","1 November 2026","Available parts at a glance",["Adds Available parts to Night and Changes, showing open roles with their duty periods and breaks.","Explains conditional seventh-nurse and Reliever choices before treating a part as available.","Replaces cramped overtime allocation badges with a readable Choose part action beneath each nurse.","Updates the app guide to explain where to check availability and allocate overtime."],"normal"],
  ["58.2","29 October 2026","Cleaner mobile workflow",["Fixes overtime cards on narrow phones so nurse names no longer collapse into letter-by-letter wrapping.","Moves overtime role status beneath the nurse details so names, role badges and actions remain easy to scan.","Removes the duplicated Absences and Labour Ward summary from Breaks so the screen focuses on the rest plan.","Keeps Night, Changes and Breaks focused on current plan, staffing changes and rest planning respectively."],"normal"],
  ["58.1","29 October 2026","Cleaner live Night coverage",["Renames the operational team section to Tonight’s coverage and keeps it focused on the current working plan.","Keeps absences, overtime and allocation explanations in Changes instead of duplicating them on Night.","Removes the old View full roster row from Night and routes Changes tonight directly to the Changes workflow.","Publishes the redesign as a new PWA release so installed iPhone apps receive a fresh cache namespace and asset URLs."],"normal"],
  ["58.0","24 October 2026","One clear night plan",["Shows theatre and Pager assignments directly beneath your personal night, with linked duty times and break groups.","Adds direct Actions for role swaps and breaks, and opens absence and overtime forms immediately.","Uses People, Roles and Review for exceptional changes, while unchanged normal nights need no confirmation.","Keeps the four-nurse exception and clock-change calculations separate from the normal workflow."],"normal"],
  ["57.1","24 October 2026","Theatre positions stay visible",["Keeps the four-nurse theatre-position editor open even after an arrangement has been saved.","Adds a direct Edit theatre positions action beside the Pager plan on Night.","Opens the theatre editor first when a theatre vacancy remains, before the shared Pager turns."],"normal"],
  ["57.0","24 October 2026","One clear night plan",["Corrects headcounts after four-nurse theatre changes and keeps Pager setup visible while decisions remain.","Shows readable agreed Pager turns, personal/current/next coverage and equal elapsed DST timing.","Separates provisional four-person arrangements from standard finalisation and retains drafts after save errors.","Compacts headers and Changes, restores scroll-aware navigation and removes duplicate attention badges.","Adds selected-night plan preview/copy/email, roster filter shortcuts and workload sorting.","Strengthens Pager refresh and sign-out cleanup, chat read races and duplicate notification dispatch; updates the guide."],"normal"],
  ["56.8","24 October 2026","Clear four-nurse allocation flow",["Removes the no-allocation-needed panel while the four-nurse theatre arrangement is incomplete.","Keeps the theatre-position editor as the single active task until all four positions are saved.","Leaves Review changes blocked until that arrangement is complete, without contradictory messaging.","Keeps staffing, shared Pager, DST, audit and synchronisation logic unchanged."],"normal"],
  ["56.7","24 October 2026","Cleaner four-nurse changes screen",["Keeps the bottom navigation fixed in one place on mobile with no scroll-driven translation.","Reflows the four-nurse theatre arrangement into a clean single-column mobile layout.","Turns the present-nurse list into compact readable chips and gives every theatre selector full width.","Reduces cramped side-by-side copy and improves spacing through the exceptional allocation flow."],"normal"],
  ["56.6","24 October 2026","Keep iPhone navigation anchored while scrolling",["Keeps the bottom navigation anchored to the bottom edge in the installed iPhone app while scrolling.","Removes the scroll transform used to hide the dock on iPhone, preventing the navigation from jumping into the middle of the roster.","Preserves the compact dock size, iPhone safe-area spacing and keyboard hiding behaviour.","Other platforms keep the existing hide-on-scroll behaviour."],"normal"],
  ["56.5","24 October 2026","Four-nurse night allocation",["When a five-person night drops to four because one nurse is absent, the app shows the four nurses actually present and keeps the remaining theatre positions as rostered.","If a theatre position is vacant, the team explicitly chooses which of the four working nurses fills it; nobody is placed there automatically.","Once two nurses are confirmed in First Part and two in Second Part, the same four nurses manually agree the Pager order for 00:00–07:00.","If the normal Pager nurse is the absent nurse, the original four theatre nurses stay in place and only the Pager order needs to be agreed.","Pager is split equally by real elapsed time: 1h 45m each on ordinary nights and 2h each on the October clock-change night, with current and next cover shown live."],"normal"],
  ["56.4","24 October 2026","Maintenance update",["Internal maintenance only. No clinical allocation, Pager timing or roster behaviour changed."],"normal"],
  ["56.3","24 October 2026","Manual four-person Pager order",["A new four-person Shared Pager order now starts with four explicit Select nurse fields rather than prefilled names.","The app no longer assumes that Pager order should follow First Part or Second Part theatre order.","Each working nurse can be selected only once, and Save remains unavailable until all four Pager parts are assigned.","Existing saved Pager orders remain visible and editable, so previously agreed plans are not lost.","The theatre reassignment and shared Pager timing introduced in 56.2 remain unchanged."],"important"],
  ["56.2","24 October 2026","Move the Pager nurse into a vacant theatre position",["When one nurse is absent from the five-person establishment, Allocation now opens a four-nurse night-only role arrangement instead of leaving the theatre position unresolved.","The usual full-night Pager nurse is suggested automatically in the vacant theatre position, while all four working nurses remain available so the team can confirm the exact theatre arrangement.","The saved reassignment is shared, audited and used by Night, Full roster and the shared Pager display without changing the permanent rotation.","After theatre positions are confirmed, the four working nurses still choose their shared Pager order separately.","Clock-change timing remains based on real elapsed time, so tonight continues to use four two-hour Pager segments."],"important"],
  ["56.1","24 October 2026","Four-nurse shared Pager and clock-change support",["Adds a manual four-nurse shared Pager order when the roster drops to four nurses while maintaining two nurses in each theatre part.","Splits Pager by real elapsed time, giving 1h 45m each on ordinary nights and 2h each on the October clock-change night.","Shows current and next Pager cover, elapsed and remaining time, and each nurse’s own Pager part in the Night hero.","Synchronises the shared Pager order across devices and surfaces it in Changes, Breaks, Full roster, Copy and Email.","Distinguishes the repeated autumn 02:00 hour and keeps normal five, six and seven nurse behaviour unchanged."],"important"],
  ["56.0","21 October 2026","Navigation that makes room for the roster",["Gives the five navigation controls more breathing room without leaving a floating gap below the bar.","Hides phone navigation while scrolling down, then brings it back on upward scroll or at the page end.","Keeps navigation available in Chat, for keyboard focus and when opening another screen.","Updates the tutorial with the new scrolling behaviour while preserving iPhone safe areas."],"normal"],
  ["55.3","21 October 2026","A more compact bottom bar",["Reduces the bottom bar from 68px to 56px while preserving 50px touch targets.","Keeps all five controls aligned and clear of the iPhone home indicator.","Adjusts page and chat spacing to match the smaller bar."],"normal"],
  ["55.2","21 October 2026","Clearer text and roomier phone layouts",["Uses 16px body text and 14px supporting text in the shared interface type scale.","Gives hero duty and break details wider columns, with a separate full-width colleague or coverage row.","Makes roster names and allocation labels easier to read on narrow phones.","Keeps forms readable without focus zoom and replaces the clipped hero clock explanation with a concise timing summary."],"normal"],
  ["55.1", "21 October 2026", "Keep the night hero live after midnight", ["Keeps the hero’s First Part, handover and Second Part visual state aligned with the selected working night after midnight.", "Preserves the clock-change handover, OLD/NEW clock cues and equal elapsed duty timing.", "Shows eight actual hours for full-night Labour Ward/Pager cover, with four hours for each split duty on the autumn clock-change night.", "Separates the repeated-hour timeline labels on narrow phones and removes overlapping duplicate captions."], "normal"],
  ["55.0","20 October 2026","Clearer roster planning and protected saves",["Adds month navigation, a current-month shortcut and an all-published-months view to Full roster.","Shows staffing shortages, unresolved allocations and effective staff workload with Saturday/Sunday counts.","Finds professional names and absence records with accent-insensitive roster search.","Closes direct clinical table writes so saves must use the guarded server functions.","Keeps existing rotation, historical allocations, authentication and change history intact."],"normal"],
  ["54.6","20 October 2026","Safer shared roster recovery",["Rejects older or incomplete shared snapshots before they can replace staffing or allocations.","Keeps the last loaded roster visible and read-only when a refresh fails.","Prevents late roster responses from restoring private data after sign-out or access changes.","Verifies timed-out saves only against a successful online refresh and preserves safe retry identifiers.","Shows the affected night's changes after a save conflict and explains when the latest roster could not be loaded."],"normal"],
  ["54.5","11 October 2026","Quieter roster notifications",["Stops passive attention refreshes from sending device notifications for unresolved allocations or staffing warnings.","Keeps pending decisions, critical warnings and unread chat visible in the app and its badge.","Preserves notifications for saved roster changes and new chat messages."],"normal"],
  ["54.4","11 October 2026","Readable Night allocation messages",["Separates the allocation label, nurse-selection instruction and Review allocation action into distinct left-aligned lines.","Keeps warning icons and chevrons in their own columns, with long role names wrapping cleanly on small phones.","Applies the same layout to Labour Ward decision prompts in light and dark appearance."],"normal"],
  ["54.3","11 October 2026","Reliable staffing activity and clearer allocation review",["Refreshes selected-night activity after shared roster reloads, including saved overtime and absences, without depending on delivery of individual realtime history events.","Rejects outdated history responses when a newer staffing refresh arrives during loading.","Shows loading, offline and retry states instead of claiming there is no activity when history has not loaded.","Uses a readable neutral disabled Review changes button, with white text on the active blue action in both light and dark appearance."],"normal"],
  ["54.2","9 October 2026","Clearer permanent team changes and safer previews",["Permanent team suggestions use the applicable establishment, and changing the effective date preserves entered names and reason.","The preview explicitly shows joining members, leaving members and Pager order; validation and save errors appear beside the form.","The separate seventh-nurse cycle keeps its existing order across period changes, with replacements inheriting the departing member’s place.","Saving prevents double submissions and disables editing until complete; changed or expired previews require a fresh review.","All earlier nights, existing periods and the verified 12 October Pager sequence remain preserved."],"normal"],
  ["54.1","9 October 2026","Preserve Pager continuity at the five-person transition",["Corrected the future starting positions so Pager follows André, Michael Galea, James, Shaun, Michael Debono, then André again, advancing on each four-day roster night.","The original six-person period, all nights through 8 October, clinical records and historical records remain unchanged.","Future five- and six-person period management, staffing, Labour Ward, breaks and account access retain their existing behavior."],"normal"],
  ["54.0","9 October 2026","Five-person establishment and future roster periods",["From 12 October 2026 the permanent roster has two First Part nurses, two Second Part nurses and one full-night Pager, starting with André Bartolo.","Pager advances once on each four-day roster night; all nights through 8 October remain unchanged.","Yentl leaves future permanent rostering while historical records and account access remain separate.","Administrators can preview and schedule future five- or six-person periods, joins, leaves and starting positions in Roster Management.","Absences, overtime, Labour Ward sharing and breaks follow the effective establishment, while five remains the minimum safe staffing threshold.","The tutorial explains normal five-person nights and future roster periods; older clients must update before editing the shared roster."],"normal"],
  ["53.0","9 October 2026","Clear sign-in and safer account management",["Accounts have explicit member or administrator access for each approved sign-in email.","Account changes are verified on the server with saving, error and stale-change feedback.","Adding an existing email no longer resets its role or reactivates it.","The account search is unobstructed and account actions open from Manage.","Google asks which account to use, and deactivated accounts receive a clear explanation."],"normal"],
  ["52.8","9 October 2026","Clearer Account menu and iPhone header spacing",["Account uses clearer labels and line icons.","Generic profile text and database detail are removed from Account home.","Installed iOS headers reserve extra space below the status bar."],"normal"],
  ["52.7","8 October 2026","Solid iPhone status bar backing",["Installed iOS apps use a solid status-bar backing to avoid system edge blur.","The backing follows appearance and never intercepts taps.","Browser checks cover safe-area bounds and scrolling."],"normal"],
  ["52.6","8 October 2026","Clear the Night masthead material",["Removed legacy backdrop filters from the in-flow Night masthead and account button.","Kept floating scroll chrome separate from the clear page header.","Added computed-style checks for the masthead material in the iPhone browser regression."],"normal"],
  ["52.5","8 October 2026","Remove inactive glass from the page header",["Unmounts the inactive blur surface instead of keeping it transparent over the masthead.","Hides the entire scroll header at the top of the page and when a conversation owns its header.","Restores the compact glass title only after the page heading scrolls away."],"normal"],
  ["52.4","8 October 2026","A compact team section beneath your night",["Combines staffing count and plan status beneath Tonight’s team, without the repeated arrangement chip.","Moves Night brief and allocation explanations behind the information button.","Keeps Team allocation and recorded Changes tonight expandable, with full roster and history details still available.","Updates the Night guide for the simplified team section."],"normal"],
  ["52.3","8 October 2026","A clearer Night screen and stable iPhone header",["Keeps the compact header below the iPhone safe area without upward motion or stacked blur.","Collapses Night brief until opened and removes repeated staffing text.","Shows Changes tonight only when changes exist, with full detail available by tapping an entry.","Updates the Night guide for the simpler layout."],"normal"],
  ["52.2","8 October 2026","Keep iPhone chat controls reachable",["Bounds mobile conversations to the visible viewport and respects iPhone safe areas.","Keeps Back, conversation title and composer outside the scrolling transcript.","Adapts conversation height and position when the on-screen keyboard moves the viewport."],"normal"],
  ["52.1","8 October 2026","Keep full-night cover visible",["Shows the full-night Labour Ward / Pager nurse when absences and overtime produce a complete five-nurse plan.","Keeps staffing allocations and break rules unchanged."],"normal"],
  ["52.0","8 October 2026","One Night Roster experience",["Unifies screen spacing, surfaces, typography and Light/Dark status colours.","Connects the dock selection and Actions sheet with restrained motion.","Keeps the live night rail and compact break periods tied to the shared clock.","Shows brief change feedback and return updates that clear when acknowledged.","Improves Chat arrival, loading and scroll behaviour, with colleague shortcuts.","Adds a live Personalise preview and installed-app pull to refresh."],"normal"],
  ["51.4","7 October 2026","Read receipts and startup",["Saves read receipts using the signed-in-user default.","Clears viewed chat and app badges.","Keeps the dock centred while opening."],"normal"],
  ["51.3","7 October 2026","Clear read chat notifications",["Marks visible team and private messages as read even when no scrolling is needed.","Prevents an older background refresh from restoring a cleared unread count.","Clears the installed app badge when no unread messages or attention items remain."],"normal"],
  ["51.2","7 October 2026","Keep Chat visible after signing in",["Restores Chat at the far right of the five-control bottom bar after signing in.","Preserves the same five controls when opening a saved offline roster.","Verifies the sign-in setup for members and administrators, plus normal and fallback navigation."],"normal"],
  ["51.1","7 October 2026","Restore navigation, Actions and the welcome",["Keeps Night, Changes, Actions, Breaks and Chat visible in both the normal and fallback dock.","Restores the Actions sheet layout, readable labels and correctly sized icons.","Separates onboarding progress from Skip and keeps Continue reachable on small phones.","Plays the personal greeting when Night becomes visible, without restarting during background refreshes."],"normal"],
  ["51.0","7 October 2026","One coherent Night Roster",["Uses one compact selected-night context and persistent five-control dock across operational screens.","Replaces duplicate staffing steps with one workflow and puts your break and conversations first.","Opens Personalise, Preferences, Notifications, Security and App & Help as separate Account pages with Back.","Flattens the dark allocation card and separates timeline labels, including clock-change nights."],"normal"],
  ["50.9","7 October 2026","Make personalised greetings automatic and safe",["Uses a valid name entered in Personalise first, then the imported roster name, then the approved account display name.","Rejects sentence-like or malformed personal-name values so phrases cannot appear in the Night greeting.","Applies the same automatic behaviour to existing staff and future users without hard-coding individual names."],"normal"],
  ["50.8","7 October 2026","Consolidate the operational layout",["One visible Changes workflow.","Shared compact shift and staffing context.","Tighter Night and Breaks spacing."],"normal"],
  ["50.6","7 October 2026","Bring the Night hero up to the premium mock-up",["Rebuilds the Night hero presentation around the approved mock-up: larger Mater Dei branding, a compact Main Operating Theatres pill, a stronger integrated shift card, a deeper blue-black atmosphere and a more visible but restrained medical-cross watermark.","Promotes the customizable shift logo, shift name and motto as the hero focal point with larger proportions, clearer internal hierarchy, a subtle divider and controlled blue illumination instead of several equally weighted stacked cards.","Reduces the selected-night control into a quieter glass rail and gives the personalised greeting deliberate breathing room below the team identity so the opening composition feels premium rather than cramped.","Carries the same visual DNA into Changes, Breaks and Chat at lower intensity while keeping Actions, Account, Admin and the bottom dock restrained, task-first and consistent.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes, offline safety, clinical state colours, accessibility states and guarded mutation paths."],"normal"],
  ["50.5","7 October 2026","Make shift identity the shared app shell",["Rebuilds the Night opening as one compact branded hero where Mater Dei, Main Operating Theatres, the account control, the customizable shift logo, shift name, motto, selected night and personalised greeting read as one composition instead of stacked competing rows.","Moves Main Operating Theatres into a compact top-row pill, removes the redundant Your night label, enlarges the shared shift identity and gives the greeting deliberate breathing room while keeping the selected-night date control visible and usable.","Carries the same institutional and team identity into Changes, Breaks and Chat at a deliberately lower visual intensity, while keeping each screen's workflow, break plan or conversation as the dominant task surface and giving Actions, Account and administrator utilities the restrained version of the same surface language.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes, offline safety, clinical state colours, accessibility states and guarded mutation paths."],"normal"],["50.4","6 October 2026","Complete the unified Night Roster experience",["Restores a clear product-owned selected-night date on Android and iPhone, with explicit visible text styling instead of inheriting the transparent legacy date label state.","Stops an already-running release from repeatedly presenting Finish installing the update when the active PWA controller is already on the same app version, while preserving the deliberate user-approved update flow for genuinely newer releases.","Strengthens the single final product system across Night, Changes, Breaks, Chat, Actions, Account, administrator surfaces and the bottom dock so spacing, typography, surfaces, headers and selected-night context read as one coherent application rather than several generations of UI.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes, offline safety, clinical state colours and guarded mutation paths."],"important"],["50.3","6 October 2026","Fix the launch-screen freeze",["Makes the product-owned date label update idempotent so the child-list observer does not create a self-sustaining DOM mutation loop during startup.","Keeps the 50.2 protection that removes late legacy pretty-date wrappers on Night, Changes and Breaks without starving authentication, shared-roster loading or launch recovery.","Adds a deterministic regression contract that rejects unconditional date-label rewrites inside the observed product shell.","Preserves roster calculations, staffing rules, Malta and DST timing, authentication, database writes, offline safety and clinical state colours."],"important"],["50.2","6 October 2026","Remove the legacy mobile date conflict",["Removes the legacy pretty-date wrapper whenever it is injected into the shared roster date control, preventing the old vertical Thursday, day and month layout from coexisting with the new one-line date label.","Keeps one visible date presentation across Night, Changes and Breaks while retaining the native system date picker as the underlying accessible interaction.","Makes the repair resilient to late legacy DOM mutations so installed Android and iPhone PWAs cannot reintroduce the superseded date UI after the modern shell has mounted.","Preserves the 50.1 design language, roster calculations, staffing rules, Malta and DST timing, authentication, database writes and clinical state colours."],"normal"],["50.1","6 October 2026","Unify the app into one professional design language",["Standardises the institution header, logo sizing, account control, page-title hierarchy, spacing rhythm, radii and surfaces across the operational app.","Makes Night, Changes and Breaks share one selected-night component with the same shift identity and date-navigation geometry.","Removes platform-rendered segmented date text from the visible interface and replaces it with a controlled product-owned date label that opens the native picker when tapped.","Keeps Night allocation, Changes workflow, Break plan and Chat conversation as the dominant task on their respective screens while visually demoting secondary information.","Standardises the bottom dock, Actions, Account, live-state presentation, focus treatment and compact-phone behaviour under the same product system.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes and clinical state colours."],"normal"],["50.0","6 October 2026","Simplify the Night Roster interface around the nurse",["Compresses the Night opening into a slim institution row, greeting, one compact night selector and the personal allocation without the repeated selected-night and live-status layer.","Makes shift identity a lightweight row inside the selected-night surface instead of another prominent card.","Replaces unreliable native segmented date text with a controlled one-line date label while retaining the native date input as the accessible tap target.","Reduces the personal allocation card height while keeping assignment, live timeline, duty, break and colleague information immediately available.","Applies the same compact selected-night date treatment to Changes and Breaks and reduces top-header volume across Night, Changes, Breaks and Chat.","Reduces bottom-dock height and supporting-card emphasis so the allocation remains the strongest visual element.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes and clinical state colours."],"normal"],["49.0","6 October 2026","Consolidate Night Roster into one coherent product system",["Makes product-unified.css the single final product-wide presentation authority and removes the older coherence and bridge files from the active cascade.","Keeps one restrained header, one compact selected-night component and one dominant task surface per screen while preserving the dark personal Night allocation as the visual anchor.","Standardises Actions, Account, Personalisation, live-state indicators, focus treatment and motion so they use the same spacing, radius and surface language as Night, Changes, Breaks and Chat.","Strengthens Android and iPhone compact-phone guards so roster dates remain on one line and the bottom dock, shift identity and break summary keep stable geometry.","Adds regression contracts that reject multiple active coherence stylesheets and protect the shared date, Night, Changes, Breaks, Chat, Actions and Account layout primitives.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes, clinical colours and guarded mutation paths."],"normal"],["48.0","6 October 2026","Simplify the whole Night Roster experience",["Retires the 47.0 corrective composition layer that forced unrelated content into oversized combined shells and caused cramped mobile layouts.","Introduces one slim institution header and one clear screen-title rhythm across Night, Changes, Breaks and Chat without turning the entire top of each screen into a single card.","Standardises selected-night context into a compact shared component with shift identity, staffing context and a single-line date control that remains readable on small phones.","Keeps the nurse's personal Night allocation, Changes workflow, personal break summary and team conversation as the dominant surface in their respective screens while secondary information visually recedes.","Rebuilds the bottom navigation as a quieter equal-weight dock with an integrated Actions control rather than a competing floating visual language.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes, clinical colours and guarded mutation paths."],"normal"],["47.0","6 October 2026","Unify the whole Night Roster experience",["Turns the Night opening into one true unified shell that contains hospital identity, personalised greeting, shared shift identity and selected-night navigation instead of several visually unrelated layers.","Rebuilds Changes and Breaks into the same compound top-shell grammar, significantly reducing vertical volume while keeping selected-night, staffing and shift identity immediately readable.","Tightens the Changes workflow, personal Night card handoff, Breaks summary, Chat hierarchy and Account grouped surfaces so every destination follows the same spacing, radius and typography rhythm.","Refines the bottom dock into one quieter piece of navigation chrome with a more integrated centre Actions control and consistent selected-state treatment.","Preserves roster calculations, staffing rules, First and Second Part semantics, Malta and DST timing, authentication, database writes, clinical colours and existing guarded mutation paths.","Corrects the release boundary so installed PWAs receive 47.0 through a new versioned app shell and service-worker cache rather than silently retaining 46.2 presentation assets."],"normal"],["46.2","6 October 2026","Compact the Night opening",["Compacts the personalised Night hero and selected-night spacing so the nurse's actual allocation appears higher on phone screens without removing shift identity, date navigation, live status or Focus.","Slows the welcome animation deliberately, including a short pause before the nurse's name and a slower name reveal, while still playing only once per session and respecting reduced-motion settings.","Removes the duplicate visible Your night heading while retaining its accessible section label, reducing repeated hierarchy without changing roster content.","Tightens the handoff from selected-night context through freshness and Focus into the personal allocation, while preserving the live timeline rail, break information, AI Night Brief and daylight-saving clock-change behaviour.","Adds regression coverage for the slower personalised reveal and compact Night hierarchy."],"normal"],["46.1","6 October 2026","Personalise the Night welcome experience",["Replaces the generic Night heading with a personalised time-aware greeting using the saved preferred name, verified roster identity or professional roster name fallback.","Adds a restrained one-time typing reveal for the greeting while respecting the existing greeting preference and reduced-motion accessibility settings.","Keeps the welcome, shared shift identity and selected-night controls inside the existing unified Night hero so the page reads as one coherent personal dashboard rather than stacked unrelated cards.","Adds a concise orientation line that frames allocation, break and team plan as the page hierarchy before the existing Your night, Night brief and Tonight sections.","Ships and caches the dedicated welcome runtime and styles with regression coverage so installed Android and iPhone PWAs receive the same personalised experience."],"normal"],["46.0","6 October 2026","Move Night Roster AI to the Groq free tier",["Moves server-side Night Roster AI requests from the paid OpenAI API endpoint to Groq's OpenAI-compatible Responses API.","Uses openai/gpt-oss-20b as the default model and low reasoning effort to keep requests within Groq free-tier limits while preserving concise roster-grounded answers.","Keeps GROQ_API_KEY entirely inside the authenticated Supabase Edge Function so no provider credential is exposed to the browser or installed PWA.","Preserves the deterministic roster engine as the authority and automatically falls back to the existing roster summary when Groq is unavailable, unconfigured, rate-limited or offline.","Adds regression checks preventing accidental browser-side Groq calls or a return to a paid OpenAI API dependency."],"normal"],["45.9","6 October 2026","Quiet passive roster freshness alerts",["Removes the three-minute age-only stale warning so an otherwise healthy online roster no longer raises a prominent Roster may be stale card simply because no full refresh happened for a few minutes.","Keeps freshness visible in the compact Night status strip while reserving in-app sync warnings for real stale or error states reported by the shared-data runtime.","Stops technical refresh and sync-health items from generating Night Intelligence push notifications or app-badge attention, while preserving meaningful staffing, allocation and conflict alerts.","Adds regression coverage so passive refresh age cannot silently become an attention warning or noisy push path again."],"normal"],["45.8","6 October 2026","Add roster-grounded AI",["Adds a compact Night brief beneath the personal Night hero that summarises the nurse's allocation, staffing state, meaningful overtime context and unresolved roster decisions without replacing the existing hero.","Adds Ask Night Roster, a roster-grounded assistant for questions about allocation, colleagues, breaks, staffing and recorded changes, with an explicit no-patient-information boundary and no ability to mutate the roster.","Adds concise change summaries above Changes tonight so recent staffing and allocation activity can be understood quickly after returning to the app.","Adds Why this allocation explanations that make clear the deterministic rotation, staffing and approved override logic made the allocation and AI is only explaining the effective result.","Adds an authenticated Supabase Edge Function for OpenAI Responses API calls with minimal structured roster context, store=false, authorised-account checks, output limits and a safe deterministic fallback when AI is offline or not configured.","Ships the AI client and styles in the installed PWA cache, adds iPhone and browser regression coverage, and preserves all existing roster safety, offline and write-path guarantees."],"normal"],["45.7","6 October 2026","Focus the Night experience",["Replaces the large always-on Night Intelligence Command Centre presentation with a compact phase and freshness strip so the personal Night hero remains the primary view.","Removes the duplicate My Night, Attention and routine Review this night surfaces from the healthy-state presentation while keeping the underlying attention, conflict, freshness and troubleshooting engine active.","Surfaces the recommended Night Intelligence action only when an important roster warning or unresolved decision is present, reducing repeated information during a normal night.","Turns Calm Mode into a clearer Focus control and hides the whole-team Tonight section while Focus mode is active, leaving the nurse's own allocation and meaningful warnings visible.","Adds focused browser coverage for the compact iPhone presentation and the simplified Focus-mode hierarchy."],"normal"],["45.6","5 October 2026","Complete Night Intelligence",["Adds a Night Command Centre with My Night, shift phase, sync freshness, privacy-preserving presence, an Attention Inbox and a context-sensitive recommended next action.","Adds supported Undo surfacing, concurrent-edit review, roster conflict warnings, long-press person actions, Search & Commands, adaptive density and Calm Mode without creating a second clinical write path.","Makes roster notifications and app badges more meaningful, preserves deep links to the selected night and keeps offline use explicitly read-only with private reminders that never auto-submit shared changes.","Adds an in-app PWA Health Check, guided troubleshooting and accessibility fallbacks while preserving the existing shared Shift Identity and Personalisation Studio.","Ships the intelligence layer in the reviewed Pages bundle and installed-app cache with deterministic, real-browser, low-end and iPhone regression coverage."],"important"],["45.5","4 October 2026","Make iPhone PWA layout a first-class contract",["Stabilises the floating bottom dock above the iPhone Home indicator without shrinking its internal controls, while respecting left and right safe areas.","Hardens Night, Changes, Breaks, Chat, Account and scrolled chrome around iPhone safe areas and prevents WebKit form-focus zoom from disrupting mobile layouts.","Adds a common-iPhone-size regression matrix and runs focused iPhone WebKit browser smoke tests on every pull request before changes can merge."],"normal"],["45.4","4 October 2026","Fix iPhone top controls and pending allocation layout",["Keeps Night, Changes, Breaks and Chat top controls below the iPhone status bar and Dynamic Island by preserving an additive safe-area inset on narrow screens.","Fixes the pending Labour Ward / Pager allocation prompt so its text uses the full amber card instead of collapsing into a narrow grid column.","Adds phone regression coverage for safe-area reachability and the shared-allocation prompt without changing roster, staffing, break or clock-change logic."],"normal"],["45.3","4 October 2026","Keep Night allocation badges visible",["Fixes Team allocation rows so live status chips such as Next, Now and Complete reserve their own space instead of being cropped beside long professional names.","Lets paired professional names wrap naturally while keeping the You badge, live state and row chevron readable across small phone widths.","Adds browser regression coverage for the long-name Second Part allocation layout without changing roster, break or clock-change logic."],"normal"],["45.2","4 October 2026","Refresh onboarding and tutorial",["Rebuilds first-use onboarding as an eight-step current-app tutorial covering identity, Night, Changes, Actions, Breaks, Team Chat, Account and Personalisation, sharing, installation and reusable help.","Updates the App Guide into a complete Tutorial & app guide with one-tap lessons for Night, Changes, Actions, Breaks, Team Chat, Full roster, Account & Personalise, sharing and update history.","Advances the education generation so existing users receive the refreshed walkthrough once, while updated Changes, Breaks and Chat tips can be rediscovered without repeating them after the full tutorial is completed.","Makes Skip for now genuinely temporary and keeps the complete tutorial replayable from Account, while preserving clock-change guidance, roster logic, staffing rules and shared-data behaviour."],"normal"],["45.1","4 October 2026","Simplify Night actions and activity",["Removes redundant Night actions so personal allocation, team allocation and Breaks each have one obvious route instead of repeated full-width shortcuts.","Collapses unresolved staffing and allocation prompts into one clear amber decision card while preserving separate confirmation actions when they are genuinely required.","Reformats Changes history and Night activity into compact structured rows with clearer hierarchy, metadata and state styling.","Strengthens the Review changes action and pending workflow styling without changing roster calculations, staffing rules or clock-change logic."],"normal"],["45.0","4 October 2026","Polish the complete night experience",["Unifies typography, spacing, surface depth and colour hierarchy across Night, Changes, Breaks, Chat, Full Roster and Personalise.","Makes Changes decision-first by keeping the Staffing → Allocation → Confirm workflow prominent while moving secondary explanations behind calm on-demand disclosure.","Improves Full Roster scanning with role-aware grouping and increases the readability of secondary labels, statuses and supporting information across the app.","Refines the shared shift identity, collapsed scroll chrome, bottom navigation, chat bubbles, break schedule and Personalisation Studio with restrained motion and accessibility fallbacks."],"normal"],["44.5","4 October 2026","Move app utilities into a side drawer",["Persistent gear and install controls have been removed from the visible top bars; the avatar is now the single entry point for account and app utilities.","Account now opens as a right-edge drawer with direct destinations for Personalise, Notifications, Appearance, App & Help, Security and administrator-only Roster management.","Night uses the freed space to reduce top chrome and remove the redundant staffing chip while preserving the shared shift identity as the visual anchor.","Notifications opens the existing Chat alert controls directly, while Roster management continues to use the existing administrator area and permissions."],"normal"],["44.4","4 October 2026","Unify the Night context hero",["Night now treats the Mater Dei utility strip, Night title, shared shift identity and selected date as one unified top hero rather than separate floating sections.","The shared shift artwork and name remain the personality anchor inside the hero, with room for the tagline to wrap naturally.","Previous and next night controls are embedded directly into the full-width date navigator instead of floating separately at the edges of the screen.","Staffing remains available as a small subordinate chip so it never competes with the date, while Your night begins immediately below the unified hero."],"normal"],["44.3","4 October 2026","Let mobile context breathe",["Changes and Breaks no longer squeeze Main Operating Theatres beside the Mater Dei logo; the unit label can use its own line and never ellipsises.","Selected-night staffing moves into a small context chip so the date navigator gets the full card width and can show the complete date and roster-night label.","Shift identity remains prominent with a large artwork tile, full shift name and wrapping tagline rather than sacrificing team personality for density.","Primary context across Night, Changes and Breaks now wraps instead of truncating when screen width or text scaling needs more room."],"normal"],["44.2","4 October 2026","Compact the selected-night header",["Changes and Breaks use a tighter institutional masthead with the information action aligned inside the title row instead of occupying a large empty area.","The shared shift identity is amplified with a larger fixed artwork stage, stronger name hierarchy and clearer tagline while the surrounding context takes less vertical space.","Selected-night date and staffing controls are consolidated into a compact context surface, allowing Manage this night and the break plan to appear higher on phone screens.","Breaks now establishes shift and selected-night context before the personal break card so the screen follows the same where, when, what hierarchy as the rest of the app."],"normal"],["44.1","4 October 2026","Polish shift identity and review readability",["Shared shift names now use neutral high-contrast text, while the chosen shift accent is reserved for the icon, border and subtle surface tint.","Team Chat gives the shared shift icon a fixed identity stage and more breathing room so the icon can never crowd the shift name on phone screens.","Pending seventh-nurse review cards now use dark primary copy with amber only as an emphasis cue, fixing the washed-out yellow text."],"normal"],["44.0","4 October 2026","Introduce Personalisation Studio",["Account now includes a dedicated Me and Our Shift Personalisation Studio with live identity previews instead of scattered cosmetic settings.","Members can personalise their own avatar style, preferred name, professional title, accent, text size, motion and greeting while verified roster identity and clinical colours stay protected.","The whole shift can share one name, optional tagline, symbol, accent and private team picture across Night and Team Chat.","Shift images are restricted to authorised shift members, personal photos remain private to their owner, and generated identity fallbacks keep the app polished without requiring uploads."],"important"],["43.5","4 October 2026","Make shift identity persistent and more distinctive",["The shared shift name now belongs to the team rather than one roster date, so it stays visible when moving between every published night.","Existing shift names are carried forward automatically and the database now treats rename or removal as one global team identity while retaining the guarded shared-write and audit protections.","The Night header gives the shift identity a richer glass badge with a dedicated identity mark, stronger typography, depth and a subtle reveal without competing with the selected date.","Changes, Breaks and Chat continue to use the same shared identity, while the naming sheet now explains clearly that the name applies across every roster night."],"normal"],["43.4","4 October 2026","Give Chat and shift identity a premium visual hierarchy",["Team Chat is promoted into a richer featured conversation surface with a larger team icon, stronger shift title, cleaner metadata and more deliberate depth.","Chat essentials are rebuilt as one premium glass surface with generous safety and notification rows, larger icons, clearer typography and better touch targets.","Zero unread counts are never rendered as badges; unread indicators now appear only when there is something that genuinely needs attention.","Direct messages gain larger avatars, names and previews with improved spacing so the inbox feels more confident and easier to scan on a night shift.","Shared shift names are larger and more distinctive across Night, Changes, Breaks and Chat, using one consistent identity treatment without overpowering clinical information."],"normal"],["43.3","4 October 2026","Rebuild Chat around the night team",["Chat is rebuilt around one compact conversation language: Team Chat and direct messages now share aligned avatars, names, previews, timestamps and unread states without oversized dashboard cards.","The header and selected-night context are tighter and calmer, while safety guidance and notification preferences move into a quiet footer so conversations remain the primary task.","Any roster member can give the selected shift a shared nickname of up to 28 characters; the name is stored per roster night, synchronises across devices and can be renamed or removed.","A shift nickname becomes the Team Chat identity and also appears subtly beside the selected night in Night, Changes and Breaks, while Anaesthetic Team remains visible as the clinical context.","Shared shift-name writes are protected by the existing authenticated compatibility boundary, audited server-side, included in startup and offline snapshots, and propagated through shared revision and realtime updates."],"normal"],["43.2","4 October 2026","Refine Chat into a calmer native inbox",["Team Chat now uses a compact near-background conversation surface with a restrained accent edge, smaller avatar and clearer timestamp hierarchy.","Private conversations now use purpose-built messaging rows so names, previews, timestamps and unread badges stay aligned as one coherent item.","Message previews are shorter and more natural: private rows no longer repeat the colleague name and Team Chat no longer prefixes every preview with Latest.","Safety guidance and notification settings are now grouped into one quiet secondary utility surface rather than competing with conversations.","The active bottom-navigation lens is visually inset and the Actions control is calmer, preserving the same tested navigation geometry while reducing visual bulk."],"quiet"],["43.1","4 October 2026","Make Chat conversation-first",["The large all-in-one Chat card has been replaced by separate Team and Private conversation sections with cleaner spacing and much less visual bulk.","Anaesthetic Team is now one fully tappable conversation row with a clearer title, timestamp, member count and latest-message preview, without a redundant Open chat button.","Private chats now use larger names, more readable previews, quieter timestamps and unread badges, and no redundant chevrons.","The Chat header is tighter and more balanced, with the compose action integrated beside the title instead of appearing as a detached control.","Safety guidance and notification settings remain accessible but are visually demoted so they no longer compete with the messaging task."],"quiet"],["43.0","4 October 2026","Refine mobile hierarchy and readability",["Primary screen titles, section headings and supporting text now use one calmer mobile type scale with more consistent spacing across Night, Changes, Breaks and Chat.","Night keeps the personal assignment as the visual priority while reducing competing emphasis in timeline details, status messaging and the Tonight summary.","Changes now lets completed workflow stages recede and gives unresolved allocation decisions, including the seventh-nurse choice, a clearer and more accessible focus.","Breaks is more compact around pending states and selected-night context so the actual break plan appears sooner without hiding any staffing information.","Chat now uses a compact compose control, denser native-style conversation rows and more disciplined unread/status treatments, while the bottom navigation is easier to read and less visually dominated by Actions."],"quiet"],["42.9","4 October 2026","Keep administrator alerts administrative",["The administrator settings gear no longer repeats selected-night review work such as an unresolved seven-nurse allocation.","Night-specific decisions remain clearly surfaced through Changes and Quick Actions, where they can actually be resolved.","The administrator badge now counts only pending access requests and roster publication attention.","Browser regression coverage verifies that a selected-night task alone leaves the settings gear clear while a pending access request still raises it."],"quiet"],["42.8","3 October 2026","Show every recorded overtime nurse",["Recorded overtime names on Tonight now wrap naturally instead of being truncated on narrow phones.","Multiple overtime nurses remain fully readable while a seven-nurse role decision is unresolved.","The 42.7 staffing visibility and administrator attention badge fixes remain unchanged.","Browser coverage now verifies that long and multiple overtime names do not overflow or disappear."],"quiet"],["42.7","3 October 2026","Keep recorded staffing visible while decisions are pending",["Tonight now names recorded overtime nurses as well as showing the overtime count, including while a seven-nurse decision is still pending.","Seven-nurse decision state remains provisional until the allocation is resolved, but it no longer obscures who has already been recorded as overtime cover.","The administrator settings attention badge is repositioned so the circular header control no longer clips it into a red crescent.","Browser coverage now protects both pending seven-nurse overtime visibility and the administrator badge geometry."],"quiet"],["42.6","3 October 2026","Restore reliable signed-in visibility",["Restores the authoritative hidden-state utility outside the legacy cascade so authenticated screens can reliably hide the sign-in gate and other inactive interface surfaces.","Fixes the 42.5 regression where Google and password authentication succeeded but the sign-in screen could remain visible over the authenticated roster.","Browser smoke setup now uses the production hidden class instead of forcing inline display styles, so this visibility regression is caught in future UI changes.","Architecture coverage now protects the hidden-state contract while preserving the lower-priority legacy CSS ownership introduced in 42.5."],"quiet"],["42.5","3 October 2026","Stabilise the app-wide visual cascade",["Historical base styling is moved into a low-priority legacy layer so old high-specificity rules can no longer unexpectedly override the current interface across Night, Changes, Breaks, Chat, sheets and administration.","Presentation generations before the 42.4 foundation remain available as compatibility styling but are demoted to a historical cascade layer and stripped of obsolete priority flags.","Chat keeps its complete fallback styling in a lower-priority feature layer, allowing the current shared presentation system to own overlapping controls consistently.","Repository architecture tests now guard CSS ownership so future polish cannot silently reintroduce the same legacy-versus-current cascade conflicts."],"normal"],["42.4","3 October 2026","Make Night calmer and navigation smoother",["Night removes the duplicate Personalise this view settings row and keeps the hero focused on assignment, live timing, break, colleague context and one full-night action, while preserving the OLD/NEW clock-change wake-up cues and equal-duty handover logic.","Primary-screen swipes no longer drag and animate two full application pages behind the finger; gestures now decide the destination and use a short compositor-only settle while each tab keeps its own saved scroll position.","Night, Changes and Breaks now share a 44 px date-control baseline, and the Breaks summary actions use proper touch-target sizing instead of undersized calendar-adjacent controls.","The five-column dock has one authoritative geometry, with a quieter translucent Actions control, matching label and icon rhythm, a transform-only active lens and the existing corrected unread-badge anchoring."],"normal"],["42.3","3 October 2026","Fix dock notification badge clipping",["Chat and Changes unread badges now remain fully visible because the shared icon stage explicitly allows the badge to extend beyond the icon box.","The legacy Chat badge offset is limited to the non-React fallback navigation, preventing it from interfering with the current five-column dock.","Badge margins and positioning are normalised in the consolidated dock layer so active and inactive tabs use the same stable geometry."],"quiet"],["42.2","3 October 2026","Correct Night colour and dock geometry",["The Night hero now uses a self-contained dark colour system with bright assignment text, muted supporting copy, subtle role colour and a dark translucent Duty, Break and Colleague surface instead of mixed light-theme tokens.","Timeline, More details, full-night action and clock-change cues now inherit the same hero palette, preserving OLD/NEW clock clarity while improving contrast and visual hierarchy.","Night date controls and the Tonight card are refined with quieter neutral surfaces and more restrained shadows so blue and green are reserved for interaction and status.","The five bottom destinations now use matching fixed icon stages; Changes and Chat badges are anchored to their icons, Actions uses the same vertical geometry, and the active lens/dock glass are lighter and more Apple-like without obscuring labels."],"normal"],["42.1","3 October 2026","Unify the presentation foundation",["Changes now uses a calmer grouped workflow with tighter date, staffing, step, empty-state and history surfaces while keeping the existing save and validation logic unchanged.","Breaks now presents the personal break, summary, schedule and coverage information as clearer grouped surfaces with less competing chrome.","Chat now uses denser inbox, safety, thread and composer spacing so more conversation fits on screen without changing delivery, retention, unread or notification behaviour.","The Night and five-column dock CSS are consolidated: clipping-prone negative margins and superseded finishing overrides are removed, while the validated 360 to 412 pixel Night layout and OLD/NEW clock-change behaviour remain authoritative."],"normal"],["42.0","3 October 2026","Rebuild the UI foundation",["The Night assignment hero no longer clips longer Duty, Break, colleague or assignment text, with safe internal gutters and responsive layouts validated at 412, 390, 384 and 360 pixel phone widths.","Duty, Break and Colleague now use a two-plus-one arrangement on typical phones and a single-column fallback on very narrow screens, while the live 00:00–07:00 timeline wraps safely without changing clock-change or handover logic.","Changes, Breaks, Chat and Full roster now share the same screen-header and roster-date presentation hooks, giving titles, controls, spacing and typography a consistent hierarchy across the app.","The five-column glass dock receives a quieter active lens and safer unread-badge placement, while the grouped Tonight surface and all existing roster, Supabase, authentication and daylight-saving behaviour remain unchanged."],"normal"],["41.9","3 October 2026","Polish Night composition and spacing",["The Night header and date selector are tightened so the page title, date and assignment sit on one consistent 8-point spacing rhythm.","The redundant assignment eyebrow is removed on normal nights, while the hero keeps the assignment, timeline, Duty, Break, Colleague, More details and one full-night action in a clearer hierarchy.","Tonight is regrouped into one operational surface containing team status, Team allocation and Changes tonight, with Plan ready attached to the team information instead of floating separately.","The bottom dock is reduced to a 64px balanced five-column glass bar with a smaller integrated Actions control, refined unread badge placement and safe content clearance."],"normal"],["41.8","3 October 2026","Make clock-change time unmistakable",["Clock-change nights now show a large live current-time card marked OLD or NEW, with a clear NOW badge and plain-language confirmation of whether the clock change has already happened.","When clocks go back, the repeated 02:xx hour is labelled FIRST 02:xx before the change and SECOND 02:xx after it, so identical wall-clock times cannot be confused.","The compact live timeline label mirrors the same OLD clock and NEW clock wording while the existing equal-duty handover, repeated-hour timeline and staffing logic remain unchanged.","The wake-up cue includes dark-mode, reduced-motion and reduced-transparency treatment and is covered by browser regression tests for both occurrences of 02:15."],"normal"],["41.7","3 October 2026","Rebuild the Night screen",["The Night assignment card is cleaner and more focused, with Duty, Break and Colleague details plus one full-night action instead of repeated handover information.","Normal nights show 03:30 only as the timeline division, while clock-change nights keep their special equal-duty handover, repeated-hour or skipped-hour explanation clearly visible.","Tonight, Team allocation and Changes tonight now use a tighter hierarchy, stronger dark-mode contrast and more consistent spacing so the screen is easier to scan during a shift.","The bottom navigation is rebuilt as a balanced five-column glass dock with an integrated Actions control, better badge placement, safe scroll clearance and reduced-motion and reduced-transparency fallbacks."],"normal"],["41.6","2 October 2026","Polish the app shell",["The bottom Night, Changes, Breaks and Chat rudder has larger destination labels, a better integrated centre Actions control and a lighter glass material that lets moving content remain visible underneath.","Compact scroll headers now show useful screen context where available, use a more legible hierarchy and transition into a genuinely translucent navigation surface instead of an opaque strip.","The Changes workflow control now settles beneath the compact header when sticky, preventing competing chrome while keeping the three-step workflow immediately accessible.","Night and the other primary screens use tighter, more consistent vertical spacing so the first viewport carries more useful information without making cards or controls feel cramped."],"normal"],["41.5","2 October 2026","Make Night easier to read",["The personal Night hero is substantially shorter and now prioritises assignment, live duty state, handover timing, duty period and break, with a slim direct route to team allocation and profile detail moved behind progressive disclosure.","Tonight is calmer and less repetitive: the duplicate break shortcut and secondary quick-status strip are removed while the team plan, allocation and recent changes remain immediately available.","The centre Actions rudder is smaller and better integrated with the navigation, uses clearer labelling and attention counts, and rotates into a close state while its sheet is open.","The Actions sheet now grows from the centre navigation with restrained motion and presents staffing, review, messaging and sharing actions in a faster two-level hierarchy with reduced-motion fallbacks."],"normal"],["41.4","2 October 2026","Make night actions easier to reach",["The bottom navigation now uses an integrated centre Quick button between Changes and Breaks while Night, Changes, Breaks and Chat remain the only page destinations.","Quick Actions opens a night-aware sheet for reporting an absence, adding overtime cover, reviewing outstanding changes, starting a private message and sharing the public Night Roster app.","Staffing shortcuts route into the existing guarded Changes workflow and respect offline or server-side write restrictions instead of creating new mutation paths.","The new rudder and sheet retain large touch targets, reduced-motion and reduced-transparency fallbacks, visible focus states and a restrained Liquid Glass treatment."],"normal"],["41.3","2 October 2026","Make Account and Administrator calmer",["Account now opens to four clear destinations: Profile, Preferences, Security, and App & Help, instead of placing every setting and action in one long sheet.","Administrator now opens to Tonight, People & Access, Roster Management, and System, replacing the crowded five-tab control rail with a task-focused landing view.","Publishing and permanent team rotation are grouped behind Roster Management, while system health, recent admin activity, exports and diagnostics are grouped under System.","Technical health and audit detail stays collapsed until requested, while the existing roster, account, passkey, export and administrator actions continue to use their proven underlying logic."],"normal"],["41.2","2 October 2026","Finish the modular runtime architecture",["The former app-ui.js source is split into foundation, clinical, synchronization and bootstrap modules, while the public app-ui.js remains a generated compatibility asset for installed PWAs.","Domain clock, freshness and capability logic plus the reliability runtime now live in strict TypeScript source and must typecheck before compatible browser JavaScript is generated.","Release tooling and architecture tests now reject stale generated assets or a return to the previous monolithic source layout.","Superseded one-off presentation boundary notes were removed after durable ownership and safety rules were consolidated into AGENTS.md.","The verified 138-night rotation, staffing and Labour Ward rules, Supabase trust boundary, audit schema, Chat transport and explicit ACTIVATE_UPDATE flow are unchanged."],"normal"],["41.1","2 October 2026","Make recovery and audit durable",["Repeated failed launches now enter a reduced-risk recovery mode, saved rosters use bounded integrity-checked atomic IndexedDB snapshots, and the active service worker can verify and repair missing cached shell files without bypassing explicit update approval.","Consequential shared roster writes now create immutable server-side audit events with operation IDs, authenticated actor identity and before/after values, with an administrator timeline for review.","Night history now uses bounded keyset pagination, operation idempotency records expire after 90 days, and new database invariant and non-mutating canary checks strengthen long-running health monitoring.","Critical roster requests now collect bounded privacy-safe latency measurements, with CI size budgets guarding against performance drift.","Release testing now includes WebKit/iPhone coverage, low-end CPU and network pressure, ambiguous retry idempotency, real two-page leadership, active-session revocation and a verified roster-data restore drill."],"normal"],["41.0","2 October 2026","Enforce the roster trust boundary",["Shared roster writes now require a compatible 41.x client, while the server can pause shared editing or block a specific unsafe release without stopping roster viewing.","Older v25, v26, v35 and v48 mutation routes are no longer executable by signed-in browsers; current roster changes use the guarded v49 route.","Audit history now records the authenticated account UUID and resolves the readable actor name on the server instead of trusting a browser-supplied name.","Access and role changes now reach open and multi-tab PWAs; disabled accounts clear private saved roster and Chat state and sign out immediately."],"important"],["40.1","2 October 2026","Make Chat easier to read and use",["Chat messages, timestamps, thread titles and inbox rows now use a more readable night-shift type scale, with clearer unread and active-conversation states.","New private chat keeps a visible text label even on phones, and the Anaesthetic Team entry remains the dominant first action with a clearer Open chat affordance.","Phone conversations use a cleaner full-canvas thread with larger controls, while desktop keeps the inbox and conversation side by side.","The composer is now one polished translucent surface with a plain textarea and 44 px send control, and private outgoing messages use a clearer blue treatment without changing chat delivery logic."],"important"],["40.0","2 October 2026","Make shared roster changes safer",["Every clinical roster change now carries a unique operation ID and the latest shared revision to the database, so double taps, retries and lost responses cannot quietly repeat the same action.","Before consequential changes are saved, the app checks that its shared roster revision is still current; if another device changed the night, the latest plan is loaded and the affected roles or staffing state are shown for review.","Final confirmation now has an additional server-side safety gate that rejects understaffed plans, stale role overrides, unavailable staff and invalid Labour Ward orders before the proven allocation and revision-locked finalisation logic runs.","App startup, resume, online recovery, Night rollover, freshness checks, Realtime recovery and update checks now run through a shared lifecycle and scheduler instead of competing timers and independent browser events.","Multiple tabs on the same device coordinate through a local leader so only one owns roster Realtime and routine update polling, while other tabs follow shared revision broadcasts and can take over automatically if the leader closes.","Clock checks now reject unreliable high-latency samples, device storage is routed through one compatibility facade, stable machine error codes replace wording-dependent decisions, and privacy-safe diagnostics record state, recovery and command events without roster identities.","New adversarial tests add generated staffing combinations, stale-client and retry contracts, lifecycle and clock checks, multi-tab coordination safeguards and continued protection for the verified 138-night rotation and explicit PWA update activation."],"important"],["39.0","2 October 2026","Harden the roster logic foundation",["Night now uses one Malta-time context for automatic versus manual selection, current and next night labels, live duty phase and the 07:00 boundary, with an authenticated server-clock sanity check when online.","Night, Changes and Breaks now share one selected-night plan model, while shared synchronization has explicit starting, live, reconnecting, offline and stale-data states and rejects older snapshots arriving after newer ones.","Shared roster mutations now use one guarded command path that collapses duplicate in-flight actions and verifies the refreshed server outcome after an ambiguous timeout while preserving existing atomic RPCs and revision-conflict protection.","Chat retries now carry a stable client message ID with database-enforced idempotency, and read cursors can only move forward across tabs and devices.","Saved offline roster data now expires after seven days, diagnostics use a bounded privacy-safe local event ring, schema capabilities are centralized, compatibility startup fallbacks are observable, and post-update runtime versions are checked for consistency.","Typed internal event contracts and new invariant tests cover all 138 published rotation nights at the 19:00 and 07:00 boundaries, plus multi-device, retry, stale-snapshot and update-health contracts."],"important"],["38.02","1 October 2026","Make Night follow the working-shift clock",["From 00:00 through 06:59, Night keeps showing the roster night whose shift is still in progress, including its live timeline and handover state.","At 07:00 Malta time, once that duty window ends, Night automatically moves to the following rostered night rather than leaving the completed night selected.","During the daytime and evening before duty begins, the app keeps showing that next rostered night; once its working night is active, it is labelled Current roster night.","The date control now distinguishes Current roster night from Next roster night correctly, avoiding the earlier misleading label on future dates.","The same clock rule is rechecked every minute and whenever the app becomes visible, while manual date browsing remains respected until the automatic-night shortcut is used."],"important"],["38.01","1 October 2026","Restore quiet headers and one glossy scroll bar",["Night, Changes, Breaks and Chat no longer use the large blue-green hero masthead introduced in 38.0; their normal top-of-page headers are quiet and content-led again.","A single slim full-width glass bar now fades and glides in only after the page header scrolls away, using the same treatment across Night, Changes, Breaks, Chat, Full Roster and Roster Management.","The scroll bar shows only the current section title, removing extra status text, oversized height and the Admin-only floating rail so the chrome stays calm and predictable.","Scroll-linked blur, opacity and vertical movement are driven continuously for a smoother transition, while screen switches temporarily suppress the bar to prevent stale-header flashes.","The improved Chat readability, content hierarchy, roster calculations, handover logic, staffing rules, break logic, Supabase security and explicit PWA update activation remain unchanged."],"important"],["38.0","1 October 2026","Unify the app around a premium clinical interface",["Chat is rebuilt around readable team and private-message hierarchy, larger conversation text, cleaner previews, stronger unread states and better use of the available screen instead of tiny labels surrounded by empty space.","Changes and Breaks now use the same premium masthead, typography, spacing, surfaces and interaction language while preserving the existing staffing workflow and calculated break plan.","The compact scrolling header now morphs into a slim full-width glass veil with useful context such as unread messages or outstanding Changes items, replacing the previous detached-looking top bar.","Night, bottom navigation, Account, roster management, dialogs and update surfaces now share the same restrained clinical palette, radii, depth, touch geometry and accessibility fallbacks.","The redesign changes presentation only: the verified rotation, real handover calculation including clock-change nights, staffing rules, break logic, chat delivery, Supabase security and explicit PWA update activation remain unchanged."],"important"],["37.99","1 October 2026","Give Night a quieter focus",["Night now opens with a leaner hospital header, one clear page title and a lighter date navigator, removing repeated labels while keeping the selected roster night obvious.","Your assignment hero is calmer and more compact while preserving the live handover rail, colleague, duty and break information, clock-change guidance and every existing roster calculation.","As Night scrolls, the hospital masthead now morphs into a compact glass header carrying your assignment and selected date instead of leaving an empty collapsed header.","The update prompt and bottom navigation are smaller, clearer and more genuinely translucent, with quieter secondary actions, a refined active state and reduced-transparency fallbacks.","During the active working night, the interface subtly increases emphasis on the assignment and handover instrument without changing staffing, allocation, break or PWA update behaviour."],"important"],["37.98","1 October 2026","Fix Share Night Roster buttons",["Send Night Roster now dispatches through the correct share action channel and opens the device share sheet where supported.","Copy link and Installation help use the same corrected share event path instead of silently doing nothing.","Browser coverage now clicks the real Send Night Roster button and verifies that only the public Night Roster welcome URL is shared."],"important"],["37.97","1 October 2026","Bring back the live blue Night rail",["The Night timeline is now a slim blue elapsed-time rail with a soft highlight for your own duty segment, a live blue progress fill and moving marker during the active night, and a crisp handover marker without the previous chunky segmented panel.","The What matters next / Handover state is now integrated directly into the dark hero instead of appearing as a large pale nested card, while colleague, duty and break facts keep proper high contrast inside the hero.","Clock-change intelligence is preserved on the cleaner rail, including the first and second 02:xx labels on autumn rollback nights, the spring skipped-hour marker, equal-duty handover timing, and reduced-motion support."],"important"],["37.96","1 October 2026","Make Night feel like a live shift",["The personal Night hero now adapts through the shift with a live what-matters-next state, actionable colleague, duty and break details, subtle handover feedback, and compact routine-versus-exception context across the Night overview and team allocation.","The 00:00–07:00 rail is now a true elapsed-time instrument with highlighted personal duty segments, a live moving marker, explicit handover state and clock-change geometry; autumn rollback nights visibly distinguish the first 02:xx from the second 02:xx, while spring nights show the skipped hour.","Share Night Roster now provides a large offline QR code, native phone sharing, copy-link fallback and installation help. Scanned links open a simple device-aware install welcome flow, while sharing exposes only the public app address and never roster or account data."],"important"],["37.95","1 October 2026","Keep clock-change nights fair",["Clock-change nights now keep First Part and Second Part equal in real elapsed duty: the handover moves to 04:00 on spring-forward nights and to 03:00 after the rollback on autumn nights, while ordinary nights remain 03:30.","Night, Breaks, personal live-duty status and full-roster summaries now share the same Europe/Malta timing calculation, with clear actual-hours wording, animated clock-change guidance and reduced-motion support.","Affected nights now receive contextual onboarding, a one-time advance reminder when the roster night is within seven days, and a once-per-night device notification when alerts are already enabled, without introducing a new permission prompt."],"important"],["37.94","1 October 2026","Make the next safe action obvious",["Changes now opens on the step that actually needs attention for each selected night and shows genuine progress toward a ready or shared plan, while the standard automatic six-nurse plan stays quiet.","Notification permission is no longer requested just after sign-in. Night Roster first lets the user reach Team Chat, then offers optional alerts with benefit-first privacy wording and keeps the operating-system permission behind an explicit tap.","Unfinished local Changes selections now warn before a browser reload and block a PWA update from discarding them, while confirmation labels Rostered versus This night so exceptional changes are easier to compare before sharing."],"normal"],["37.93","1 October 2026","Make guidance part of the app",["First use is now a focused three-step setup: confirm your roster identity, learn where your own night appears, and understand that the normal six-nurse plan is automatic unless something genuinely changes.","Changes, Breaks and Team Chat now explain themselves the first time they are opened, while Account has a proper App Guide with reusable topic shortcuts and one education-state system that still respects earlier completed guidance.","What’s New is now benefit-led and easier to scan, with feature actions, a compact expandable month-grouped version history, smarter quiet/normal/important release visibility, and update read-state recorded only after the update experience is actually viewed."],"important"],["37.92","1 October 2026","Make the night feel alive",["Night now shows a live duty-state cue, a non-countdown 00:00–07:00 orientation rail, an at-a-glance strip for current state, personal break and unread Chat, a calmer seven-nurse information treatment, smarter since-last-open activity summaries and Jump to me navigation.","Changes now treats an already published plan as a calm completed state with a compact Shared workflow and a quieter View or adjust roles action, while healthy realtime copy is reduced to Up to date and genuine unresolved work still restores the stronger action state.","Breaks now reads as one grouped schedule with Jump to me and structured Labour Ward, Pager and seventh-nurse coverage rows, while shared typography, semantic colours, reduced card furniture, stronger content-under-glass chrome, subtle haptics and accessibility fallbacks are applied across the core app."]],["37.91","30 September 2026","Make settings easier to read",["Notification settings now use larger row titles and descriptions, bigger switches, and visible On, Off or Muted labels so state never depends on colour alone.","Notification colour is simplified: the app accent marks interactive and enabled controls, green is reserved for healthy device status, warning and destructive colours keep their semantic roles, and mute actions use quieter neutral controls.","Account, appearance and roster-management utility surfaces now share larger settings typography, roomier tap targets and clearer grouped-row hierarchy without changing roster, notification or security behaviour."]],["37.90","30 September 2026","Make Team Chat obvious",["The Chat inbox now labels Anaesthetic Team plainly as Team chat, explains that it reaches everyone on tonight’s roster, uses team-member wording, and gives New private chat a visible text label.","The staff-coordination notice is shorter and no longer repeats the 14-day retention message, while notification settings are visually quieter beneath the conversations.","Team and private composers now use one glass dock with a plain text field and one send button, clearer placeholder text, cleaner spacing above the tab bar, and no duplicate borders or glow rings."]],["37.89","30 September 2026","A real Chat inbox",["Chat now opens as an inbox with Anaesthetic Team pinned alongside private conversations, instead of embedding the full group conversation above the inbox.","Team and private conversations now open in a dedicated full-height thread with Liquid Glass header and composer chrome, clearer message grouping, unread dividers and cleaner timestamps.","Unread state is now tied to the conversation actually being open, while replies, @mentions, long-press actions, retry/delete behaviour, notification preferences and the staff-coordination safety boundary remain intact."]],["37.88","30 September 2026","Keep confirmed nights ready",["A confirmed seven-nurse arrangement now shows Plan ready on Night when there are no unresolved staffing, allocation or Labour Ward tasks.","Seven-nurse arrangement text remains visible for context but is styled as informational after confirmation instead of as a warning.","Review needed is now reserved for genuine unresolved work, and it still returns automatically if a later change creates a task or requires confirmation."]],["37.87","30 September 2026","Keep shared plans complete",["The Confirm step now hides the primary Confirm and share action once the selected-night plan is already published, including after the allocation view remounts.","The Night and Breaks confirmation hint is shown only while confirmation is actually required, so a completed shared plan no longer looks unfinished.","If staffing, allocations or night-only roles change after publication, the confirmation controls automatically return so the revised plan can be reviewed and shared again."]],["37.86","30 September 2026","Make Breaks faster to scan",["The compact scroll navigation on Changes, Breaks, Chat and Full Roster is taller and uses a clearer 17px title with more breathing room while retaining the neutral content-under-glass treatment.","Break plan now presents First break and Second break as two clearly separated schedule groups with numbered section markers and integrated nurse counts instead of detached count badges.","Break nurse rows are tighter and easier to scan, while the signed-in nurse uses only a slim blue leading marker, subtle tint and compact You badge rather than a heavy blue block.","Labour Ward and Pager notes now sit under a clearer Additional coverage heading and use flatter separated rows instead of another large rounded card.","The Changes Staffing, Allocation and Confirm selector is shorter and visually secondary to Manage this night, with a thin neutral selection lens and blue active text rather than a large filled segment.","The Changes date control gives more width to the selected date on phone layouts by narrowing arrow controls and the staffing summary column.","The bottom destination lens is quieter and nearly borderless so the active icon and text carry selection while underlying content remains more visible."]],["37.85","30 September 2026","Let content lead the interface",["Night no longer creates a floating scroll header; the selected assignment remains the visual anchor while the page scrolls naturally.","Changes, Breaks, Chat and Full Roster now form a slim neutral navigation edge only as their large page heading leaves the viewport, with no duplicated workflow rail or oversized glass capsule.","Roster Management keeps its normal section tabs in the page and replaces them with one compact Liquid Glass section rail only after those tabs scroll away.","Night now uses a more instrument-like dark assignment surface, a clearer Tonight's assignment label, flatter date and overview groups, hairline-separated rows and fewer card-like containers.","Roster Management status and summary content now reads as grouped settings rows instead of nested dashboard cards, while the original section tabs are no longer a second sticky glass layer.","The bottom navigation is clearer and quieter, with less tint and shadow so the moving lens and the content passing underneath provide the visual depth.","Scroll-edge feathering, typography hierarchy, Reduced Transparency, Increased Contrast and Reduced Motion behavior were aligned with the simplified control-plane model."]],["37.84","30 September 2026","Make Liquid Glass respond to touch",["The bottom navigation now illuminates from the finger position during taps and continuous tab drags, while the selected lens subtly brightens and keeps its existing gel-like flex.","The moving destination lens is now a thin light-and-tint overlay inside the parent material instead of inheriting its own second blur, removing the remaining glass-on-glass over-frosting.","Collapsed Changes and Roster Management controls now receive the same localized touch illumination inside their existing glass plane, preserving the single-material hierarchy.","Touch energy follows the pointer while it moves and disappears cleanly on release or cancellation, without changing navigation, swipe, roster, staffing, authentication, realtime or update behavior.","Reduced Transparency disables the light bloom and Reduced Motion removes its elastic expansion, while browser smoke coverage now guards the new touch-response and single-layer lens states."]],["37.83","30 September 2026","Make floating chrome behave like Liquid Glass",["Floating headers, workflow rails, Roster Management tabs, bottom navigation, Chat chrome and the update prompt now use a much clearer neutral Regular material, allowing shapes and colour from scrolling content to remain visible through the glass.","The compact header now materializes by progressively strengthening blur, saturation, contrast, depth and the scroll-edge dissolve instead of relying on a simple whole-surface fade.","Changes and Roster Management use a single spring-driven selected lens inside the collapsed glass rail, while the bottom navigation lens subtly stretches and compresses during taps, drags and page swipes.","Chat now avoids glass on glass: the outer composer remains the floating material and the input control becomes a thin translucent overlay, while larger account and release sheets use a deliberately thicker Regular material.","Reduced transparency, increased contrast, reduced motion and unsupported-backdrop fallbacks remain intact, and browser coverage now guards transparency, scroll-edge treatment, moving lenses and the single-layer composer."]],["37.82","30 September 2026","Merge contextual controls into glass chrome",["Changes now carries Staffing, Allocation and Confirm inside the collapsed glass header, with the selected step staying in sync with the existing workflow controls.","Roster Management now folds Overview, Publish, Team, Access and Data into the same collapsed glass slab, while the in-page section rail scrolls away naturally instead of forming a second sticky bar.","The compact chrome grows continuously as its contextual rail appears, with blur and saturation increasing with scroll depth so the transition feels attached to the user’s gesture rather than switching abruptly.","Night keeps the signed-in nurse’s assignment visible with the selected date at the trailing edge, while Breaks and Chat retain their personal and live context without changing roster, staffing, authentication, realtime or update-activation behaviour.","Browser coverage now verifies the contextual Changes and administrator rails, their active-state synchronisation and the single-slab management layout."]],["37.81","30 September 2026","Restore unified floating glass",["Roster Management’s Overview, Publish, Team, Access and Data rail is translucent again, with stronger blur, saturation, edge highlights and a more transparent selected segment so content visibly travels underneath it while scrolling.","The scroll-linked compact header, floating bottom navigation, Chat composer and update card now share one optical glass material instead of using slightly different translucent treatments.","Floating chrome gains subtle edge refraction and specular highlights while solid clinical content remains opaque for legibility and hierarchy.","Reduced-transparency and unsupported-browser fallbacks remain solid and accessible, and browser coverage now verifies that the major floating surfaces are genuinely translucent rather than opaque."]],["37.80","30 September 2026","Fix persistent update banner",["The update card now has an explicit high-priority hidden state, fixing the CSS conflict that kept it visible even after the update logic correctly marked Night Roster as already up to date.","The passive update card is now guaranteed to stay off Changes, Breaks and Chat even if a stale visibility class remains on the element.","Browser coverage now verifies both dismissal and Night-only visibility so this specific stuck-banner regression cannot silently return."]],["37.79","30 September 2026","Fix PWA update state",["The app now asks both the active and waiting service workers for their real cache version, so a page that already shows the new interface is described as finishing installation rather than incorrectly claiming that a new version is available.","The update banner is cleared as soon as the accepted service worker takes control, with a timed recovery path that reloads once if the normal controller-change event is missed.","Choosing Later is now scoped to the specific waiting version, so deferring one release cannot accidentally suppress a later update during the same app session.","Same-version component refreshes and partially installed current releases now have distinct, accurate update copy while the explicit ACTIVATE_UPDATE approval flow remains unchanged."]],["37.78","30 September 2026","Add scroll-linked glass and night-shift depth",["Night, Changes, Breaks, Chat, Roster and Roster Management now gain a scroll-linked compact glass header that fades and settles continuously as content moves underneath it, while reduced-motion and reduced-transparency preferences remain respected.","Roster Management now uses a sticky frosted section rail plus grouped status, operational and system-health rows instead of a dashboard of repeated tiles.","The PWA update prompt is smaller, theme-aware and translucent, with a quieter Later action and a clear blue Update action while preserving the existing user-approved service-worker activation flow.","The black personal assignment hero keeps its signature dark identity but gains restrained blue light, inner depth, richer shift-token treatment, scan icons and a subtle Motion entrance.","Chat composer and management chrome now share the same content-under-glass material language so scrolling feels more continuous without adding glass to clinical content surfaces."]],["37.77","30 September 2026","Finish the mobile craftsmanship pass",["Night now has the same clear destination identity as Changes, Breaks and Chat, while its Tonight board relies on spacing and hairline separators rather than extra shadow and card furniture.","Changes now presents Absences and Overtime as one grouped staffing surface, removes duplicated no-record messages and keeps exceptional editing in focused Motion sheets.","Breaks now uses flat nurse rows inside one schedule surface, with blue reserved for the signed-in nurse and interaction rather than decorative section colour.","Chat now keeps notifications after conversations, fixes the masthead composition and renders team messages as true left/right conversation bubbles with lighter metadata and a sticky native-style composer.","Shared chrome gains consistent account and administrator controls, tighter radii, restrained tactile feedback, a lighter Motion tab indicator and a more intentional dark-mode treatment for night-shift use."]],["37.76","30 September 2026","Unify the primary app shell",["Changes, Breaks and Chat now share Mater Dei institutional branding, section-title rhythm and selected-night styling with Night, removing the previous sense that each destination belonged to a different interface.","Night now groups team state, allocation, the signed-in nurse’s break and selected-night activity into one Tonight board, replacing the loose lower-page text with clear operational rows and a deliberate no-changes state.","Changes now keeps absence and overtime forms out of the way during a normal night: compact staffing summaries open focused Motion bottom sheets only when a user chooses to add or edit a staffing change, with blue primary actions.","Break headings and counts are now neutral, while blue is reserved for the signed-in nurse and interaction, removing the leftover purple and teal section colours.","Primary date navigators, spacing, hierarchy and status treatment are more consistent across Night, Changes and Breaks without changing roster logic, shared-data behaviour, swipe navigation, accessibility or PWA update semantics."]],["37.75","30 September 2026","Polish the night shift interface",["Changes now uses a tighter selected-night bar, calmer step control, compact staffing editors and lower-noise empty states, while preserving the existing Staffing → Allocation → Confirm workflow and every shared-data action.","Breaks now presents First break and Second break as one coherent schedule board, uses a subtle blue personal marker instead of the previous heavy outline, and keeps Labour Ward/Pager notes readable without truncating the operational text.","Chat now presents team messages as familiar conversation bubbles, uses a lighter composer and places notification management behind a secondary disclosure so conversations remain the primary content.","Roster management now fits all five sections on a phone without clipped tabs and compresses overview/status surfaces into a clearer operational summary.","Shared React and Tailwind primitives now use quieter borders, tighter rows and more restrained glass, while the floating navigation is slimmer and keeps the existing continuous swipe, reduced-motion, dark-mode and accessibility behaviour."]],["37.74","29 September 2026","Unify the clinical app experience",["Changes now behaves as a guided task flow: automatic steps recede, unresolved allocation work becomes the clear focus, staffing forms use quieter grouped surfaces, and exceptional states communicate through wording and hierarchy rather than colour alone.","Breaks is now an operational duty board with the signed-in nurse’s own break as the primary focus, compact selected-night context, a concise staffing readout and one coherent team break plan.","Chat now prioritises conversations over settings, uses a calmer familiar transcript and composer, keeps private conversations immediately accessible, and moves notification preferences into a secondary position without changing chat, push or realtime behaviour.","The signed-in app now shares neutral graphite and cool surfaces with restrained Apple-style blue interaction cues, removes the remaining teal accents, standardises typography, spacing, grouped rows, empty states, segmented controls and press feedback, and keeps glass limited to floating navigation and transient chrome.","Roster date controls now describe human context such as the current or past roster night, dark mode is treated as a primary night-shift environment, and the existing continuous swipe navigation, reduced-motion support and accessibility behaviour are preserved."]],["37.73","29 September 2026","Unify Night and the professional profile",["Night now reads as one deliberate flow from selected date to personal assignment, team state, allocation and recent activity, reducing disconnected labels, separators and floating actions.","The personal assignment combines identity, role, colleague, duty time, break and the contextual night-situation action into one focused surface while preserving existing roster and swipe behaviour.","Team status and Team allocation are grouped into one compact disclosure area, with full-roster access placed inside the allocation context and a quieter recent-activity empty state.","The account profile now uses a professional identity-first layout with a larger editable photo, preferred name and professional title, clear private roster highlighting, and a distinct verified account identity section.","The Night and profile experiences use neutral graphite and cool surfaces with restrained blue interaction cues, while light, dark and automatic appearance, accessibility and all existing account actions remain intact."]],["37.72","29 September 2026","Refine Night with Apple-style clarity",["Night now uses a graphite and cool-neutral visual system with restrained blue reserved for actions, selected navigation and meaningful status instead of the previous teal treatment.","The personal assignment is the clear focal point, with role, colleague, duty time and break organised through calmer system typography, spacing and progressive disclosure.","The redundant header appearance shortcut has been removed; Light, Automatic and Dark remain available in Account settings, while the existing swipe gestures and clinical roster behaviour stay unchanged."]],["37.71","29 September 2026","Night screen prototype",["The broad 37.70 presentation treatment has been rolled back on Changes, Breaks, Chat, Account and the full roster, while the existing app stack and behavior remain intact.","Night now puts its selected date, personal role, working period, break and colleague ahead of a concise staffing state.","Team allocation is available on demand below the brief, with a calmer light and dark treatment and the existing navigation gestures."]],["37.70","28 September 2026","Read the night at a glance",["The Night screen leads with a distinct assignment panel and a concise staffing brief instead of statistic tiles.","The full roster reads as a searchable ledger, with clearer role and exception details.","Navigation, Changes, Breaks, Chat, account and first-use surfaces share a quieter visual rhythm, with clinical content kept solid."]],["37.69","28 September 2026","Make team chat easier to reach",["The team chat header takes less space while preserving the roster member context.","The message viewport remains scrollable and leaves more room for the composer on phones.","Chat delivery, privacy controls, and navigation gestures remain unchanged."]],["37.68","28 September 2026","Bring the break plan closer",["Your break is easier to read without repeating the staffing count in the personal card.","The selected night uses a compact control while the shared summary carries the staffing count and Labour Ward state.","The break plan starts higher on phone screens without changing any break or allocation rule."]],["37.67","28 September 2026","Simplify account and release history",["The profile editor uses a shorter introduction and a more compact photo and field layout.","Appearance, app help, and sign-in controls remain grouped with clearer spacing.","Version history distinguishes the current update from earlier releases without removing any entries."]],["37.66","28 September 2026","Bring Changes decisions into view",["The selected night and staffing count now share a compact context card.","The Staffing, Allocation, and Confirm steps are easier to scan without taking over the phone screen.","The live state and decisions remain visible while the underlying workflow and roster rules stay the same."]],["37.65","28 September 2026","Clarify the Night allocation dashboard",["The personal Night card gives the role and assignment details more room to scan.","On-duty time, break, and context now share a compact summary strip.","The team overview uses calmer labels and a simpler surface without changing roster calculations."]],["37.64","28 September 2026","Fix cramped roster and break summaries",["Full-roster cards no longer squeeze into a nested desktop grid.","The automatic Labour Ward break status stays on one readable line in the phone summary.","These changes affect layout only; the selected night and break calculations remain the same."]],["37.63","28 September 2026","A clearer full-roster view",["The full roster shows how many nights match the search and makes each night’s live plan easier to scan.","Search and staffing filters now use the shared light and dark controls, with clearer focus and touch targets.","The full-roster cards now use the correct responsive and dark-mode styles."]],["37.62","28 September 2026","Clearer app guidance and updates",["Install and version-history dialogs now use the same clear surfaces and headings as the rest of the app.","Update details keep their separate Later and Update now choices in a more readable sheet.","Installation and version-history dialogs now identify their title and introduction to screen readers."]],["37.61","28 September 2026","A clearer way into Night Roster",["On phones, the sign-in form appears sooner beneath a compact hospital and app introduction.","Onboarding now announces its step count and focuses each new page heading for keyboard and screen-reader navigation.","Sign-in fields and first-use screens use the shared light and dark presentation surfaces."]],["37.60","28 September 2026","Clearer roster management on phones",["Roster management sections now have a scrollable navigation strip with larger touch targets and a clear selected state.","Account rows give long names and email addresses space on narrow phones, with the account action on its own line.","Administrator content uses the same calm surfaces and spacing as the rest of the redesigned app."]],["37.59","28 September 2026","Account and settings, clearly grouped",["Account now groups personal details, appearance, app help and passkeys in a calmer sheet, with a centred dialog on larger screens.","The approved account identity is distinct from preferred profile details and the locally highlighted roster name.","Photo, profile and passkey controls have clearer spacing, touch targets and saving feedback.","Profile privacy, password access, shared roster identity and deliberate PWA update approval remain unchanged."]],["37.58","28 September 2026","Clearer Chat conversations",["Private chats now show clearer unread counts, message previews and times in a more scannable list.","Message actions have a visible control as well as the existing long-press and keyboard actions, and recent messages sit closer to the composer.","The new-message sheet can search current roster members, with registration status shown plainly rather than fading people out.","On larger screens, an empty conversation has a clear starting point instead of an inactive composer.","Chat delivery, privacy, notification preferences, roster calculations and deliberate PWA update approval remain unchanged."]],["37.57","27 September 2026","Clearer Chat connection notices",["Chat connection and service notices now have clear error or update labels beside the conversation.","The existing live text remains visible if the optional presentation component cannot load.","Message delivery, unread state, notification preferences and deliberate PWA update approval remain unchanged."]],["37.56","27 September 2026","Clearer Changes save feedback",["Saving and successful sharing have clear status labels in the Confirm step.","Offline guidance, conflicts and errors remain visible next to the confirmation action with explicit next steps.","The plain live message remains available if the optional presentation component cannot load.","Existing validation, shared writes, retry and deliberate PWA update approval remain unchanged."]],["37.55","27 September 2026","Clearer confirmation review",["The Confirm step shows changed assignments in grouped rows, with the complete plan available when you expand it.","An unresolved allocation is clearly flagged before confirmation, and a reason remains visible alongside the changes.","The Changes heading and step guide now scroll away so they do not cover the confirmation review.","The previous preview remains available if the optional presentation component cannot load.","Staffing and allocation validation, shared confirmation, roster calculations and deliberate PWA update approval remain unchanged."]],["37.54","27 September 2026","Guided Changes workflow",["A guided Staffing, Allocation and Confirm control shows the current step, pending decisions and what to do next.","Staffing records and selected-night allocation choices use simpler grouped rows and larger controls on phones.","The original step controls remain available if the optional presentation component cannot load.","Existing staffing validation, allocation rules, confirmation, shared data and explicit update approval remain unchanged."]],["37.53","27 September 2026","Personal-first interface foundation",["Your allocation now leads the Night screen, followed by the selected night, staffing summary, live team and recent activity.","Breaks shows a personal first or second break summary above the full team plan, while pending allocations remain clearly provisional.","Night, Changes, Breaks, Chat, Account, authentication, dialogs and update surfaces share calmer spacing, solid information surfaces and restrained glass for navigation.","The presentation styles now have one ordered source instead of seven separate cascading override files, with existing React view models and roster actions preserved.","The current release dialog is titled What’s new, with the complete version history still available from Account.","The roster rotation, staffing and allocation rules, Supabase access, push and chat delivery, and explicit PWA update approval flow remain unchanged."]],["37.52","27 September 2026","React interface system",["A reusable React interface system now provides consistent pressable controls, grouped lists, adaptive surfaces, glass surfaces, avatars, badges, empty states, fields and loading primitives across the app.","Motion now powers shared-layout selection in the Appearance control and consistent spring press feedback instead of each screen implementing interaction feedback separately.","Tailwind container queries let profile fields and break-plan layouts adapt to the space available to each component rather than relying only on whole-screen breakpoints.","Chat private conversations and member selection now use a cleaner grouped-list hierarchy, while the message composer is a single floating Liquid Glass capsule with preserved keyboard, character-count and send behaviour.","Changes records, allocation rows, history and staffing forms now use the shared React component system while preserving the existing workflow, identifiers and staffing logic.","Night and Breaks now use the shared Motion pressable and surface primitives for more consistent touch feedback without changing roster calculations or clinical rules.","Tailwind dark-mode utilities are now tied to Night Roster’s own Light, Automatic and Dark setting so React components follow the selected in-app appearance reliably.","Authentication, Supabase data, roster calculations, staffing safety rules, Chat delivery, notifications and the installed PWA identity are unchanged."]],["37.51","27 September 2026","Night interface refined",["Your Night is now a dedicated assignment hero with a clearer identity row, role treatment, compact facts and a lighter contextual action.","Night Summary is one integrated four-part information rail instead of a two-by-two dashboard card grid.","Night Situation now uses compact grouped roster rows with semantic role accents instead of oversized grey cards.","Five-nurse mode now sits in the same visual hierarchy as the rest of Night rather than appearing as a separate heavy card.","Recent Activity is presented as a cleaner grouped timeline with lighter metadata and less visual boxing.","The floating bottom navigation is slimmer and more translucent, with a clearer moving Liquid Glass selection lens.","Night header spacing and controls are more compact while preserving 44-pixel touch targets, safe areas and dark-mode readability.","Roster calculations, staffing rules, authentication, Supabase data, Chat and notifications are unchanged."]],["37.50","27 September 2026","Liquid Glass mobile experience",["A new Liquid Glass application shell gives navigation and key controls a floating, translucent material layer while keeping clinical roster content solid and readable.","Night, Changes, Breaks and Chat now share one persistent bottom navigation bar with a moving selection lens and physically connected page transitions.","Horizontal navigation follows the finger directly, uses distance and velocity when settling, preserves page scroll positions and more reliably distinguishes horizontal swipes from vertical scrolling.","Night presents staffing status and personal allocation with a clearer hierarchy, fewer nested cards and more compact native-style roster rows.","Changes uses a more cohesive date and staffing context, a moving workflow selector and calmer grouped forms for staffing and allocation tasks.","Breaks uses the same date language and a cleaner scan-first presentation for first break, second break and Labour Ward or Pager duties.","Chat now gives conversations greater visual priority while notification preferences and secondary settings are quieter and more structured.","Header controls, sheets, dark mode, safe-area handling, reduced-motion behaviour and touch targets have been refined for installed mobile use.","Motion and gesture work is concentrated on transform-based interactions so the interface feels more responsive without changing authentication, Supabase data or roster calculations."]],["37.49","26 September 2026","Compact roster layout restored",["Night, Changes and Breaks no longer render a second nested card layer inside the existing clinical surfaces.","Personal assignment, staffing records, allocation rows, break groups and recent activity use the established compact mobile layout again.","The React migration remains in place, while the existing Apple-style spacing and clinical hierarchy once again control presentation.","Roster calculations, Supabase data, authentication, Chat, notifications and clinical decision rules remain unchanged."]],["37.48","26 September 2026","Roster startup restored",["Roster startup no longer waits for a React-owned staffing field before the Changes component has mounted.","The same repair restores the read-only saved-roster path when the shared connection is unavailable.","A startup regression check now covers the delayed Changes component mount.","Roster calculations, staffing workflows, Supabase data, authentication, Chat and clinical decision rules remain unchanged."]],["37.47","26 September 2026","React-powered version history",["The App Updated panel and complete Version History are now an isolated React and TypeScript component loaded only when release notes are requested.","The existing version archive, Latest and Previous updates navigation, light and dark styling, accessibility labels and reduced-motion behaviour are preserved.","If the optional component cannot load, the complete escaped HTML release history remains available instead of leaving an empty dialog.","Roster calculations, staffing workflows, Supabase data, authentication, Chat, swipe navigation and the installed PWA identity remain unchanged."]],["37.46","25 Sep 2026","Reliable swiping over Chat messages",["Horizontal navigation can now begin directly on a Chat message as well as on blank transcript space. Message rows remain keyboard-focusable and keep their long-press actions, but focusability no longer makes the whole message a forbidden swipe-start area.","This fixes the specific missed gestures visible in the touch recording, where the finger travelled horizontally across message text while the Chat page stayed still, then worked when the same gesture started from nearby blank space.","Buttons, links, inputs, text areas, editable fields and other explicit controls remain protected from accidental navigation, and vertical scrolling is unchanged.","The viewport-pinned page track, roster logic, Supabase data, authentication, staffing rules and clinical workflows are unchanged."]],["37.45","25 Sep 2026","More reliable swipe starts",["Horizontal page swipes now start from normal empty space inside status rows, workflow strips, date controls and Chat list containers instead of treating those whole regions as blocked. Actual buttons, links, inputs, text areas and other interactive controls remain protected from accidental navigation.","The gesture direction lock now tolerates the small diagonal wobble that commonly happens at the start of a thumb swipe, while clearly vertical movement still hands control back to normal page scrolling.","A swipe can therefore begin from far more of the visible page without having to repeat the gesture or move the finger to a different vertical position.","The viewport-pinned page track, roster logic, Supabase data, authentication, staffing rules and clinical workflows are unchanged."]],["37.44","25 Sep 2026","Stable native page swiping",["Each primary screen now owns its complete top chrome while it moves, so the Night header travels with the Night page instead of appearing or disappearing after the horizontal transition.","Incoming screens are staged at their own saved vertical scroll position, preventing the blank-screen jump seen when moving between tabs that were previously scrolled to different heights.","Primary view geometry now includes the full screen gutters and uses one anchored horizontal track, keeping pages attached edge-to-edge while dragging, reversing direction or settling.","Roster calculations, Supabase data, authentication, staffing rules and clinical workflows are unchanged."]],["37.43","25 Sep 2026","Solid continuous page flow",["Night, Changes, Breaks and Chat now move as solid full-size pages on one horizontal track, so adjacent screens meet edge-to-edge instead of fading or scaling through each other.","The transparency and scale morph from 37.42 has been removed because it could make two screens visually overlap during a swipe. Both the outgoing and incoming page remain fully opaque throughout the transition.","Swipe settling, bottom-tab taps and long bottom-bar drags now use the same 260 ms horizontal easing, with the tab selector synchronised to the page movement.","Vertical scrolling, protected controls, Chat interactions, reduced-motion behaviour, roster calculations, Supabase data and authentication are unchanged."]],["37.42","25 Sep 2026","Fluid screen transitions",["Night, Changes, Breaks and Chat now hand off as one continuous slide instead of snapping when the destination becomes active.","The outgoing screen subtly scales and fades while the incoming screen settles into place, creating a restrained morph effect that stays tied to the direction of travel.","Tapping a bottom tab and releasing a long bottom-bar drag now use the same screen transition as direct page swipes, while the selected tab indicator moves in sync.","Reduced-motion users still receive an immediate, non-animated view change. Roster calculations, Supabase data, authentication and staffing rules are unchanged."]],["37.41","25 Sep 2026","Smoother continuous swiping",["The bottom tab selector now follows one continuous drag across the entire bar, so a single gesture can move from Night through Changes and Breaks all the way to Chat before settling on the nearest tab.","Screen swipes now lock onto the direction once the gesture is clearly horizontal, so small diagonal finger movement no longer cancels a swipe halfway through. The page and bottom selector stay synchronised through the drag.","Horizontal navigation is now available from Chat as well as Night, Changes and Breaks when the gesture begins on safe noninteractive space. Message areas, composers, buttons, forms, workflow controls, dialogs and screen-edge gestures keep their own interactions.","The bottom bar uses a more stable opaque glass layer so content underneath does not read as a second or broken bar. Roster calculations, Supabase data, authentication and the safe PWA update flow are unchanged."]],["37.40","25 Sep 2026","Pages that move with your swipe",["The main Night, Changes and Breaks pages now move under your finger during a horizontal drag, with the adjacent page entering from the side you are moving toward.","Page gestures now use natural direct-manipulation direction: drag the page left to advance to the tab on the right, or drag it right to return to the tab on the left. The bottom tab slider keeps its existing direct behavior.","Short page drags settle back into place. Vertical scrolling, forms, workflow controls, dialogs, Chat conversations and screen-edge gestures keep their existing interactions, and reduced-motion settings avoid animated settling.","The verified roster, Supabase data, authentication and safe PWA update flow are unchanged."]],["37.39","25 Sep 2026","A tab slider that follows your finger",["The selected highlight in the bottom bar now tracks a horizontal drag across the bar or a noninteractive part of Night, Changes and Breaks, then settles on the chosen tab. Short drags return to the current tab.","Directions match the visible slider: swipe right to the tab on the right, or left to the tab on the left. From Night, swipe right for Changes; from Changes, swipe left for Night.","Vertical scrolling, forms, workflow buttons, dialogs, Chat conversations and screen-edge gestures retain their existing behavior. Reduced-motion settings show the destination without an animated spring; tabs still work by tap and keyboard.","The verified roster, Supabase data and the safe PWA update flow are unchanged."]],["37.38","25 Sep 2026","Swipe between screens",["Horizontal swipes now work across the noninteractive content of Night, Changes and Breaks as well as the bottom tab bar, moving one tab at a time.","The gesture uses real touch events so the browser does not cancel it during a swipe. Vertical scrolling, form controls, dialogs, selected text and Chat conversations keep their own interactions; the tabs remain available for every destination.","This corrects the tab-bar swipe introduced in 37.36 that did not respond to normal phone gestures. The roster engine, staffing rules, Chat, shared data and safe update flow remain unchanged."]],["37.37","25 Sep 2026","Clearer screen guidance",["The Staffing and Breaks information sheets now render their guidance in a small React and TypeScript component when opened, with Tailwind CSS v4 utilities scoped to that content.","Motion gives the help items a brief reveal in standard mode and shows them immediately when reduced motion is preferred. The existing native dialog, close control and light and dark styles remain in place.","Breaks guidance now describes a provisional plan accurately instead of referring to retired copy and email actions.","If the optional component cannot load, the escaped HTML guidance stays available. The help chunk is included in the PWA shell for offline use, while staffing decisions, Chat, Supabase and updates continue through their existing paths."]],["37.36","25 Sep 2026","Responsive React navigation",["The signed-in tab bar is now a reusable React and TypeScript component, loaded after access is authorised. Night, Changes, Breaks and Chat keep their familiar positions, live badges and keyboard controls.","A short horizontal touch swipe across the tab bar moves to the adjacent destination. Taps use restrained Motion feedback that follows the device’s reduced-motion setting.","The existing HTML navigation stays usable if the extra component cannot load. Tailwind CSS v4 utilities remain scoped without resetting clinical styles; light and dark chrome, Supabase access, roster decisions, Chat and safe PWA updates continue as before.","The new component and its separate build asset give the app a tested path for moving stable interface regions incrementally. Clinical screens and their data still run through the existing roster engine."]],["37.35","25 Sep 2026","What the new app foundation makes possible",["Now in place: Vite builds the same installable Night Roster PWA from pinned React, TypeScript, Tailwind CSS v4 and Motion for React dependencies. The launch motto is the first small React region; Night, Changes, Breaks and Chat still use their existing working code.","Now in place: TypeScript checks the new frontend code during every build. Tailwind utilities are available with a prefix and without a global reset, so future interface work can share responsive styles without changing the current clinical screens.","Now in place: Motion powers a restrained launch reveal that respects reduced-motion settings. The custom service worker also caches the new build assets while retaining the same app identity, push notifications, offline shell and choice to install updates.","Possible next: migrate one stable screen at a time into reusable React components, improve consistent mobile and desktop layouts and light and dark themes, and load larger sections only when needed. These screens have not yet been migrated.","Possible next: add carefully tested touch gestures, smoother sheets and purposeful spring transitions using Motion, with reduced-motion alternatives. These interactions are not included in this release, and a 120 Hz frame rate cannot be guaranteed on every device.","The 138-night rotation, staffing safety rules, Supabase authentication and data, chat, Realtime and notification permissions remain unchanged. The app continues to be installed and updated from the same web address without an app store."]],["37.34","24 Sep 2026","Launch style cleanup",["Removed duplicated style rules and the superseded CSS animation for the React-owned launch motto.","The launch motto remains visible if the optional React module has not loaded, while reduced-motion behavior and the existing roster and notification flows remain intact."]],["37.33","24 Sep 2026","Application shell foundation",["The existing PWA now ships from a pinned production build while keeping the same installed identity, roster engine, sign-in, chat, notifications and shared backend.","The static launch motto is the first small React region; its gentle reveal respects reduced-motion settings.","The custom service worker includes new fingerprinted build assets while preserving the update choice, push delivery and offline shell rules."]],["37.32","24 Sep 2026","Premium PWA experience",["The operating-system splash now hands off to the exact Night Roster app icon on the same first-paint background, so the static startup frame appears to come alive instead of jumping into a second unrelated loader.","Installation guidance now adapts to iPhone, iPad, Android and already-installed mode, with Home Screen installation presented as a one-time step and future releases handled by the PWA update system.","Installed-app badges now reflect unread Chat and administrator attention where the platform supports the Badging API, while background notifications can show a generic badge until the exact count is refreshed.","Night and Chat are available as app shortcuts on supporting platforms, notification deep links remain routed to the exact conversation, roster night or administrator access screen, and standalone mode hides browser-only install actions.","Minor releases can use quiet automatic-on-reopen updates while important releases retain the full review-and-update sheet; safe areas, keyboard handling, first-paint theme and touch chrome have been refined without changing roster or Supabase behaviour."]],["37.31","24 Sep 2026","Cinematic launch and refined onboarding",["Cold launch now uses a staged cinematic reveal that follows the real roster-loading state instead of adding a fake loading delay, then hands off smoothly into the signed-in app or sign-in screen.","First-use onboarding now uses calmer directional transitions, richer visual hierarchy and a dedicated current Chat page covering Team chat, private messages, @mentions, replies, privacy-safe notifications and 14-day retention.","Existing users receive the refreshed Chat introduction once, while replaying the guide from Account still shows the complete onboarding journey.","Normal tab switching no longer animates the whole view, keeping Night, Changes, Breaks and Chat stable while motion is reserved for launch, onboarding, sheets and touch feedback.","Buttons, inputs, grouped surfaces, dark mode and persistent navigation receive a restrained native-style polish with full reduced-motion fallbacks."]],["37.30","24 Sep 2026","Reliable chat sends and clearer night wording",["Team and private chat sends no longer fail because reply validation recursively re-enters the chat message policy. Successfully saved messages stay sent even if read-state or push-notification housekeeping has a separate problem.","Your night now says Tonight, Current night, Next night or Selected night according to the date actually being viewed, so a future roster night is no longer described as tonight.","Changes, allocation, break guidance and night-only role wording now refer to the selected night instead of assuming the selected date is today.","The verified roster rotation, staffing rules, breaks, chat privacy, 14-day retention and notification preferences remain unchanged."]],["37.29","24 Sep 2026","Operational alerts and focused chat",["Roster changes can now send optional privacy-safe notifications that open the affected night directly.","Administrators get a compact attention badge for access requests, selected-night actions and roster publication, plus a privacy-safe alert when someone requests access.","Anaesthetic Team now supports @mentions with targeted alerts, while Team and private chats can reply to a specific message with a compact quote.","Chat messages are retained for 14 days and then removed automatically by the server.","A lightweight real-browser smoke suite now checks mobile navigation and dark mode alongside the existing regression tests."]],["37.28","24 Sep 2026","Cleaner Night and Admin controls",["Night and Breaks now focus on the live roster information itself, with the repeated copy-briefing, copy-breaks and email-roster controls removed.","Roster management keeps the useful Publish, Team, Access and Data sections, while Overview no longer repeats those same destinations as a second row of shortcut buttons.","Unused frontend code that existed only for the removed copy and email actions has been retired; roster calculations, staffing changes, breaks, chat, notifications and Supabase data remain unchanged."]],["37.27","24 Sep 2026","Lean maintenance cleanup",["The installed app now reuses the same reviewed icons for standard and maskable purposes instead of shipping duplicate image files, reducing unnecessary app-shell data without changing appearance.","Outdated repository audit snapshots and superseded setup records were removed from the current source tree while remaining available in Git history.","Roster calculations, staffing changes, breaks, Team Chat, notifications, authentication, Supabase data and the complete in-app version history are unchanged."]],["37.26","24 Sep 2026","A more complete Team Chat",["Chat now separates days and unread messages clearly, keeps your reading position when new messages arrive and offers a New message shortcut instead of pulling you to the bottom.","Messages that fail to send stay visible with Retry, while message actions let you copy text and delete your own recently sent message without adding editing, reactions or other social features.","Notification controls now show device status, explain blocked permissions, let you mute Anaesthetic Team for one hour, for tonight or until you turn it back on, and let you remove old notification devices.","Private-chat availability updates live as roster members register, notification taps open the relevant conversation, and Chat uses a compact overview request so roster startup remains independent.","Onboarding is shorter, and administrators get privacy-safe health information for roster sync, chat registration and notification delivery without seeing private messages or notification endpoints."]],["37.25","24 Sep 2026","Team chat & notifications",["Anaesthetic Team provides one shared group chat for roster discussion, with private one-to-one conversations between registered roster members.","Optional message notifications can alert you to new group or private messages when Night Roster is closed or in the background.","Notification previews protect chat privacy by showing that a new message arrived without displaying the message text on the lock screen.","Chat remains separate from roster changes: any agreed swap or change must still be entered through the existing roster functions."]],["37.24","24 Sep 2026","Team chat & notifications",["Anaesthetic Team provides one shared group chat for roster discussion, with private one-to-one conversations between registered roster members.","Optional message notifications can alert you to new group or private messages when Night Roster is closed or in the background.","Notification previews protect chat privacy by showing that a new message arrived without displaying the message text on the lock screen.","Chat remains separate from roster changes: any agreed swap or change must still be entered through the existing roster functions."]],["37.23","24 Sep 2026","Team chat",["Anaesthetic Team adds one permanent group conversation for active authorised roster users, plus private one-to-one chats between registered members.","Chat messages are plain text only and never alter the roster; agreed swaps still have to be entered separately through the existing roster functions.","Private conversations and sender identity are protected by Supabase Row Level Security, while the chat directory exposes names only and never email addresses.","Chat loads recent messages only when opened, paginates older messages and uses its own Realtime channel so Night, Changes and Breaks remain independent."]],["37.22","24 Sep 2026","Team chat",["Anaesthetic Team adds one permanent group conversation for active authorised roster users, plus private one-to-one chats between registered members.","Chat messages are plain text only and never alter the roster; agreed swaps still have to be entered separately through the existing roster functions.","Private conversations and sender identity are protected by Supabase Row Level Security, while the chat directory exposes names only and never email addresses.","Chat loads recent messages only when opened, paginates older messages and uses its own Realtime channel so Night, Changes and Breaks remain independent."]],["37.21","24 Sep 2026","Team chat",["Anaesthetic Team adds one permanent group conversation for active authorised roster users, plus private one-to-one chats between registered members.","Chat messages are plain text only and never alter the roster; agreed swaps still have to be entered separately through the existing roster functions.","Private conversations and sender identity are protected by Supabase Row Level Security, while the chat directory exposes names only and never email addresses.","Chat loads recent messages only when opened, paginates older messages and uses its own Realtime channel so Night, Changes and Breaks remain independent."]],["37.20","24 Sep 2026","Team chat",["Anaesthetic Team adds one permanent group conversation for active authorised roster users, plus private one-to-one chats between registered members.","Chat messages are plain text only and never alter the roster; agreed swaps still have to be entered separately through the existing roster functions.","Private conversations and sender identity are protected by Supabase Row Level Security, while the chat directory exposes names only and never email addresses.","Chat loads recent messages only when opened, paginates older messages and uses its own Realtime channel so Night, Changes and Breaks remain independent."]],["37.19","24 Sep 2026","Team chat",["Anaesthetic Team adds one permanent group conversation for active authorised roster users, plus private one-to-one chats between registered members.","Chat messages are plain text only and never alter the roster; agreed swaps still have to be entered separately through the existing roster functions.","Private conversations and sender identity are protected by Supabase Row Level Security, while the chat directory exposes names only and never email addresses.","Chat loads recent messages only when opened, paginates older messages and uses its own Realtime channel so Night, Changes and Breaks remain independent."]],["37.18","24 Sep 2026","A cleaner sign-in screen",["Night Roster keeps the two simple sign-in routes: approved work email and Google.","The Google action is now centred and presented as one clear Apple-style secondary sign-in choice rather than part of a multi-provider grid.","Microsoft and Apple sign-in remain intentionally absent, so there are no unused or paid-provider options on the login screen.","Authentication rules, access requests, roster permissions and shared data are unchanged."]],["37.17","24 Sep 2026","Request access with Google",["Existing approved members continue to sign in normally.","A new Google user who is not yet approved now creates a pending access request without seeing roster data.","Roster administrators can approve or reject pending requests from Authorised accounts.","Approved requests become normal member accounts; administrator access is never granted automatically."]],["37.16","24 Sep 2026","Sign in with Google",["Approved roster members can now choose Google sign-in from the Night Roster login screen.","Google returns to the existing Night Roster URL after authentication, then the same approved-email check runs before roster data opens.","Only Google is shown for social sign-in at this stage, so no unconfigured provider is presented to users.","Email and password, password reset, passkeys, roster calculations, staffing, allocations, Pager, Reliever and database permissions remain unchanged."]],["37.15","23 Sep 2026","Private device data leaves with you",["Signing out, losing approved access or reaching an invalid session now removes the saved offline roster, cached account email and recently entered staff names from that device.","Authentication and database errors now use safe, useful messages without exposing internal provider or database details, and copied diagnostics no longer include the account email address.","The pinned Supabase browser library is protected by a verified integrity hash, while automated checks guard against secret credentials entering deployed files.","A reviewable database migration removes unused anonymous public-schema privileges without relaxing RLS or changing any authenticated roster permission.","The verified rotation, staffing, allocations, Pager, Reliever, installed-PWA identity and interface remain unchanged."]],["37.14","21 Sep 2026","Sign out only on this device",["Signing out now closes only the current browser or installed app session instead of revoking saved sessions on every device.","Realtime and background refresh work are still stopped before the local session is cleared.","Authentication, roster calculations, staffing, allocations, Pager, Reliever, the interface, service-worker update behaviour and database rules remain unchanged."]],["37.13","20 Sep 2026","Smaller download, same roster",["The installed app icons and Mater Dei logo use lossless recompression, preserving every decoded pixel and the existing colour profile while reducing their combined transfer size.","Confirmed obsolete styling left behind by the earlier personal-summary and workflow replacements has been removed without changing current selectors or layout.","Authentication, Supabase requests, service-worker update behaviour, the interface, verified rotation and every staffing or allocation rule remain unchanged."]],["37.12","19 Sep 2026","One clean route into the roster",["A restored sign-in now starts exactly one shared-roster authorisation path instead of allowing the session listener and startup check to request it twice.","Expired saved sessions are renewed once before the protected roster request is retried, without falling into repeated compatibility reads.","The loaded roster becomes interactive before optional private profile and photo details finish loading, while onboarding still waits for those details.","No interface, roster calculation, staffing, allocation, Pager, Reliever, realtime, privacy or database rule has changed."]],["37.11","19 Sep 2026","Seven-nurse role changes now save",["Custom seven-nurse arrangements now pass the atomic database structure check when all seven roles and the required mode are supplied.","An overtime nurse such as Daniel Santucci can be moved into any agreed role, including Reliever or Seventh nurse, while every working nurse remains assigned exactly once.","The verified rotation, seventh-nurse decision workflow, Pager and Reliever rules, staffing calculations and permanent roster remain unchanged."]],["37.10","19 Sep 2026","Seven nurses can be arranged for one night",["The night-only role editor now includes a Seventh nurse role whenever seven effective nurses are working, including named overtime staff such as Daniel Santucci.","The new arrangement remains explicitly night-only, requires every effective nurse exactly once, and keeps the permanent rotation and automatic allocation rules unchanged.","The database upgrade is forward-only and validates seven-role assignments atomically before saving them."]],["37.9","19 Sep 2026","The roster now finishes opening",["The live browser test found that the shared roster was loading successfully, but the Changes allocation control stopped rendering because its staffing plan was not defined.","The allocation control now derives the selected night’s plan before deciding whether confirmation choices should appear, so Night, Changes and Breaks finish opening after sign-in and on restored sessions.","A deterministic seven-nurse render check now covers the exact state that exposed the failure.","No roster calculation, staffing, allocation, Pager, Reliever, five-nurse, realtime, privacy, database schema or write rule has changed."]],["37.8","19 Sep 2026","A clean Android route into the live roster",["Installed Android apps now open the existing protected schema-37 snapshot through a bounded XMLHttpRequest instead of the fetch path that could remain pending after an app update.","The Android request has its own hard deadline and Retry always begins a fresh transport request.","The opening screen no longer presents recovery controls while a normal startup request is still in progress.","No roster calculation, staffing, allocation, Pager, Reliever, five-nurse, realtime, privacy, database schema or write rule has changed."]],["37.7","19 Sep 2026","A second independent route into the roster",["Android now opens through sequential authorised roster reads, avoiding the one-request startup transport that remains pending on the affected Samsung browser.","Every compatibility read has an application-level deadline, while other devices retain the protected snapshot with the same independent deadline and automatic fallback.","Try again can no longer wait forever for an abandoned startup promise, and the opening message identifies when the compatibility route is being used.","No roster calculation, staffing, allocation, Pager, Reliever, five-nurse, realtime, privacy, database schema or write rule has changed."]],["37.6","18 Sep 2026","Startup requests that reach the roster reliably",["The opening snapshot now uses a bounded authenticated web request instead of the client wrapper that failed to dispatch on the affected Samsung browser.","The request still calls the same protected schema-37 function, preserving account access, privacy and one internally consistent roster snapshot.","Saved-roster recovery now has an executable regression check as well as its existing read-only safeguards.","No roster calculation, staffing, allocation, Pager, Reliever, five-nurse, realtime, privacy or write rule has changed."]],["37.5","18 Sep 2026","One dependable connection opens the roster",["The authorised account check, staffing, allocations and essential app settings now arrive as one protected database snapshot instead of several consecutive requests.","The opening screen no longer declares a connection problem while a normal slow database response is still in progress.","The saved-roster fallback remains read-only and available if the single shared request genuinely fails.","No roster calculation, allocation, Pager, Reliever, five-nurse, realtime, privacy or write rule has changed."]],["37.4","18 Sep 2026","The shared roster opens in dependable stages",["Startup now loads essential staffing first, then tonight’s allocation state, instead of making eleven database reads compete as one all-or-nothing request.","Settings, schema diagnostics and the realtime revision marker load quietly after the clinical roster is already visible.","Try again waits for an active request to finish before starting a genuinely fresh attempt, preventing overlapping startup requests.","The verified rotation, staffing, allocation, Pager, Reliever, five-nurse, realtime, privacy and database rules remain unchanged."]],["37.3","18 Sep 2026","Reliable roster opening and recovery",["The essential shared roster now has enough time to recover from a slow or cold database connection instead of being stopped just as it begins responding.","Recent activity history loads after the core roster opens, so a delayed history request can never block Night, Changes or Breaks.","Try again now shows clear progress, while the read-only saved-roster option safely repairs older or partial saved data before opening it.","The verified rotation, staffing, allocation, Pager, Reliever, realtime, privacy and database rules remain unchanged."]],["37.2","18 Sep 2026","A reliable way out of a stalled connection",["Startup checks now have clear time limits, so a delayed account or roster response cannot leave the opening screen indefinitely.","A calm Retry action lets the signed-in nurse try the shared connection again without losing the session.","When a saved snapshot is available, Use saved roster opens the last known roster as an explicitly read-only view until the shared connection returns.","Profile and administrator extras no longer block the core roster from opening, while the verified rotation, staffing, allocation, realtime and privacy rules remain unchanged.","The recovery state keeps the same Apple-style typography, spacing, contrast and reduced-motion behaviour as the rest of the launch experience."]],["37.1","15 Sep 2026","A calmer, safer way to update",["A quiet update notice now offers Details, Later and Update without opening a sheet or reloading while someone is working.","Update details show the incoming version, release date and exact changes before installation whenever fresh release information is available.","The update sheet confirms that shared roster data stays intact and keeps one clear Update now action with a reversible Later choice.","Future release information is checked network-first with a safe cached fallback, while activation still waits for explicit approval and reloads only once.","The notice and sheet use restrained Apple-style motion, high-contrast light and dark materials, 44-point touch targets and reduced-motion fallbacks.","The verified rotation and all staffing, allocation, Pager, Reliever, realtime, offline and privacy behaviour remain unchanged."]],["37.0","15 Sep 2026","Your night, made immediately useful",["Your night now leads with a clear personal assignment, role-specific icon and the exact position or Labour Ward part.","Working time, break and the relevant colleague or coverage context are separated into readable facts instead of being compressed into one line.","A Changed tonight marker appears only when the selected nurse’s own calculated assignment or Labour Ward order has changed for that night.","One contextual action opens the matching team allocation, absence review or private name choice without adding another bottom tab or repeating the full roster.","The card remains a solid high-contrast clinical surface in light and dark mode, with large touch targets and restrained motion.","The verified rotation and all staffing, Pager, Reliever, five-nurse, allocation, realtime, offline and privacy behaviour remain unchanged."]],["36.9","15 Sep 2026","A consistent appearance and focused confirmation",["Confirm now presents only roles that changed, with previous and new assignments shown clearly and the recorded reason kept alongside the review.","The complete plan remains available in a quiet View full plan disclosure without competing with the changed items.","Light, Automatic and Dark appearance choices now use one validated root state before the first paint, update the browser chrome and reapply after the app resumes.","Forms, cards, dialogs and navigation now draw from one final semantic surface layer, preventing isolated light cards or mismatched dark materials.","The verified rotation and all staffing, Pager, Reliever, five-nurse, allocation, realtime, offline and privacy behaviour remain unchanged."]],["36.8","15 Sep 2026","Less repetition and a leaner interface",["Confirm now stays quiet when nothing needs reviewing, instead of repeating the complete calculated roster.","Pager and Reliever appear once with their Labour Ward part and break shown beneath, removing duplicate first-part and second-part rows from confirmation and full-roster cards.","Unused legacy Labour Ward editor helpers and styling were removed after confirming they were no longer connected to the interface.","Every repository file was checked; production assets, forward-only migrations, tests, security guidance and deployment documentation remain because they are still required.","The verified rotation and all staffing, Pager, Reliever, five-nurse, allocation, realtime, offline and privacy behaviour remain unchanged."]],["36.7","14 Sep 2026","Calm native motion and clearer Apple-style controls",["Night, Changes and Breaks now use restrained directional navigation, compacting scroll headers, native press feedback and complete reduced-motion fallbacks.","Buttons, saved states, errors and operational status colours now follow one consistent semantic hierarchy with stronger light and dark mode contrast.","Recent activity is now an interactive grouped list, and each entry opens a private detail sheet showing its night, reason or allocation detail, actor and recorded time.","Typography scales more naturally across phone and desktop sizes, dense clinical cards remain solid, and translucency remains limited to navigation, headers, sheets and temporary feedback.","The verified rotation and all staffing, Pager, Reliever, five-nurse, allocation, realtime, offline and privacy behaviour remain unchanged."]],["36.6","14 Sep 2026","Clearer spacing and complete recent activity",["The selected date and staffing summary now have deliberate breathing room instead of appearing as one joined surface.","Night, Changes and Breaks sit in three clearly separated bottom-tab targets while retaining the restrained floating Apple-style navigation material.","Recent activity now includes the saved reason or allocation detail beneath each change, matching the useful context already available in the full Changes activity history.","Clinical cards remain solid and readable, while the verified roster and all staffing, allocation, realtime and privacy behaviour remain unchanged."]],["36.5","14 Sep 2026","Five-nurse night changes now save fully",["The database now accepts the reviewed custom five-nurse structure as well as the established six-role structure.","An agreed five-nurse arrangement can save an overtime nurse on full-night Labour Ward / Pager while the other four working nurses cover theatre.","The database still rejects missing roles, extra roles, blank names and duplicate nurses, while the atomic save continues to verify the exact team working that night.","Normal Reliever-first allocation, the verified permanent rotation, later nights and all existing staffing safeguards remain unchanged."]],["36.4","14 Sep 2026","Custom five-nurse roles that save reliably",["An agreed five-nurse night can now be rearranged using exactly the five nurses working, including overtime staff, with one combined full-night Labour Ward / Pager role and four theatre roles.","The normal Reliever-first five-nurse workflow remains the default; the custom editor is an explicit night-only alternative and never changes the permanent rotation.","Night-only role saves now use a schema-35 atomic operation that validates the effective team, prevents duplicate assignments, records actor and time history, and fixes the unsupported JSON object-length database call.","Older installed clients are routed through the corrected atomic validation, while realtime refresh, incomplete-plan protection and all established Pager and Reliever rules remain in place."]],["36.3","14 Sep 2026","Clearer dark mode and perfectly round header controls",["Header settings, account and appearance controls now keep a fixed circular shape on narrow phones, including profile photographs.","Dark-mode fields, selection controls and saved staffing records use solid dark surfaces with clearly readable labels, values and placeholders.","Night, Changes and Breaks tab labels and the Staffing, Allocation and Confirm control now retain strong contrast in both appearance modes.","Small operational headings and supporting text were raised while clinical cards remain solid and interface motion stays restrained.","The verified rotation, automatic Pager and Reliever order, staffing safeguards, realtime conflict protection and privacy controls remain unchanged."]],["36.2","14 Sep 2026","Meaningful colour and readable unavailable actions",["Recent activity again uses distinct, accessible colours for absence, overtime and allocation changes, while retaining text labels so meaning never depends on colour alone.","Unavailable actions remain clearly inactive without fading their wording or icons, and primary, secondary, destructive and date controls now share one consistent high-contrast treatment.","Night and Breaks explain the exact plan task that must be completed before briefing, break-copy and email actions become available.","The restrained Apple-style hierarchy, solid clinical surfaces, dark mode, verified rotation and all staffing and realtime protections remain unchanged."]],["36.1","14 Sep 2026","Restored personal choice and clearer visibility",["Roster highlighting is again selected privately on each device, while administrator Access returns to simple account activation controls.","The My upcoming nights and personal calendar section has been removed from Night.","Important labels, supporting text, selected controls and unavailable actions now use clearer contrast in both light and dark modes.","The verified rotation, atomic staffing writes, recent activity, briefing copy, realtime conflict protection and solid clinical surfaces remain unchanged."]],["36.0","13 Sep 2026","Personal planning with safer shared changes",["Verified account-to-roster identity binding now protects personal schedule features and is managed by roster administrators.","Your next published nights appear in a private signed-in view and can be exported as a personal calendar file without team names or roster details.","Night now includes recent activity, changed-since-last-opened feedback and a copyable briefing that stays unavailable while the plan is incomplete.","Absence and overtime changes require the established atomic database functions, preventing partial current-row and history writes.","Failed staffing and allocation actions offer a direct Retry while keeping the entered information on screen.","The final Night, Changes and Breaks structure now lives in the HTML, with larger important touch targets and more legible operational text.","The reviewed schema baseline and forward-only identity migration preserve existing migrations, rotation rules, privacy boundaries and realtime conflict protection."]],["35.6","12 Sep 2026","Clearer decisions and help throughout each night",["Staffing, Allocation and Confirm now show honest states without ticks for untouched automatic steps.","Night and Breaks summary items open the exact Absence, Overtime or allocation section they describe.","Absence, overtime and night-only role buttons become available only after the required information has been entered.","The role editor now reveals its reason and save actions only after a genuine night-only change, with a clear way to restore rostered roles.","Breaks removes duplicate ready-state information and keeps completed Labour Ward status informational.","Dedicated Apple-style information sheets explain what each screen does, what happens automatically and when confirmation is required.","Wording and overtime allocation status were refined without changing the verified roster or staffing rules."]],["35.5","11 Sep 2026","Clearer Apple spacing throughout the app",["Unrelated summary tiles, allocation cards, break groups and action sections now have clear space between them instead of visually merging.","Night, Changes, Breaks and administrator screens now share one consistent control gap and section rhythm across phone and desktop layouts.","Controls that genuinely work together—date navigation, workflow steps, appearance choices and action-sheet options—remain intentionally grouped.","The Apple-inspired glass treatment stays limited to navigation and supporting chrome, while clinical information, forms and warnings remain solid and easy to read.","Small-phone and dark-mode spacing, borders and surface separation were refined without changing roster, staffing or allocation logic."]],["35.4","11 Sep 2026","Liquid-glass navigation and unified app chrome",["The bottom navigation is now a floating liquid-glass tab bar with a clear selected destination and comfortable iPhone safe-area spacing.","Night, Changes and Breaks now share the same translucent header material, subtle inner highlights and restrained depth in light and dark mode.","Account controls, information buttons and segmented controls use one consistent native-style interaction language.","Short spring selection and press motion improves orientation while reduced-motion preferences continue to remove non-essential movement.","Clinical cards, forms, staffing warnings and allocation details remain solid and high-contrast for fast, reliable reading."]],["35.3","11 Sep 2026","Live updates that recover automatically",["Staffing, allocation and roster changes now appear on colleagues’ open devices without closing and reopening the app.","Realtime reconnects automatically after sleep, background use or a temporary connection interruption.","A quiet revision check catches missed events without replaying screen animations or interrupting the person using the app.","Night-only role changes and their audit history are now saved together as one database action.","Administrator exports now describe their scope accurately and include night-only role changes, while private profile details and photographs remain excluded.","Email recipients are loaded from protected app settings instead of being published in the website source."]],["35.2","7 Sep 2026","Clearer actions from Night through Breaks",["Night summary items now show interaction only when they lead to a useful action, and outstanding work uses an explicit review label.","Outstanding allocation shortcuts open and focus the first unresolved requirement, while blocked review actions explain exactly what remains.","Break copy and email actions remain legible but unavailable until the named staffing or allocation requirement is resolved.","Onboarding now follows the intended journey from purpose and app sections through roster identity, optional profile and optional passkey.","Opening and night-only role wording now state shared-roster, offline and one-night effects more directly."]],["35.1","7 Sep 2026","Consistent styling from one design-token system",["The existing Apple-inspired interface now draws its surfaces, text, teal accent, status colours, separators, spacing, corner radii, shadows, translucency and motion from one consolidated design-token layer.","Superseded duplicate CSS rules were removed without changing roster logic, staffing, authentication, shared data or realtime behaviour."]],["35.0","6 Sep 2026","Reliable allocation decisions and clearer app health",["Outstanding tasks now name the exact allocation that still needs a nurse, and a valid selection enables review immediately.","Night, Changes, Breaks, copied text and email continue to use the same effective staffing plan, with duplicate saved allocation records ignored safely.","Staffing Undo uses the versioned database functions, and a role-change audit failure is now reported instead of being hidden.","Administrator overview and diagnostics now show actionable roster, account, refresh, application, cache and database health information.","The update window shows only this release, while Version history keeps the complete newest-first archive in its own scrolling view.","Small-screen, dark-mode, focus, disabled-control and reduced-motion presentation received a focused accessibility refinement."]],["34.8","2 Sep 2026","Clearer allocations and professional roster names",["Selecting an overtime nurse now completes the visible allocation task immediately, so Review changes becomes available.","Pager and Reliever continue to set the Labour Ward order automatically without creating a hidden confirmation task.","Every Night allocation row now opens the night-only role editor, giving its chevron a clear purpose.","The provisional email and copy actions now keep high-contrast white labels and icons in light and dark mode.","The six permanent roster members now appear by their full professional names throughout Night, Changes, Breaks, the full roster and outgoing summaries.","Internal roster keys and historical records remain unchanged to protect the verified rotation and existing shared data."]],["34.7","2 Sep 2026","A calmer welcome from opening to onboarding",["The full Apple-inspired opening experience now appears on every fresh app launch while the roster is genuinely loading.","Slow connections receive a reassuring connecting message instead of leaving the opening screen unchanged.","Onboarding now shows a clear step count alongside the familiar progress dots.","The guide uses simpler descriptions for Night, Changes, Breaks, roster identity, passkeys and optional profile details.","Replayed onboarding closes with the correct Guide completed message rather than repeating the first-use welcome."]],["34.6","2 Sep 2026","The complete update archive, clearly visible",["The changelog now shows a clear Latest and Previous updates navigation row at the top.","Previous updates displays the number of preserved releases and jumps directly to the archive.","The release sheet uses one reliable scrolling area so every earlier changelog remains accessible on small phones.","Each release remains separated by version and is never merged into the current update."]],["34.5","2 Sep 2026","A warmer, faster opening experience",["Signed-in users now see a brief branded opening state only while the latest shared roster is loading.","The opening state changes to a personal welcome as soon as the roster is ready, then moves directly into Your night.","Signed-out users reach the sign-in screen without an unnecessary delay.","Account now includes View onboarding again, which safely replays the complete guide without resetting first-use completion.","Opening motion, translucency and loading feedback follow the same restrained Apple-inspired system as the rest of the app."]],["34.4","30 Aug 2026","A complete, scrollable update story",["The update window now includes the complete version history in one scrollable view.","The newest release is clearly labelled Current update, while all earlier work appears under Previous updates.","Past improvements remain separated by version so older features are never presented as newly added."]],["34.3","30 Aug 2026","Clearer record actions and accurate update history",["The update window now describes only the changes introduced in this version.","Version history once again keeps each earlier release as its own separate entry.","Absence records now use one discreet More button instead of placing Edit and Remove beside each other.","Edit and Remove are presented in a native-style action sheet, with the destructive choice clearly separated and coloured red.","Overtime records use the same consistent action pattern on narrow and wide screens."]],["34.2","30 Aug 2026","Reliable delivery of the final interface",["A fresh application cache ensures every interface file updates together.","The obsolete five-person model banner is removed, leaving one concise five-nurse arrangement card.","The completed profile and workflow refinements now load consistently in both the installed app and the website."]],["34.1","29 Aug 2026","Personal dashboard and quieter automatic workflow",["Saved profile photographs, preferred names and role titles now appear in Your night.","Optional profile setup is included in onboarding and can be replayed later from Account.","Save profile appears only after a profile detail or photograph has changed.","Standard six-nurse nights require no Pager decision or confirmation when the automatic roster order is unchanged.","Confirm displays Not needed without a misleading completion tick.","Five-nurse wording, break guidance and similar-name matching were corrected across the interface."]],["34.0","29 Aug 2026","Personal account and safer sign-in",["The account sheet adds editable personal details, a private profile photograph, appearance choices, installation help and onboarding replay.","Approved roster identities remain unchanged in shared allocation records and staffing history.","Supported devices can add an optional passkey using their normal fingerprint, face recognition or device PIN.","The introduction explains passkey privacy without suggesting that Night Roster receives biometric information.","Recent absence, overtime and agreed night-only role changes offer a temporary Undo action."]],["33.0","28 Aug 2026","Apple-style interface and guided first use",["The complete interface follows one consistent Apple-inspired system for typography, spacing, controls, materials and motion.","Sign in and account creation use a clearer, calmer welcome experience.","New shift members receive a guided introduction to Night, Changes and Breaks before choosing their roster name.","Wording across the main workflow was simplified so automatic states remain quiet and actions say exactly what they do."]],["32.2","28 Aug 2026","Cleaner automatic allocation view",["An ordinary six-nurse night opens without the redundant calculated-plan status banner.","The duplicate Labour Ward order card was removed while Pager and Reliever remained visible in the allocated-roles list.","Detailed allocation controls remain available whenever staffing changes or an agreed night-only role swap requires them."]],["32.1","28 Aug 2026","Automatic standard plan and native motion",["A standard six-nurse plan no longer asks for unnecessary confirmation when Pager and Reliever follow their automatic roster order.","Confirmation remains required after absences, overtime allocations, five or seven-nurse decisions, or agreed night-only role changes.","The bottom navigation, screen headers and overlays now use controlled translucent materials with solid clinical content surfaces.","Short spring-style transitions clarify taps, tab changes, sheets and screen navigation without delaying roster information.","Reduced-motion settings continue to remove non-essential movement automatically."]],["32.0","28 Aug 2026","Apple-inspired roster redesign",["Night, Changes and Breaks now share one calm mobile design system with grouped surfaces, hairline separators and consistent typography.","Your own allocation remains the first priority on Night, followed by a clearly interactive four-part staffing summary and a compact team list.","Changes now presents the selected night, workflow stages and staffing forms in one coherent working surface without competing coloured panels.","Breaks now prioritises the actual break groups while keeping staffing and Labour Ward status immediately accessible.","The bottom tab bar, controls, dialogs and dark mode were refined together, while all roster calculations, automatic Labour Ward rules and night-only role swaps remain unchanged."]],["31.3","28 Aug 2026","Calmer Changes workspace",["Staffing Changes now uses a compact light header with a restrained teal accent instead of an oversized coloured block.","The selected night and live staffing count sit together in one neatly aligned row, keeping more of the working form visible.","Staffing, Allocation and Confirm now form one slim segmented control with the numbers 1, 2 and 3 always visible and completed stages marked separately.","Borders, spacing and shadows were refined throughout the Changes screen for a quieter, more consistent mobile interface.","Dark mode now applies one coherent dark surface across the complete Changes screen instead of mixing dark and white sections."]],["31.2","28 Aug 2026","Secure password recovery",["The sign-in screen now includes a clear Forgot password option.","Authorised nurses can request a secure recovery email without administrator intervention.","Opening the email link returns to a dedicated new-password form inside the roster app.","The new password must be entered twice and contain at least eight characters before it is saved.","Existing roster access permissions, roles, staffing data and history remain unchanged."]],["31.1","28 Aug 2026","Simplified Labour Ward workflow",["Pager now takes Labour Ward first part and second break automatically, with no separate first-part selector to complete.","Reliever now takes Labour Ward second part and first break automatically.","The single Change tonight’s roles editor remains available for agreed night-only swaps across any core allocation.","Allocation instructions no longer ask staff to divide Labour Ward manually.","The complete motto now wraps cleanly on narrow phone screens instead of being cropped."]],["31.0","27 Aug 2026","Automatic night roles and clearer summary",["On a standard six-nurse night, the rostered Pager now automatically works Labour Ward first part and takes second break.","The rostered Reliever automatically works Labour Ward second part and takes first break, while an agreed swap can still be saved for that night only.","A new night-only role editor can swap any two core allocations without changing the permanent rotation or later nights.","Night summary now shows nurses, absences, overtime and outstanding tasks in a clearly tappable two-by-two layout.","First Part, Second Part, Pager and Reliever now use role-specific symbols that directly match their meaning."]],["30.1","27 Aug 2026","Complete release history",["The update window now keeps a scrollable history of recent releases instead of replacing the previous notes.","Release notes use smaller, more readable mobile typography with the newest version shown first.","Every future entry can describe its actual changes while all earlier entries remain available below it."]],["30.0","27 Aug 2026","Unified mobile interface",["Night, Changes and Breaks now share one consistent light design system, with a coherent dark mode when deliberately enabled.","A new matching line-icon family is used for the bottom tabs, staffing summaries and allocation roles.","All summary cards are clearly interactive and open the relevant staffing, allocation or confirmation step.","Workflow steps always retain the numbers 1, 2 and 3, with a separate tick showing completed stages.","The Changes date and staffing controls remain compact and side by side on mobile screens."]],["29.0","27 Aug 2026","Re-composed shift screens",["Night, Changes and Breaks were separated into clearer task-focused screen compositions.","The Night screen prioritised the signed-in nurse’s own allocation before the full team situation.","Changes introduced a dedicated three-stage working surface for staffing, allocation and confirmation.","Breaks introduced distinct First break, Second break and Labour Ward sections."]],["28.0","27 Aug 2026","Personalised Night screen",["The old “I am” control was replaced with a personalised Your night section.","The nurse’s role, working period and break became immediately visible without reading the full roster.","A contextual Labour Ward message appears when that nurse’s own allocation is not final.","Live nurse numbers, absences and outstanding tasks were moved into a compact summary."]],["27.0","26 Aug 2026","Workflow and readability update",["Dates became easier to read and open through a mobile-friendly calendar control.","Changes was organised into Staffing, Allocation and Confirm stages.","Allocation cards became smaller and colours were standardised by role.","Optional overtime-name suggestions were added while keeping free-text entry available.","Subtle loading and saved-state feedback were introduced."]],["26.2","26 Aug 2026","Cleaner roster shortcuts",["The current or next-night shortcut is hidden when the correct roster night is already open.","View full roster expands to the available width when no return shortcut is needed."]],["26.1","26 Aug 2026","Clearer automatic-night navigation",["Night shortcut buttons were made equal in size.","Labels now explain whether the app will return to the current working night or the next roster night.","The shortcut becomes inactive when its target night is already selected."]],["26.0","26 Aug 2026","Reliability and publishing foundation",["Automated safety checks were added for the verified roster rotation, staffing calculations and 07:00 working-night boundary.","The app gained clearer version, database-schema and connection diagnostics.","Night-plan confirmation and Labour Ward ordering were strengthened while earlier published roster nights remained protected.","The progressive web app update process was improved so new versions can be installed safely."]]].map(function(e){return{version:e[0],date:e[1],title:e[2],changes:e[3],policy:e[4]}});

/* Anaesthetic Night Roster V79.6 interface, staffing, allocation and PWA features. */
var historyExpandedDates={};
var historyLoadedDates={};
var historyLoadingDates={};
var historyInvalidationVersions={};
var historyErrorDates={};
var historyPageState={};
var sharedLoadPromise=null;
var sharedReloadPending=false;
var sharedReloadPendingBackground=true;
var reloadTimer=null;
var updateRegistration=null;
var reloadForUpdate=false;
var serviceWorkerCacheVersion='Checking…';
var waitingUpdateVersion='';
var waitingUpdateState='new';
var updateActivationTimer=null;
var pendingRemovals={};
var labourOrders={};
var nightTeamIdentities={};
var labourOrderAvailable=true;
var allocationDrafts={};
var labourOrderDrafts={};
var nightRoleOverrideDrafts={};
var nightRoleSaveInFlight=false;
var nightRoleOverrideAvailable=true;
var seventhDecisionDrafts={};
var allocationSaveInFlight=false;
var changesViewPrepared=false;
var initialNightChosen=false;
var automaticSelectedDate=null;
var nightSelectionMode='automatic';
var serverClockSyncInFlight=false;
var serverClockLastAttempt=0;
var sharedSyncState='starting';
var sharedSyncMessage='Opening shared roster';
var compatibilityStartupUseCount=0;
var compatibilityStartupLastUsed='';
var rosterCommandInFlight={};var rosterCommandIds={};
var freshnessTimer=null;
var lastResumeRefresh=0;
var sharedSyncTimer=null;
var sharedSyncCheckInFlight=false;
var lastObservedSyncRevision=null;
var lastObservedAccessEpoch=null;
var accessStatusCheckPromise=null;
var accessLossInFlight=false;
var appCompatibility={minimum_read_version:'37.0',minimum_write_version:'41.0',recommended_version:'41.1',maintenance_mode:false,maintenance_message:'Shared roster editing has been temporarily paused.',write_allowed:false,write_status:'update_required'};
var editingAbsenceId=null;
var realtimeGeneration=0;
var realtimeReconnectTimer=null;
var realtimeRetryCount=0;
var realtimeSubscribed=false;
var onboardingStep=0;
var onboardingCandidate=!educationSeen('main',1)&&!appStorage.getItem('anaes_selected_date');
if(!onboardingCandidate&&!educationSeen('main',1))markEducationSeen('main',educationVersion('main'));
var onboardingReplay=false;
var onboardingDeferredSession=false;
var onboardingChatIntro=false;
var onboardingFeatureKey='';
var onboardingClockChangeDate='';
var onboardingGuideMenu=false;
var clockChangeSessionNotices={};
var clockChangeEducationTimer=null;
var onboardingDirection=1;
var onboardingProfileDraft=null;
var releaseNotesQueued=false;
var pendingProfilePhoto=null;
var pendingProfilePhotoUrl='';
var profileSavedSignature='';
var shiftAvatarUrl='';
var pendingShiftPhoto=null;
var pendingShiftPhotoUrl='';
var photoCropState={file:null,url:'',target:'profile',image:null};
var launchStartedAt=Date.now();
var launchFinished=false;
var launchSlowTimer=null;
var launchRecoveryVisible=false;
var forcedOfflineSession=false;
var startupAttempt=0;
var changedSinceSession={};
var activityOpenedThisSession={};
var lastFailedAction=null;
var scrollChromeFrame=null;
var pendingUpdateMeta=null;
var pwaStandalone=false;
var sharedWelcomeEntry=false;
var sharedLoadFailureStage='';
var sharedLoadFailureCode='';
var startupSnapshotTimeoutMs=7000;
var startupFallbackTimeoutMs=15000;
var recentActivityItems=[];
var recentActivityDate='';
var runtimeRecoveryStatus={safeMode:false,attempts:0,safeModeUntil:0};
var cacheRepairInFlight=null;
var lastCacheVerifyAt=0;

var RELEASE_ACTIONS={
  "37.98":[{label:"Share Night Roster",action:"share"},{label:"View version history",action:"history"}],
  "37.97":[
    {label:"Open Night",action:"view",value:"today"},
    {label:"View version history",action:"history"}
  ],
  "37.96":[
    {label:"Open Night",action:"view",value:"today"},
    {label:"Share Night Roster",action:"share"},
    {label:"View version history",action:"history"}
  ],
  "37.95":[
    {label:"Open Breaks",action:"view",value:"breaks"},
    {label:"Open app guide",action:"guide"},
    {label:"View version history",action:"history"}
  ],
  "37.93":[
    {label:"Open app guide",action:"guide"},
    {label:"Open Team Chat",action:"view",value:"chat"},
    {label:"View version history",action:"history"}
  ]
};


function cinematicMotionAllowed(){return !(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function formatDutyHours(value){var total=Math.round(Number(value||0)*60),hours=Math.floor(total/60),minutes=total%60;return hours+'h'+(minutes?' '+minutes+'m':'')}
function clockChangeDetailFor(date){
  var timing=nightDutyTiming(date);if(!timing.isClockChange)return null;
  var back=timing.direction==='back',part=formatDutyHours(timing.partHours),total=formatDutyHours(timing.totalHours);
  return{direction:timing.direction,title:'Clock change night',transitionLabel:back?'Clocks move back one hour':'Clocks move forward one hour',handover:timing.handover,handoverDisplay:timing.handoverDisplay,firstPeriod:timing.firstPeriodDisplay,secondPeriod:timing.secondPeriod,partHours:timing.partHours,partHoursLabel:part,totalHours:timing.totalHours,totalHoursLabel:total,summary:(back?'The repeated hour makes the 00:00–07:00 duty window '+total+'. ':'The skipped hour makes the 00:00–07:00 duty window '+total+'. ')+'Handover moves to '+timing.handoverDisplay+' so First Part and Second Part each work '+part+' of actual duty.',date:date,transitionUtc:timing.transitionUtc,startOffset:timing.startOffset,endOffset:timing.endOffset}
}
function clockChangeEducationKey(date){return'anaes_clock_change_education_'+date}
function clockChangeEducationSeen(date){try{return!!appStorage.getItem(clockChangeEducationKey(date))}catch(error){return false}}
function markClockChangeEducationSeen(date){if(!date)return;try{appStorage.setItem(clockChangeEducationKey(date),'1')}catch(error){}}
function clockChangeReminderKey(kind,date){return'anaes_clock_change_'+kind+'_'+date}
function clockChangeReminderSeen(kind,date){try{return!!appStorage.getItem(clockChangeReminderKey(kind,date))}catch(error){return false}}
function markClockChangeReminderSeen(kind,date){try{appStorage.setItem(clockChangeReminderKey(kind,date),'1')}catch(error){}}
function maybeLiveClockChangeNotification(date,timing){
  if(!timing||!timing.isClockChange||typeof Notification==='undefined'||Notification.permission!=='granted'||clockChangeReminderSeen('live',date))return;
  var clock=maltaDateParts(),operational=operationalRosterDate(new Date());if(operational!==date||!(clock.hour>=19||clock.hour<7))return;
  if(!navigator.serviceWorker||typeof navigator.serviceWorker.getRegistration!=='function')return;
  navigator.serviceWorker.getRegistration().then(function(registration){if(!registration||typeof registration.showNotification!=='function')return;var detail=clockChangeDetailFor(date);return registration.showNotification('Clock change tonight',{body:detail.transitionLabel+'. Equal-duty handover is '+detail.handoverDisplay+' · '+detail.partHoursLabel+' each.',icon:APP_URL+'icon-192.png?v='+APP_VERSION,badge:APP_URL+'icon-192.png?v='+APP_VERSION,tag:'clock-change-'+date,renotify:false,data:{type:'roster',url:APP_URL+'?view=night&date='+encodeURIComponent(date),rosterDate:date}}).then(function(){markClockChangeReminderSeen('live',date)})}).catch(function(){})
}
function nextShiftClockChangeNotice(date){
  var index=R.findIndex(function(row){return row.date===date});
  var next=index>=0?R[index+1]:null;
  if(!next)return null;
  var detail=clockChangeDetailFor(next.date);
  return detail?{info:detail,dateLabel:fmt(next.date)}:null;
}
function queueClockChangeAttention(date){
  var timing=nightDutyTiming(date);if(!timing.isClockChange)return;var detail=clockChangeDetailFor(date);
  if(!clockChangeSessionNotices[date]){clockChangeSessionNotices[date]=true;toast(detail.transitionLabel+' · equal-duty handover '+detail.handoverDisplay+' · '+detail.partHoursLabel+' each')}
  maybeLiveClockChangeNotification(date,timing);
  if(!clockChangeEducationSeen(date)&&educationSeen('main',2)){if(clockChangeEducationTimer)clearTimeout(clockChangeEducationTimer);clockChangeEducationTimer=setTimeout(function(){showClockChangeEducation(date,false)},cinematicMotionAllowed()?380:30)}
}
function setLaunchState(title,status){
  var screen=byId('launchScreen');if(!screen||launchFinished)return;
  var heading=byId('launchTitle'),message=byId('launchStatus'),changed=false;
  if(heading&&title&&heading.textContent!==title){heading.textContent=title;changed=true}
  if(message&&status&&message.textContent!==status){message.textContent=status;changed=true}
  if(changed){screen.classList.remove('launchStateChanged');void screen.offsetWidth;screen.classList.add('launchStateChanged')}
}

function plainSnapshotRecord(value){return !!value&&typeof value==='object'&&!Array.isArray(value)}

function snapshotRowsByDate(value){
  var result={};if(!plainSnapshotRecord(value))return result;Object.keys(value).forEach(function(date){if(Array.isArray(value[date]))result[date]=value[date].filter(plainSnapshotRecord)});return result
}

function snapshotRecordsByDate(value){
  var result={};if(!plainSnapshotRecord(value))return result;Object.keys(value).forEach(function(date){if(plainSnapshotRecord(value[date]))result[date]=value[date]});return result
}

function rowsGroupedByDate(rows){
  var result={};(Array.isArray(rows)?rows:[]).forEach(function(row){if(plainSnapshotRecord(row)&&typeof row.roster_date==='string')(result[row.roster_date]||(result[row.roster_date]=[])).push(row)});return result
}

function rowsIndexedByDate(rows){
  var result={};(Array.isArray(rows)?rows:[]).forEach(function(row){if(plainSnapshotRecord(row)&&typeof row.roster_date==='string')result[row.roster_date]=row});return result
}

function nightTeamIdentityFor(date){
  var best=null,bestTime=-Infinity,bestDate='';
  Object.keys(nightTeamIdentities||{}).forEach(function(key){
    var row=nightTeamIdentities[key],value=plainSnapshotRecord(row)&&typeof row.nickname==='string'?row.nickname.trim():'';
    if(!value)return;
    var stamp=Date.parse(row.updated_at||''),rowDate=String(row.roster_date||key||'');
    if(!Number.isFinite(stamp))stamp=0;
    if(!best||stamp>bestTime||(stamp===bestTime&&rowDate>bestDate)){best=row;bestTime=stamp;bestDate=rowDate}
  });
  return best
}
async function requestStartupSnapshot(){
  var token=currentAccessToken;
  if(!token){
    var authState=await withTimeout(supa.auth.getSession(),10000,'The sign-in session did not respond.');
    if(authState.error)throw authState.error;
    rememberAuthSession(authState.data&&authState.data.session);token=currentAccessToken;
  }
  if(!token){var sessionError=new Error('Your sign-in session is no longer available.');sessionError.code='401';throw sessionError}
  var controller=window.AbortController?new window.AbortController():null,timer=controller?setTimeout(function(){controller.abort()},startupSnapshotTimeoutMs):null;
  try{
    return await withTimeout((async function(){
      var response=await fetch(SUPABASE_URL+'/rest/v1/rpc/get_roster_startup_v49',{method:'POST',headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_client_version:APP_VERSION}),cache:'no-store',credentials:'omit',signal:controller?controller.signal:undefined});
      var body=await response.text(),data=null;try{data=body?JSON.parse(body):null}catch(parseError){var invalidError=new Error('The shared roster returned unreadable information.');invalidError.code='INVALID_RESPONSE';throw invalidError}
      if(!response.ok){var requestError=new Error(data&&data.message||'The shared roster could not be loaded.');requestError.code=data&&data.code||String(response.status);requestError.status=response.status;throw requestError}
      return data;
    })(),startupSnapshotTimeoutMs+500,'The shared roster snapshot did not settle.');
  }catch(error){if(error&&error.name==='AbortError'){var timeoutError=new Error('The shared roster did not respond.');timeoutError.code='TIMEOUT';throw timeoutError}throw error}
  finally{if(timer)clearTimeout(timer)}
}

async function requestStartupSnapshotXhr(){
  var token=currentAccessToken;
  if(!token){
    var authState=await withTimeout(supa.auth.getSession(),10000,'The sign-in session did not respond.');
    if(authState.error)throw authState.error;
    rememberAuthSession(authState.data&&authState.data.session);token=currentAccessToken;
  }
  if(!token){var sessionError=new Error('Your sign-in session is no longer available.');sessionError.code='401';throw sessionError}
  if(!window.XMLHttpRequest){var unsupportedError=new Error('This browser cannot use the Android roster connection.');unsupportedError.code='UNSUPPORTED_TRANSPORT';throw unsupportedError}
  return new Promise(function(resolve,reject){
    var settled=false,xhr=new window.XMLHttpRequest(),timer=null;
    function finish(error,value){if(settled)return;settled=true;if(timer)clearTimeout(timer);xhr.onload=xhr.onerror=xhr.onabort=xhr.ontimeout=null;if(error)reject(error);else resolve(value)}
    function transportError(message,code,status){var error=new Error(message);error.code=code||'NETWORK_ERROR';if(status)error.status=status;return error}
    try{
      xhr.open('POST',SUPABASE_URL+'/rest/v1/rpc/get_roster_startup_v49',true);
      xhr.setRequestHeader('apikey',SUPABASE_KEY);xhr.setRequestHeader('Authorization','Bearer '+token);xhr.setRequestHeader('Content-Type','application/json');
      xhr.timeout=startupSnapshotTimeoutMs;
      xhr.onload=function(){
        var data=null;try{data=xhr.responseText?JSON.parse(xhr.responseText):null}catch(parseError){finish(transportError('The shared roster returned unreadable information.','INVALID_RESPONSE'));return}
        if(xhr.status<200||xhr.status>=300){finish(transportError(data&&data.message||'The shared roster could not be loaded.',data&&data.code||String(xhr.status),xhr.status));return}
        finish(null,data)
      };
      xhr.onerror=function(){finish(transportError('The shared roster connection failed.'))};
      xhr.onabort=function(){finish(transportError('The shared roster request was stopped.','TIMEOUT'))};
      xhr.ontimeout=function(){finish(transportError('The shared roster did not respond.','TIMEOUT'))};
      timer=setTimeout(function(){try{xhr.abort()}catch(error){}finish(transportError('The shared roster did not respond.','TIMEOUT'))},startupSnapshotTimeoutMs+500);
      xhr.send(JSON.stringify({p_client_version:APP_VERSION}));
    }catch(error){finish(error)}
  })
}

function startupAuthError(error){var code=String(error&&error.code||''),message=String(error&&error.message||'');return error&&Number(error.status)===401||code==='401'||code==='PGRST301'||code==='AUTH_SESSION_MISSING'||/jwt|token.*(?:expired|invalid)|session.*expired/i.test(message)}

async function requestStartupWithSessionRecovery(request){
  try{return await request()}
  catch(error){
    if(!startupAuthError(error))throw error;
    sharedLoadFailureStage='session';setLaunchState('Preparing your night','Renewing your secure sign-in…');
    try{await refreshAuthSession()}catch(refreshError){refreshError.code=refreshError.code||'AUTH_REFRESH_FAILED';refreshError.startupSessionFailed=true;throw refreshError}
    return request()
  }
}

function startupQuery(promise,message){return withTimeout(promise,startupFallbackTimeoutMs,message)}

function startupQueryFailed(result){return !result||!!result.error}

function preferCompatibilityStartup(){return /android/i.test(navigator.userAgent||'')}

async function compatibilitySyncState(){
  var results=await startupQuery(Promise.all([
    supa.from('app_sync_state').select('revision,updated_at').eq('id',1).maybeSingle(),
    supa.from('app_access_signal').select('access_epoch,updated_at').eq('id',1).maybeSingle()
  ]),'Roster state did not respond.');
  var syncResult=results[0],accessResult=results[1];
  if(startupQueryFailed(syncResult)||!syncResult.data){var error=syncResult&&syncResult.error||new Error('Roster revision could not be checked.');error.code=error.code||'REVISION_UNAVAILABLE';throw error}
  if(startupQueryFailed(accessResult)||!accessResult.data){var accessError=accessResult&&accessResult.error||new Error('Access revision could not be checked.');accessError.code=accessError.code||'ACCESS_REVISION_UNAVAILABLE';throw accessError}
  return{revision:Number(syncResult.data.revision||0),accessEpoch:Number(accessResult.data.access_epoch||0)}
}

async function requestCompatibilityStartup(){
  var email=currentUser&&String(currentUser.email||'').trim().toLowerCase();
  if(!email){var missingUser=new Error('Your sign-in account is unavailable.');missingUser.code='401';throw missingUser}
  sharedLoadFailureStage='access';setLaunchState('Preparing your night','Checking roster access…');
  var profileResult=await startupQuery(supa.from('allowed_users').select('*').eq('email',email).eq('active',true).maybeSingle(),'Roster access did not respond.');
  if(startupQueryFailed(profileResult))throw profileResult&&profileResult.error||new Error('Roster access could not be checked.');
  if(!profileResult.data||!profileResult.data.active){var accessError=new Error('This account is not authorised.');accessError.code='42501';throw accessError}

  for(var attempt=0;attempt<2;attempt++){
    var startingState=await compatibilitySyncState();
    sharedLoadFailureStage='staffing';setLaunchState('Preparing your night',attempt?'The roster changed while opening. Refreshing it once…':'Opening shared staffing through the compatibility route…');
    var changes=await startupQuery(supa.from('night_changes').select('*').order('updated_at',{ascending:true}),'Absence information did not respond.');
    var overtime=await startupQuery(supa.from('night_overtime').select('*').order('updated_at',{ascending:true}),'Overtime information did not respond.');
    var fiveCover=await startupQuery(supa.from('night_five_cover').select('*'),'Five-nurse information did not respond.');
    var settings=await startupQuery(supa.from('roster_settings').select('*').eq('id',1).maybeSingle(),'Roster settings did not respond.');
    var versions=await startupQuery(supa.from('rotation_versions').select('*').order('effective_from',{ascending:true}),'Rotation information did not respond.');
    var staffing=[changes,overtime,fiveCover,settings,versions];
    if(staffing.some(startupQueryFailed)||!settings.data||!(versions.data||[]).length)throw new Error('Shared staffing could not be loaded.');

    sharedLoadFailureStage='allocations';setLaunchState('Preparing your night','Opening selected-night allocations…');
    var labourOrder=await startupQuery(supa.from('night_labour_order').select('*'),'Labour Ward order did not respond.');
    var planStatus=await startupQuery(supa.from('night_plan_status').select('*'),'Night plan status did not respond.');
    var roleOverrides=await startupQuery(supa.from('night_role_overrides').select('*'),'Night-only roles did not respond.');
    var teamIdentity=await startupQuery(supa.from('night_team_identity').select('*'),'Shift nickname did not respond.');
    var allocations=[labourOrder,planStatus,roleOverrides];
    if(allocations.some(startupQueryFailed))throw new Error('Shared allocations could not be loaded.');

    sharedLoadFailureStage='support';
    var support=await startupQuery(Promise.all([
      supa.from('app_settings').select('*').eq('id',1).maybeSingle(),
      supa.from('app_schema_version').select('*').eq('id',1).maybeSingle(),
      supa.rpc('get_app_compatibility_v49',{p_client_version:APP_VERSION})
    ]),'Roster support information did not respond.').catch(function(){return[{data:null},{data:null},{data:null,error:{code:'COMPATIBILITY_UNAVAILABLE'}}]});
    var endingState=await compatibilitySyncState();
    if(startingState.revision===endingState.revision)return{
      profile:profileResult.data,
      night_changes:staffing[0].data||[],night_overtime:staffing[1].data||[],night_five_cover:staffing[2].data||[],
      roster_settings:staffing[3].data,rotation_versions:staffing[4].data||[],
      night_labour_order:allocations[0].data||[],night_plan_status:allocations[1].data||[],night_role_overrides:allocations[2].data||[],
      night_team_identity:teamIdentity&&!startupQueryFailed(teamIdentity)?teamIdentity.data||[]:[],
      app_settings:support[0]&&!support[0].error?support[0].data:null,
      schema_version:support[1]&&!support[1].error&&support[1].data?Number(support[1].data.version||0):0,
      compatibility:support[2]&&!support[2].error?support[2].data:null,
      access_epoch:endingState.accessEpoch,
      sync_revision:endingState.revision
    }
  }
  var changedError=new Error('The shared roster changed while it was opening. Try again.');changedError.code='REVISION_CHANGED';throw changedError
}

function readOfflineSnapshot(){
  try{
    var stored=JSON.parse(appStorage.getItem('anaes_offline_snapshot')||'null'),raw=stored;
    if(stored&&Number(stored.format)===2){
      raw=window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots?window.AnaestheticRuntime.snapshots.unpackSync(stored):null;
      if(!raw){appStorage.removeItem('anaes_offline_snapshot');recordAppDiagnostic('offline','snapshot','integrity-failed');return null}
    }
    if(!plainSnapshotRecord(raw)||!Array.isArray(raw.rotationVersions)||!raw.rotationVersions.length||!plainSnapshotRecord(raw.rosterSettings))return null;
    if(window.AnaestheticDomain&&window.AnaestheticDomain.snapshotIsExpired&&window.AnaestheticDomain.snapshotIsExpired(raw.saved_at,604800000,appNowMs())){appStorage.removeItem('anaes_offline_snapshot');if(window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots)window.AnaestheticRuntime.snapshots.remove('offline-roster');recordAppDiagnostic('offline','snapshot','expired');return null}
    var versions=raw.rotationVersions.filter(function(version){return plainSnapshotRecord(version)&&/^\d{4}-\d{2}-\d{2}$/.test(version.effective_from||'')&&validEstablishment(version)}).map(function(version){var copy=Object.assign({},version);copy.seventh_cycle=Array.isArray(version.seventh_cycle)&&version.seventh_cycle.length?version.seventh_cycle.filter(function(name){return typeof name==='string'&&name.trim()}):ORIGINAL_SEVENTH.slice();return copy});
    if(!versions.length||!/^\d{4}-\d{2}-\d{2}$/.test(raw.rosterSettings.published_until||''))return null;
    return{saved_at:typeof raw.saved_at==='string'&&!isNaN(Date.parse(raw.saved_at))?raw.saved_at:null,nightChanges:snapshotRowsByDate(raw.nightChanges),nightOvertime:snapshotRowsByDate(raw.nightOvertime),fiveCoverChoices:snapshotRecordsByDate(raw.fiveCoverChoices),rosterSettings:Object.assign({},raw.rosterSettings),rotationVersions:versions,labourOrders:snapshotRecordsByDate(raw.labourOrders),nightRoleOverrides:snapshotRecordsByDate(raw.nightRoleOverrides),nightPlanStatuses:snapshotRecordsByDate(raw.nightPlanStatuses),nightTeamIdentities:snapshotRecordsByDate(raw.nightTeamIdentities),appSettings:plainSnapshotRecord(raw.appSettings)?Object.assign({},raw.appSettings):null,schemaVersion:Number(raw.schemaVersion||0)||0,syncRevision:Number(raw.syncRevision||0)||0,accessEpoch:Number(raw.accessEpoch||0)||0,compatibility:normaliseAppCompatibility(raw.compatibility)}
  }catch(error){recordAppDiagnostic('offline','snapshot-read','failed');return null}
}

function hasOfflineSnapshot(){return !!readOfflineSnapshot()}

function cachedAllowedProfile(email){
  try{var cached=JSON.parse(appStorage.getItem('anaes_cached_profile')||'null');return cached&&cached.email===String(email||'').toLowerCase()&&cached.active?cached:null}catch(error){return null}
}

function showLaunchRecovery(message){
  var screen=byId('launchScreen');if(!screen||launchFinished)return;clearTimeout(launchSlowTimer);launchRecoveryVisible=true;setLaunchState('Connection taking longer',message||'The shared roster has not replied yet.');var recovery=byId('launchRecovery'),offline=byId('launchOfflineBtn'),offlineAvailable=!!(currentUser&&cachedAllowedProfile(currentUser.email)&&hasOfflineSnapshot());if(recovery)recovery.classList.remove('hidden');if(offline)offline.classList.toggle('hidden',!offlineAvailable);screen.classList.add('launchNeedsAction');screen.setAttribute('aria-busy','false')
}

function hideLaunchRecovery(){
  launchRecoveryVisible=false;var recovery=byId('launchRecovery');if(recovery)recovery.classList.add('hidden');var screen=byId('launchScreen');if(screen){screen.classList.remove('launchNeedsAction');screen.setAttribute('aria-busy','true')}
}

function syncPrimaryHeaderActions(){
  var admin=byId('adminSettingsBtn'),account=byId('accountBtn'),sourceAvatar=byId('accountAvatar'),sourceInitial=byId('accountInitial'),adminHidden=!admin||admin.classList.contains('hidden'),hasAvatar=!!(sourceAvatar&&!sourceAvatar.classList.contains('hidden')&&sourceAvatar.src),initial=(sourceInitial&&sourceInitial.textContent||'A').trim().charAt(0)||'A';
  Array.prototype.forEach.call(document.querySelectorAll('[data-shell-settings]'),function(button){button.classList.toggle('hidden',adminHidden);button.onclick=function(){if(admin)admin.click()}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-shell-account]'),function(button){var image=button.querySelector('.primaryHeaderAccountAvatar'),letter=button.querySelector('.primaryHeaderAccountInitial');button.onclick=function(){if(account)account.click()};button.title=account&&account.title||'Open account';if(image){image.classList.toggle('hidden',!hasAvatar);if(hasAvatar){image.referrerPolicy='no-referrer';image.onerror=function(){image.classList.add('hidden');if(letter)letter.classList.remove('hidden')};image.src=sourceAvatar.src}}if(letter){letter.classList.toggle('hidden',hasAvatar);letter.textContent=initial}});
}

function prepareAuthorisedShell(profile){
  currentUserProfile=profile;byId('authGate').classList.add('hidden');document.body.classList.remove('authPending');var isAdmin=profile.user_role==='admin';byId('adminSettingsBtn').classList.toggle('hidden',!isAdmin);byId('accountBtn').title=profile.display_name+' · Open account';byId('accountInitial').textContent=(profile.display_name||profile.email).charAt(0).toUpperCase();syncPrimaryHeaderActions()
}

function normaliseAppCompatibility(value){
  var source=plainSnapshotRecord(value)?value:{},status=String(source.write_status||'update_required');
  return{
    minimum_read_version:String(source.minimum_read_version||'37.0'),
    minimum_write_version:String(source.minimum_write_version||'41.0'),
    recommended_version:String(source.recommended_version||'41.0'),
    maintenance_mode:source.maintenance_mode===true,
    maintenance_message:String(source.maintenance_message||'Shared roster editing has been temporarily paused.'),
    write_allowed:source.write_allowed===true,
    write_status:['allowed','maintenance','version_blocked','update_required','permission_denied'].indexOf(status)>=0?status:'update_required'
  }
}
function compatibilityNeedsUpdate(){return appCompatibility&&(appCompatibility.write_status==='update_required'||appCompatibility.write_status==='version_blocked')}
function sharedWritesBlocked(){return !appCompatibility||appCompatibility.write_allowed!==true}
function sharedWriteNotice(){
  if(!appCompatibility)return'An important Night Roster update is required before shared changes can be made. You can still view the roster.';
  if(appCompatibility.write_status==='maintenance')return appCompatibility.maintenance_message||'Shared roster editing has been temporarily paused. You can still view the roster.';
  if(appCompatibility.write_status==='permission_denied')return'Your signed-in account does not currently have permission to save shared roster changes.';
  return'An important Night Roster update is required before shared changes can be made. You can still view the roster.'
}
function renderWriteGuardState(){
  var blocked=!!(currentUserProfile&&!forcedOfflineSession&&sharedWritesBlocked()),banner=byId('writeGuardBanner'),title=byId('writeGuardTitle'),detail=byId('writeGuardDetail'),updateTakingOver=!!(blocked&&compatibilityNeedsUpdate()&&updateRegistration&&updateRegistration.waiting);
  document.body.classList.toggle('sharedWriteBlocked',blocked);
  if(banner)banner.classList.toggle('hidden',!blocked||updateTakingOver);
  if(!blocked)return;
  var maintenance=appCompatibility&&appCompatibility.write_status==='maintenance';
  if(title)title.textContent=maintenance?'Shared editing paused':'Important update required';
  if(detail)detail.textContent=sharedWriteNotice();
  if(compatibilityNeedsUpdate()&&updateRegistration&&navigator.onLine&&!updateRegistration.waiting)updateRegistration.update().catch(function(){})
}
function setAppCompatibility(value){appCompatibility=normaliseAppCompatibility(value);renderWriteGuardState();updateOfflineControls()}
async function refreshCompatibilityState(){
  if(!supa||!currentUser||!navigator.onLine)return appCompatibility;
  try{var result=await supa.rpc('get_app_compatibility_v49',{p_client_version:APP_VERSION});if(!result.error&&result.data)setAppCompatibility(result.data)}catch(error){}
  return appCompatibility
}
async function enterAccessLost(){
  if(accessLossInFlight)return;accessLossInFlight=true;
  recordAppDiagnostic('access','session','lost');realtimeGeneration++;startupAttempt++;forcedOfflineSession=false;
  if(realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler)window.AnaestheticRuntime.scheduler.cancel('shared-revision');
  sharedSyncTimer=null;realtimeSubscribed=false;
  if(changesChannel){try{await supa.removeChannel(changesChannel)}catch(error){}changesChannel=null}
  if(window.chatTeardownSession)window.chatTeardownSession();
  await clearPrivateDeviceData();
  currentUserProfile=null;currentPrivateProfile=null;profileAvatarUrl='';currentAccessToken='';
  nightChanges={};nightOvertime={};changeHistory={};overtimeHistory={};roleOverrideHistory={};fiveCoverChoices={};labourOrders={};nightPlanStatuses={};nightRoleOverrides={};nightTeamIdentities={};
  lastObservedSyncRevision=null;lastObservedAccessEpoch=null;
  try{await supa.auth.signOut({scope:'local'})}catch(error){}
  currentUser=null;setAuthMode('login');showAuth('Your Night Roster access has changed. Sign in again, or contact the roster administrator if you still need access.',true);
}
async function checkCurrentAccessStatus(expectedEpoch){
  if(accessLossInFlight)return{active:false};
  if(accessStatusCheckPromise)return accessStatusCheckPromise;
  accessStatusCheckPromise=(async function(){
    var result=await supa.rpc('my_access_status_v49');
    if(result.error){recordAppDiagnostic('access','refresh',result.error.code||'failed');return{error:result.error}}
    var status=result.data||{},epoch=Number(status.access_epoch||expectedEpoch||0);lastObservedAccessEpoch=epoch;
    if(!status.active){await enterAccessLost();return{active:false}}
    var previousRole=currentUserProfile&&currentUserProfile.user_role||'',nextRole=String(status.user_role||'member');
    var nextProfile=Object.assign({},currentUserProfile||{},{active:true,display_name:status.display_name||currentUserProfile&&currentUserProfile.display_name||'Shift member',user_role:nextRole});
    currentUserProfile=nextProfile;try{appStorage.setItem('anaes_cached_profile',JSON.stringify(nextProfile))}catch(error){}
    prepareAuthorisedShell(nextProfile);
    if(previousRole&&previousRole!==nextRole){
      recordAppDiagnostic('access','role-change',previousRole+'-to-'+nextRole);
      if(previousRole==='admin'&&nextRole!=='admin'&&document.body.getAttribute('data-view')==='admin')show('today');
      if(nextRole==='admin'&&!forcedOfflineSession)withTimeout(loadAccounts(),6000,'Account list did not respond.').catch(function(){})
    }
    return{active:true,role:nextRole,accessEpoch:epoch}
  })();
  try{return await accessStatusCheckPromise}finally{accessStatusCheckPromise=null}
}

async function retryLaunchConnection(){
  var button=byId('launchRetryBtn'),offline=byId('launchOfflineBtn'),screen=byId('launchScreen'),originalLabel=button&&button.textContent||'Try again';if(button){button.disabled=true;button.textContent='Trying again…'}if(offline)offline.disabled=true;setLaunchState('Trying again',sharedLoadPromise?'Finishing the current roster request before trying again…':'Waiting for the shared roster to respond…');if(screen){screen.classList.add('launchNeedsAction');screen.setAttribute('aria-busy','true')}try{if(!currentUser){window.location.reload();return}if(sharedLoadPromise)try{await sharedLoadPromise}catch(error){}if(!launchFinished)await authorizeUser(currentUser)}finally{if(button){button.disabled=false;button.textContent=originalLabel}if(offline)offline.disabled=false;if(!launchFinished&&!launchRecoveryVisible)showLaunchRecovery('The shared roster still has not responded. Check your connection, then try again.')}
}

function useSavedRosterAtLaunch(){
  var profile=cachedAllowedProfile(currentUser&&currentUser.email);if(!profile||!hasOfflineSnapshot()){showLaunchRecovery('There is no saved roster on this device yet. Try connecting again.');return}currentUserProfile=profile;forcedOfflineSession=true;prepareAuthorisedShell(profile);if(!restoreOfflineSnapshot()){showLaunchRecovery('The saved roster could not be opened. Try connecting again.');return}setSync('offline','Offline · saved information');finishLaunch(true);toast('Showing the last saved roster. Changes are disabled until the connection returns.');updateOfflineControls()
}

function finishLaunch(ready){
  var screen=byId('launchScreen');if(!screen||launchFinished)return;
  clearTimeout(launchSlowTimer);hideLaunchRecovery();
  var motion=cinematicMotionAllowed();
  if(!ready){
    launchFinished=true;screen.setAttribute('aria-busy','false');document.body.classList.add('authRevealing');
    setTimeout(function(){screen.classList.add('dismissed')},motion?90:0);
    setTimeout(function(){screen.classList.add('hidden');document.body.classList.remove('authRevealing')},motion?650:20);
    return
  }
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.recovery){window.AnaestheticRuntime.recovery.markReady();runtimeRecoveryStatus=window.AnaestheticRuntime.recovery.status()}
  var name=privateProfileName()||currentUserProfile&&currentUserProfile.display_name||'',greeting=!currentPrivateProfile||currentPrivateProfile.greeting_enabled!==false;
  setLaunchState(greeting&&name?'Welcome back, '+name:'Your night is ready',navigator.onLine&&!forcedOfflineSession?'Everything is ready.':'Showing the last saved roster');
  screen.classList.add('ready');screen.setAttribute('aria-busy','false');document.body.classList.add('appRevealing');launchFinished=true;
  var hold=motion?320:0,fade=motion?520:20;
  setTimeout(function(){screen.classList.add('dismissed')},hold);
  setTimeout(function(){screen.classList.add('hidden')},hold+fade);
  setTimeout(function(){document.body.classList.remove('appRevealing')},hold+fade+(motion?520:20));
}

function rememberOnboardingProfile(){var name=byId('onboardingProfileName'),title=byId('onboardingProfileTitle');if(name||title)onboardingProfileDraft={name:name?name.value:'',title:title?title.value:''}}

function openOnboardingReplay(){var dialog=byId('onboardingDialog');if(!dialog||!dialog.showModal)return;var account=byId('accountSheet');if(account&&account.open)account.close();onboardingChatIntro=false;onboardingFeatureKey='';onboardingGuideMenu=true;onboardingReplay=true;onboardingDirection=1;onboardingStep=0;renderOnboarding();if(!dialog.open)dialog.showModal()}

function offlineSnapshotPayload(){
  return{saved_at:lastSuccessfulSyncAt||new Date(appNowMs()).toISOString(),nightChanges:nightChanges,nightOvertime:nightOvertime,fiveCoverChoices:fiveCoverChoices,rosterSettings:rosterSettings,rotationVersions:rotationVersions,labourOrders:labourOrders,nightRoleOverrides:nightRoleOverrides,nightPlanStatuses:nightPlanStatuses,nightTeamIdentities:nightTeamIdentities,appSettings:appSettings,schemaVersion:schemaVersion,syncRevision:Number(lastObservedSyncRevision||0),accessEpoch:Number(lastObservedAccessEpoch||0),compatibility:appCompatibility}
}
function saveOfflineSnapshot(){
  try{
    var payload=offlineSnapshotPayload(),runtime=window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots,envelope=runtime?runtime.packSync(payload,{schemaVersion:schemaVersion,appVersion:APP_VERSION,savedAt:payload.saved_at}):null;
    if(!envelope){recordAppDiagnostic('offline','snapshot-save','rejected');return}
    appStorage.setItem('anaes_offline_snapshot',JSON.stringify(envelope));
    runtime.persist('offline-roster',envelope).then(function(saved){recordAppDiagnostic('offline','snapshot-indexeddb',saved?'saved':'fallback')});
  }catch(error){recordAppDiagnostic('offline','snapshot-save','failed')}
}
async function primeOfflineSnapshotFromIndexedDb(){
  var runtime=window.AnaestheticRuntime&&window.AnaestheticRuntime.snapshots;if(!runtime)return false;
  try{
    var indexed=await runtime.load('offline-roster');if(!indexed||!runtime.unpackSync(indexed))return false;
    var local=null;try{local=JSON.parse(appStorage.getItem('anaes_offline_snapshot')||'null')}catch(error){}
    var indexedAt=Date.parse(indexed.saved_at||''),localAt=Date.parse(local&&local.saved_at||'');
    if(!local||!Number.isFinite(localAt)||Number.isFinite(indexedAt)&&indexedAt>localAt){appStorage.setItem('anaes_offline_snapshot',JSON.stringify(indexed));recordAppDiagnostic('offline','snapshot-indexeddb','restored')}
    return true
  }catch(error){recordAppDiagnostic('offline','snapshot-indexeddb','read-failed');return false}
}


function restoreOfflineSnapshot(){
  try{
    var snapshot=readOfflineSnapshot();if(!snapshot)return false;
    nightChanges=snapshot.nightChanges;nightOvertime=snapshot.nightOvertime;fiveCoverChoices=snapshot.fiveCoverChoices;rosterSettings=snapshot.rosterSettings;rotationVersions=snapshot.rotationVersions;labourOrders=snapshot.labourOrders;nightRoleOverrides=snapshot.nightRoleOverrides;nightPlanStatuses=snapshot.nightPlanStatuses;nightTeamIdentities=snapshot.nightTeamIdentities||{};if(snapshot.appSettings)appSettings=snapshot.appSettings;schemaVersion=snapshot.schemaVersion;lastObservedSyncRevision=Number(snapshot.syncRevision||0);lastObservedAccessEpoch=Number(snapshot.accessEpoch||0);setAppCompatibility(snapshot.compatibility);lastSuccessfulSyncAt=snapshot.saved_at;changeHistory={};overtimeHistory={};roleOverrideHistory={};historyLoadedDates={};historyLoadingDates={};rebuildCalculatedRoster();if(!R.length)return false;nightSelectionMode='automatic';idx=startingIndex(appNow());automaticSelectedDate=R[idx]&&R[idx].date;initialNightChosen=true;setSharedSyncState('offline','');render();return true;
  }catch(error){console.error('Saved roster could not be restored',error);return false}
}

function isStandaloneApp(){return !!(window.navigator.standalone||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches))}
function sharedAppUrl(){return APP_URL+'?welcome=1'}
function installGuideSteps(){
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),android=/android/i.test(navigator.userAgent),standalone=isStandaloneApp(),steps=[],label='';
  if(standalone){label='Night Roster is already installed on this device.';steps=['Open it from your Home Screen or app launcher.','Updates are checked automatically and are applied safely through the installed app.'];}
  else if(ios){label='Four simple taps in Safari. No App Store account is needed.';steps=['Open Night Roster in Safari.','Tap the Share button.','Choose Add to Home Screen and keep Open as Web App enabled.','Tap Add, then open Night Roster from your Home Screen.'];}
  else if(android){label=deferredInstallPrompt?'This phone can install Night Roster now.':'Install Night Roster once and keep it on your Home Screen.';steps=deferredInstallPrompt?['Tap Install Night Roster below.','Confirm Install app.','Open Night Roster from your Home Screen or app launcher.']:['Open the browser menu.','Choose Install app or Add to Home screen.','Confirm Install, then open Night Roster from your Home Screen or app launcher.'];}
  else{label='Install Night Roster for a standalone app window.';steps=['Open your browser menu.','Choose Install app or Add to Home screen if available.','Launch Night Roster from the installed app icon.'];}
  return'<div class="installGuideHero"><img src="icon-192.png?v=79.6" alt=""><div><b>'+esc(standalone?'Installed':'Night Roster')+'</b><span>'+esc(label)+'</span></div></div><div class="installSteps">'+steps.map(function(step,index){return'<div class="installStep"><b>'+(index+1)+'</b><span>'+esc(step)+'</span></div>'}).join('')+'</div>'+(deferredInstallPrompt&&!standalone?'<button type="button" class="primary wide installGuidePrimary" id="installGuidePrimaryBtn">Install Night Roster</button>':'')+'<p class="installGuideFootnote">No App Store or Play Store account is required. Installing only adds the app to this device, and roster access still requires an approved Night Roster account.</p>';
}
async function runInstallPrompt(){
  if(!deferredInstallPrompt){showInstallGuide();return}
  deferredInstallPrompt.prompt();var choice=await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;applyStandaloneUi();if(choice&&choice.outcome==='accepted')toast('Night Roster added to your device')
}
function bindInstallGuideActions(){var button=byId('installGuidePrimaryBtn');if(button)button.onclick=runInstallPrompt}
function showInstallGuide(shared){var dialog=byId('installGuide'),title=byId('installGuideTitle'),intro=byId('installGuideIntro');if(title)title.textContent=shared?'Get Night Roster':'Install Night Roster';if(intro)intro.textContent=shared?'Install it on this phone, then sign in with your approved roster account.':'Install once for a full-screen app experience with automatic updates.';byId('installGuideSteps').innerHTML=installGuideSteps();bindInstallGuideActions();if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()}
function cleanWelcomeUrl(){try{var url=new URL(location.href);if(url.searchParams.has('welcome')){url.searchParams.delete('welcome');history.replaceState(null,'',url.pathname+(url.search?url.search:'')+(url.hash||''))}}catch(error){}}
function showSharedWelcomeIfRequested(){try{var params=new URLSearchParams(location.search);if(params.get('welcome')!=='1')return;sharedWelcomeEntry=true;cleanWelcomeUrl();setTimeout(function(){if(isStandaloneApp())toast('Night Roster is already installed');else showInstallGuide(true)},180)}catch(error){}}
function showShareApp(){var account=byId('accountSheet');if(account&&account.open)account.close();var dialog=byId('shareAppDialog');if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:share-app',{detail:{shareUrl:sharedAppUrl(),installed:isStandaloneApp(),nativeShare:typeof navigator.share==='function'}}));if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()}
async function nativeShareNightRoster(){
  var data={title:'Night Roster',text:'Install Anaesthetic Night Roster on your phone.',url:sharedAppUrl()};
  try{if(navigator.share){await navigator.share(data);return}if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(sharedAppUrl());toast('Night Roster link copied');return}throw new Error('Sharing is not available')}
  catch(error){if(error&&error.name==='AbortError')return;toast('Could not open sharing on this device')}
}
async function copyNightRosterLink(){try{await navigator.clipboard.writeText(sharedAppUrl());toast('Night Roster link copied')}catch(error){toast('Link could not be copied')}}

function passkeySupported(){return !!(window.PublicKeyCredential&&supa&&supa.auth&&typeof supa.auth.signInWithPasskey==='function')}

async function signInWithPasskey(){
  if(!passkeySupported()){authMessage('Passkeys are not supported by this browser. You can still sign in with your password.',true);return}
  var button=byId('authPasskeyBtn');button.disabled=true;authMessage('Use your fingerprint, face recognition or device PIN…');
  try{var result=await supa.auth.signInWithPasskey();if(result.error)throw result.error;if(result.data&&result.data.session)rememberAuthSession(result.data.session);if(result.data&&result.data.user)await authorizeUser(result.data.user,result.data.session)}
  catch(error){var cancelled=error&&(error.name==='NotAllowedError'||/cancel|not allowed/i.test(error.message||''));authMessage(cancelled?'Passkey sign-in was cancelled.':/disabled|not enabled/i.test(error.message||'')?'Passkeys have not been enabled for this roster yet. Use your password for now.':'Passkey sign-in could not be completed. You can still use your password.',!cancelled)}
  finally{button.disabled=false}
}

async function loadPasskeys(){
  var button=byId('addPasskeyBtn'),message=byId('passkeyMessage'),detail={message:'',items:[]};if(!passkeySupported()){detail.message='Passkeys are not supported by this browser. Password sign-in remains available.';button.classList.add('hidden');if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:passkeys',{detail:detail}));return}button.classList.remove('hidden');message.textContent='';var result=await supa.auth.passkey.list();if(result.error){detail.message='No passkeys are available yet. Your administrator may still need to enable them in Supabase.';if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:passkeys',{detail:detail}));return}var list=result.data&&result.data.passkeys||result.data||[];detail.items=list.map(function(item){return{id:item.id||item.passkey_id,label:item.friendly_name||item.friendlyName||'Saved passkey'}});detail.message='No passkey has been added to this account.';if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:passkeys',{detail:detail}));
}

async function addPasskey(){var button=byId('addPasskeyBtn');button.disabled=true;byId('passkeyMessage').textContent='Follow your device instructions…';try{var result=await supa.auth.registerPasskey();if(result.error)throw result.error;if(result.data&&result.data.id)await supa.auth.passkey.update({passkeyId:result.data.id,friendlyName:'Night Roster on '+(navigator.platform||'this device')});byId('passkeyMessage').textContent='Passkey added. You can use it on the sign-in screen.';await loadPasskeys();toast('Passkey added')}catch(error){byId('passkeyMessage').textContent=/cancel|not allowed/i.test(error.message||'')?'Passkey setup was cancelled.':/disabled|not enabled/i.test(error.message||'')?'Passkeys must first be enabled in Supabase Authentication settings.':'The passkey could not be added. '+(error.message||'Please try again.')}finally{button.disabled=false}}

async function deletePasskey(id){if(!id||!confirm('Remove this passkey from your Night Roster account?'))return;var result=await supa.auth.passkey.delete({passkeyId:id});if(result.error){byId('passkeyMessage').textContent='The passkey could not be removed.';return}await loadPasskeys();toast('Passkey removed')}

function releasePolicy(){var latest=RELEASE_HISTORY[0]||{};return ['quiet','normal','important'].indexOf(latest.policy)>=0?latest.policy:'normal'}
function releaseNeedsAttention(){return appStorage.getItem('anaes_seen_version')!==APP_VERSION&&releasePolicy()!=='quiet'}
function markCurrentReleaseSeen(){appStorage.setItem('anaes_seen_version',APP_VERSION);var account=byId('accountSheet');if(account&&account.open)populateAccountSheet()}
function showReleaseNotesIfNeeded(){
  if(appStorage.getItem('anaes_seen_version')===APP_VERSION)return;
  var policy=releasePolicy(),returning=appStorage.getItem('anaes_selected_date')||appStorage.getItem('anaes_my_name');
  if(policy!=='important'||!returning)return;
  renderReleaseNotes();releaseNotesQueued=true;var dialog=byId('releaseNotes');setTimeout(function(){if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()},900)
}
function releaseMonthLabel(date){return String(date||'').replace(/^\\d+\\s+/,'')||String(date||'')}
function releaseActionButtons(actions){return(actions||[]).map(function(item){return'<button type="button" class="releaseShowMe" data-release-action="'+esc(item.action)+'" data-release-value="'+esc(item.value||'')+'">'+esc(item.label)+'<span aria-hidden="true">›</span></button>'}).join('')}
function releaseCurrentFallback(entry,actions){
  return'<div class="releaseHistory"><section class="releaseEntry latest releaseEditorial"><div class="releaseHero"><span class="releaseHeroMark" aria-hidden="true">✦</span><div><span class="releaseHeroEyebrow">Night Roster '+esc(entry.version)+'</span><h3>'+esc(entry.title)+'</h3><p>Here are the improvements worth knowing about.</p></div><time>'+esc(entry.date)+'</time></div><div class="releaseHighlights">'+entry.changes.map(function(change,index){var action=actions[index];return'<article class="releaseHighlight"><span class="releaseHighlightIndex" aria-hidden="true">'+(index+1)+'</span><p>'+esc(change)+'</p>'+(action?releaseActionButtons([action]):'')+'</article>'}).join('')+'</div><button type="button" class="releaseHistoryLink" data-release-action="history">View complete version history <span aria-hidden="true">›</span></button></section></div>'
}
function releaseHistoryFallback(entries){
  var month='';return'<div class="releaseNav" aria-label="Version history navigation"><button type="button" data-release-jump="latest">Latest update</button><button type="button" data-release-jump="previous">Earlier releases <span>'+Math.max(0,entries.length-1)+'</span></button></div><div class="releaseHistory releaseHistoryCompact" tabindex="0" aria-label="Complete Night Roster version history">'+entries.map(function(entry,index){var label=releaseMonthLabel(entry.date),heading=label!==month?'<div class="releaseMonthHeading">'+esc(label)+'</div>':'';month=label;return heading+'<details class="releaseEntry releaseHistoryItem '+(index===0?'latest':'')+'" data-history-index="'+index+'" '+(index===0?'open':'')+'><summary><span class="releaseHistoryVersion">v'+esc(entry.version)+'</span><span class="releaseHistoryCopy"><b>'+esc(entry.title)+'</b><small>'+esc(entry.date)+'</small></span><span class="releaseHistoryChevron" aria-hidden="true">⌄</span></summary><ul>'+entry.changes.map(function(change){return'<li>'+esc(change)+'</li>'}).join('')+'</ul></details>'}).join('')+'</div>'
}
function bindReleaseFallbackActions(host){
  Array.prototype.forEach.call(host.querySelectorAll('[data-release-action]'),function(button){button.onclick=function(){window.dispatchEvent(new CustomEvent('roster:release-action',{detail:{action:button.getAttribute('data-release-action'),value:button.getAttribute('data-release-value')||''}}))}});
  var history=host.querySelector('.releaseHistory');Array.prototype.forEach.call(host.querySelectorAll('[data-release-jump]'),function(button){button.onclick=function(){if(!history)return;var previous=button.getAttribute('data-release-jump')==='previous',target=history.querySelector('.releaseHistoryItem[data-history-index="'+(previous?'1':'0')+'"]');if(!target)return;history.scrollTo({top:Math.max(0,target.offsetTop-8),behavior:window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}})
}
function renderReleaseNotes(showHistory){
  var dialog=byId('releaseNotes');if(!dialog)return;var latest=RELEASE_HISTORY[0],entries=showHistory?RELEASE_HISTORY:[latest],actions=RELEASE_ACTIONS[latest.version]||[];dialog.classList.add('releaseDialog');dialog.dataset.releaseMode=showHistory?'history':'current';
  var title=byId('releaseNotesTitle'),intro=byId('releaseNotesIntro'),close=byId('closeReleaseNotes');if(title)title.textContent=showHistory?'Version history':'What’s new';if(intro)intro.textContent=showHistory?'Every Night Roster release, newest first':'Version '+latest.version+' · The changes worth knowing about';if(close)close.textContent=showHistory?'Done':'Got it';
  if(!window.__forceReleaseNotesFallback&&typeof window.renderReactReleaseNotes==='function'){window.renderReactReleaseNotes(entries,!!showHistory,actions);return}
  var host=byId('releaseNotesContent');if(!host)return;host.innerHTML=showHistory?releaseHistoryFallback(entries):releaseCurrentFallback(latest,actions);bindReleaseFallbackActions(host);
  if(typeof window.CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:releasenotes',{detail:{entries:entries,showHistory:!!showHistory,actions:actions}}))
}

function ensureRecordActionSheet(){
  var dialog=byId('recordActionSheet');if(dialog)return dialog;
  dialog=document.createElement('dialog');dialog.id='recordActionSheet';dialog.className='recordActionSheet';dialog.setAttribute('aria-labelledby','recordActionTitle');dialog.innerHTML='<div class="sheetGrabber" aria-hidden="true"></div><div class="recordActionHeading"><span>Staffing record</span><h2 id="recordActionTitle">Choose an action</h2><p id="recordActionDetail"></p></div><div class="recordActionGroup"><button type="button" id="recordEditAction">Edit absence</button><button type="button" class="destructive" id="recordRemoveAction">Remove</button></div><button type="button" class="recordActionCancel" id="recordCancelAction">Cancel</button>';
  document.body.appendChild(dialog);byId('recordCancelAction').onclick=function(){dialog.close()};dialog.addEventListener('click',function(event){if(event.target===dialog)dialog.close()});return dialog;
}

function showRecordActions(kind,id,name){
  var dialog=ensureRecordActionSheet(),edit=byId('recordEditAction'),remove=byId('recordRemoveAction'),absence=kind==='absence';
  byId('recordActionTitle').textContent=name;var record=(absence?changesFor(cur().date):overtimeFor(cur().date)).find(function(item){return item.id===id}),added=!absence&&record?earliestOvertimeAdd(cur().date,record.nurse_name):null;byId('recordActionDetail').textContent=record?(absence?(record.reason||'Absence')+' · Updated by '+(record.updated_by||'Shift member')+' · '+shortTime(record.updated_at):'Added by '+(added&&added.changed_by||record.updated_by||'Shift member')+' · '+shortTime(added&&added.changed_at||record.updated_at)):(absence?'Recorded absence':'Confirmed overtime nurse');edit.classList.toggle('hidden',!absence);edit.onclick=function(){dialog.close();editNightChange(id)};remove.textContent=absence?'Remove absence':'Remove overtime nurse';remove.onclick=function(){dialog.close();if(absence)removeNightChange(id);else removeOvertime(id)};if(!dialog.open)dialog.showModal();
}

function installedReleaseState(){var latest=RELEASE_HISTORY[0]&&RELEASE_HISTORY[0].version||'Unknown',cache=String(serviceWorkerCacheVersion||'').replace(/^anaesthetic-night-roster-v/,'').replace(/-/g,'.'),stale=cache!=='Checking…'&&cache!=='Not active'&&cache!==APP_VERSION;return{latest:latest,cache:serviceWorkerCacheVersion,stale:stale,waiting:!!(updateRegistration&&updateRegistration.waiting)}}

function diagnosticsText(){
  var backupAt=appStorage.getItem('anaes_last_backup_at'),release=installedReleaseState(),clock=window.AnaestheticDomain&&window.AnaestheticDomain.clockState?window.AnaestheticDomain.clockState():{source:'device',offsetMs:0},caps=rosterCapabilities(),events=window.AnaestheticDomain&&window.AnaestheticDomain.readDiagnostics?window.AnaestheticDomain.readDiagnostics().slice(-10):[],lines=['Running app version: '+APP_VERSION,'Latest release-history version: '+release.latest,'Service-worker cache: '+release.cache,'Installed release: '+(release.stale?'stale cache detected':release.waiting?'update waiting for approval':'current'),'Expected database schema: '+EXPECTED_SCHEMA_VERSION,'Actual database schema: '+(schemaVersion||'legacy'),'Capabilities: server clock '+(caps.serverClock?'yes':'no')+' · chat idempotency '+(caps.chatIdempotency?'yes':'no')+' · monotonic reads '+(caps.monotonicChatRead?'yes':'no'),'Clock source: '+clock.source+' · offset '+Math.round(Number(clock.offsetMs||0))+' ms','Connection state: '+sharedSyncState,'Last successful refresh: '+(lastSuccessfulSyncAt?new Date(lastSuccessfulSyncAt).toLocaleString('en-GB'):'not yet'),'Startup compatibility fallback uses this session: '+compatibilityStartupUseCount+(compatibilityStartupLastUsed?' · last '+compatibilityStartupLastUsed:''),'Last roster-data export: '+(backupAt?new Date(backupAt).toLocaleString('en-GB'):'not recorded on this device'),'Published roster until: '+(rosterSettings.published_until||'unknown'),'Calculated nights: '+R.length,'Current account: '+(currentUserProfile?'signed in as '+currentUserProfile.user_role:'not signed in')];if(events.length){lines.push('Recent local diagnostics:');events.forEach(function(item){lines.push(item.at+' · '+item.category+' · '+item.operation+' · '+item.code)})}return lines.join('\n');
}

function renderDiagnostics(){var el=byId('appDiagnostics');if(!el)return;var backupAt=appStorage.getItem('anaes_last_backup_at'),schemaState=schemaVersion>=EXPECTED_SCHEMA_VERSION?'Current':'Upgrade required',release=installedReleaseState(),compatCount=Number(appStorage.getItem('anaes_compat_startup_count')||0),compatLast=appStorage.getItem('anaes_compat_startup_last_at'),clockConfidence=window.AnaestheticRuntime&&window.AnaestheticRuntime.clock?window.AnaestheticRuntime.clock.confidence():null;el.innerHTML='<div class="diagnosticGrid"><div class="historyItem"><b>Application versions</b><div class="changeMeta">Running '+esc(APP_VERSION)+' · Release history '+esc(release.latest)+'</div></div><div class="historyItem"><b>Service-worker cache</b><div class="changeMeta">'+esc(release.cache)+' · '+esc(release.stale?'Stale cached release detected':release.waiting?'Update awaiting approval':'Current')+'</div></div><div class="historyItem"><b>Database schema</b><div class="changeMeta">Expected '+esc(EXPECTED_SCHEMA_VERSION)+' · Actual '+esc(schemaVersion||'legacy')+' · '+esc(schemaState)+'</div></div><div class="historyItem"><b>Shared-data connection</b><div class="changeMeta">'+(navigator.onLine?'Online':'Offline')+' · Last refreshed '+esc(lastSuccessfulSyncAt?new Date(lastSuccessfulSyncAt).toLocaleString('en-GB'):'not yet')+'</div></div><div class="historyItem"><b>Clock confidence</b><div class="changeMeta">'+esc(clockConfidence?clockConfidence.level+' · '+clockConfidence.sampleCount+' accepted sample'+(clockConfidence.sampleCount===1?'':'s'):'Device clock')+'</div></div><div class="historyItem"><b>Compatibility startup</b><div class="changeMeta">'+esc(compatCount?compatCount+' fallback use'+(compatCount===1?'':'s')+' · Last '+(compatLast?new Date(compatLast).toLocaleString('en-GB'):'this session'):'No fallback use recorded on this device')+'</div></div><div class="historyItem"><b>Last roster-data export</b><div class="changeMeta">'+esc(backupAt?new Date(backupAt).toLocaleString('en-GB'):'Not recorded')+'</div></div></div>'+(release.waiting?'<button type="button" class="primary wide" id="diagnosticUpdateBtn">Update now</button>':'')+'<button type="button" class="soft wide" id="copyDiagnosticsBtn">Copy diagnostic report</button>';var button=byId('copyDiagnosticsBtn');if(button)button.onclick=async function(){try{await navigator.clipboard.writeText(diagnosticsText());toast('Diagnostic report copied')}catch(error){toast('Diagnostic report could not be copied')}};var update=byId('diagnosticUpdateBtn');if(update)update.onclick=applyWaitingUpdate}

function prettyDateMarkup(date){
  if(!date)return'<strong>Select a night</strong><small>Open calendar</small>';
  var value=new Date(date+'T12:00:00'),main=value.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),year=value.getFullYear(),state=R.length?automaticNightState():null,automatic=state&&R[state.index]&&R[state.index].date;
  var context=automatic&&date===automatic?(state.isCurrent?'Current roster night':'Next roster night'):automatic&&date<automatic?'Past roster night':'Roster night';
  return'<strong>'+esc(main)+'</strong><small>'+esc(context+' · '+year)+'</small>';
}

function updatePrettyDate(input){
  if(!input)return;var button=input.parentNode&&input.parentNode.querySelector('.prettyDateButton');if(button)button.innerHTML=prettyDateMarkup(input.value);
}

function enhanceDatePicker(id){
  var input=byId(id);if(!input||input.parentNode.classList.contains('prettyDateControl'))return;
  var host=document.createElement('div'),button=document.createElement('button');host.className='prettyDateControl';button.type='button';button.className='prettyDateButton';button.setAttribute('aria-label','Open calendar');
  input.parentNode.insertBefore(host,input);host.appendChild(button);host.appendChild(input);input.classList.add('nativeDatePicker');updatePrettyDate(input);
  button.onclick=function(){try{if(input.showPicker)input.showPicker();else input.click()}catch(error){input.focus();input.click()}};
}


/* Account and Personalisation Studio source. Generated into app-ui.js by scripts/generate-runtime.mjs. */

var PERSONAL_ACCENT_COLOURS={teal:'#087970',blue:'#2563c4',violet:'#6748c8',rose:'#b33663',amber:'#945b0b',graphite:'#59616c'};
function normaliseAccentKey(value){value=String(value||'teal').toLowerCase();return PERSONAL_ACCENT_COLOURS[value]?value:'teal'}
function accentColourFor(value){return PERSONAL_ACCENT_COLOURS[normaliseAccentKey(value)]}
function shiftSymbolGlyph(value){return{spark:'✦',moon:'☾',cross:'✚',diamond:'◆',dot:'●',star:'★'}[String(value||'spark')]||'✦'}
window.shiftSymbolGlyph=shiftSymbolGlyph;
function identityInitials(value){
  var words=String(value||'').trim().split(/\s+/).filter(Boolean);
  if(!words.length)return'AT';
  if(words.length===1)return words[0].slice(0,2).toUpperCase();
  return(words[0].charAt(0)+words[words.length-1].charAt(0)).toUpperCase()
}
function nightTeamNickname(date){
  var row=nightTeamIdentityFor(date),value=row&&typeof row.nickname==='string'?row.nickname.trim():'';
  return value.slice(0,28)
}
window.nightTeamNickname=nightTeamNickname;
function shiftIdentityModel(date){
  var row=nightTeamIdentityFor(date),name=nightTeamNickname(date)||'Anaesthetic Team';
  return{name:name,tagline:row&&row.tagline||'',avatarPath:row&&row.avatar_path||'',accentKey:normaliseAccentKey(row&&row.accent_key),symbol:row&&row.symbol||'spark',initials:identityInitials(name),updatedBy:row&&row.updated_by||'',updatedAt:row&&row.updated_at||'',photoUrl:shiftAvatarUrl}
}
window.shiftIdentityModel=shiftIdentityModel;
window.shiftIdentityPhotoUrl=function(){return shiftAvatarUrl};
async function refreshShiftAvatar(){
  shiftAvatarUrl='';
  var row=nightTeamIdentityFor(''),path=row&&row.avatar_path;
  if(path&&supa&&currentUser&&navigator.onLine!==false){
    try{var result=await supa.storage.from('shift-identity').createSignedUrl(path,3600);if(!result.error&&result.data)shiftAvatarUrl=result.data.signedUrl||''}catch(error){}
  }
  return shiftAvatarUrl
}
window.refreshShiftAvatar=refreshShiftAvatar;
function renderNightTeamIdentityContext(date){
  var nickname=nightTeamNickname(date),row=nightTeamIdentityFor(date),model=shiftIdentityModel(date);
  Array.prototype.forEach.call(document.querySelectorAll('[data-night-team-identity]'),function(node){
    node.classList.toggle('hidden',!nickname);
    node.dataset.shiftAccent=model.accentKey;
    node.style.setProperty('--shift-identity-accent',accentColourFor(model.accentKey));
    node.textContent='';
    if(nickname){
      var mark=document.createElement('span');mark.className='shiftIdentityMark';
      if(shiftAvatarUrl){var image=document.createElement('img');image.src=shiftAvatarUrl;image.alt='';mark.appendChild(image)}
      else mark.textContent=shiftSymbolGlyph(model.symbol);
      var copy=document.createElement('span');copy.className='shiftIdentityCopy';
      var strong=document.createElement('strong');strong.textContent=nickname;copy.appendChild(strong);

      node.appendChild(mark);node.appendChild(copy);
    }
    node.title=nickname?(row&&row.updated_by?'Shift identity · shared across every roster night · updated by '+row.updated_by:'Shift identity · shared across every roster night'):'';
  });
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:night-team-identity',{detail:{date:date,nickname:nickname,tagline:model.tagline,accentKey:model.accentKey,symbol:model.symbol,photoUrl:shiftAvatarUrl,updatedBy:model.updatedBy,updatedAt:model.updatedAt}}))
}

function privateProfileName(){return currentPrivateProfile&&currentPrivateProfile.profile_name||currentUserProfile&&currentUserProfile.display_name||''}
function profileInitialText(name){
  var words=String(name||'').trim().split(/\s+/).filter(Boolean);
  if(!words.length)return'?';
  if(words.length===1)return words[0].slice(0,2).toUpperCase();
  return(words[0].charAt(0)+words[words.length-1].charAt(0)).toUpperCase()
}
function profileAvatarStyle(){var value=currentPrivateProfile&&currentPrivateProfile.avatar_style||'photo';return['photo','monogram','spark'].indexOf(value)>=0?value:'photo'}
function applyPersonalProfilePreferences(){
  var profile=currentPrivateProfile||{},accent=normaliseAccentKey(profile.accent_key),scale=['standard','large','xlarge'].indexOf(profile.text_scale)>=0?profile.text_scale:'standard',motion=profile.motion_pref==='reduced'?'reduced':'system';
  document.documentElement.style.setProperty('--personal-accent',accentColourFor(accent));
  document.body.setAttribute('data-personal-accent',accent);
  document.body.setAttribute('data-text-scale',scale);
  document.body.classList.toggle('personalMotionReduced',motion==='reduced');
}
window.applyPersonalProfilePreferences=applyPersonalProfilePreferences;

function googleProfilePhotoUrl(){
  var user=currentUser,identities=user&&user.identities||[];
  var identity=identities.find(function(item){return item.provider==='google'});
  var providers=user&&user.app_metadata&&user.app_metadata.providers||[];
  if(!identity&&providers.indexOf('google')<0&&!(user&&user.app_metadata&&user.app_metadata.provider==='google'))return'';
  var metadata=identity&&identity.identity_data||user&&user.user_metadata||{};
  try{
    var url=new URL(metadata.avatar_url||metadata.picture||'');
    return url.protocol==='https:'&&!url.username&&!url.password&&(url.hostname==='googleusercontent.com'||url.hostname.endsWith('.googleusercontent.com'))?url.href:'';
  }catch(error){return''}
}

async function refreshProfileAvatar(){
  var owner=currentUser&&currentUser.id,path=currentPrivateProfile&&currentPrivateProfile.avatar_path,url=googleProfilePhotoUrl();
  if(path&&profileFeatureAvailable){
    try{var result=await supa.storage.from('profile-photos').createSignedUrl(path,3600);if(!result.error&&result.data)url=result.data.signedUrl||url}catch(error){}
  }
  if(!currentUser||currentUser.id!==owner||path!==(currentPrivateProfile&&currentPrivateProfile.avatar_path))return;
  profileAvatarUrl=url;
  applyProfileIdentity();
}

function paintAccountPhoto(image,initial,url){
  if(!image||!initial)return;
  var show=!!url&&image.dataset.failedPhoto!==url;
  image.classList.toggle('hidden',!show);initial.classList.toggle('hidden',show);
  if(!show){image.removeAttribute('src');return}
  image.referrerPolicy='no-referrer';
  image.onerror=function(){image.dataset.failedPhoto=url;image.classList.add('hidden');initial.classList.remove('hidden')};
  if(image.getAttribute('src')!==url)image.src=url;
}

function applyProfileIdentity(){
  if(!currentUserProfile)return;
  var name=privateProfileName(),style=profileAvatarStyle(),fallback=style==='spark'?'✦':profileInitialText(name||currentUserProfile.display_name||currentUserProfile.email||'?'),headerImage=byId('accountAvatar'),headerInitial=byId('accountInitial'),previewUrl=pendingProfilePhotoUrl||profileAvatarUrl,showPhoto=style==='photo'&&!!profileAvatarUrl;
  headerInitial.textContent=fallback;paintAccountPhoto(headerImage,headerInitial,showPhoto?profileAvatarUrl:'');
  byId('accountBtn').title=name+' · Open account';byId('accountBtn').style.setProperty('--personal-accent',accentColourFor(currentPrivateProfile&&currentPrivateProfile.accent_key));syncPrimaryHeaderActions();
  var preview=byId('profilePhotoPreview'),previewInitial=byId('profilePhotoInitial'),showPreview=style==='photo'&&!!previewUrl;
  if(preview){preview.classList.toggle('hidden',!showPreview);previewInitial.classList.toggle('hidden',showPreview);previewInitial.textContent=fallback;if(showPreview)preview.src=previewUrl}
  var custom=!!(currentPrivateProfile&&currentPrivateProfile.avatar_path);var remove=byId('removeProfilePhoto');if(remove){remove.classList.toggle('hidden',!custom&&!pendingProfilePhoto);remove.textContent=pendingProfilePhoto?'Cancel photo':googleProfilePhotoUrl()?'Use Google photo':'Remove photo'}
  var homeAvatar=byId('accountHomeAvatar');if(homeAvatar)homeAvatar.textContent=fallback;paintAccountPhoto(byId('accountHomePhoto'),homeAvatar,showPhoto?profileAvatarUrl:'');
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:profile-photo',{detail:{url:previewUrl,custom:custom,pending:!!pendingProfilePhoto}}));
  applyPersonalProfilePreferences()
}

async function loadOwnProfile(){
  var owner=currentUser;if(!owner)return;var result=await supa.from('user_profiles').select('user_id,profile_name,job_title,avatar_path,accent_key,text_scale,motion_pref,avatar_style,greeting_enabled,updated_at').eq('user_id',owner.id).maybeSingle();
  if(currentUser!==owner)return;
  if(result.error){profileFeatureAvailable=false;currentPrivateProfile=null;await refreshProfileAvatar();applyPersonalProfilePreferences();return}
  profileFeatureAvailable=true;currentPrivateProfile=result.data||{user_id:currentUser.id,profile_name:'',job_title:'',avatar_path:null,accent_key:'teal',text_scale:'standard',motion_pref:'system',avatar_style:'photo',greeting_enabled:true};
  await refreshProfileAvatar();applyPersonalProfilePreferences();
}

function showProfileMessage(message,type){var el=byId('profileMessage');if(!el)return;el.textContent=message||'';el.className='formMessage'+(type?' '+type:'')}

function profileDraftSignature(){return JSON.stringify([(byId('profileName')&&byId('profileName').value||'').trim(),(byId('profileJobTitle')&&byId('profileJobTitle').value||'').trim(),byId('profileRosterName')&&byId('profileRosterName').value||'',byId('profileAccentKey')&&byId('profileAccentKey').value||'teal',byId('profileTextScale')&&byId('profileTextScale').value||'standard',byId('profileMotionPref')&&byId('profileMotionPref').value||'system',byId('profileAvatarStyle')&&byId('profileAvatarStyle').value||'photo',byId('profileGreetingEnabled')&&byId('profileGreetingEnabled').value||'1'])}

function updateProfileSaveState(){
  var button=byId('saveProfileBtn');if(!button)return;
  var changed=!!pendingProfilePhoto||profileDraftSignature()!==profileSavedSignature;
  var saving=profileSaveOperation&&currentUser&&profileSaveOperation.owner===currentUser.id&&profileSaveOperation.session===startupAttempt;
  button.classList.toggle('hidden',!changed&&!saving);
  if(saving){button.disabled=true;button.textContent='Saving…';showProfileMessage('Saving your personalisation…','')}
  else if(changed&&byId('profileMessage').classList.contains('success')&&!pendingProfilePhoto)showProfileMessage('');
}

var accountPresentationPages={},accountHomeReturn=null,accountHomeScroll=0;
function accountElement(id){
  var node=document.getElementById(id);if(node)return node;
  var pages=Object.keys(accountPresentationPages);
  for(var i=0;i<pages.length;i++){var page=accountPresentationPages[pages[i]];if(page.id===id)return page;node=page.querySelector('[id="'+id+'"]');if(node)return node}
  return null
}
window.accountPresentationElement=accountElement;
function prepareAccountInformationArchitecture(){
  var dialog=byId('accountSheet'),scroll=dialog&&dialog.querySelector('.accountSheetScroll'),header=dialog&&dialog.querySelector('.accountSheetHeader');
  if(!dialog||!scroll||!header)return;
  if(accountPresentationPages.home)return;
  var profile=byId('profileExperience'),appearance=byId('appearanceExperience'),actions=byId('accountActionsExperience'),passkeys=byId('passkeyList');
  var panes={profile:profile,preferences:appearance&&appearance.closest('.accountGroup'),help:actions&&actions.closest('.accountGroup'),security:passkeys&&passkeys.closest('.accountGroup')};
  Object.keys(panes).forEach(function(key){var pane=panes[key];if(pane){pane.classList.add('accountDetailPane','accountPage');pane.classList.remove('hidden');pane.setAttribute('data-account-pane',key);accountPresentationPages[key]=pane}});
  var home=byId('accountHomeHub');
  if(home){
    var signOut=byId('accountSignOutBtn'),version=byId('accountVersion');if(signOut)home.appendChild(signOut);if(version)home.appendChild(version);
    Array.prototype.forEach.call(home.querySelectorAll('[data-account-section]'),function(button){button.onclick=function(){showAccountSection(button.getAttribute('data-account-section'),button)}});
    Array.prototype.forEach.call(home.querySelectorAll('[data-account-shortcut]'),function(button){button.onclick=function(){
      var action=button.getAttribute('data-account-shortcut');
      if(action==='notifications'){showAccountSection('notifications',button);return}
      if(action==='admin'){
        var account=byId('accountSheet');if(account&&account.open)account.close();
        var admin=byId('adminSettingsBtn');if(admin)admin.click();
        var close=byId('closeAdminBtn');if(close){close.textContent='Back to Account';close.onclick=function(){show('today');showAccountSheet()}}
      }
    }});
  }
  accountPresentationPages.home=home;
  accountPresentationPages.shift=profile;
  var notifications=document.createElement('section');notifications.className='accountPage accountNotificationPage';notifications.setAttribute('data-account-pane','notifications');
  var card=document.getElementById('pushNotificationCard');if(card)notifications.appendChild(card);
  accountPresentationPages.notifications=notifications;
  var disclosure=document.querySelector('#chat .chatNotificationDisclosure');
  if(disclosure){var shortcut=document.createElement('button');shortcut.type='button';shortcut.className='chatNotificationShortcut';shortcut.textContent='Notification settings';shortcut.onclick=function(){showAccountSheet();showAccountSection('notifications')};disclosure.replaceWith(shortcut)}
  var outlet=document.createElement('div');outlet.id='accountPageOutlet';outlet.className='accountPageOutlet';
  scroll.replaceChildren(outlet);outlet.appendChild(home);
  if(!byId('accountBackBtn')){
    var back=document.createElement('button');back.type='button';back.id='accountBackBtn';back.className='accountBackBtn hidden';back.setAttribute('aria-label','Back to Settings');back.textContent='‹';back.onclick=function(){showAccountSection('home',null,true)};header.insertBefore(back,header.firstChild)
  }
}
function showAccountSection(section,opener,restoreHome){
  prepareAccountInformationArchitecture();
  var labels={profile:'Your profile',shift:'Our shift',preferences:'Appearance',notifications:'Notifications',security:'Sign-in & security',help:'Help & sharing'},key=accountPresentationPages[section]?section:'home';
  var target=accountPresentationPages[key],outlet=byId('accountPageOutlet'),back=byId('accountBackBtn'),close=byId('closeAccountSheet'),title=byId('accountSheetTitle'),eyebrow=document.querySelector('#accountSheet .accountSheetHeader>div>span');
  var dialog=byId('accountSheet'),scroll=dialog&&dialog.querySelector('.accountSheetScroll');
  if(key!=='home'&&dialog&&dialog.dataset.accountPage==='home'){
    accountHomeReturn=opener||null;accountHomeScroll=scroll?scroll.scrollTop:0;
  }
  if(outlet&&target&&outlet.firstElementChild!==target)outlet.replaceChildren(target);
  if(dialog)dialog.dataset.accountPage=key;
  if(back)back.classList.toggle('hidden',key==='home');
  if(close)close.classList.remove('hidden');
  if(title)title.textContent=key==='home'?'Settings':labels[key];
  if(eyebrow)eyebrow.textContent=key==='home'?'Night Roster':'Account';
  if(scroll)scroll.scrollTop=restoreHome?accountHomeScroll:0;
  window.dispatchEvent(new CustomEvent('roster:account-section',{detail:{section:key}}));
  if(key==='notifications'&&window.refreshPushSettings)window.refreshPushSettings();
  if(title&&(key!=='home'||restoreHome)){
    var destination=restoreHome&&accountHomeReturn&&accountHomeReturn.isConnected?accountHomeReturn:title;
    if(destination===title)title.tabIndex=-1;
    destination.focus({preventScroll:true});
  }
  if(key==='home'){accountHomeReturn=null;accountHomeScroll=0}
}

function populateAccountSheet(){
  prepareAccountInformationArchitecture();
  var profile=currentPrivateProfile||{},name=privateProfileName(),rosterName=myName(),shift=shiftIdentityModel(cur&&cur().date);
  profileSavedSignature=JSON.stringify([(profile.profile_name||'').trim(),(profile.job_title||'').trim(),rosterName||'',profile.accent_key||'teal',profile.text_scale||'standard',profile.motion_pref||'system',profile.avatar_style||'photo',profile.greeting_enabled===false?'0':'1']);
  var securityEmail=byId('accountSecurityEmail');if(securityEmail)securityEmail.textContent=currentUserProfile.email||'';
  var accountVersion=byId('accountVersion');if(accountVersion)accountVersion.textContent='Night Roster '+APP_VERSION;
  var homeName=byId('accountHomeName'),homeRole=byId('accountHomeRole'),homeEmail=byId('accountHomeEmail'),homeAvatar=byId('accountHomeAvatar'),adminRow=byId('accountAdminHubRow');
  if(adminRow)adminRow.classList.toggle('hidden',!(currentUserProfile&&currentUserProfile.user_role==='admin'));
  if(homeName)homeName.textContent=name||currentUserProfile.display_name||'Your account';if(homeRole){homeRole.textContent=profile.job_title||'';homeRole.hidden=!profile.job_title;}if(homeEmail)homeEmail.textContent=currentUserProfile.email||'';if(homeAvatar)homeAvatar.textContent=profile.avatar_style==='spark'?'✦':profileInitialText(name||currentUserProfile.display_name||currentUserProfile.email||'?');
  showProfileMessage(profileFeatureAvailable?'':'Personal profile storage is not available yet.','error');updateProfileSaveState();updateAppearanceButtons();applyProfileIdentity();
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:account',{detail:{
    theme:themePreference(),installed:isStandaloneApp(),newRelease:releaseNeedsAttention(),version:APP_VERSION,
    profile:{name:profile.profile_name||'',jobTitle:profile.job_title||'',rosterName:rosterName||'',approvedName:currentUserProfile.display_name||'',email:currentUserProfile.email||'',options:TEAM.map(function(item){return{value:item,label:professionalName(item)}}),initial:profileInitialText(name||currentUserProfile.email||'?'),photoUrl:pendingProfilePhotoUrl||profileAvatarUrl||'',customPhoto:!!profile.avatar_path,googlePhotoAvailable:!!googleProfilePhotoUrl(),featureAvailable:profileFeatureAvailable,pendingPhoto:!!pendingProfilePhoto,message:profileFeatureAvailable?'':'Personal profile storage is not available yet.',messageType:profileFeatureAvailable?'':'error',changed:false,accentKey:normaliseAccentKey(profile.accent_key),textScale:['standard','large','xlarge'].indexOf(profile.text_scale)>=0?profile.text_scale:'standard',motionPref:profile.motion_pref==='reduced'?'reduced':'system',avatarStyle:profileAvatarStyle(),greetingEnabled:profile.greeting_enabled!==false},
    shift:{name:shift.name,tagline:shift.tagline,accentKey:shift.accentKey,symbol:shift.symbol,initials:shift.initials,photoUrl:pendingShiftPhotoUrl||shiftAvatarUrl||'',pendingPhoto:!!pendingShiftPhoto,featureAvailable:!!(rosterCapabilities().personalisationStudio&&!forcedOfflineSession),updatedBy:shift.updatedBy||'',message:'',messageType:''}
  }}));
}

async function showAccountSheet(){var dialog=byId('accountSheet');populateAccountSheet();showAccountSection('home');if(dialog&&dialog.showModal&&!dialog.open){dialog.showModal();await loadPasskeys()}}

async function runAccountAction(action){
  if(action==='theme')return;
  if(action==='guide'){openOnboardingReplay();return}
  if(action==='whatsnew'){byId('accountSheet').close();renderReleaseNotes(false);var latest=byId('releaseNotes');if(latest&&!latest.open)latest.showModal();return}
  if(action==='versions'){byId('accountSheet').close();renderReleaseNotes(true);var history=byId('releaseNotes');if(history&&!history.open)history.showModal();return}
  if(action==='share'){showShareApp();return}
  if(action==='install'){byId('accountSheet').close();if(deferredInstallPrompt)await runInstallPrompt();else showInstallGuide()}
}

function validIdentityPhoto(file){
  return !!(file&&/^image\/(jpeg|png|webp)$/i.test(file.type)&&file.size<=8*1024*1024)
}
function closePhotoCropper(){
  var dialog=byId('photoCropDialog');if(dialog&&dialog.open)dialog.close();
  if(photoCropState.url)URL.revokeObjectURL(photoCropState.url);
  photoCropState={file:null,url:'',target:'profile',image:null}
}
function updatePhotoCropPreview(){
  var image=byId('photoCropImage'),zoom=Number(byId('photoCropZoom')&&byId('photoCropZoom').value||100)/100,x=Number(byId('photoCropX')&&byId('photoCropX').value||0),y=Number(byId('photoCropY')&&byId('photoCropY').value||0);
  if(!image)return;
  image.style.transform='scale('+zoom+')';
  image.style.objectPosition=((x+100)/2)+'% '+((y+100)/2)+'%'
}
function openPhotoCropper(file,target){
  if(!validIdentityPhoto(file)){
    var message='Choose a JPEG, PNG or WebP photo smaller than 8 MB.';
    if(target==='shift')showShiftStudioMessage(message,'error');else showProfileMessage(message,'error');
    return
  }
  if(photoCropState.url)URL.revokeObjectURL(photoCropState.url);
  var url=URL.createObjectURL(file),image=byId('photoCropImage'),dialog=byId('photoCropDialog'),title=byId('photoCropTitle');
  photoCropState={file:file,url:url,target:target==='shift'?'shift':'profile',image:null};
  if(title)title.textContent=target==='shift'?'Position the shift picture':'Position your profile picture';
  if(byId('photoCropZoom'))byId('photoCropZoom').value='100';if(byId('photoCropX'))byId('photoCropX').value='0';if(byId('photoCropY'))byId('photoCropY').value='0';
  if(image){image.onload=function(){photoCropState.image=image;updatePhotoCropPreview()};image.src=url}
  if(dialog&&dialog.showModal&&!dialog.open)dialog.showModal()
}
function croppedPhotoBlob(){
  return new Promise(function(resolve,reject){
    var image=photoCropState.image||byId('photoCropImage'),file=photoCropState.file;
    if(!file||!image||!image.naturalWidth||!image.naturalHeight){reject(new Error('The selected photo is not ready yet.'));return}
    var zoom=Math.max(1,Math.min(2.5,Number(byId('photoCropZoom')&&byId('photoCropZoom').value||100)/100)),x=Math.max(-100,Math.min(100,Number(byId('photoCropX')&&byId('photoCropX').value||0))),y=Math.max(-100,Math.min(100,Number(byId('photoCropY')&&byId('photoCropY').value||0)));
    var naturalW=image.naturalWidth,naturalH=image.naturalHeight,cropSize=Math.min(naturalW,naturalH)/zoom,maxX=Math.max(0,(naturalW-cropSize)/2),maxY=Math.max(0,(naturalH-cropSize)/2),centerX=naturalW/2+(x/100)*maxX,centerY=naturalH/2+(y/100)*maxY,sx=Math.max(0,Math.min(naturalW-cropSize,centerX-cropSize/2)),sy=Math.max(0,Math.min(naturalH-cropSize,centerY-cropSize/2));
    var canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;var context=canvas.getContext('2d');if(!context){reject(new Error('The photo editor is not available on this device.'));return}
    context.drawImage(image,sx,sy,cropSize,cropSize,0,0,512,512);
    canvas.toBlob(function(blob){blob?resolve(blob):reject(new Error('The photo could not be prepared.'))},'image/jpeg',.86)
  })
}
async function applyPhotoCrop(){
  var target=photoCropState.target;
  try{
    var blob=await croppedPhotoBlob();
    if(target==='shift'){
      pendingShiftPhoto=blob;if(pendingShiftPhotoUrl)URL.revokeObjectURL(pendingShiftPhotoUrl);pendingShiftPhotoUrl=URL.createObjectURL(blob);
      updateShiftStudioPhotoPreview(pendingShiftPhotoUrl,nightTeamIdentityFor(cur().date));var shiftSave=byId('saveShiftPersonalisationBtn');if(shiftSave)shiftSave.classList.remove('hidden');showShiftStudioMessage('Picture ready to share with the shift.','success')
    }else{
      pendingProfilePhoto=blob;if(pendingProfilePhotoUrl)URL.revokeObjectURL(pendingProfilePhotoUrl);pendingProfilePhotoUrl=URL.createObjectURL(blob);applyProfileIdentity();var onboardingPhoto=byId('onboardingPhotoBtn');if(onboardingPhoto)onboardingPhoto.innerHTML='<img id="onboardingPhotoPreview" src="'+esc(pendingProfilePhotoUrl)+'" alt=""><i aria-hidden="true">+</i>';updateProfileSaveState();showProfileMessage('Photo ready to save.','success')
    }
    closePhotoCropper()
  }catch(error){
    if(target==='shift')showShiftStudioMessage(error.message||'The picture could not be prepared.','error');else showProfileMessage(error.message||'The photo could not be prepared.','error')
  }
}
async function chooseProfilePhoto(file){openPhotoCropper(file,'profile')}

var profileSaveOperation=null;
async function saveProfile(){
  var owner=currentUser&&currentUser.id,session=startupAttempt;
  if(!owner||profileSaveOperation&&profileSaveOperation.owner===owner&&profileSaveOperation.session===session)return;
  if(!requireOnline()){showProfileMessage('Reconnect to save your changes. Your edits are still here.','error');return}if(!profileFeatureAvailable){showProfileMessage('Personal profile storage is not available yet.','error');return}
  var button=byId('saveProfileBtn'),name=byId('profileName').value.trim(),title=byId('profileJobTitle').value.trim(),rosterName=byId('profileRosterName').value,path=currentPrivateProfile&&currentPrivateProfile.avatar_path||null,accent=normaliseAccentKey(byId('profileAccentKey')&&byId('profileAccentKey').value),textScale=byId('profileTextScale')&&byId('profileTextScale').value||'standard',motionPref=byId('profileMotionPref')&&byId('profileMotionPref').value||'system',avatarStyle=byId('profileAvatarStyle')&&byId('profileAvatarStyle').value||'photo',greetingEnabled=!(byId('profileGreetingEnabled')&&byId('profileGreetingEnabled').value==='0');
  if(['standard','large','xlarge'].indexOf(textScale)<0)textScale='standard';if(['system','reduced'].indexOf(motionPref)<0)motionPref='system';if(['photo','monogram','spark'].indexOf(avatarStyle)<0)avatarStyle='photo';
  var operation={owner:owner,session:session},submitted=profileDraftSignature(),photo=pendingProfilePhoto;
  profileSaveOperation=operation;
  function current(){return profileSaveOperation===operation&&currentUser&&currentUser.id===owner&&startupAttempt===session&&!document.body.classList.contains('authPending')}
  button.disabled=true;button.textContent='Saving…';showProfileMessage('Saving your personalisation…','');
  try{
    if(photo){path=owner+'/avatar.jpg';var uploaded=await supa.storage.from('profile-photos').upload(path,photo,{contentType:'image/jpeg',upsert:true,cacheControl:'3600'});if(!current())return;if(uploaded.error)throw uploaded.error}
    var result=await supa.from('user_profiles').upsert({user_id:owner,profile_name:name||null,job_title:title||null,avatar_path:path,accent_key:accent,text_scale:textScale,motion_pref:motionPref,avatar_style:avatarStyle,greeting_enabled:greetingEnabled,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select().single();
    if(!current())return;
    if(result.error||!result.data)throw result.error||new Error('Profile save not confirmed');
    currentPrivateProfile=result.data;
    if(pendingProfilePhoto===photo){pendingProfilePhoto=null;if(pendingProfilePhotoUrl)URL.revokeObjectURL(pendingProfilePhotoUrl);pendingProfilePhotoUrl='';}
    if(rosterName)appStorage.setItem('anaes_my_name',rosterName);else appStorage.removeItem('anaes_my_name');
    profileSavedSignature=submitted;await refreshProfileAvatar();if(!current())return;
    applyPersonalProfilePreferences();render();updateProfileSaveState();
    if(pendingProfilePhoto||profileDraftSignature()!==submitted)showProfileMessage('Earlier changes saved. Newer edits are still unsaved.','');
    else{showProfileMessage('Your personalisation has been saved.','success');toast('Personalisation saved')}
  }catch(error){if(current())showProfileMessage('Your personalisation could not be saved. Check your connection and try again.','error')}
  finally{
    if(profileSaveOperation===operation){
      var sameSession=current();profileSaveOperation=null;
      if(sameSession){var latestButton=byId('saveProfileBtn')||button;latestButton.disabled=!profileFeatureAvailable;latestButton.textContent='Save my personalisation';updateProfileSaveState()}
    }
  }
}

async function removeProfilePhoto(){
  if(!profileFeatureAvailable)return;if(pendingProfilePhoto){pendingProfilePhoto=null;if(pendingProfilePhotoUrl)URL.revokeObjectURL(pendingProfilePhotoUrl);pendingProfilePhotoUrl='';applyProfileIdentity();updateProfileSaveState();showProfileMessage('Photo change cancelled.');return}var path=currentPrivateProfile&&currentPrivateProfile.avatar_path;if(path){var removed=await supa.storage.from('profile-photos').remove([path]);if(removed.error){showProfileMessage('The photo could not be removed.','error');return}var updated=await supa.from('user_profiles').update({avatar_path:null,updated_at:new Date().toISOString()}).eq('user_id',currentUser.id);if(updated.error){showProfileMessage('The photo record could not be updated.','error');return}currentPrivateProfile.avatar_path=null}await refreshProfileAvatar();updateProfileSaveState();render();showProfileMessage(googleProfilePhotoUrl()?'Google photo restored.':'Profile photo removed.','success')
}

function showShiftStudioMessage(message,type){var el=byId('shiftStudioMessage');if(!el)return;el.textContent=message||'';el.className='formMessage'+(type?' '+type:'')}
function updateShiftStudioPhotoPreview(url,row){
  var wrap=byId('shiftStudioPhotoPreviewWrap');if(!wrap)return;wrap.textContent='';
  if(url){var image=document.createElement('img');image.id='shiftStudioPhotoPreview';image.src=url;image.alt='Shift identity';wrap.appendChild(image)}
  else{var fallback=document.createElement('b');fallback.id='shiftStudioPhotoFallback';fallback.textContent=shiftSymbolGlyph(row&&row.symbol||'spark');wrap.appendChild(fallback)}
  var remove=byId('removeShiftPhotoBtn');if(remove){remove.classList.toggle('hidden',!url&&!pendingShiftPhoto);remove.textContent=pendingShiftPhoto?'Cancel picture':'Remove picture'}
}
async function chooseShiftPhoto(file){openPhotoCropper(file,'shift')}
async function saveShiftPersonalisation(){
  if(!requireOnline())return;if(!rosterCapabilities().personalisationStudio){showShiftStudioMessage('Update Night Roster before changing shared shift styling.','error');return}
  if(sharedWritesBlocked()){showShiftStudioMessage('Update Night Roster before changing the shared shift identity.','error');return}
  var button=byId('saveShiftPersonalisationBtn'),name=String(byId('shiftStudioName')&&byId('shiftStudioName').value||'').trim().replace(/\s+/g,' '),tagline=String(byId('shiftStudioTagline')&&byId('shiftStudioTagline').value||'').trim().replace(/\s+/g,' '),accent=normaliseAccentKey(byId('shiftStudioAccentKey')&&byId('shiftStudioAccentKey').value),symbol=String(byId('shiftStudioSymbol')&&byId('shiftStudioSymbol').value||'spark'),row=nightTeamIdentityFor(cur().date),avatarPath=row&&row.avatar_path||null;
  if(!name||name.length>28){showShiftStudioMessage('Choose a shift name up to 28 characters.','error');return}if(tagline.length>56){showShiftStudioMessage('Keep the tagline to 56 characters or fewer.','error');return}
  if(['spark','moon','cross','diamond','dot','star'].indexOf(symbol)<0)symbol='spark';
  if(button){button.disabled=true;button.textContent='Saving…'}showShiftStudioMessage('Saving for everyone…','');
  try{
    if(pendingShiftPhoto){avatarPath='shift/avatar.jpg';var uploaded=await supa.storage.from('shift-identity').upload(avatarPath,pendingShiftPhoto,{contentType:'image/jpeg',upsert:true,cacheControl:'3600'});if(uploaded.error)throw uploaded.error}
    var result=await supa.rpc('set_shift_identity_v53',{p_nickname:name,p_tagline:tagline,p_accent_key:accent,p_symbol:symbol,p_avatar_path:avatarPath,p_client_version:APP_VERSION});
    if(result.error)throw result.error;
    pendingShiftPhoto=null;if(pendingShiftPhotoUrl)URL.revokeObjectURL(pendingShiftPhotoUrl);pendingShiftPhotoUrl='';
    await loadSharedData({background:true});await refreshShiftAvatar();renderNightTeamIdentityContext(cur().date);if(window.chatRefreshCurrentContext)window.chatRefreshCurrentContext();
    updateShiftStudioPhotoPreview(shiftAvatarUrl,nightTeamIdentityFor(cur().date));showShiftStudioMessage('Shared shift identity saved.','success');if(button)button.classList.add('hidden');toast('Shift identity updated for everyone')
  }catch(error){recordAppDiagnostic('team-identity','personalise',error&&error.code||'failed');showShiftStudioMessage('The shared shift identity could not be saved. Try again.','error')}
  finally{if(button){button.disabled=false;button.textContent='Save for everyone'}}
}
async function removeShiftPhoto(){
  var row=nightTeamIdentityFor(cur().date);
  if(pendingShiftPhoto){pendingShiftPhoto=null;if(pendingShiftPhotoUrl)URL.revokeObjectURL(pendingShiftPhotoUrl);pendingShiftPhotoUrl='';updateShiftStudioPhotoPreview(shiftAvatarUrl,row);showShiftStudioMessage('Picture change cancelled.');return}
  if(!row||!row.avatar_path)return;if(!confirm('Remove the shared shift picture for everyone?'))return;
  if(sharedWritesBlocked()||!requireOnline())return;
  try{
    var removed=await supa.storage.from('shift-identity').remove([row.avatar_path]);if(removed.error)throw removed.error;
    var result=await supa.rpc('set_shift_identity_v53',{p_nickname:row.nickname,p_tagline:row.tagline||'',p_accent_key:normaliseAccentKey(row.accent_key),p_symbol:row.symbol||'spark',p_avatar_path:null,p_client_version:APP_VERSION});if(result.error)throw result.error;
    await loadSharedData({background:true});shiftAvatarUrl='';renderNightTeamIdentityContext(cur().date);updateShiftStudioPhotoPreview('',nightTeamIdentityFor(cur().date));showShiftStudioMessage('Shared shift picture removed.','success');toast('Shift picture removed')
  }catch(error){showShiftStudioMessage('The shared shift picture could not be removed.','error')}
}

var rosterReturnDate='';
function prepareChangesView(){
  if(changesViewPrepared)return;
  var required=['today','changes','breaks','roster','changesStaffingPane','changesAllocationPane','changesConfirmPane','assignmentSheet','closeAssignmentSheet','personalNightCard','nightStatusRow'];
  if(required.some(function(id){return !byId(id)}))return;
  document.body.setAttribute('data-view','today');
  ['datePick','changesDatePick','breakDatePick'].forEach(enhanceDatePicker);
  byId('viewRosterBtn').onclick=function(){show('roster')};
  byId('closeRosterBtn').onclick=function(){show('today')};
  var returnButton=byId('returnToRosterBtn');
  if(returnButton)returnButton.onclick=function(){
    var date=rosterReturnDate;show('roster');
    requestAnimationFrame(function(){
      if(document.body.getAttribute('data-view')!=='roster')return;
      var summary=document.querySelector('[data-roster-date="'+date+'"] > summary');
      if(summary){summary.focus({preventScroll:true});summary.scrollIntoView({block:'nearest'})}
      else byId('closeRosterBtn').focus();
    });
  };
  window.addEventListener('roster:clear-overview',function(){rosterReturnDate='';fullRosterSnapshot=null;if(returnButton)returnButton.classList.add('hidden')});
  byId('smartNightBtn').onclick=goToAutomaticNight;
  byId('changesSmartNightBtn').onclick=goToAutomaticNight;
  byId('closeNamePickerBtn').onclick=function(){byId('personalNamePicker').classList.add('hidden')};
  byId('continueToAllocationBtn').onclick=function(){setChangesStep(byId('changesConfirmPane').classList.contains('readyToConfirm')?'confirm':'allocation',true)};
  byId('saveCoverAllocationsBtn').onclick=saveFinalAllocationsV2510;
  byId('closeAssignmentSheet').onclick=function(){byId('assignmentSheet').close()};
  byId('assignmentReturnNight').onclick=function(){
    if(selectPublishedDraftNight(byId('assignmentSheet').dataset.rosterNight))setChangesStep('allocation',true);
  };
  byId('reviewLatestCoverBtn').onclick=function(){
    if(allocationSaveInFlight||!assignmentSheetAllows(cur().date))return;
    clearCoverDraft(cur().date);render();setChangesStep('allocation',true);
  };
  window.addEventListener('roster:clear-staffing',function(){
    coverDraftBasis={};allocationDrafts={};labourOrderDrafts={};seventhDecisionDrafts={};nightRoleOverrideDrafts={};
    var sheet=byId('assignmentSheet');if(sheet&&sheet.open)sheet.close();
  });
  byId('assignmentSheet').onclose=function(){if(document.body.getAttribute('data-view')==='changes')byId('continueToAllocationBtn').focus({preventScroll:true})};
  window.addEventListener('roster:viewchange',function(event){var sheet=byId('assignmentSheet');if(sheet&&sheet.open&&event.detail.view!=='changes')sheet.close()});
  byId('changesInfoBtn').onclick=function(){openScreenInfo('changes')};
  byId('breaksInfoBtn').onclick=function(){openScreenInfo('breaks')};
  window.addEventListener('roster:changes-step-request',function(event){var step=event&&event.detail&&event.detail.step;if(['staffing','allocation','confirm'].indexOf(step)>=0)setChangesStep(step,true)});
  changesViewPrepared=true;renderDiagnostics();
}
function openScreenInfo(kind){
  var dialog=byId('screenInfoSheet'),title=byId('screenInfoTitle'),intro=byId('screenInfoIntro'),content=byId('screenInfoContent');if(!dialog||!title||!intro||!content)return;
  var items=kind==='breaks'?[['What you see','The break plan always follows the selected night and its latest shared staffing.'],['What happens automatically','Changes to absences, overtime or roles update Night and Breaks together.'],['When the plan is provisional','Breaks cannot be finalised until every required staffing decision is complete.']]:[['Record staffing','Use Add absence or Add overtime for the selected night.'],['Allocation is usually automatic','A standard five-person night has one full-night Pager. At six, Pager works First Part and Reliever works Second Part in Labour Ward.'],['Confirm only changes','A final review is needed only after a staffing change or an agreed night-only role change.']];
  title.textContent=kind==='breaks'?'About Breaks':'About Staffing changes';intro.textContent=kind==='breaks'?'A live view of the selected night’s breaks.':'Record people, resolve any missing role and review the updated plan.';if(typeof window.renderReactScreenInfo==='function')window.renderReactScreenInfo(items);else content.innerHTML=items.map(function(item){return'<section class="infoSheetItem"><h3>'+esc(item[0])+'</h3><p>'+esc(item[1])+'</p></section>'}).join('');if(!dialog.open)dialog.showModal();if(typeof window.CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:screeninfo',{detail:{items:items}}));
}

function syncDateInputs(date){
  ['datePick','changesDatePick','breakDatePick'].forEach(function(id){var el=byId(id);if(!el)return;el.min=R[0].date;el.max=R[R.length-1].date;el.value=date;updatePrettyDate(el)});
  var compactDateLabel=new Date(date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});Array.prototype.forEach.call(document.querySelectorAll('#today .rosterDateControl,#changes .rosterDateControl,#breaks .rosterDateControl'),function(control){control.setAttribute('data-date-label',compactDateLabel)});
  ['prevNightBtn','changesPrevNightBtn','breakPrevNightBtn'].forEach(function(id){var el=byId(id);if(el)el.disabled=idx<=0});
  ['nextNightBtn','changesNextNightBtn','breakNextNightBtn'].forEach(function(id){var el=byId(id);if(el)el.disabled=idx>=R.length-1});
}

function maltaDateParts(value){
  if(window.AnaestheticDomain&&window.AnaestheticDomain.maltaParts)return window.AnaestheticDomain.maltaParts(value==null?appNow():value);
  var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Malta',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(value||new Date()),out={};
  parts.forEach(function(part){if(part.type!=='literal')out[part.type]=Number(part.value)});return out;
}

function operationalRosterDate(value){
  if(window.AnaestheticDomain&&window.AnaestheticDomain.operationalRosterDate)return window.AnaestheticDomain.operationalRosterDate(value==null?appNow():value);
  var p=maltaDateParts(value),date=[p.year,String(p.month).padStart(2,'0'),String(p.day).padStart(2,'0')].join('-');
  return p.hour<7?addDays(date,-1):date;
}

function resolveNightContext(value,selectedDate){
  var now=value==null?appNow():value,automatic=window.AnaestheticDomain&&window.AnaestheticDomain.resolveAutomaticNight?window.AnaestheticDomain.resolveAutomaticNight(R,now):null;
  if(!automatic){var p=maltaDateParts(now),target=operationalRosterDate(now),autoIndex=R.findIndex(function(r){return r.date>=target});if(autoIndex<0)autoIndex=Math.max(0,R.length-1);automatic={index:autoIndex,date:R[autoIndex]&&R[autoIndex].date||null,isCurrent:!!(R[autoIndex]&&R[autoIndex].date===target&&(p.hour<7||p.hour>=19)),calendarDate:[p.year,String(p.month).padStart(2,'0'),String(p.day).padStart(2,'0')].join('-'),operationalDate:target,hour:p.hour,minute:p.minute,phase:'next'}}
  var selected=selectedDate||(R[idx]&&R[idx].date)||automatic.date,timing=selected?nightDutyTiming(selected):null,nowValue=now instanceof Date?now.getTime():Number(new Date(now).getTime()),selectedIsAutomatic=selected===automatic.date,phase='selected';
  if(selectedIsAutomatic&&automatic.isCurrent&&timing){phase=nowValue<timing.startUtc?'evening':nowValue<timing.handoverUtc?'first':nowValue<timing.endUtc?'second':'complete'}else if(selectedIsAutomatic)phase='next';
  return{index:automatic.index,automaticDate:automatic.date,selectedDate:selected,isCurrent:automatic.isCurrent,selectedIsAutomatic:selectedIsAutomatic,calendarDate:automatic.calendarDate,operationalDate:automatic.operationalDate,phase:phase,timing:timing,nowMs:nowValue,selectionMode:nightSelectionMode};
}

function startingIndex(value){return R.length?resolveNightContext(value).index:0}

function automaticNightState(value){
  var context=resolveNightContext(value),selected=idx===context.index&&nightSelectionMode==='automatic';
  return{index:context.index,isCurrent:context.isCurrent,selected:selected,label:selected?(context.isCurrent?'Current night selected':'Next night selected'):(context.isCurrent?'Return to current night':'Return to next roster night')};
}

function selectedNightCopy(date,value){
  var context=resolveNightContext(value,date),automatic=context.automaticDate;
  if(context.isCurrent&&date===automatic)return{label:'Current night',assignment:'Current night’s assignment',changed:'Changed this night'};
  if(date===automatic&&!context.isCurrent)return{label:'Next night',assignment:'Next night’s assignment',changed:'Changed for next night'};
  if(date===context.calendarDate)return{label:'Tonight',assignment:'Tonight’s assignment',changed:'Changed tonight'};
  return{label:'Selected night',assignment:'Selected night’s assignment',changed:'Changed for this night'};
}

function savedNightReviewLabel(base,plan,r){
  if(plan.count<5||plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.unresolved.length)return 'Staffing decisions pending';
  if(plan.count===7&&r.sharedPagerThree){var pager=pagerTombolaModel(base,plan,r);if(!pager||!pager.saved)return 'Pager times to assign'}
  if(usesAgreedPagerOrder(base.date,plan.count)&&!labourOrderFor(r,true))return 'Pager parts to agree';
  if(workflowNeedsConfirmation(base,0))return 'Plan to confirm';
  return '';
}

function quickReviewRoute(base,plan,r,review){
  if(nightRoleOverrideDrafts[base.date])return {target:'allocation',title:'Review unsaved assignments'};
  if(plan.count<4)return {target:'staffing',title:'Review staffing'};
  if(review==='Pager times to assign'&&pagerTombolaModel(base,plan,r))return {target:'pager',title:'Set Pager times'};
  if(review==='Plan to confirm')return {target:'confirm',title:'Review and confirm plan'};
  if(review==='Pager parts to agree')return {target:'allocation',title:'Agree Pager parts'};
  if(review||plan.count===4)return {target:'allocation',title:'Review assignments'};
  return {target:'allocation',title:'View assignments'};
}
function quickActionsModel(){
  var base=cur(),plan=staffingPlan(base),r=applyChanges(base),tasks=workflowTaskDetails(base,plan),copy=selectedNightCopy(base.date),count=Number(plan.count||0),blocked=sharedWritesBlocked(),offline=!navigator.onLine||forcedOfflineSession,canEdit=!blocked&&!offline;
  var review=savedNightReviewLabel(base,plan,r),route=quickReviewRoute(base,plan,r,review),planLabel=count<5?'Cover required before the plan can be finalised':review||(count===baseEstablishmentSize(base)?'Standard plan ready':'Plan ready');
  return{contextLabel:copy.label,dateLabel:fmt(base.date),staffingLabel:count+' nurse'+(count===1?'':'s'),planLabel:planLabel,reviewTitle:route.title,attentionCount:tasks.length||Number(!!review||!!nightRoleOverrideDrafts[base.date]),canEdit:canEdit,editReason:offline?'Reconnect to edit the shared roster.':blocked?sharedWriteNotice():''};
}
function renderQuickActionsFallback(model){
  var context=byId('quickActionsFallbackContext'),staffing=byId('quickActionsFallbackStaffing');if(context)context.textContent=model.contextLabel+' · '+model.dateLabel;if(staffing)staffing.textContent=model.staffingLabel+' · '+model.planLabel;
  ['quickAbsenceFallback','quickOvertimeFallback'].forEach(function(id){var button=byId(id);if(button){button.disabled=!model.canEdit;button.setAttribute('aria-disabled',model.canEdit?'false':'true')}});
  var review=byId('quickReviewFallback');if(review)review.textContent=model.reviewTitle;
  var attention=byId('quickActionAttention');if(attention)attention.classList.toggle('hidden',!model.attentionCount);
}
var quickActionDate='',cancelQuickStaffing=null;
function showQuickActions(){
  var dialog=byId('quickActionsSheet');if(!dialog||document.body.classList.contains('authPending'))return;quickActionDate=cur().date;var model=quickActionsModel();renderQuickActionsFallback(model);
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:quick-actions',{detail:model}));
  if(dialog.showModal&&!dialog.open)dialog.showModal();
}
function openQuickStaffing(action,date){
  var owner=currentUser,observer,timeout;
  function stop(){if(observer)observer.disconnect();clearTimeout(timeout);window.removeEventListener('roster:viewchange',stop);cancelQuickStaffing=null}
  function open(){
    if(cur().date!==date||currentUser!==owner||document.body.getAttribute('data-view')!=='changes'||document.body.classList.contains('authPending')){stop();return}
    var button=document.querySelector('[data-staffing-open="'+action+'"]');
    if(button){stop();if(!button.disabled)button.click()}
  }
  cancelQuickStaffing=stop;
  observer=new MutationObserver(open);observer.observe(byId('changesStaffingPane'),{childList:true,subtree:true});
  window.addEventListener('roster:viewchange',stop);
  timeout=setTimeout(function(){stop();toast('Open the staffing form from Changes.')},10000);
  open();
}
function performQuickAction(action){
  var dialog=byId('quickActionsSheet'),base=cur();
  if(cancelQuickStaffing)cancelQuickStaffing();
  if(dialog&&dialog.open){if(quickActionDate!==base.date){showQuickActions();toast('The selected night changed. Check the date and choose again.');return}dialog.close()}
  if(action==='breaks'){show('breaks');return}
  if(action==='review'){
    var plan=staffingPlan(base),r=applyChanges(base),route=quickReviewRoute(base,plan,r,savedNightReviewLabel(base,plan,r));
    if(route.target==='pager'){openPagerDrawForNight(base.date);return}
    show('changes');setChangesStep(route.target,true);return;
  }
  if(action==='absence'||action==='overtime'){
    if(!requireOnline())return;
    show('changes');openQuickStaffing(action,base.date);return;
  }
  if(action==='private-chat'){
    show('chat');if(typeof window.openChatView==='function')window.openChatView();
    window.setTimeout(function(){var button=byId('chatNewPrivateBtn');if(button)button.click()},120);return;
  }
  if(action==='night-plan'){showNightPlanSummary();return}
  if(action==='share'){showShareApp();return}
}
window.showQuickActions=showQuickActions;
window.performQuickAction=performQuickAction;

var THREE_WAY_PAGER_KEYS=['pager','reliever','seventh'];

function threeWayPagerNames(r){
  return THREE_WAY_PAGER_KEYS.map(function(key){
    return (r.pendingAllocations||[]).indexOf(key)>=0?'Unassigned':r[key];
  });
}

var THREE_WAY_PAGER_GUIDANCE='Coordinate breaks with Pager cover';

function threeWayPagerPeriods(date){
  var timing=nightDutyTiming(date),start=maltaLocalTimestamp(date,23,30),turnLength=(timing.endUtc-start)/3;
  function label(timestamp){
    var clock=maltaTimePartsAt(timestamp),time=String(clock.hour).padStart(2,'0')+':'+String(clock.minute).padStart(2,'0');
    if(timing.direction==='back'){
      var repeated=(timing.startOffset-timing.endOffset)*60000,elapsed=timestamp-timing.transitionUtc;
      if(elapsed>=-repeated&&elapsed<repeated)time+=elapsed<0?' (before clock change)':' (after clock change)';
    }
    return time;
  }
  var bounds=[start,start+turnLength,start+2*turnLength,timing.endUtc].map(label);
  return THREE_WAY_PAGER_KEYS.map(function(_,index){return bounds[index]+'–'+bounds[index+1]});
}

function threeWayPagerLines(r){
  var periods=threeWayPagerPeriods(r.date);
  return threeWayPagerNames(r).map(function(name,index){return professionalName(name)+' · '+periods[index]});
}

var PAGER_TOMBOLA_REASON='Pager tombola draw';
var PAGER_MANUAL_REASON='Agreed Pager turns';

function pagerTombolaModel(base,plan,r){
  if(!nightRoleOverrideAvailable||plan.count!==7||!r.sharedPagerThree||!plan.complete)return null;
  var assignments={mode:'7'};
  SEVEN_NIGHT_ROLE_KEYS.forEach(function(key){assignments[key]=r[key]});
  if(!validRoleAssignmentsForNight(base,assignments))return null;
  var stored=nightRoleOverrides[base.date];
  return {
    date:base.date,
    names:threeWayPagerNames(r),
    labels:threeWayPagerNames(r).map(professionalName),
    periods:threeWayPagerPeriods(base.date),
    saved:!!(stored&&(stored.reason===PAGER_TOMBOLA_REASON||stored.reason===PAGER_MANUAL_REASON)&&stored.assignments&&stored.assignments.mode==='7'&&SEVEN_NIGHT_ROLE_KEYS.every(function(key){return sameNurse(stored.assignments[key],assignments[key])})),
    canDraw:!!(navigator.onLine&&!forcedOfflineSession&&!sharedWritesBlocked())
  };
}

var pagerDrawInFlight={};
async function savePagerTurns(date,expected,manualOrder){
  var base=cur();
  if(!base||base.date!==date||!requireOnline())return{error:'Open the current roster and try again.'};
  if(pagerDrawInFlight[date])return{error:'Pager times are already being saved.'};
  var plan=staffingPlan(base),effectivePlan=applyChanges(base),model=pagerTombolaModel(base,plan,effectivePlan);
  if(!model||!model.canDraw)return{error:'Save the seven-nurse team and connect to set Pager times.'};
  var changed='Pager assignments changed. Close this sheet and review the roster.';
  if(model.saved!==expected.saved||model.names.some(function(name,index){return name!==expected.names[index]}))return{error:changed};
  if(manualOrder&&!sameNightNameSet(model.names,manualOrder))return{error:'Choose each of the three Pager nurses once.'};

  var reason=manualOrder?PAGER_MANUAL_REASON:PAGER_TOMBOLA_REASON;
  var order=manualOrder?manualOrder.map(function(name){
    return model.names.find(function(eligible){return sameNurse(name,eligible)});
  }):window.AnaestheticDomain.shufflePagerTeam(model.names,model.saved);
  var assignments={mode:'7'};
  SEVEN_NIGHT_ROLE_KEYS.forEach(function(key){assignments[key]=effectivePlan[key]});
  THREE_WAY_PAGER_KEYS.forEach(function(key,index){assignments[key]=order[index]});
  pagerDrawInFlight[date]=true;
  function storedOrder(){
    var entry=nightRoleOverrides[date];
    return !!(entry&&entry.reason===reason&&entry.assignments&&entry.assignments.mode==='7'&&SEVEN_NIGHT_ROLE_KEYS.every(function(key){return sameNurse(entry.assignments[key],assignments[key])}));
  }
  try{
    // An uncertain retry may only reuse the operation ID for the same payload.
    var mutationKey='roles:pager-draw:'+date+':'+JSON.stringify([reason,assignments]);
    var result=await runRosterMutation(mutationKey,function(operationId,revision){
      return supa.rpc('apply_night_role_override_v57',{
        p_operation_id:operationId,p_expected_sync_revision:revision,p_client_version:APP_VERSION,p_roster_date:date,
        p_action:'save',p_assignments:assignments,p_override_reason:reason,p_history_reason:reason
      });
    },storedOrder,true);
    if(result&&result.error){
      if(rosterErrorCode(result.error)==='ROSTER_REVISION_CONFLICT')return{error:conflictNotice(result)};
      return{error:'The roster could not confirm the Pager times. Try again.'};
    }
    if(!await loadSharedData({background:true})||forcedOfflineSession)return{error:'Refresh the roster to check whether the Pager times were saved.'};
    var refreshedBase=baseForDate(date),refreshed=pagerTombolaModel(refreshedBase,staffingPlan(refreshedBase),applyChanges(refreshedBase));
    if(!refreshed||!refreshed.saved||!storedOrder())return{error:changed};
    delete nightRoleOverrideDrafts[date];render();notifyRosterUpdate('roles',date);
    return{order:refreshed.names};
  }catch(error){
    return{error:'Refresh the roster to check whether the Pager times were saved.'};
  }finally{
    delete pagerDrawInFlight[date];
  }
}
window.savePagerTurns=savePagerTurns;

function selectedNightSummary(date,includeBreaks){
  var model=buildNightPlan(baseForDate(date),true),r=model.effective,t=model.timing;
  var draw=model.staffing.count===7&&r.sharedPagerThree?pagerTombolaModel(model.base,model.staffing,r):null;
  var drawPending=model.staffing.count===7&&r.sharedPagerThree&&!(draw&&draw.saved);
  var pending=model.provisional||model.labourPending||drawPending,review=workflowNeedsConfirmation(model.base,model.tasks.length);
  function name(n){return n?professionalName(n):'Unassigned'}
  function role(key){return (r.pendingAllocations||[]).indexOf(key)>=0?'Unassigned':name(r[key])}
  var lines=['Anaesthetic Night Roster',fmt(date),'','Staff on duty: '+model.staffing.count,'Absent: '+(changesFor(date).map(function(c){return name(c.absent_name)}).join(', ')||'None'),'Overtime: '+(overtimeFor(date).map(function(o){return name(o.nurse_name)}).join(', ')||'None')];
  ['first','second'].forEach(function(part){lines.push('',(part==='first'?'First Part':'Second Part')+' ('+(part==='first'?t.firstPeriodDisplay:t.secondPeriod)+')','• '+role(part+'1'),'• '+role(part+'2'))});
  lines.push('','Labour Ward / Pager');
  if(model.staffing.count===4)lines.push((window.sharedPagerSummary&&window.sharedPagerSummary(date))||'Shared Pager order unavailable.');
  else if(r.mode==='5')lines.push('• '+role('fullLW')+' (00:00–07:00)');
  else if(drawPending){
    lines.push('• '+threeWayPagerNames(r).map(name).join(' / '),'Pager times awaiting assignment');
  }
  else if(r.sharedPagerThree)lines=lines.concat(threeWayPagerLines(r));
  else if(model.labourOrder){lines.push('• First Part ('+t.firstPeriodDisplay+'): '+name(model.labourOrder.first_part_name),'• Second Part ('+t.secondPeriod+'): '+name(model.labourOrder.second_part_name))}
  else if(usesAgreedPagerOrder(date,model.staffing.count))lines.push('• '+role('pager')+' / '+role('reliever'),'Parts to agree');
  else lines.push('Pager: '+role('pager'),'Reliever: '+role('reliever'));
  if(!r.sharedPagerThree&&r.mode==='7'&&r.seventh)lines.push('','Seventh nurse: '+role('seventh'));
  var extras=additionalNurses(model.staffing);if(extras.length)lines.push('','Additional staff: '+extras.map(function(o){return name(o.nurse_name)}).join(', '));
  if(includeBreaks&&!pending){var b=breakData(r,model);lines.push('','First break: '+b.first.map(professionalName).join(', '),'Second break: '+b.second.map(professionalName).join(', '))}
  lines.push('',pending?'PROVISIONAL · '+model.staffing.count+' present · Staffing or allocation decisions outstanding':review?'Changes awaiting review':'All required allocations complete');
  if(pending)lines.push('Breaks and handovers require clinical coordination.');
  return lines.join('\n');
}

function dismissNightPlanSummary(){
  var dialog=byId('nightPlanSummaryDialog');
  if(!dialog||!dialog.open)return;
  dialog.close();
  dialog.remove();
}

function showNightPlanSummary(){
  if(!currentUser||!currentUserProfile||accessLossInFlight||document.body.classList.contains('authPending')||byId('nightPlanSummaryDialog'))return;
  var date=cur().date,session=currentUser,attempt=startupAttempt,preview='',ready=false,previewRevision=0;
  var dialog=byId('nightPlanSummaryTemplate').content.firstElementChild.cloneNode(true);
  var pre=dialog.querySelector('pre'),status=dialog.querySelector('[data-status]'),breaks=dialog.querySelector('[data-breaks]'),copy=dialog.querySelector('[data-copy]'),email=dialog.querySelector('[data-email]'),refresh=dialog.querySelector('[data-refresh]');
  var nightDate=dialog.querySelector('[data-night-date]');nightDate.dateTime=date;nightDate.textContent=fmt(date);
  function enable(v){ready=v;copy.disabled=!v;copy.removeAttribute('aria-disabled');email.disabled=!v;breaks.disabled=!v}
  function clearPreview(){previewRevision++;enable(false);preview='';pre.textContent='';pre.hidden=true}
  function renderPreview(){previewRevision++;copy.removeAttribute('aria-disabled');preview=selectedNightSummary(date,breaks.checked);pre.textContent=preview;pre.hidden=false}
  function active(){return dialog.open&&dialog.isConnected}
  function authorised(){return currentUser===session&&startupAttempt===attempt&&currentUserProfile&&currentUserProfile.active!==false&&!accessLossInFlight&&!document.body.classList.contains('authPending')&&navigator.onLine&&!forcedOfflineSession&&sharedSyncState==='live'}
  function nightExists(){return R.some(function(night){return night.date===date})}
  function canSend(){
    if(!active()||!ready||!authorised()||!nightExists()){clearPreview();status.textContent='Refresh the live roster before sharing.';return false}
    if(selectedNightSummary(date,breaks.checked)!==preview){renderPreview();status.textContent='Roster changed. Review the updated message before sharing.';return false}
    return true;
  }
  async function reload(){
    clearPreview();refresh.disabled=true;status.textContent='Refreshing live roster…';
    try{
      var ok=navigator.onLine&&await loadSharedData({background:true});
      if(!active())return;
      if(!ok||!authorised())throw new Error('Roster unavailable');
      if(!nightExists()){status.textContent='This night is no longer available. Close the preview and select another night.';return}
      if(staffingPlan(baseForDate(date)).count===4){
        var pagerReady=window.refreshSharedPagerForSummary&&await window.refreshSharedPagerForSummary(date);
        if(!active())return;
        if(!pagerReady||!authorised()||!nightExists())throw new Error('Pager order unavailable');
      }
      renderPreview();enable(true);status.textContent='Live roster refreshed. Review before sharing.';
    }catch(error){if(active())status.textContent='Could not refresh the live roster. Reconnect and try again.'}
    finally{refresh.disabled=false}
  }
  dialog.querySelector('[data-close]').onclick=dismissNightPlanSummary;
  dialog.onclose=function(){clearPreview();dialog.remove()};
  breaks.onchange=function(){if(ready&&authorised()){renderPreview();status.textContent='Preview updated. Review before sharing.'}};
  refresh.onclick=reload;
  copy.onclick=async function(){
    if(copy.getAttribute('aria-disabled')==='true'||!canSend())return;
    var revision=previewRevision,message;
    copy.setAttribute('aria-disabled','true');status.textContent='Copying the preview…';
    try{await navigator.clipboard.writeText(preview);message='Copied. Open Messenger and paste into your conversation.'}
    catch(error){message='Copy unavailable. Select and copy the message above.'}
    if(!active()||!ready||revision!==previewRevision||currentUser!==session||startupAttempt!==attempt)return;
    copy.removeAttribute('aria-disabled');status.textContent=message;
  };
  email.onclick=function(){if(!canSend())return;previewRevision++;copy.removeAttribute('aria-disabled');location.href='mailto:?subject='+encodeURIComponent('Night Roster · '+fmt(date))+'&body='+encodeURIComponent(preview);status.textContent='Review recipients in your email app before sending.'};
  document.body.appendChild(dialog);dialog.showModal();reload();
}

function updateSmartNightButtons(){
  var state=automaticNightState();
  ['smartNightBtn','changesSmartNightBtn'].forEach(function(id){
    var button=byId(id);if(!button)return;var label=button.querySelector('span');if(label)label.textContent=state.label;else button.textContent=state.label;
    button.disabled=state.selected;button.classList.toggle('hidden',state.selected);button.setAttribute('aria-label',state.label);
  });
  var shortcut=byId('smartNightBtn'),row=shortcut&&shortcut.closest('.rosterShortcutRow');if(row)row.classList.toggle('singleShortcut',state.selected);
}

function goToAutomaticNight(){
  nightSelectionMode='automatic';var context=resolveNightContext();if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state)window.AnaestheticRuntime.state.night.set(context.isCurrent?'automatic-current':'automatic-next');idx=context.index;automaticSelectedDate=R[idx].date;appStorage.setItem('anaes_selected_date',R[idx].date);render();toast(context.isCurrent?'Current working night opened':'Next available roster night opened');
}

function refreshAutomaticNightOnReturn(){
  if(document.visibilityState!=='visible'||!initialNightChosen||nightSelectionMode!=='automatic'||!R.length)return;
  var context=resolveNightContext(),nextDate=R[context.index].date;if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state)window.AnaestheticRuntime.state.night.set(context.isCurrent?'automatic-current':'automatic-next');
  if(nextDate!==automaticSelectedDate){idx=context.index;automaticSelectedDate=nextDate;appStorage.setItem('anaes_selected_date',nextDate);render();toast(context.isCurrent?'Roster moved to the current night':'Roster moved to the next available night')}
}

var shadowPlanSignatures={};
function shadowNightPlanCheck(plan){
  if(!window.AnaestheticRuntime||!plan||!plan.base)return true;
  var signature=plan.date+':'+String(lastObservedSyncRevision==null?'none':lastObservedSyncRevision);
  if(shadowPlanSignatures[signature])return true;
  shadowPlanSignatures[signature]=true;
  var legacyEffective=applyChanges(plan.base),legacyStaffing=staffingPlan(plan.base);
  var canonicalAssignments=(plan.staffing&&plan.staffing.validAssignments||[]).map(function(item){return[String(item.id),item.allocation_key||'']}).sort();
  var legacyAssignments=(legacyStaffing&&legacyStaffing.validAssignments||[]).map(function(item){return[String(item.id),item.allocation_key||'']}).sort();
  var left={effective:plan.effective,count:plan.staffing&&plan.staffing.count,unresolved:plan.staffing&&plan.staffing.unresolved,assignments:canonicalAssignments};
  var right={effective:legacyEffective,count:legacyStaffing&&legacyStaffing.count,unresolved:legacyStaffing&&legacyStaffing.unresolved,assignments:legacyAssignments};
  return window.AnaestheticRuntime.shadowCompare('night-plan',left,right)
}

function selectPublishedDraftNight(date){
  var next=R.findIndex(function(night){return night.date===date});
  if(!currentUserProfile||next<0)return false;
  nightSelectionMode='manual';idx=next;render();return true;
}

function assignmentSheetAllows(date){
  var sheet=byId('assignmentSheet');
  return !sheet||!sheet.open||!sheet.dataset||!sheet.dataset.rosterNight||sheet.dataset.rosterNight===date;
}

function syncAssignmentSheetNight(date){
  var sheet=byId('assignmentSheet'),label=byId('assignmentSheetDate');
  var original=sheet&&sheet.open&&sheet.dataset.rosterNight||date,changed=original!==date;
  if(label)label.textContent=new Date(original+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long'});
  var notice=byId('assignmentNightNotice'),content=byId('assignmentSheetContent'),message=byId('assignmentNightMessage'),back=byId('assignmentReturnNight');
  if(!notice||!content||!message||!back)return;
  var wasHidden=notice.classList.contains('hidden');
  notice.classList.toggle('hidden',!changed);content.classList.toggle('hidden',changed);
  if(!changed)return;
  var available=R.some(function(night){return night.date===original});
  message.textContent='The selected night changed to '+fmt(date)+'. '+(available?'Return to the original night or close Assignments.':'The original night is no longer published.');
  back.classList.toggle('hidden',!available);
  if(wasHidden)(available?back:byId('closeAssignmentSheet')).focus({preventScroll:true});
}

function setChangesStep(step,scroll){
  var sheet=byId('assignmentSheet');
  if(step!=='staffing'&&sheet&&!sheet.open){
    if(sheet.dataset)sheet.dataset.rosterNight=cur().date;
    sheet.showModal();
    syncAssignmentSheetNight(cur().date);
  }
  if(step==='staffing'&&sheet&&sheet.open)sheet.close();
  if(step!=='staffing'&&!assignmentSheetAllows(cur().date))return;
  if(!scroll)return;
  if(step==='confirm'){
    var editor=document.querySelector('#nightRoleOverrideStep .nightRoleEditor');
    if(!byId('changesConfirmPane').classList.contains('readyToConfirm')||nightRoleOverrideDrafts[cur().date])step='allocation';
    else if(editor)editor.open=false;
  }
  var target=byId(step==='allocation'?'changesAllocationPane':step==='confirm'?'changesConfirmPane':'changesStaffingPane');
  if(!target)return;
  if(target.scrollIntoView)target.scrollIntoView({block:'start'});
  if(target.focus)target.focus({preventScroll:true});
}

function workflowTaskCount(base,plan,r){
  return workflowTaskDetails(base,plan).length;
}


function localChangesDraftParts(base){
  base=base||cur();var date=base.date,parts=[],draft=allocationDrafts[date]||{};
  if(Object.keys(draft).some(function(key){return String(draft[key]||'').trim().length>0}))parts.push('allocation selections');
  if(labourOrderDrafts[date]&&!labourOrderDrafts[date].automatic)parts.push('Pager parts');
  if(seventhDecisionDrafts[date])parts.push('seventh-nurse choice');
  if(nightRoleOverrideDrafts[date])parts.push('night-only roles');
  if(window.sharedPagerDraftDates&&window.sharedPagerDraftDates().indexOf(date)>=0)parts.push('shared Pager order');
  if(cur().date===date){
    var absence=byId('absentName'),overtime=byId('overtimeName');
    if(editingAbsenceId||absence&&absence.value)parts.push('absence form');
    if(overtime&&normaliseNurseName(overtime.value))parts.push('overtime entry');
  }
  return parts;
}

function localChangesDraftSummary(base){
  var parts=localChangesDraftParts(base);
  if(!parts.length)return'';
  return parts.length===1?'Unsaved '+parts[0]:'Unsaved selections in '+parts.length+' places';
}

function allLocalChangesDraftParts(){
  if(!R.length)return[];var currentDate=cur().date,dates=[currentDate].concat(window.sharedPagerDraftDates?window.sharedPagerDraftDates():[]);
  [allocationDrafts,labourOrderDrafts,seventhDecisionDrafts,nightRoleOverrideDrafts].forEach(function(map){Object.keys(map||{}).forEach(function(date){if(dates.indexOf(date)<0)dates.push(date)})});
  var parts=[];dates.forEach(function(date){var base=R.find(function(item){return item.date===date});if(!base)return;localChangesDraftParts(base).forEach(function(part){parts.push({date:date,part:part})})});return parts;
}

function protectLocalChangesDraft(event){
  if(!currentUserProfile||!allLocalChangesDraftParts().length)return;
  event.preventDefault();event.returnValue='';
}

function fourNurseTheatreRoles(base){
  if(nightWorkingNames(base).length!==4)return null;
  var stored=nightRoleOverrides[base.date],a=stored&&stored.assignments;
  if(a&&a.mode==='4'&&validRoleAssignmentsForNight(base,a))return a;
  var raw=rawBaseForDate(base.date),working=nightWorkingNames(base);
  return FOUR_NIGHT_ROLE_KEYS.every(function(key){return working.some(function(name){return sameNurse(name,raw[key])})})?Object.assign({mode:'4'},raw):null;
}

function staffingCalculation(base,plan){
  var rostered=baseEstablishmentSize(base),absent=plan.absentKeys.length,overtime=plan.overtime.length;
  var replacements=plan.count-rostered+absent-overtime;
  if(!absent&&!overtime&&!replacements)return '';
  return rostered+' rostered'+(absent?' − '+absent+' absent':'')+(replacements?' + '+replacements+' replacement cover':'')+(overtime?' + '+overtime+' overtime':'')+' = '+plan.count+' working';
}

function canGroupPagerCover(plan){
  return plan.sharedPagerThree&&plan.count===7&&plan.availableKeys.some(isSharedPagerSlot)&&plan.overtime.length===plan.availableKeys.length;
}

function selectedCoverAssignments(base,plan){
  var assignments={},used=new Set(),missing=[],groupPager=canGroupPagerCover(plan);
  var valid=new Set(plan.overtime.map(function(entry){return String(entry.id)}));
  var keys=groupPager?plan.availableKeys.filter(function(key){return !isSharedPagerSlot(key)}).concat(plan.availableKeys.filter(isSharedPagerSlot)):plan.availableKeys;
  keys.forEach(function(key){
    var id=String(selectedAllocationId(base,key,plan)||'');
    if(!id||!valid.has(id)||used.has(id)){missing.push(key);return}
    used.add(id);assignments[key]=id;
  });
  if(groupPager&&missing.every(isSharedPagerSlot)){
    var remaining=Array.from(valid).filter(function(id){return !used.has(id)});
    if(remaining.length===missing.length){
      missing.forEach(function(key,index){assignments[key]=remaining[index]});
      missing=[];
    }
  }
  return{assignments:assignments,missing:missing};
}

/* Presentation of the exact selections used by the guarded allocation save. */
function sevenNurseAssignmentReview(base,plan){
  if(!plan.sharedPagerThree||plan.count!==7)return null;
  var selection=selectedCoverAssignments(base,plan),preview=applyChanges(base),timing=nightDutyTiming(base.date),working=nightWorkingNames(base);
  function displayName(name){return name&&working.some(function(active){return sameNurse(active,name)})?professionalName(name):''}
  if(!plan.complete)Object.keys(selection.assignments).forEach(function(key){var nurse=plan.overtime.find(function(item){return String(item.id)===String(selection.assignments[key])});if(nurse)preview[key]=nurse.nurse_name});
  var theatre=['first1','first2','second1','second2'].map(function(key){return{key:key,label:allocationLabel(key),name:displayName(preview[key]),period:key.indexOf('first')===0?timing.firstPeriodDisplay:timing.secondPeriod}});
  var pager=THREE_WAY_PAGER_KEYS.map(function(key){return displayName(preview[key])}).filter(Boolean);
  var tombola=pagerTombolaModel(base,plan,applyChanges(base));
  return{date:base.date,ready:!selection.missing.length&&!plan.requiresCoverageChoice&&!plan.requiresSeventhDecision,saved:plan.complete,drawSaved:!!(tombola&&tombola.saved),theatre:theatre,pager:pager,periods:threeWayPagerPeriods(base.date)};
}
function refreshSevenNurseAssignmentReview(base,plan){
  if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:allocation-review',{detail:{date:base.date,review:sevenNurseAssignmentReview(base,plan)}}));
}
function openPagerDrawForNight(date){
  if(cur().date!==date)return;
  var sheet=byId('assignmentSheet');if(sheet&&sheet.open)sheet.close();
  show('today');var attempts=0,owner=currentUser;
  function openWhenMounted(){
    if(cur().date!==date||currentUser!==owner||document.body.classList.contains('authPending')||document.body.getAttribute('data-view')!=='today')return;
    var launcher=document.querySelector('.pagerDrawLauncher[data-pager-draw-date="'+date+'"]');
    if(launcher){launcher.click();return}
    if(++attempts<20)window.setTimeout(openWhenMounted,100);else toast('Assignments saved. Open Pager times on Night to continue.');
  }
  openWhenMounted();
}

function workflowTaskDetails(base,plan){
  var tasks=[];
  if(plan.count===4)return fourNurseTheatreRoles(base)?[]:['Choose and save the four theatre positions'];
  if(plan.requiresCoverageChoice)tasks.push('Choose the theatre role the rostered Reliever will cover');
  if(plan.requiresSeventhDecision)tasks.push('Choose whether '+professionalName(plan.seventhNurse)+' moves from '+allocationLabel(plan.seventhVacatedKey)+' to Seventh nurse');
  selectedCoverAssignments(base,plan).missing.filter(function(key){return !canGroupPagerCover(plan)||!isSharedPagerSlot(key)}).forEach(function(key){tasks.push('Choose a nurse for '+(sixNurseAllocationCopy(key,plan,base.date)||{label:allocationLabel(key,plan.sharedPagerThree)}).label)});
  return tasks;
}

function planNeedsConfirmation(base,decisionTasks){
  if(decisionTasks)return true;var status=nightPlanStatuses[base.date];if(!status||!status.published_at)return true;
  var establishment=versionForDate(base.date),publishedAt=new Date(status.published_at).getTime(),latest=establishment.effective_from===rotationVersions[0].effective_from?0:(new Date(establishment.updated_at||0).getTime()||0);changesFor(base.date).concat(overtimeFor(base.date)).forEach(function(item){latest=Math.max(latest,new Date(item.updated_at||0).getTime()||0)});var storedOrder=labourOrders[base.date];if(storedOrder)latest=Math.max(latest,new Date(storedOrder.updated_at||0).getTime()||0);var roleOverride=nightRoleOverrides[base.date];if(roleOverride)latest=Math.max(latest,new Date(roleOverride.updated_at||0).getTime()||0);
  var draft=allocationDrafts[base.date]||{},plan=staffingPlan(base);if(Object.keys(draft).some(function(key){var saved=plan.validAssignments.find(function(item){return item.allocation_key===key});return(draft[key]||'')!==(saved?saved.id:'')}))return true;
  var labourDraft=labourOrderDrafts[base.date],preview=allocationPreview(base),savedLabour=labourOrderFor(preview);if(labourDraft&&(!savedLabour||labourDraft.first!==savedLabour.first_part_name||labourDraft.second!==savedLabour.second_part_name))return true;
  return latest>publishedAt;
}

function workflowHasManualPlan(base){
  var roleOverride=nightRoleOverrides[base.date];
  return changesFor(base.date).length>0||overtimeFor(base.date).length>0||!!(roleOverride&&validRoleAssignments(roleOverride.assignments));
}

function workflowNeedsConfirmation(base,decisionTasks){
  if(staffingPlan(base).count<5)return false;
  if(decisionTasks)return true;
  return workflowHasManualPlan(base)&&planNeedsConfirmation(base,0);
}

function updateChangesWorkflow(base,plan){
  if(!changesViewPrepared)return;
  var four=plan.count===4,taskDetails=workflowTaskDetails(base,plan),tasks=taskDetails.length;
  var pager=four&&window.sharedPagerStatus&&window.sharedPagerStatus(base.date),fourPending=four&&(!fourNurseTheatreRoles(base)||!pager||!pager.saved);
  var pagerForm=pagerOrderForm(base,plan),pagerRequired=usesAgreedPagerOrder(base.date,plan.count)&&(!pagerForm||pagerForm.needsSave);
  var needsShare=pagerRequired||workflowNeedsConfirmation(base,tasks),coverPending=plan.unresolved.length>0,canShare=needsShare&&!tasks&&!coverPending&&!pagerRequired;
  var sevenReview=sevenNurseAssignmentReview(base,plan),sevenNext=!!(sevenReview&&!sevenReview.drawSaved),draft=!!nightRoleOverrideDrafts[base.date];
  canShare=canShare&&!sevenNext&&!draft;
  byId('changesConfirmPane').classList.toggle('readyToConfirm',canShare);
  var published=nightPlanStatuses[base.date];
  var shared=!four&&!needsShare&&!!(published&&published.published_at&&workflowHasManualPlan(base));
  byId('changes').classList.toggle('fourNurseWorkflow',four);
  var calculation=byId('changesStaffingCalculation'),calculationText=staffingCalculation(base,plan);
  calculation.textContent=calculationText;calculation.hidden=!calculationText;
  byId('changesWorkflowExperience').hidden=false;
  byId('changesWorkflowState').textContent=nightRoleOverrideDrafts[base.date]?'Unsaved assignment changes':sevenNext?(sevenReview.saved?'Assignments saved · Pager times to set':sevenReview.ready?'Review the 7 assignments':'Choose theatre cover') :four?'Four nurses · provisional cover':plan.count<5?'Extra cover needed':tasks?tasks+' '+(tasks===1?'role':'roles')+' to assign':pagerRequired?'Agree Pager parts':coverPending?'Cover ready to save':canShare?'Review and confirm plan':'Current team · edit for this night';
  byId('continueToAllocationBtn').hidden=false;
  byId('nightRoleOverrideStep').hidden=!four&&!plan.complete;
  var badge=byId('changesTaskBadge'),badgeCount=tasks||(fourPending||canShare||coverPending||sevenNext?1:0);
  badge.textContent=badgeCount;badge.classList.toggle('hidden',!badgeCount);
  var quickAttention=byId('quickActionAttention');if(quickAttention)quickAttention.classList.add('hidden');
  var allocationSection=document.querySelector('#changes .allocationSection');
  if(allocationSection)allocationSection.hidden=four||!(plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.availableKeys.length||pagerForm||sevenReview);
  byId('coverAssignmentsHeading').textContent=sevenReview?'Tonight’s team':coverPending||tasks?'Choose cover':pagerForm?'Agree Pager parts':'Assignments';
  if(!allocationSaveInFlight)byId('saveCoverAllocationsBtn').textContent='Save assignments';
  byId('allocationSummary').hidden=four;
  var reason=byId('continueToConfirmReason');
  reason.classList.toggle('hidden',plan.count>=5);
  reason.textContent=four?'This four-person arrangement stays provisional.':plan.count<4?'Add overtime in Changes before assigning the theatre positions. This night remains provisional.':'';
  var card=document.querySelector('#changesConfirmPane .confirmationCard'),status=byId('confirmationStatus');
  if(card)card.hidden=!canShare;
  if(status){
    status.classList.toggle('hidden',!shared);
    status.classList.toggle('isShared',shared);
    status.textContent=shared?'Plan confirmed':'';
  }
  if(!canShare&&!allocationSaveInFlight&&!usesAgreedPagerOrder(base.date,plan.count))formMessage('allocationFormMessage','');
  renderConfirmationPreview(base,plan,0,canShare,'');
  renderPagerOrderForm(base,plan);refreshSevenNurseAssignmentReview(base,plan);
  updateConfirmationControls(canShare,tasks,coverPending&&plan.count>=5||pagerRequired&&!!pagerForm,pagerRequired&&(!pagerForm||!pagerForm.first),coverDraftStale(base));
}

function confirmationRow(label,value,detail){return'<div class="confirmationRow"><div><span>'+esc(label)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div><b>'+esc(value||'To decide')+'</b></div>'}

function confirmationChangeRow(label,before,after,detail){return'<div class="confirmationChangeRow"><div><span>'+esc(label)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</div><div class="confirmationChangeValues"><del>'+esc(before||'Not assigned')+'</del><i aria-hidden="true">→</i><ins>'+esc(after||'Not assigned')+'</ins></div></div>'}
function confirmationPlanItem(label,value,detail){return{label:label,value:value?professionalNames(value):'To decide',detail:detail||''}}
function confirmationChangeItem(label,before,after,detail){return{label:label,before:professionalNames(before)||'Not assigned',after:professionalNames(after)||'Not assigned',detail:detail||''}}

function labourAssignmentDetail(name,order,timing){
  if(!order)return'Labour Ward part pending';
  var first=order.first||order.first_part_name;
  var firstPart=sameNurse(first,name);
  var period=timing?(firstPart?timing.firstPeriodDisplay:timing.secondPeriod)+' · ':'';
  return period+(firstPart?'Labour Ward first part · Second break':'Labour Ward second part · First break');
}

function confirmationPlanRows(r,order){
  var timing=nightDutyTiming(r.date),rows=[confirmationPlanItem('First part theatre',r.first1+' + '+r.first2,'Second break'),confirmationPlanItem('Second part theatre',r.second1+' + '+r.second2,'First break')];
  if(r.mode==='5')rows.push(confirmationPlanItem('Full-night Labour Ward / Pager',r.fullLW,'00:00–07:00 · Break coordinated when clinical cover allows'));
  else if(r.sharedPagerThree)rows.push(confirmationPlanItem('Shared Labour Ward / Pager',threeWayPagerNames(r).join(' + '),'In order · '+threeWayPagerPeriods(r.date).join(' / ')));
  else if(r.mode==='6'&&usesAgreedPagerOrder(r.date,6)){
    var pagerNames=order?[order.first_part_name,order.second_part_name]:[r.pager,r.reliever];
    pagerNames.forEach(function(name){rows.push(confirmationPlanItem('Shared Pager',name,labourAssignmentDetail(name,order,timing)))});
  }
  else{rows.push(confirmationPlanItem('Pager',r.pager,labourAssignmentDetail(r.pager,order,timing)));rows.push(confirmationPlanItem('Reliever',r.reliever,labourAssignmentDetail(r.reliever,order,timing)))}
  if(r.mode==='7'&&!r.sharedPagerThree)rows.push(confirmationPlanItem('Seventh nurse',r.seventh,'Break coordinated as required'));
  return rows;
}

function confirmationChangedRows(base,r,order){
  var rostered=rawBaseForDate(base.date),labels={first1:'First Part theatre · position 1',first2:'First Part theatre · position 2',second1:'Second Part theatre · position 1',second2:'Second Part theatre · position 2',pager:'Pager',reliever:'Reliever',seventh:'Seventh nurse'},rows=[];
  ['first1','first2','second1','second2'].forEach(function(key){if(canonicalNurseName(rostered[key])!==canonicalNurseName(r[key]))rows.push(confirmationChangeItem(labels[key],rostered[key],r[key],allocationBreak(key)))});
  if(r.mode==='5'){var before=[rostered.pager,rostered.reliever].filter(Boolean).join(' + ');if(canonicalNurseName(rostered.pager)!==canonicalNurseName(r.fullLW)||canonicalNurseName(rostered.reliever)!==canonicalNurseName(r.fullLW))rows.push(confirmationChangeItem('Full-night Labour Ward / Pager',before,r.fullLW,'00:00–07:00'))}
  else if(r.sharedPagerThree)rows.push(confirmationChangeItem('Shared Labour Ward / Pager',[rostered.pager,rostered.reliever].filter(Boolean).join(' + '),threeWayPagerNames(r).join(' + '),'In order · '+threeWayPagerPeriods(r.date).join(' / ')));
  else ['pager','reliever'].forEach(function(key){if(canonicalNurseName(rostered[key])!==canonicalNurseName(r[key]))rows.push(confirmationChangeItem(r.mode==='6'&&usesAgreedPagerOrder(r.date,6)?'Shared Pager':labels[key],rostered[key],r[key],labourAssignmentDetail(r[key],order,nightDutyTiming(r.date))))});
  if(r.mode==='7'&&!r.sharedPagerThree&&canonicalNurseName(rostered.seventh)!==canonicalNurseName(r.seventh))rows.push(confirmationChangeItem(labels.seventh,rostered.seventh,r.seventh,'Break coordinated as required'));
  if(!rows.length){changesFor(base.date).forEach(function(change){rows.push(confirmationChangeItem('Absence',change.absent_name,change.replacement_name||'Not working',change.reason||'Unavailable'))});overtimeFor(base.date).forEach(function(entry){rows.push(confirmationChangeItem('Overtime','Not working',entry.nurse_name,entry.allocation_key?allocationLabel(entry.allocation_key):'Allocation to decide'))})}
  return rows;
}

function confirmationReason(base){var reasons=[],override=nightRoleOverrides[base.date];if(override&&override.reason)reasons.push(override.reason);changesFor(base.date).forEach(function(change){if(change.reason)reasons.push(change.reason)});reasons=reasons.filter(function(reason,index,list){return list.indexOf(reason)===index});return reasons.join(' · ')}

function renderConfirmationPreview(base,plan,tasks,confirmNeeded,taskInstruction){
  var host=byId('confirmationPreview');if(!host)return;var r=allocationPreview(base);
  var visible=!!(tasks||confirmNeeded),order=labourOrderFor(r)||(!tasks&&!usesAgreedPagerOrder(base.date,plan.count)?{first:r.pager,second:r.reliever}:null),changed=visible?confirmationChangedRows(base,r,order):[],full=visible?confirmationPlanRows(r,order):[],reason=visible?confirmationReason(base):'';
  var model={visible:visible,blocked:!!tasks,instruction:taskInstruction||'Complete the remaining allocation',changed:changed,full:full,reason:reason};
  if(host.dataset.reactReady!=='true')host.innerHTML=visible?(tasks?'<div class="confirmationWarning">'+esc(model.instruction)+' before continuing.</div>':'<div class="confirmationReady">Check the assignments, then confirm the night plan.</div>')+'<div class="confirmationChanges">'+changed.map(function(item){return confirmationChangeRow(item.label,item.before,item.after,item.detail)}).join('')+'</div>'+(reason?'<div class="confirmationReason"><span>Reason</span><b>'+esc(reason)+'</b></div>':'')+'<details class="confirmationFullPlan"><summary>View full plan</summary><div>'+full.map(function(item){return confirmationRow(item.label,item.value,item.detail)}).join('')+'</div></details>':'';
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:changes-confirmation',{detail:model}));
}

function cur(){
  var base=Object.assign({},localCur());base.mode=String(baseEstablishmentSize(base));return applyNightRoleOverride(base);
}

function rawBaseForDate(date){
  var original=R.find(function(r){return r.date===date})||localCur();var base=Object.assign({},original);base.mode=String(baseEstablishmentSize(base));return base;
}

function roleAssignmentKeys(assignments){return assignments&&assignments.mode==='4'?FOUR_NIGHT_ROLE_KEYS:assignments&&assignments.mode==='5'?FIVE_NIGHT_ROLE_KEYS:assignments&&assignments.mode==='7'?SEVEN_NIGHT_ROLE_KEYS:CORE_ALLOCATION_KEYS}
var FOUR_NIGHT_ROLE_KEYS=['first1','first2','second1','second2'];
var FIVE_NIGHT_ROLE_KEYS=['first1','first2','second1','second2','fullLW'];
var SEVEN_NIGHT_ROLE_KEYS=['first1','first2','second1','second2','pager','reliever','seventh'];
function validRoleAssignments(assignments){if(!assignments||typeof assignments!=='object'||Array.isArray(assignments))return false;var keys=roleAssignmentKeys(assignments),custom=assignments.mode==='4'||assignments.mode==='5'||assignments.mode==='7',expected=(custom?keys.concat(['mode']):keys).slice().sort(),supplied=Object.keys(assignments).sort();if(expected.length!==supplied.length||expected.some(function(key,index){return supplied[index]!==key}))return false;var values=keys.map(function(key){return String(assignments[key]||'').trim()});return values.every(Boolean)&&new Set(values.map(function(name){return canonicalNurseName(name)})).size===keys.length}
function sameNightNameSet(left,right){if(left.length!==right.length)return false;var wanted=left.map(function(name){return canonicalNurseName(name)}).sort(),actual=right.map(function(name){return canonicalNurseName(name)}).sort();return wanted.every(function(name,index){return name===actual[index]})}
function nightWorkingNames(base){var raw=rawBaseForDate(base.date),changes=changesFor(base.date),overtime=overtimeFor(base.date),absent=changes.map(function(change){return canonicalNurseName(change.absent_name)}),names=[];function add(name){name=String(name||'').trim();if(name&&!names.some(function(saved){return canonicalNurseName(saved)===canonicalNurseName(name)}))names.push(name)}CORE_ALLOCATION_KEYS.forEach(function(key){if(absent.indexOf(canonicalNurseName(raw[key]))<0)add(raw[key])});changes.forEach(function(change){add(change.replacement_name)});overtime.forEach(function(entry){add(entry.nurse_name)});return names}
function validRoleAssignmentsForNight(base,assignments){if(!validRoleAssignments(assignments))return false;var working=nightWorkingNames(base),assigned;if(assignments.mode==='4'){assigned=FOUR_NIGHT_ROLE_KEYS.map(function(key){return assignments[key]});return working.length===4&&sameNightNameSet(working,assigned)}if(assignments.mode==='5'){assigned=FIVE_NIGHT_ROLE_KEYS.map(function(key){return assignments[key]});return working.length===5&&sameNightNameSet(working,assigned)}if(assignments.mode==='7'){assigned=SEVEN_NIGHT_ROLE_KEYS.map(function(key){return assignments[key]});return working.length===7&&sameNightNameSet(working,assigned)}if(baseEstablishmentSize(base)===5){assigned=CORE_ALLOCATION_KEYS.map(function(key){return assignments[key]});return working.length===6&&sameNightNameSet(working,assigned)}return true}
function customFiveAssignmentsFor(base){var stored=nightRoleOverrides[base.date],assignments=stored&&stored.assignments;return validRoleAssignmentsForNight(base,assignments)&&assignments.mode==='5'?Object.assign({},assignments):null}
function applyNightRoleOverride(base){var copy=Object.assign({},base),stored=nightRoleOverrides[base.date],assignments=stored&&stored.assignments;if(validRoleAssignments(assignments)&&assignments.mode!=='5'&&assignments.mode!=='4'&&((baseEstablishmentSize(base)===6&&(assignments.mode!=='7'||base.date<SHARED_PAGER_START_DATE))||validRoleAssignmentsForNight(base,assignments))){CORE_ALLOCATION_KEYS.forEach(function(key){copy[key]=assignments[key]});if(assignments.mode==='7'){copy.seventh=assignments.seventh;copy.mode='7'}else copy.mode='6'}return copy}
function baseForDate(date){return applyNightRoleOverride(rawBaseForDate(date))}

function seventhRotationChoice(base,changes){
  var scheduled=base.seventh||'OT Nurse';
  if(scheduled==='OT Nurse')return{scheduled:scheduled,nurse:'OT Nurse',source:'overtime',fallback:false,vacatedKey:'seventh'};
  var absent=(changes||[]).map(function(c){return String(c.absent_name||'').toLowerCase()});
  var scheduledKey=allocationKeyForName(base,scheduled);
  if(scheduledKey&&absent.indexOf(String(scheduled).toLowerCase())<0)return{scheduled:scheduled,nurse:scheduled,source:'permanent',fallback:false,vacatedKey:scheduledKey};
  var version=versionForDate(base.date),cycle=version&&Array.isArray(version.seventh_cycle)&&version.seventh_cycle.length?version.seventh_cycle:ORIGINAL_SEVENTH;
  var start=cycle.indexOf(scheduled);if(start<0)start=0;
  /* calculateNight advances the seventh rotation backwards through the stored cycle. */
  for(var step=1;step<=cycle.length;step++){
    var candidate=cycle[((start-step)%cycle.length+cycle.length)%cycle.length];
    if(!candidate||candidate==='OT Nurse'||absent.indexOf(String(candidate).toLowerCase())>=0)continue;
    var key=allocationKeyForName(base,candidate);
    if(key)return{scheduled:scheduled,nurse:candidate,source:'permanent',fallback:true,vacatedKey:key};
  }
  return{scheduled:scheduled,nurse:'OT Nurse',source:'overtime',fallback:true,vacatedKey:'seventh'};
}

function staffingPlan(base){
  var rostered=nightRoleOverrides[base.date]?rawBaseForDate(base.date):base;base=applyNightRoleOverride(base);var changes=changesFor(base.date),overtime=overtimeFor(base.date),absentKeys=[],openKeys=[],legacyCover=0;
  changes.forEach(function(c){var key=allocationKeyForName(rostered,c.absent_name);if(!key)return;if(absentKeys.indexOf(key)<0)absentKeys.push(key);if(c.replacement_name)legacyCover++;else if(openKeys.indexOf(key)<0)openKeys.push(key)});
  var size=baseEstablishmentSize(base),count=size-absentKeys.length+legacyCover+overtime.length,customFive=customFiveAssignmentsFor(base);
  if(count===5&&customFive){var assignedNames=FIVE_NIGHT_ROLE_KEYS.map(function(key){return customFive[key]}),usedOvertime=overtime.filter(function(entry){return assignedNames.some(function(name){return canonicalNurseName(name)===canonicalNurseName(entry.nurse_name)})});return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:openKeys,availableKeys:[],count:count,coverageKey:'custom',coverageChoices:[],coverageSource:'night-only',requiresCoverageChoice:false,requiresSeventhDecision:false,seventhDecision:null,validAssignments:usedOvertime,unassigned:[],unresolved:[],coreComplete:true,extraCount:0,complete:true,seventhChoice:null,seventhNurse:null,seventhVacatedKey:null,customFiveAssignments:customFive}}
  if(size===5&&count>=6&&!base.reliever&&openKeys.indexOf('reliever')<0)openKeys.push('reliever');
  var customRoles=nightRoleOverrides[base.date]&&nightRoleOverrides[base.date].assignments;if(size===5&&count===6&&customRoles&&!customRoles.mode&&validRoleAssignmentsForNight(base,customRoles)){var customUsed=overtime.filter(function(entry){return CORE_ALLOCATION_KEYS.some(function(key){return sameNurse(customRoles[key],entry.nurse_name)})});return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:[],availableKeys:[],count:count,coverageKey:null,coverageChoices:[],coverageSource:'night-only',requiresCoverageChoice:false,requiresSeventhDecision:false,seventhDecision:null,validAssignments:customUsed.map(function(entry){var copy=Object.assign({},entry);copy.allocation_key=CORE_ALLOCATION_KEYS.find(function(key){return sameNurse(customRoles[key],entry.nurse_name)});return copy}),unassigned:[],unresolved:[],coreComplete:true,extraCount:0,complete:true,seventhChoice:null,seventhNurse:null,seventhVacatedKey:null}}
  var sharedPagerThree=usesThreeWayPager(base.date,count),seventhChoice=null,seventhDecision=null,requiresSeventhDecision=false;
  if(sharedPagerThree&&customRoles&&customRoles.mode==='7'&&validRoleAssignmentsForNight(base,customRoles)){
    var assignedOvertime=overtime.map(function(entry){
      var key=SEVEN_NIGHT_ROLE_KEYS.find(function(position){return sameNurse(customRoles[position],entry.nurse_name)});
      return Object.assign({},entry,{allocation_key:key});
    });
    return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:[],availableKeys:[],count:count,coverageKey:null,coverageChoices:[],coverageSource:'night-only',requiresCoverageChoice:false,requiresSeventhDecision:false,seventhDecision:null,validAssignments:assignedOvertime,unassigned:[],unresolved:[],coreComplete:true,extraCount:0,complete:true,seventhChoice:null,seventhNurse:null,seventhVacatedKey:null,sharedPagerThree:true};
  }
  if(sharedPagerThree)openKeys.push('seventh');
  else if(count>=7){seventhChoice=seventhRotationChoice(base,changes);if(seventhChoice.source==='overtime')seventhDecision='overtime';else{var savedRotation=overtime.some(function(o){return o.allocation_key===seventhChoice.vacatedKey}),savedOvertime=overtime.some(function(o){return o.allocation_key==='seventh'});seventhDecision=seventhDecisionDrafts[base.date]||(savedOvertime?'overtime':savedRotation?'rotation':null);requiresSeventhDecision=!seventhDecision}seventhChoice.decision=seventhDecision;if(seventhDecision){var seventhOpenKey=seventhDecision==='rotation'?seventhChoice.vacatedKey:'seventh';if(openKeys.indexOf(seventhOpenKey)<0)openKeys.push(seventhOpenKey)}}
  var coverageKey=null,coverageChoices=[],coverageSource='';if(size===6&&count===5&&openKeys.length){if(openKeys.indexOf('reliever')>=0){coverageKey='reliever';coverageSource='automatic'}else if(openKeys.indexOf('pager')>=0){coverageKey='pager';coverageSource='automatic'}else{coverageChoices=openKeys.filter(function(key){return['first1','first2','second1','second2'].indexOf(key)>=0});var stored=fiveCoverFor(base.date);if(coverageChoices.length===1){coverageKey=coverageChoices[0];coverageSource='automatic'}else if(stored&&coverageChoices.indexOf(stored.coverage_key)>=0){coverageKey=stored.coverage_key;coverageSource='saved'}}}
  var requiresCoverageChoice=count===5&&coverageChoices.length>1&&!coverageKey,availableKeys=requiresCoverageChoice?[]:openKeys.filter(function(key){return key!==coverageKey}),usedAllocationKeys={},usedOvertimeIds={};var validAssignments=overtime.filter(function(o){var valid=availableKeys.indexOf(o.allocation_key)>=0&&!usedAllocationKeys[o.allocation_key]&&!usedOvertimeIds[o.id];if(valid){usedAllocationKeys[o.allocation_key]=true;usedOvertimeIds[o.id]=true}return valid}),assignedIds=validAssignments.map(function(o){return o.id}),unassigned=overtime.filter(function(o){return assignedIds.indexOf(o.id)<0}),unresolved=availableKeys.filter(function(key){return !validAssignments.some(function(o){return o.allocation_key===key})}),coreComplete=!requiresCoverageChoice&&!requiresSeventhDecision&&unresolved.length===0&&count>=5;
  return{changes:changes,overtime:overtime,absentKeys:absentKeys,openKeys:openKeys,availableKeys:availableKeys,count:count,coverageKey:coverageKey,coverageChoices:coverageChoices,coverageSource:coverageSource,requiresCoverageChoice:requiresCoverageChoice,requiresSeventhDecision:requiresSeventhDecision,seventhDecision:seventhDecision,validAssignments:validAssignments,unassigned:unassigned,unresolved:unresolved,coreComplete:coreComplete,extraCount:Math.max(0,count-7),complete:coreComplete,sharedPagerThree:sharedPagerThree,seventhChoice:seventhChoice,seventhNurse:seventhChoice?seventhChoice.nurse:null,seventhVacatedKey:seventhChoice?seventhChoice.vacatedKey:null};
}


function availablePartsModel(base,plan){
  plan=plan||staffingPlan(base);var timing=nightDutyTiming(base.date),pagerPeriods=plan.sharedPagerThree?threeWayPagerPeriods(base.date):null;
  function part(key){var pagerCopy=sixNurseAllocationCopy(key,plan,base.date);if(pagerCopy)return{key:key,label:pagerCopy.label,detail:pagerCopy.detail};return{key:key,label:allocationLabel(key,plan.sharedPagerThree),detail:pagerPeriods&&isSharedPagerSlot(key)?pagerPeriods[THREE_WAY_PAGER_KEYS.indexOf(key)]:/^first/.test(key)?timing.firstPeriodDisplay+' · Second break':/^second/.test(key)?timing.secondPeriod+' · First break':key==='pager'&&plan.count===5?'Full-night Labour Ward / Pager':key==='seventh'?'Additional nurse · Break as required':allocationBreak(key)}}
  var conditional=plan.requiresSeventhDecision&&plan.seventhChoice?{name:professionalName(plan.seventhChoice.nurse),rotation:part(plan.seventhChoice.vacatedKey),overtime:part('seventh')}:null;
  return{parts:plan.unresolved.map(part),conditional:conditional,coverageChoices:plan.requiresCoverageChoice?plan.coverageChoices.map(part):[],unassigned:plan.unassigned.map(function(entry){return professionalName(entry.nurse_name)}),shortage:Math.max(0,5-plan.count),extras:additionalNurses(plan).length,complete:plan.complete};
}

function additionalNurses(plan){
  return plan.count>7&&plan.coreComplete?plan.unassigned.slice():[];
}

function planIsProvisional(base){
  var plan=staffingPlan(base);
  return plan.count<5||plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.unresolved.length>0;
}

function applyChanges(r){
  r=applyNightRoleOverride(r);var copy=Object.assign({},r),fields=['first1','first2','second1','second2','pager','reliever','fullLW','seventh'];
  copy.mode=String(baseEstablishmentSize(r));
  var changes=changesFor(r.date),plan=staffingPlan(copy);
  copy.sharedPagerThree=!!plan.sharedPagerThree;
  if(plan.customFiveAssignments){FIVE_NIGHT_ROLE_KEYS.forEach(function(key){copy[key]=plan.customFiveAssignments[key]});copy.mode='5';copy.staffingAdjusted=true;copy.pendingAllocations=[];copy.additionalStaff=[];return copy}
  var customSeven=nightRoleOverrides[r.date]&&nightRoleOverrides[r.date].assignments;
  if(customSeven&&customSeven.mode==='7'&&validRoleAssignmentsForNight(r,customSeven)){SEVEN_NIGHT_ROLE_KEYS.forEach(function(key){copy[key]=customSeven[key]});copy.mode='7';copy.staffingAdjusted=true;copy.pendingAllocations=[];copy.additionalStaff=[];return copy}
  var customFour=nightRoleOverrides[r.date]&&nightRoleOverrides[r.date].assignments;
  if(customFour&&customFour.mode==='4'&&validRoleAssignmentsForNight(r,customFour)){FOUR_NIGHT_ROLE_KEYS.forEach(function(key){copy[key]=customFour[key]});copy.mode='5';copy.fullLW='Shared Pager · four nurses';copy.pager=copy.fullLW;copy.reliever='';copy.staffingAdjusted=true;copy.pendingAllocations=[];copy.additionalStaff=[];copy.sharedPagerFour=true;return copy}
  if(plan.sharedPagerThree)copy.seventh='';
  else if(plan.count>=7){
    if(plan.seventhChoice.source==='permanent'&&plan.seventhDecision==='rotation')copy.seventh=plan.seventhNurse;
    else copy.seventh=plan.requiresSeventhDecision?'Decision required':'Overtime nurse • allocation to decide';
  }
  changes.filter(function(c){return c.replacement_name}).forEach(function(change){
    fields.forEach(function(k){if(copy[k]===change.absent_name)copy[k]=change.replacement_name});
  });
  plan.validAssignments.forEach(function(o){copy[o.allocation_key]=o.nurse_name});
  if(baseEstablishmentSize(r)===5){copy.fullLW=copy.pager;if(plan.count===6&&nightRoleOverrides[r.date]&&validRoleAssignmentsForNight(r,nightRoleOverrides[r.date].assignments)&&!nightRoleOverrides[r.date].assignments.mode)copy.mode='6'}
  if(plan.requiresCoverageChoice){
    plan.openKeys.forEach(function(key){copy[key]='Reliever allocation must be chosen first'});
    copy.mode='5';copy.staffingAdjusted=true;copy.relieverChoiceRequired=true;copy.pendingAllocations=plan.openKeys.slice();
    return copy;
  }
  if(plan.overtime.length){
    var pendingNames=plan.unassigned.map(function(o){return o.nurse_name});
    var pending=plan.count<5?'Uncovered • additional cover required':plan.sharedPagerThree?'Cover pending':pendingNames.length===1?pendingNames[0]+' • allocation to decide':pendingNames.length?'Allocation to decide • '+pendingNames.length+' overtime nurses available':'Allocation pending';
    plan.unresolved.forEach(function(key){copy[key]=pending});
    if(plan.count===5&&plan.coverageKey)applyFiveVacancy(copy,plan.coverageKey);
    copy.mode=String(Math.max(5,Math.min(7,plan.count)));
    copy.staffingAdjusted=true;copy.pendingAllocations=plan.unresolved.slice();copy.additionalStaff=additionalNurses(plan).map(function(o){return o.nurse_name});
    if(plan.count<5){copy.understaffedCount=plan.count;copy.fullLW=''}
    return copy;
  }
  if(plan.count===5&&plan.coverageKey){applyFiveVacancy(copy,plan.coverageKey);copy.staffingAdjusted=true;copy.pendingAllocations=[];return copy}
  if(plan.count<5||plan.unresolved.length>1){
    plan.unresolved.forEach(function(key){copy[key]='Uncovered • additional cover required'});
    copy.mode='5';copy.staffingAdjusted=true;copy.understaffedCount=plan.count;copy.fullLW='';copy.pendingAllocations=plan.unresolved.slice();
  }
  return copy;
}

function effective(r){
  var plan=staffingPlan(baseForDate(r.date)),count=r.understaffedCount||plan.count,alert;
  if(count<5)alert=count+' nurses are currently recorded. Additional overtime cover is required before allocations and breaks can be finalised.';
  else if(r.mode==='5')alert='Five-nurse arrangement: '+r.fullLW+' covers Labour Ward / Pager from 00:00 to 07:00.';
  else if(count>7)alert=count+' nurses are recorded. The core seven-nurse arrangement is shown, with additional staff available as required.';
  else if(r.sharedPagerThree)alert='Four nurses cover theatre and three share Labour Ward / Pager.';
  else if(r.mode==='7'&&plan.requiresSeventhDecision)alert='Seven-nurse arrangement: decide whether '+plan.seventhNurse+' moves from '+allocationLabel(plan.seventhVacatedKey)+' into the seventh position.';
  else if(r.mode==='7'&&plan.seventhChoice&&plan.seventhChoice.source==='permanent'&&plan.seventhDecision==='rotation')alert='Seven-nurse arrangement: '+r.seventh+' moves from '+allocationLabel(plan.seventhVacatedKey)+' into the seventh position. Overtime fills the vacated role.';
  else if(r.mode==='7'&&plan.seventhChoice&&plan.seventhChoice.source==='permanent')alert='Seven-nurse arrangement: '+plan.seventhNurse+' remains in '+allocationLabel(plan.seventhVacatedKey)+', while an overtime nurse takes the seventh position.';
  else if(r.mode==='7')alert='Seven-nurse arrangement: the seventh rotation selected an overtime nurse for the additional role.';
  else if(usesAgreedPagerOrder(r.date,count))alert='The two Pager nurses agree who covers each part.';
  else alert='Standard six-nurse plan: Pager works the Labour Ward first part and Reliever works the second part.';
  return{display:r.mode,fullLW:r.fullLW,alert:alert};
}

function usesAgreedPagerOrder(date,count){
  return date>=SHARED_PAGER_START_DATE&&count===6;
}

function sixNurseAllocationCopy(key,plan,date){
  if(!usesAgreedPagerOrder(date,plan.count)||!isSharedPagerSlot(key))return null;
  var both=plan.availableKeys.indexOf('pager')>=0&&plan.availableKeys.indexOf('reliever')>=0;
  return {label:'Shared Labour Ward / Pager'+(both?(key==='pager'?' · place 1':' · place 2'):''),detail:'The two Pager nurses agree who takes each part'};
}

function pagerOrderDraftFor(r){
  var draft=labourOrderDrafts[r.date];
  return draft&&!draft.automatic&&sameNightNameSet([r.pager,r.reliever],[draft.first,draft.second])?draft:null;
}

function pagerOrderConfirmed(r){
  var order=labourOrders[r.date];
  return order&&sameNightNameSet([r.pager,r.reliever],[order.first_part_name,order.second_part_name])?order:null;
}

function pagerOrderForm(base,plan){
  if(!usesAgreedPagerOrder(base.date,plan.count))return null;
  var preview=allocationPreview(base),selection=selectedCoverAssignments(base,plan);
  if(selection.missing.length||!preview.pager||!preview.reliever||sameNurse(preview.pager,preview.reliever))return null;
  var saved=pagerOrderConfirmed(preview),draft=pagerOrderDraftFor(preview);
  return {preview:preview,saved:saved,first:draft?draft.first:saved?saved.first_part_name:'',
    second:draft?draft.second:saved?saved.second_part_name:'',needsSave:!saved||!!(draft&&!sameNurse(draft.first,saved.first_part_name))};
}

function renderPagerOrderForm(base,plan){
  var host=byId('twoNursePagerOrder');
  if(!host)return;
  var model=pagerOrderForm(base,plan);
  host.hidden=!model;
  if(!model){host.replaceChildren();return}
  if(!host.firstElementChild){
    host.innerHTML='<label for="twoNursePagerFirst"><strong>Shared Pager · First Part</strong></label><select id="twoNursePagerFirst"><option value="">Choose who takes First Part</option></select><p id="twoNursePagerSecond" class="time" aria-live="polite"></p>';
  }
  var select=byId('twoNursePagerFirst'),second=byId('twoNursePagerSecond');
  var names=[model.preview.pager,model.preview.reliever];
  if(select.options.length!==3||names.some(function(name,index){return select.options[index+1].value!==name})){
    select.length=1;
    names.forEach(function(name){select.add(new Option(professionalName(name),name))});
  }
  select.value=model.first;
  select.disabled=allocationSaveInFlight||coverDraftStale(base)||!navigator.onLine||forcedOfflineSession||sharedWritesBlocked();
  second.textContent=model.second?'Second Part · '+professionalName(model.second):'Agree the order together, then choose who takes First Part.';
  select.onchange=function(){
    if(!canEditCoverDraft(base)){select.value=model.first;return}
    var first=names.find(function(name){return name===select.value});
    if(first&&(!model.saved||!sameNurse(first,model.saved.first_part_name)))labourOrderDrafts[base.date]={first:first,second:names.find(function(name){return name!==first})};
    else delete labourOrderDrafts[base.date];
    formMessage('allocationFormMessage','');
    updateChangesWorkflow(base,staffingPlan(base));
  };
}

function labourOrderFor(r,savedOnly){
  if(!r||r.mode==='5'||r.sharedPagerThree)return null;
  if(r.mode==='6'&&usesAgreedPagerOrder(r.date,6))return pagerOrderConfirmed(r);
  var draft=savedOnly?null:labourOrderDrafts[r.date],order=labourOrders[r.date];
  var expected=[r.pager,r.reliever];
  if(draft&&!draft.automatic&&sameNightNameSet(expected,[draft.first,draft.second]))
    return{roster_date:r.date,first_part_name:draft.first,second_part_name:draft.second,automatic:false};
  if(order&&sameNightNameSet(expected,[order.first_part_name,order.second_part_name]))return order;
  if(draft&&draft.automatic&&sameNurse(r.pager,draft.first)&&sameNurse(r.reliever,draft.second))
    return{roster_date:r.date,first_part_name:draft.first,second_part_name:draft.second,automatic:true};
  return null;
}

function ensureAutomaticLabourOrder(base,r){
  if(!r||r.mode==='5'||r.sharedPagerThree||usesAgreedPagerOrder(r.date,staffingPlan(base).count)||planIsProvisional(base)||labourOrderFor(r))return;
  labourOrderDrafts[base.date]={first:r.pager,second:r.reliever,automatic:true};
}

function labourRoleDetail(name,r){
  var order=labourOrderFor(r),timing=nightDutyTiming(r.date);
  if(!order)return'Labour Ward part and break to decide';
  if(String(order.first_part_name).toLowerCase()===String(name).toLowerCase())return'Labour Ward first part · '+timing.firstPeriodDisplay+(timing.isClockChange?' · '+formatDutyHours(timing.partHours)+' actual':'')+' · Second break';
  return'Labour Ward second part · '+timing.secondPeriod+(timing.isClockChange?' · '+formatDutyHours(timing.partHours)+' actual':'')+' · First break';
}

function sameNurse(a,b){return canonicalNurseName(a)===canonicalNurseName(b)}

function interfaceIcon(type){
  var paths={
    staffing:'<path d="M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M3 19a5.5 5.5 0 0 1 11 0"/><path d="M16 8a2.5 2.5 0 0 1 0 5"/><path d="M16.5 15.5A4.5 4.5 0 0 1 21 20"/>',
    absence:'<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    task:'<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 4.5h6V7H9z"/><path d="M9 11h6M9 15h4"/>',
    first:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l-3.5 2"/><path d="M6.5 5.5 8 7"/>',
    night:'<path d="M18.5 15.5A7.5 7.5 0 0 1 8.5 5a7.5 7.5 0 1 0 10 10.5Z"/><path d="M17.5 4v4M15.5 6h4"/>',
    second:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/><path d="m16 17 1.5 1.5"/>',
    pager:'<rect x="6" y="4" width="12" height="16" rx="2.5"/><path d="M9 8h6v4H9zM9 16h3M15.5 4V2"/>',
    reliever:'<circle cx="10" cy="8" r="3"/><path d="M4 19a6 6 0 0 1 12 0"/><path d="M17 10a4 4 0 0 1 3 6.5M20 13v3.5h-3.5"/>',
    overtime:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M18 8v6M15 11h6"/>',
    seventh:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
    chat:'<path d="M4 5.5h16v11H9l-5 3v-14Z"/><path d="M8 10h8M8 13h5"/>'
  };
  return'<svg viewBox="0 0 24 24" aria-hidden="true">'+(paths[type]||paths.task)+'</svg>';
}

function roleIconType(badgeClass){return badgeClass==='bFirst'?'first':badgeClass==='bSecond'?'second':badgeClass==='bPager'?'pager':badgeClass==='bReliever'||badgeClass==='bFull'?'reliever':'seventh'}

function personalAllocation(base,r,name){
  var nightCopy=selectedNightCopy(base.date),timing=nightDutyTiming(base.date);
  if(!name)return{key:'unselected',icon:'night',title:'Choose your name',detail:'See your own role and break at a glance.',period:'Select your name',breakLabel:'Shown after selection',context:'Stored privately on this device',pending:false};
  var absence=changesFor(base.date).find(function(item){return sameNurse(item.absent_name,name)});
  if(absence)return{key:'absence',icon:'absence',title:'Not working for this night',detail:(absence.reason||'Absence')+' recorded',period:nightCopy.label,breakLabel:'Not applicable',context:absence.reason||'Absence recorded',pending:false};
  if(sameNurse(r.first1,name)||sameNurse(r.first2,name)){var firstKey=sameNurse(r.first1,name)?'first1':'first2';return{key:firstKey,icon:'first',title:'First Part theatre',detail:'Position '+(firstKey==='first1'?'1':'2'),period:timing.firstPeriodDisplay,breakLabel:'Second break',context:'With '+professionalName(firstKey==='first1'?r.first2:r.first1),pending:false,dutyPart:'first'}}
  if(sameNurse(r.second1,name)||sameNurse(r.second2,name)){var secondKey=sameNurse(r.second1,name)?'second1':'second2';return{key:secondKey,icon:'second',title:'Second Part theatre',detail:'Position '+(secondKey==='second1'?'1':'2'),period:timing.secondPeriod,breakLabel:'First break',context:'With '+professionalName(secondKey==='second1'?r.second2:r.second1),pending:false,dutyPart:'second'}}
  if(r.mode==='5'&&sameNurse(r.fullLW,name))return{key:'fullLW',icon:'reliever',title:'Labour Ward / Pager',detail:'Full-night cover',period:'00:00–07:00',breakLabel:'When clinical cover allows',context:'Sole Labour Ward / Pager cover',pending:false,dutyPart:'full'};
  if(r.sharedPagerThree){
    var pagerTeam=threeWayPagerNames(r);
    var turnIndex=pagerTeam.findIndex(function(nurse){return nurse!=='Unassigned'&&sameNurse(nurse,name)});
    if(turnIndex>=0){
      var colleagues=pagerTeam.filter(function(nurse){return nurse!=='Unassigned'&&!sameNurse(nurse,name)}).map(professionalName);
      var pagerPending=(r.pendingAllocations||[]).some(isSharedPagerSlot);
      var turnPeriod=threeWayPagerPeriods(r.date)[turnIndex];
      return{key:'sharedPagerThree',icon:'pager',title:'Shared Labour Ward / Pager',detail:pagerPending?'Pager team being assigned':'Pager turn '+(turnIndex+1)+' of 3 · '+turnPeriod,period:turnPeriod,breakLabel:THREE_WAY_PAGER_GUIDANCE,context:colleagues.length?'With '+colleagues.join(' and '):'Cover pending',pending:false};
    }
  }
  if(!r.sharedPagerThree&&r.mode!=='5'&&(sameNurse(r.pager,name)||sameNurse(r.reliever,name))){
    var pagerRole=sameNurse(r.pager,name),role=r.mode==='6'&&usesAgreedPagerOrder(r.date,6)?'Shared Labour Ward / Pager':pagerRole?'Pager':'Reliever',other=pagerRole?r.reliever:r.pager,order=labourOrderFor(r);
    if(!order)return{key:pagerRole?'pager':'reliever',icon:pagerRole?'pager':'reliever',title:role,detail:'Labour Ward part pending',period:'To be decided',breakLabel:'Pending',context:'With '+professionalName(other),pending:true,other:other};
    if(sameNurse(order.first_part_name,name))return{key:pagerRole?'pager':'reliever',icon:pagerRole?'pager':'reliever',title:role,detail:'Labour Ward first part',period:timing.firstPeriodDisplay,breakLabel:'Second break',context:'With '+professionalName(other),pending:false,dutyPart:'first'};
    return{key:pagerRole?'pager':'reliever',icon:pagerRole?'pager':'reliever',title:role,detail:'Labour Ward second part',period:timing.secondPeriod,breakLabel:'First break',context:'With '+professionalName(other),pending:false,dutyPart:'second'};
  }
  if(r.mode==='7'&&!r.sharedPagerThree&&sameNurse(r.seventh,name))return{key:'seventh',icon:'seventh',title:'Seventh nurse',detail:'Additional allocation',period:'As allocated',breakLabel:'As required',context:'Supports this night’s team',pending:false};
  return{key:'unallocated',icon:'task',title:'Not allocated for this night',detail:'An assignment may still be under review.',period:'Pending',breakLabel:'Pending',context:'Open Changes to review',pending:false};
}

function personalLiveStatus(base,assignment){
  var context=resolveNightContext(null,base.date);if(!assignment||!context.isCurrent||!context.selectedIsAutomatic)return'';
  var timing=context.timing||nightDutyTiming(base.date),now=context.nowMs;
  if(assignment.key==='absence')return'Not on duty tonight';
  if(assignment.pending||assignment.key==='unallocated')return'Allocation pending';
  if(assignment.dutyPart==='first'){
    if(now<timing.startUtc)return'On duty next · starts 00:00';
    if(now<timing.handoverUtc)return'On duty now';
    return'Duty block complete';
  }
  if(assignment.dutyPart==='second'){
    if(now<timing.handoverUtc)return'On duty later · starts '+timing.handoverDisplay;
    if(now<timing.endUtc)return'On duty now';
    return'Duty block complete';
  }
  if(assignment.period==='00:00–07:00')return'On duty now';
  if(assignment.key==='seventh')return'Supporting tonight’s team';
  return'Current night';
}

function personalAssignmentChanged(base,r,name,assignment){
  if(!name||!assignment||assignment.key==='unallocated')return false;
  if(assignment.key==='absence'||assignment.key==='fullLW')return true;
  var rostered=rawBaseForDate(base.date);if(!sameNurse(rostered[assignment.key],name))return true;
  if(assignment.key==='pager'||assignment.key==='reliever'){var order=labourOrderFor(r),normallyFirst=sameNurse(r.pager,name);if(order)return normallyFirst!==sameNurse(order.first_part_name,name)}
  return false;
}


function renderPersonalNight(base,r){
  var host=byId('personalNightCard'),notice=byId('personalAllocationNotice');if(!host||!notice)return null;
  var name=myName(),preferred=currentPrivateProfile&&currentPrivateProfile.profile_name||'',jobTitle=currentPrivateProfile&&currentPrivateProfile.job_title||'',displayName=preferred||professionalName(name)||'Choose your name',assignment=personalAllocation(base,r,name),changed=personalAssignmentChanged(base,r,name,assignment),initial=displayName.trim().charAt(0).toUpperCase()||'?',contextLabel=assignment.key==='absence'||assignment.key==='unallocated'?'Status':assignment.key==='unselected'?'Personal view':assignment.key==='fullLW'?'Coverage':assignment.key==='seventh'?'Team':'Working with',nightCopy=selectedNightCopy(base.date),nightTiming=nightDutyTiming(base.date),detail={date:base.date,displayName:displayName,jobTitle:jobTitle,avatarUrl:profileAvatarUrl||'',initial:initial,assignmentLabel:nightCopy.assignment,title:assignment.title,detail:assignment.detail||'',period:assignment.period,breakLabel:assignment.breakLabel,contextLabel:contextLabel,context:assignment.context,changedLabel:changed?nightCopy.changed:'',action:assignment.key==='absence'?'absence':name&&assignment.key!=='unallocated'?'role':'choose',pending:!!assignment.pending,pendingOther:professionalName(assignment.other),liveStatus:personalLiveStatus(base,assignment),dutyPart:assignment.dutyPart||'',dutyStartUtc:nightTiming.startUtc,handoverUtc:nightTiming.handoverUtc,dutyEndUtc:nightTiming.endUtc,handoverLabel:nightTiming.handoverDisplay,transitionUtc:nightTiming.transitionUtc||0,changed:changed,clockChange:clockChangeDetailFor(base.date)};
  if(assignment.key==='sharedPagerThree'){
    var names=threeWayPagerNames(r);
    detail.pagerTimeline={periods:threeWayPagerPeriods(r.date),mine:(r.pendingAllocations||[]).some(isSharedPagerSlot)?-1:names.findIndex(function(nurse){return sameNurse(nurse,name)})};
  }else if(assignment.key==='fullLW'){
    detail.pagerTimeline={periods:[assignment.period],mine:0};
  }else if((assignment.key==='pager'||assignment.key==='reliever')&&!assignment.pending){
    detail.pagerTimeline={periods:[nightTiming.firstPeriodDisplay,nightTiming.secondPeriod],mine:assignment.dutyPart==='first'?0:1};
  }
  var pendingPlan=staffingPlan(base);detail.allocationExplained=!!(pendingPlan.requiresSeventhDecision||pendingPlan.requiresCoverageChoice||pendingPlan.unresolved.length);
  if(assignment.pending&&/allocation|decid|uncovered|pending/i.test(assignment.other||'')){detail.context='Not yet assigned';detail.contextLabel='Colleague';detail.pendingOther=''}
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:personal-night',{detail:detail}));
  return assignment;
}

function activitySignature(date){
  var records=[];[changesFor(date),overtimeFor(date),changeHistory[date]||[],overtimeHistory[date]||[],roleOverrideHistory[date]||[]].forEach(function(list){list.forEach(function(item){records.push(item.updated_at||item.changed_at||'')})});var status=nightPlanStatuses[date],override=nightRoleOverrides[date],cover=fiveCoverChoices[date],order=labourOrders[date];[status,override,cover,order].forEach(function(item){if(item)records.push(item.updated_at||item.changed_at||JSON.stringify(item))});return records.filter(Boolean).sort().join('|')
}

function acknowledgeNightActivity(date){
  if(!date)return;
  var seen={},seenAt={};try{seen=JSON.parse(appStorage.getItem('anaes_seen_night_activity')||'{}');seenAt=JSON.parse(appStorage.getItem('anaes_seen_night_activity_at')||'{}')}catch(error){}
  var now=typeof appNowMs==='function'?appNowMs():Date.now();seen[date]=activitySignature(date);seenAt[date]=now;
  var keys=Object.keys(seenAt).sort(function(a,b){return Number(seenAt[b])-Number(seenAt[a])}).slice(0,60),bounded={},boundedAt={};keys.forEach(function(key){bounded[key]=seen[key]||'';boundedAt[key]=seenAt[key]});
  try{appStorage.setItem('anaes_seen_night_activity',JSON.stringify(bounded));appStorage.setItem('anaes_seen_night_activity_at',JSON.stringify(boundedAt))}catch(error){}
  changedSinceSession[date]=false;activityOpenedThisSession[date]={previous:now,opened:now};
}
function renderRecentActivity(date){
  var host=byId('recentActivityList'),chip=byId('changedSinceChip');if(!host||!chip)return;
  var seenAt={};try{seenAt=JSON.parse(appStorage.getItem('anaes_seen_night_activity_at')||'{}')}catch(error){}
  if(!activityOpenedThisSession[date]){var previous=Number(seenAt[date]||0),opened=typeof appNowMs==='function'?appNowMs():Date.now();activityOpenedThisSession[date]={previous:previous||opened,opened:opened};if(!previous)acknowledgeNightActivity(date)}
  var session=activityOpenedThisSession[date],all=staffingHistoryFor(date),items=all.slice(0,5),updatedItems=all.filter(function(item){return(new Date(item.changed_at).getTime()||0)>session.previous}),updatedCount=updatedItems.length,sinceLabel=new Date(session.previous).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Malta'});
  recentActivityItems=items;recentActivityDate=date;
  var detail={totalCount:all.length,updated:updatedCount>0,updatedCount:updatedCount,sinceLabel:sinceLabel,summary:updatedItems.slice(0,3).map(function(item){return item.title}),items:items.map(function(item){return{label:item.label,type:item.type,title:item.title,detail:item.detail||'',meta:(item.changed_by||'Roster member')+' · '+shortTime(item.changed_at)}})};
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:recent-activity',{detail:detail}));
}

function openActivityDetail(item,date){var dialog=byId('activityDetailSheet'),type=byId('activityDetailType'),title=byId('activityDetailTitle'),content=byId('activityDetailContent');if(!dialog||!item)return;type.className='activityType '+item.type;type.textContent=item.label;title.textContent=item.title;var rows=[['Night',fmt(date)],['Details',item.detail||'No additional reason was recorded.'],['Recorded by',item.changed_by||'Roster member'],['Recorded',new Date(item.changed_at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})]];content.innerHTML=rows.map(function(row){return'<div class="activityDetailRow"><span>'+esc(row[0])+'</span><b>'+esc(row[1])+'</b></div>'}).join('');if(!dialog.open)dialog.showModal()}

function updateScrollChrome(){scrollChromeFrame=null;var scrolled=window.scrollY>18;document.body.classList.toggle('uiScrolled',scrolled);document.body.classList.remove('headerCompact')}
function scheduleScrollChrome(){if(scrollChromeFrame)return;scrollChromeFrame=requestAnimationFrame(updateScrollChrome)}

function failedAction(message,retry){lastFailedAction=retry||null;toast(message,retry?{label:'Retry',run:function(){var action=lastFailedAction;lastFailedAction=null;return action&&action()}}:null)}
function notifyRosterUpdate(type,date){if(window.dispatchRosterPush)window.dispatchRosterPush(type,date)}

function openNightTeamNameDialog(){
  var base=cur(),dialog=byId('nightTeamNameDialog'),input=byId('nightTeamNameInput'),date=byId('nightTeamNameDate'),meta=byId('nightTeamNameMeta'),clear=byId('clearNightTeamNameBtn'),status=byId('nightTeamNameStatus'),row=base&&nightTeamIdentityFor(base.date),nickname=base?nightTeamNickname(base.date):'';
  if(!base||!dialog||!input)return;
  input.value=nickname;
  input.dataset.rosterDate=base.date;
  if(date)date.textContent='Shared across every roster night';
  if(meta){meta.textContent=row&&row.updated_by?'Last changed by '+row.updated_by+' · '+shortTime(row.updated_at):'Everyone in this shift will see the same name.';meta.classList.toggle('hidden',false)}
  if(clear)clear.classList.toggle('hidden',!nickname);
  if(status){status.textContent='';status.classList.remove('error')}
  if(dialog.showModal&&!dialog.open)dialog.showModal();
  setTimeout(function(){input.focus();input.select()},80)
}
window.openNightTeamNameDialog=openNightTeamNameDialog;

async function saveNightTeamName(clearName){
  var input=byId('nightTeamNameInput'),dialog=byId('nightTeamNameDialog'),save=byId('saveNightTeamNameBtn'),clear=byId('clearNightTeamNameBtn'),status=byId('nightTeamNameStatus');
  if(!input||!supa)return;
  var rosterDate=String(input.dataset.rosterDate||''),nickname=clearName?'':String(input.value||'').trim().replace(/\s+/g,' ');
  if(!/^20\d{2}-\d{2}-\d{2}$/.test(rosterDate))return;
  if(nickname.length>28){if(status){status.textContent='Keep the shift name to 28 characters or fewer.';status.classList.add('error')}return}
  if(sharedWritesBlocked()){if(status){status.textContent='Update Night Roster before changing the shared shift name.';status.classList.add('error')}return}
  if(!navigator.onLine||forcedOfflineSession){if(status){status.textContent='Reconnect before changing the shared shift name.';status.classList.add('error')}return}
  if(save)save.disabled=true;if(clear)clear.disabled=true;if(status){status.textContent=clearName?'Removing shared shift name…':'Saving shift identity…';status.classList.remove('error')}
  try{
    var result=await supa.rpc('set_night_team_identity_v51',{p_roster_date:rosterDate,p_nickname:nickname,p_client_version:APP_VERSION});
    if(result.error)throw result.error;
    await loadSharedData({background:true});
    if(dialog&&dialog.open)dialog.close();
    toast(clearName?'Shift name removed':('Shift named “'+nickname+'” across all roster nights'));
  }catch(error){
    recordAppDiagnostic('team-identity','save',error&&error.code||'failed');
    if(status){status.textContent='The shared shift name could not be saved. Try again.';status.classList.add('error')}
  }finally{if(save)save.disabled=false;if(clear)clear.disabled=false}
}
window.saveNightTeamName=saveNightTeamName;

function render(){
  if(!R.length||!currentUserProfile)return;
  var canonical=buildNightPlan(cur()),base=canonical.base,plan=canonical.staffing,r=canonical.effective,e=effective(r),count=plan.count,dutyTiming=canonical.timing;
  shadowNightPlanCheck(canonical);
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state){var runtimeNightContext=resolveNightContext(null,base.date);window.AnaestheticRuntime.state.night.set(nightSelectionMode==='manual'?'manual':runtimeNightContext.isCurrent?'automatic-current':'automatic-next')}
  ensureAutomaticLabourOrder(base,r);
  var labourPending=!r.sharedPagerThree&&r.mode!=='5'&&!canonical.provisional&&!labourOrderFor(r);
  var agreedPager=usesAgreedPagerOrder(r.date,count),pagerPeople=null;
  var roles=[['bFirst','First Part',r.first1+' + '+r.first2,'Works '+dutyTiming.firstPeriodDisplay+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')+' • Second break'],['bSecond','Second Part',r.second1+' + '+r.second2,'Works '+dutyTiming.secondPeriod+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')+' • First break']];
  if(r.sharedPagerThree){
    var pagerNames=threeWayPagerNames(r),openPager=pagerNames.filter(function(nurse){return nurse==='Unassigned'}).length;
    roles.push(['bPager','Shared Pager',pagerNames.filter(function(nurse){return nurse!=='Unassigned'}).join(' + ')||'Cover pending',openPager?openPager+' '+(openPager===1?'place':'places')+' to fill':threeWayPagerPeriods(r.date).join(' / ')]);
  }
  else if(r.mode!=='5'){
    if(agreedPager){
      var order=pagerOrderConfirmed(r);
      var pair=order?[order.first_part_name,order.second_part_name]:[r.pager,r.reliever];
      pagerPeople=pair.map(function(name,index){
        var pending=!order&&plan.unresolved.indexOf(index===0?'pager':'reliever')>=0;
        return {name:pending?'Unassigned':professionalName(name),period:order?(index===0?dutyTiming.firstPeriodDisplay:dutyTiming.secondPeriod):undefined};
      });
      roles.push(['bPager','Shared Pager',pair.filter(function(_,index){return pagerPeople[index].name!=='Unassigned'}).join(' + '),'Pager parts to agree']);
    }else if(count!==4){
      roles.push(['bPager','Pager',r.pager,labourRoleDetail(r.pager,r)]);
      roles.push(['bReliever','Reliever',r.reliever,labourRoleDetail(r.reliever,r)]);
    }
  }
  if(rosterReturnDate!==base.date)rosterReturnDate='';
  var returnButton=byId('returnToRosterBtn');if(returnButton)returnButton.classList.toggle('hidden',!rosterReturnDate);
  syncDateInputs(base.date);renderNightTeamIdentityContext(base.date);renderMyName();var personal=renderPersonalNight(base,r);renderRecentActivity(base.date);updateSmartNightButtons();
  byId('modeStatus').textContent=count+' nurse'+(count===1?'':'s');
  if(byId('changesModeStatus'))byId('changesModeStatus').textContent=count+' nurse'+(count===1?'':'s');
  byId('breakModeStatus').textContent=count+' nurse'+(count===1?'':'s');
  var decisionTasks=workflowTaskCount(base,plan,r),confirmNeeded=workflowNeedsConfirmation(base,decisionTasks),taskCount=decisionTasks||(confirmNeeded||plan.unresolved.length?1:0),absenceCount=changesFor(base.date).length,overtimeEntries=overtimeFor(base.date),overtimeCount=overtimeEntries.length;
  var firstTask=workflowTaskDetails(base,plan)[0]||'';
  if(r.mode==='7'&&!r.sharedPagerThree)roles.push(['b7','Seventh nurse',r.seventh,'Additional nurse · Break coordinated as required']);
  var extras=additionalNurses(plan);
  var roleModel=roles.map(function(c){var tone=roleIconType(c[0]);return{people:c[0]==='bPager'&&r.sharedPagerThree?threeWayPagerNames(r).map(function(name,index){return{name:professionalName(name),period:threeWayPagerPeriods(r.date)[index]}}):c[0]==='bPager'?pagerPeople:undefined,key:c[0],label:c[1],names:c[0]==='bReliever'&&plan.unresolved.indexOf('reliever')>=0?'Unassigned':c[0]==='b7'&&plan.requiresSeventhDecision?'Awaiting choice':professionalNames(c[2]),detail:c[0]==='bReliever'&&plan.unresolved.indexOf('reliever')>=0?'Choose a nurse in Changes':c[3],pagerOrder:c[0]==='bPager'&&agreedPager,tone:tone==='first'||tone==='second'||tone==='pager'||tone==='reliever'||tone==='seventh'?tone:'full',mine:isMine(c[2])}}),fivePerson=r.mode==='5'&&count>=5&&r.fullLW?{name:professionalName(r.fullLW),reason:'One nurse covers Labour Ward and Pager for the full night. Their break is coordinated when clinical cover allows.',mine:isMine(r.fullLW)}:null,nightDetail={nextShiftClockChange:nextShiftClockChangeNotice(base.date),staffingCalculation:staffingCalculation(base,plan),pagerCoverPending:plan.unresolved.length>0,pagerDrawFlow:!!(plan.sharedPagerThree&&count===7),pagerTombolaNotice:base.date>=SHARED_PAGER_START_DATE&&count===6&&(plan.changes.length||plan.overtime.length)?'Three-way Pager times open when seven nurses are working.':'',pagerTombola:pagerTombolaModel(base,plan,r),availableParts:availablePartsModel(base,plan),date:base.date,nurseCount:count,absenceCount:absenceCount,overtimeCount:overtimeCount,overtimeNames:overtimeEntries.map(function(o){return professionalName(o.nurse_name)}),taskCount:taskCount,decisionTasks:decisionTasks,confirmNeeded:confirmNeeded,alert:count!==6&&r.mode!=='5'?e.alert:'',firstTask:decisionTasks?firstTask:'',labourPending:labourPending&&!(personal&&personal.pending),breakLabel:personal&&personal.breakLabel||'',chatUnread:Number(byId('chatUnreadBadge')&&byId('chatUnreadBadge').textContent||0)||0,liveState:personalLiveStatus(base,personal),roles:roleModel,extras:extras.map(function(o){return o.nurse_name}),fivePerson:fivePerson,clockChange:clockChangeDetailFor(base.date),contextLabel:planIsProvisional(base)?'Provisional':nightDutyTiming(base.date).isClockChange?'Clock change':r.mode==='5'?'5-nurse arrangement':r.mode==='7'?'7-nurse arrangement':absenceCount||overtimeCount||workflowHasManualPlan(base)?'Updated night':'Standard night',currentPart:(function(){var context=resolveNightContext(null,base.date);if(!context.isCurrent||!context.selectedIsAutomatic||context.nowMs<context.timing.startUtc||context.nowMs>=context.timing.endUtc)return'';return context.nowMs<context.timing.handoverUtc?'first':'second'})(),dataFreshness:window.AnaestheticDomain&&window.AnaestheticDomain.freshness?window.AnaestheticDomain.freshness(lastSuccessfulSyncAt,navigator.onLine&&!forcedOfflineSession,appNowMs()).label:''};
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:night',{detail:nightDetail}));
  appStorage.setItem('anaes_selected_date',base.date);
  renderChanges(base,canonical);if(document.body.dataset.view==='roster')renderRoster();renderBreaks(canonical);bindTaskLinks();queueClockChangeAttention(base.date);
  if(currentUserProfile.user_role==='admin')renderAdmin();
  ensureNightHistory(base.date);updateNetworkStatus();save();
}

function goToChanges(target){
  show('changes');setChangesStep('allocation',false);
  setTimeout(function(){var el=document.querySelector(target||'#changesAllocationPane');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});var focus=el.querySelector('.needsDecision button, #fiveCoverStep button, [data-final-allocation], button:not(.hidden), select, summary, input');if(focus)focus.focus({preventScroll:true})}},260);
}

function bindTaskLinks(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-go-allocation]'),function(el){
    el.onclick=function(){goToChanges('#changesAllocationPane')};
    if(el.tagName!=='BUTTON'){el.setAttribute('role','button');el.setAttribute('tabindex','0');el.onkeydown=function(event){if(event.key==='Enter'||event.key===' '){event.preventDefault();goToChanges('#changesAllocationPane')}}}
  });
  function bindStaffingTarget(attribute,selector){Array.prototype.forEach.call(document.querySelectorAll('['+attribute+']'),function(el){el.onclick=function(){show('changes');setTimeout(function(){var target=document.querySelector(selector);if(target){target.scrollIntoView({behavior:'smooth',block:'start'});var field=target.querySelector('select,input');if(field)field.focus({preventScroll:true})}},180)}})}
  bindStaffingTarget('data-go-staffing','#changesStaffingPane');bindStaffingTarget('data-go-absence','.absenceSection');bindStaffingTarget('data-go-overtime','.overtimeSection');
  Array.prototype.forEach.call(document.querySelectorAll('[data-go-confirm]'),function(el){el.onclick=function(){show('changes');setChangesStep('confirm',true)}});
}

function recentOvertimeNames(){
  var values=[];try{values=JSON.parse(appStorage.getItem('anaes_recent_overtime_names')||'[]')}catch(error){}
  Object.keys(nightOvertime).forEach(function(date){(nightOvertime[date]||[]).forEach(function(item){values.push(item.nurse_name)})});
  var seen={};return values.map(normaliseNurseName).filter(function(name){var key=name.toLowerCase();if(!name||seen[key])return false;seen[key]=true;return true}).slice(-30).reverse();
}

function rememberOvertimeName(name){var names=recentOvertimeNames().filter(function(item){return item.toLowerCase()!==name.toLowerCase()});names.unshift(name);try{appStorage.setItem('anaes_recent_overtime_names',JSON.stringify(names.slice(0,30)))}catch(error){}}

function renderOvertimeSuggestions(){var list=byId('overtimeSuggestions');if(list)list.innerHTML=recentOvertimeNames().map(function(name){return'<option value="'+esc(name)+'"></option>'}).join('')}

function highlightSavedItem(containerId,name,attribute){var container=byId(containerId);if(!container)return;Array.prototype.forEach.call(container.children,function(item){if(String(item.getAttribute(attribute)||'').toLowerCase()===String(name).toLowerCase()){item.classList.add('savedPulse');setTimeout(function(){item.classList.remove('savedPulse')},1800)}})}

function earliestOvertimeAdd(date,name){
  var matches=(overtimeHistory[date]||[]).filter(function(h){return h.action==='added'&&String(h.nurse_name).toLowerCase()===String(name).toLowerCase()});
  matches.sort(function(a,b){return new Date(a.changed_at)-new Date(b.changed_at)});
  return matches[0]||null;
}

function selectedAllocationId(base,key,plan){
  var draft=allocationDrafts[base.date]||{};
  if(Object.prototype.hasOwnProperty.call(draft,key))return draft[key];
  var assigned=(plan||staffingPlan(base)).validAssignments.find(function(o){return o.allocation_key===key});
  return assigned?assigned.id:'';
}

function allocationPreview(base){
  var r=applyChanges(base),overtime=overtimeFor(base.date),plan=staffingPlan(base);
  plan.availableKeys.forEach(function(key){var id=selectedAllocationId(base,key,plan),entry=overtime.find(function(o){return o.id===id});if(entry){r[key]=entry.nurse_name;r.pendingAllocations=(r.pendingAllocations||[]).filter(function(pending){return pending!==key})}});
  return r;
}

function suggestedFourRoleAssignments(base){var raw=rawBaseForDate(base.date),names=nightWorkingNames(base);if(names.length!==4)return null;var assignments={mode:'4'};/* Four-nurse theatre choices stay explicit; never auto-fill the vacant role. */FOUR_NIGHT_ROLE_KEYS.forEach(function(key){var rostered=raw[key];assignments[key]=names.some(function(active){return canonicalNurseName(active)===canonicalNurseName(rostered)})?rostered:''});return assignments}
function suggestedFiveRoleAssignments(base){var raw=rawBaseForDate(base.date),names=nightWorkingNames(base);if(names.length!==5)return null;var assignments={mode:'5'},used=[],full=[raw.pager,raw.reliever].find(function(name){return names.some(function(active){return canonicalNurseName(active)===canonicalNurseName(name)})});assignments.fullLW=full||names[0];used.push(assignments.fullLW);['first1','first2','second1','second2'].forEach(function(key){var rostered=raw[key];if(names.some(function(active){return canonicalNurseName(active)===canonicalNurseName(rostered)})&&!used.some(function(name){return canonicalNurseName(name)===canonicalNurseName(rostered)})){assignments[key]=rostered;used.push(rostered)}});['first1','first2','second1','second2'].forEach(function(key){if(assignments[key])return;var next=names.find(function(name){return !used.some(function(saved){return canonicalNurseName(saved)===canonicalNurseName(name)})});assignments[key]=next;used.push(next)});return validRoleAssignmentsForNight(base,assignments)?assignments:null}
function currentRoleAssignments(base){var stored=nightRoleOverrides[base.date],assignments=stored&&stored.assignments;if(validRoleAssignmentsForNight(base,assignments))return Object.assign({},assignments);var working=nightWorkingNames(base);if(working.length===4)return suggestedFourRoleAssignments(base);if(working.length===5)return suggestedFiveRoleAssignments(base);var current=applyChanges(baseForDate(base.date)),normal={};CORE_ALLOCATION_KEYS.forEach(function(key){normal[key]=current[key]});if(working.length===7){var extra=working.find(function(name){return !CORE_ALLOCATION_KEYS.some(function(key){return sameNurse(current[key],name)})});normal.mode='7';normal.seventh=extra||working[6]}return normal}
function roleEditorAssignments(base){var draft=nightRoleOverrideDrafts[base.date];if(draft&&draft.assignments&&String(draft.assignments.mode)==='4')return Object.assign({},draft.assignments);if(draft&&validRoleAssignmentsForNight(base,draft.assignments))return Object.assign({},draft.assignments);return currentRoleAssignments(base)}
function roleAssignmentsDiffer(left,right){if(!left||!right||String(left.mode||'6')!==String(right.mode||'6'))return true;return roleAssignmentKeys(left).some(function(key){return String(left[key]||'')!==String(right[key]||'')})}

function nightRoleDraftBasis(base,baseline){
  var current=baseline||currentRoleAssignments(base),saved=nightRoleOverrides[base.date];
  return JSON.stringify([current&&current.mode||'6',current&&roleAssignmentKeys(current).map(function(key){return canonicalNurseName(current[key]||'')}),nightWorkingNames(base).map(canonicalNurseName).sort(),saved&&saved.reason||'',saved&&saved.updated_at||'']);
}
function nightRoleDraftStale(base,draft,baseline){return !!(draft&&draft.basis&&draft.basis!==nightRoleDraftBasis(base,baseline))}
function selectDraftNightRole(base,key,chosen){
  var draft=nightRoleOverrideDrafts[base.date],baseline=currentRoleAssignments(base);
  if(!assignmentSheetAllows(base.date)||nightRoleDraftStale(base,draft,baseline))return;
  var assignments=roleEditorAssignments(base),keys=roleAssignmentKeys(assignments);
  if(!assignments||keys.indexOf(key)<0)return;
  var source=keys.find(function(candidate){return canonicalNurseName(assignments[candidate])===canonicalNurseName(chosen)}),previous=assignments[key];
  if(source&&source!==key)assignments[source]=previous;
  assignments[key]=chosen;
  if(roleAssignmentsDiffer(assignments,baseline))nightRoleOverrideDrafts[base.date]={assignments:assignments,reason:draft&&draft.reason||'',basis:draft&&draft.basis||nightRoleDraftBasis(base,baseline)};
  else delete nightRoleOverrideDrafts[base.date];
  renderChanges(base);
}

function nightRoleOverrideModel(base){
  if(!nightRoleOverrideAvailable)return{notice:'Night-only role changes need the current database update. The normal calculated roster remains available.'};
  var working=nightWorkingNames(base);if(working.length<4)return{notice:'Custom roles are unavailable while fewer than four nurses are working. Restore enough cover for both theatre parts first.'};
  var stored=nightRoleOverrides[base.date],draft=nightRoleOverrideDrafts[base.date],current=roleEditorAssignments(base),baseline=currentRoleAssignments(base);if(!current||!baseline)return{notice:'Night roles are not available for this night yet.'};
  if(stored&&!validRoleAssignmentsForNight(base,stored.assignments))stored=null;
  var stale=nightRoleDraftStale(base,draft,baseline),keys=roleAssignmentKeys(current),fourMode=current.mode==='4',fiveMode=current.mode==='5',sevenMode=current.mode==='7',dirty=!!(draft&&roleAssignmentsDiffer(draft.assignments,baseline)),valid=validRoleAssignmentsForNight(base,current),labels={first1:'First Part · nurse 1',first2:'First Part · nurse 2',second1:'Second Part · nurse 1',second2:'Second Part · nurse 2',pager:'Pager',reliever:'Reliever',fullLW:'Full-night Labour Ward / Pager',seventh:'Seventh nurse'},names=(fourMode||fiveMode||sevenMode)?working:keys.map(function(key){return current[key]});
  var sharedPager=sevenMode&&usesThreeWayPager(base.date,working.length);
  if(usesAgreedPagerOrder(base.date,working.length)){labels.pager='Pager nurse 1';labels.reliever='Pager nurse 2';}
  if(sharedPager){var pagerPeriods=threeWayPagerPeriods(base.date);THREE_WAY_PAGER_KEYS.forEach(function(key,index){labels[key]=allocationLabel(key,true)+' · '+pagerPeriods[index]})}
  return{periods:{first:nightDutyTiming(base.date).firstPeriodDisplay,second:nightDutyTiming(base.date).secondPeriod},mode:String(current.mode||'6'),present:names.map(function(name){return{value:name,label:professionalName(name)}}),guidance:fourMode?'Keep the existing theatre parts and choose who fills the vacancy, then save before agreeing the four Pager turns below.':fiveMode?'Arrange the five nurses working this night across four theatre roles and one full-night Labour Ward / Pager role. Each nurse is used once.':sharedPager?'The three Pager slots are listed in handover order from 23:30. Swap nurses between roles to change the order.':sevenMode?'Arrange all seven nurses working this night across the theatre, Pager, Reliever and Seventh nurse roles. Each nurse is used once.':'Choose a different nurse in any role. The two people swap automatically, so no one is duplicated.',summary:stored?(fourMode?'Four-nurse theatre arrangement saved':fiveMode?'Custom five-nurse roles are active':sevenMode?'Custom seven-nurse roles are active':'Night-only roles are active'):(fourMode?'Choose who fills the vacant theatre position':fiveMode?'Optional custom five-nurse arrangement':sevenMode?'Optional custom seven-nurse arrangement':'Optional · roster rotation stays unchanged'),saving:nightRoleSaveInFlight,open:(fourMode&&!stored)||!!draft,stored:!!stored,dirty:dirty,stale:stale,reason:draft&&draft.reason||'',canSave:!stale&&!nightRoleSaveInFlight&&valid&&dirty&&!!normaliseNurseName(draft&&draft.reason||'')&&navigator.onLine,keys:keys.map(function(key){return{key:key,label:labels[key],fullWidth:key==='fullLW'||key==='seventh'}}),names:names.map(function(name){return{value:name,label:professionalName(name)}}),assignments:current};
}

async function saveNightRoleOverride(base){
  if(nightRoleSaveInFlight||!assignmentSheetAllows(base.date))return;
  if(!requireOnline()){formMessage('nightRoleFeedback','Reconnect before saving these assignments.','error');return}var draft=nightRoleOverrideDrafts[base.date],reason=normaliseNurseName(draft&&draft.reason||'');
  if(nightRoleDraftStale(base,draft)){renderChanges(cur());return}
  if(!draft||!validRoleAssignmentsForNight(base,draft.assignments)||!roleAssignmentsDiffer(draft.assignments,currentRoleAssignments(base))){formMessage('nightRoleFeedback','Review the current team and change an assignment before saving.','error');toast('Change a role before saving');return}if(!reason){formMessage('nightRoleFeedback','Add a short reason for this night-only change.','error');toast('Add a short reason for the night-only change');var field=byId('nightRoleReason');if(field)field.focus();return}
  nightRoleSaveInFlight=true;renderChanges(base);
  var previous=nightRoleOverrides[base.date]?JSON.parse(JSON.stringify(nightRoleOverrides[base.date])):null,button=byId('saveNightRolesBtn');if(button){button.disabled=true;button.textContent='Saving…'}setSync('saving','Saving night-only roles');formMessage('nightRoleFeedback','Saving assignments…','');
  try{var expectedAssignments=JSON.parse(JSON.stringify(draft.assignments)),result=await runRosterMutation('roles:save:'+base.date,function(commandId,expectedSyncRevision){if(nightRoleDraftStale(baseForDate(base.date),draft))return{error:{code:'LOCAL_ROLE_DRAFT_STALE'}};return supa.rpc('apply_night_role_override_v57',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'save',p_assignments:expectedAssignments,p_override_reason:reason,p_history_reason:reason})},function(){var stored=nightRoleOverrides[base.date]&&nightRoleOverrides[base.date].assignments;return !!(stored&&JSON.stringify(stored)===JSON.stringify(expectedAssignments))});
  if(result&&result.error&&result.error.code==='LOCAL_ROLE_DRAFT_STALE'){setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage);return}
  if(missingRpc(result)){setSync('error','Database update required');formMessage('nightRoleFeedback','Update the database before saving these assignments. Nothing was changed.','error');toast('Seven-nurse night-only changes require the current database update. Nothing was changed.');if(button){button.disabled=false;button.textContent='Save assignments'}return}if(rpcError(result,'nightRoleFeedback'))return;delete nightRoleOverrideDrafts[base.date];await loadSharedData();notifyRosterUpdate('roles',base.date);toast('Saved for this night only. The permanent rotation is unchanged.',{label:'Undo',run:function(){return undoNightRoleChange(base.date,previous)}});}catch(error){formMessage('nightRoleFeedback','The assignments could not be saved. Your selections are still here.','error');toast('The role change could not be saved. Your selections are still here.')}finally{nightRoleSaveInFlight=false;if(currentUserProfile&&R.length)renderChanges(cur())}
}

async function resetNightRoleOverride(base){
  if(!assignmentSheetAllows(base.date)||nightRoleDraftStale(base,nightRoleOverrideDrafts[base.date])||!requireOnline()||!confirm('Restore the rostered roles for this night?'))return;setSync('saving','Restoring rostered roles');var stored=nightRoleOverrides[base.date]?JSON.parse(JSON.stringify(nightRoleOverrides[base.date])):null,result=await runRosterMutation('roles:reset:'+base.date,function(commandId,expectedSyncRevision){return supa.rpc('apply_night_role_override_v57',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'reset',p_assignments:null,p_override_reason:null,p_history_reason:'Restored rostered roles'})},function(){return !nightRoleOverrides[base.date]});if(missingRpc(result)){setSync('error','Database update required');toast('This action requires database schema 36. Nothing was changed.');return}if(rpcError(result,'nightRoleFeedback'))return;delete nightRoleOverrideDrafts[base.date];await loadSharedData();notifyRosterUpdate('roles',base.date);toast('Rostered roles restored',{label:'Undo',run:function(){return undoNightRoleChange(base.date,stored)}});
}

async function undoNightRoleChange(date,previous){
  if(!requireOnline())return;setSync('saving','Undoing role change');var expected=previous&&previous.assignments?JSON.parse(JSON.stringify(previous.assignments)):null,result=await runRosterMutation('roles:undo:'+date,function(commandId,expectedSyncRevision){return supa.rpc('apply_night_role_override_v57',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:date,p_action:previous?'save':'reset',p_assignments:expected,p_override_reason:previous&&previous.reason||'Previous night-only arrangement',p_history_reason:'Undid the latest role change'})},function(){var current=nightRoleOverrides[date]&&nightRoleOverrides[date].assignments;return expected?!!(current&&JSON.stringify(current)===JSON.stringify(expected)):!current});if(missingRpc(result)){setSync('error','Database update required');toast('Undo requires database schema 36. Nothing was changed.');return}if(rpcError(result))return;await loadSharedData();notifyRosterUpdate('roles',date);toast('Role change undone')
}

function updateConfirmationControls(confirmNeeded,tasks,coverPending,pagerBlocked,staleDraft){
  var review=byId('allocationDraftReview');if(review)review.hidden=!staleDraft;
  var reviewButton=byId('reviewLatestCoverBtn');if(reviewButton)reviewButton.disabled=allocationSaveInFlight;
  var button=byId('saveAllocationsBtn');
  if(button){
    button.classList.toggle('hidden',!confirmNeeded);
    button.dataset.workflowBlocked=!confirmNeeded||tasks||allocationSaveInFlight||staleDraft?'true':'false';
    button.disabled=button.dataset.workflowBlocked==='true'||!navigator.onLine||forcedOfflineSession||sharedWritesBlocked();
    if(!allocationSaveInFlight)button.textContent='Confirm plan';
  }
  var coverButton=byId('saveCoverAllocationsBtn');
  if(coverButton){
    coverButton.classList.toggle('hidden',!coverPending);
    coverButton.dataset.workflowBlocked=tasks||pagerBlocked||allocationSaveInFlight||staleDraft?'true':'false';
    coverButton.disabled=coverButton.dataset.workflowBlocked==='true'||!navigator.onLine||forcedOfflineSession||sharedWritesBlocked();
    if(allocationSaveInFlight)coverButton.textContent='Saving…';
  }
}

function updateAllocationSaveControl(base,plan){
  plan=plan||staffingPlan(base);var tasks=workflowTaskCount(base,plan),confirmNeeded=workflowNeedsConfirmation(base,tasks);
  var pagerForm=pagerOrderForm(base,plan),pagerRequired=usesAgreedPagerOrder(base.date,plan.count)&&(!pagerForm||pagerForm.needsSave);
  updateConfirmationControls(confirmNeeded&&byId('changesConfirmPane').classList.contains('readyToConfirm'),tasks,plan.unresolved.length>0&&plan.count>=5||pagerRequired&&!!pagerForm,pagerRequired&&(!pagerForm||!pagerForm.first),coverDraftStale(base));
}

function seventhDecisionCard(plan){
  if(plan.count<7||!plan.seventhChoice)return'';
  var choice=plan.seventhChoice;
  if(choice.source==='overtime')return'<div class="seventhDecisionCard confirmed"><div class="decisionEyebrow">Seventh-nurse rotation</div><h3>Overtime nurse takes the seventh position</h3><div class="time">This is the scheduled overtime turn. Choose the overtime nurse in the seventh-nurse allocation below.</div></div>';
  var original=allocationLabel(choice.vacatedKey),fallback=choice.fallback?'<div class="decisionFallback">'+esc(choice.scheduled)+' is absent, so '+esc(professionalName(choice.nurse))+' is the next available permanent nurse in the seventh rotation.</div>':'';
  return'<div class="seventhDecisionCard '+(plan.requiresSeventhDecision?'needsDecision':'confirmed')+'"><div class="decisionEyebrow">Seventh-nurse decision</div><h3>'+esc(professionalName(choice.nurse))+': '+esc(original)+' → seventh nurse</h3>'+fallback+'<div class="decisionButtons"><button type="button" class="'+(plan.seventhDecision==='rotation'?'selected':'')+'" data-seventh-decision="rotation" aria-pressed="'+String(plan.seventhDecision==='rotation')+'"><b>Use seventh rotation</b><small>Overtime fills '+esc(original)+'</small></button><button type="button" class="'+(plan.seventhDecision==='overtime'?'selected':'')+'" data-seventh-decision="overtime" aria-pressed="'+String(plan.seventhDecision==='overtime')+'"><b>Keep original role</b><small>Overtime fills Seventh nurse</small></button></div>'+(plan.requiresSeventhDecision?'':'<div class="decisionSaved">Choice selected · save the allocations below.</div>')+'</div>';
}

function chooseSeventhDecision(base,decision){
  if(!canEditCoverDraft(base))return;
  if(decision!=='rotation'&&decision!=='overtime')return;
  var plan=staffingPlan(base),choice=plan.seventhChoice;if(!choice||choice.source!=='permanent')return;
  seventhDecisionDrafts[base.date]=decision;
  if(allocationDrafts[base.date]){delete allocationDrafts[base.date].seventh;delete allocationDrafts[base.date][choice.vacatedKey]}
  render();
  setTimeout(function(){var card=document.querySelector('.seventhDecisionCard');if(card)card.scrollIntoView({behavior:'smooth',block:'center'})},120);
}

function renderChanges(base,nightPlan){
  syncAssignmentSheetNight(base.date);
  var canonical=nightPlan&&nightPlan.date===base.date?nightPlan:buildNightPlan(base);
  var changes=changesFor(base.date),absentLower=changes.map(function(c){return c.absent_name.toLowerCase()}),names=activeNames(base).filter(function(n){return absentLower.indexOf(n.toLowerCase())<0});
  var overtime=overtimeFor(base.date),plan=canonical.staffing,history=staffingHistoryFor(base.date),expanded=!!historyExpandedDates[base.date];
  updateStaffingActionAvailability();
  var extraIds=additionalNurses(plan).map(function(o){return o.id});
  byId('fiveCoverStep').innerHTML=fiveCoverHtml(base,plan);
  var seventhInfo=seventhDecisionCard(plan);
  byId('allocationSummary').innerHTML=seventhInfo;
  var groupPager=canGroupPagerCover(plan)&&plan.unresolved.length>0;
  var allocationDraft=allocationDrafts[base.date]||{},pagerPeriods=plan.sharedPagerThree?threeWayPagerPeriods(base.date):null;
  var allocationRows=overtime.length&&plan.availableKeys.length&&!plan.complete?plan.availableKeys.filter(function(key){return !groupPager||!isSharedPagerSlot(key)}).map(function(key){
    var pagerCopy=sixNurseAllocationCopy(key,plan,base.date);
    var assigned=plan.validAssignments.find(function(o){return o.allocation_key===key});
    var selectedId=Object.prototype.hasOwnProperty.call(allocationDraft,key)?allocationDraft[key]:(assigned?assigned.id:'');
    return{key:key,label:pagerCopy?pagerCopy.label:allocationLabel(key,plan.sharedPagerThree),breakLabel:pagerCopy?pagerCopy.detail:pagerPeriods&&isSharedPagerSlot(key)?pagerPeriods[THREE_WAY_PAGER_KEYS.indexOf(key)]:allocationBreak(key),selectedId:selectedId,options:overtime.map(function(o){return{id:o.id,name:o.nurse_name}})};
  }):[];
  var allocationMessage=plan.requiresCoverageChoice?'The overtime choices will appear after the reliever allocation is saved.':plan.requiresSeventhDecision?'Choose the seventh-nurse option above. The correct overtime allocation will then appear here.':'There are no required allocations to finalise.';
  updateAllocationSaveControl(base);renderOvertimeSuggestions();
  var visible=expanded?history:history.slice(0,15);
  var changeDetail={
    date:base.date,dateLabel:fmt(base.date),currentAssignments:plan.complete&&!plan.sharedPagerThree?confirmationPlanRows(applyChanges(base),labourOrderFor(applyChanges(base))):[],sevenNurseReview:sevenNurseAssignmentReview(base,plan),groupPager:groupPager,simplifiedCover:!!(plan.sharedPagerThree&&plan.count===7),availableParts:availablePartsModel(base,plan),
    absences:changes.map(function(c){return{id:c.id,kind:'absence',name:professionalName(c.absent_name),status:'Absent',meta:(c.reason||'Absence')+' · Updated by '+(c.updated_by||'Shift member')+' at '+shortTime(c.updated_at)}}),
    overtime:overtime.map(function(o){var valid=plan.validAssignments.some(function(item){return item.id===o.id}),extra=extraIds.indexOf(o.id)>=0,added=earliestOvertimeAdd(base.date,o.nurse_name),when=added?added.changed_at:o.updated_at,who=added?added.changed_by:o.updated_by;return{id:o.id,kind:'overtime',name:o.nurse_name,status:extra?'Additional staff · as required':valid?(function(key){var copy=sixNurseAllocationCopy(key,plan,base.date);return copy?copy.label:allocationLabel(key,plan.sharedPagerThree)})(plan.validAssignments.find(function(item){return item.id===o.id}).allocation_key):'Awaiting allocation',needsAllocation:!valid&&!extra,meta:'Added by '+(who||'Shift member')+' at '+shortTime(when)}}),
    history:visible.map(function(h){return{label:h.label,type:h.type,title:h.title,detail:h.detail||'',meta:(h.changed_by||'Shift member')+' · '+shortTime(h.changed_at)}}),historyTotal:history.length,historyStatus:historyErrorDates[base.date]?'error':historyLoadedDates[base.date]?'loaded':(!navigator.onLine||forcedOfflineSession)?'offline':'loading',historyExpanded:expanded,historyHasMore:!!(historyPageState[base.date]&&historyPageState[base.date].has_more),coverDraftStale:coverDraftStale(base),allocations:allocationRows,allocationMessage:allocationMessage,forms:{names:names.map(function(n){return{value:n,label:professionalName(n)}}),editing:(changes.find(function(item){return item.id===editingAbsenceId})||null),overtimeSuggestions:recentOvertimeNames()},roleOverride:nightRoleOverrideModel(base)
  };
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:changes',{detail:changeDetail}));
  Array.prototype.forEach.call(document.querySelectorAll('[data-final-allocation]'),function(select){select.onchange=function(){selectCoverDraft(base,select.getAttribute('data-final-allocation'),select.value)}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-seventh-decision]'),function(button){button.onclick=function(){chooseSeventhDecision(base,button.getAttribute('data-seventh-decision'))}});
  var coverButton=byId('saveFiveCoverBtn');if(coverButton)coverButton.onclick=saveFiveCover;
  updateChangesWorkflow(base,plan);
  updateOfflineControls();
}

var staffingSaveInFlight=false;
function updateStaffingActionAvailability(){
  var absence=byId('saveChangeBtn'),absenceName=byId('absentName'),overtime=byId('addOvertimeBtn'),overtimeName=byId('overtimeName'),offline=!navigator.onLine||forcedOfflineSession,writeBlocked=sharedWritesBlocked();
  if(absence)absence.disabled=staffingSaveInFlight||offline||!absenceName||!absenceName.value||writeBlocked;
  if(overtime)overtime.disabled=staffingSaveInFlight||offline||!overtimeName||!normaliseNurseName(overtimeName.value)||writeBlocked;
}
function editNightChange(id){
  if(staffingSaveInFlight||!changesFor(cur().date).some(function(item){return item.id===id}))return;
  editingAbsenceId=id;
  renderChanges(cur());
}
function cancelAbsenceEdit(){editingAbsenceId=null;renderChanges(cur())}

function staffingSaveState(mode,saving,saved){
  staffingSaveInFlight=saving;
  updateStaffingActionAvailability();
  window.dispatchEvent(new CustomEvent('roster:staffing-save',{detail:{mode:mode,saving:saving,saved:saved}}));
}

async function saveStaffingRecord(mode,base,key,execute,verify,success,undo,onSaved){
  var messageId=mode==='absence'?'absenceFormMessage':'overtimeFormMessage',owner=currentUser,session=startupAttempt,result;
  staffingSaveState(mode,true,false);
  formMessage(messageId,'Saving…','');
  setSync('saving','Saving staffing change');
  try{
    try{result=await runRosterMutation(key,execute,verify,true)}
    catch(error){
      if(currentUser!==owner||startupAttempt!==session)return;
      setSync('error','Save unconfirmed');
      formMessage(messageId,'We couldn’t confirm the save. Your entry is still here. Check the connection, then try again.','error');
      return;
    }
    if(currentUser!==owner||startupAttempt!==session)return;
    if(missingRpc(result))result={error:result.error,atomicRequired:true};
    if(rpcError(result,messageId))return;
    if(mode==='absence')editingAbsenceId=null;
    if(onSaved)onSaved();
    staffingSaveState(mode,true,true);
    setSync('','Saved · refreshing');
    toast(success);
    if(!result.recovered)try{notifyRosterUpdate('staffing',base.date)}catch(error){recordAppDiagnostic('mutation',mode,'notification-failed')}
    var refreshed=false;
    try{refreshed=!!(await loadSharedData({background:true}))&&!forcedOfflineSession&&sharedSyncState==='live'}
    catch(error){recordAppDiagnostic('mutation',mode,'post-save-refresh-failed')}
    if(currentUser!==owner||startupAttempt!==session)return;
    if(!refreshed||!verify()){scheduleSharedReload();setSync('stale','Saved · refresh pending')}
    else if(undo&&!result.recovered)toast(success,{label:'Undo',run:undo});
  }finally{staffingSaveState(mode,false,false)}
}


function buildNightPlan(base,savedOnly){
  base=base||cur();var plan=staffingPlan(base),r=applyChanges(base),timing=nightDutyTiming(base.date),provisional=plan.count<5||plan.requiresCoverageChoice||plan.requiresSeventhDecision||plan.unresolved.length>0,labour=labourOrderFor(r,savedOnly),tasks=workflowTaskDetails(base,plan),status=nightPlanStatuses[base.date]||null;
  if(!labour&&!provisional&&r.mode!=='5'&&!r.sharedPagerThree&&!usesAgreedPagerOrder(r.date,plan.count))labour={roster_date:r.date,first_part_name:r.pager,second_part_name:r.reliever,automatic:true};
  return{date:base.date,base:base,effective:r,staffing:plan,timing:timing,provisional:provisional,labourOrder:labour,labourPending:!r.sharedPagerThree&&r.mode!=='5'&&!provisional&&!labour,tasks:tasks,revision:status?Number(status.revision||0):0,confirmed:!!(status&&status.published_at&&!planNeedsConfirmation(base,0))};
}

function breakData(r,nightPlan){
  var base=nightPlan&&nightPlan.base||baseForDate(r.date),plan=nightPlan&&nightPlan.staffing||staffingPlan(base),timing=nightPlan&&nightPlan.timing||nightDutyTiming(r.date);
  if(plan.count<5)return{first:[],second:[],notes:['Breaks cannot be finalised while only '+plan.count+' nurses are recorded. Add sufficient overtime cover and complete the allocations first.']};
  var first=[r.second1,r.second2],second=[r.first1,r.first2],notes=[];
  if(r.mode==='5')notes.push(professionalName(r.fullLW)+' covers Labour Ward / Pager for the full night. Their break is coordinated during the shift when clinical cover allows.');
  else if(r.sharedPagerThree){
    var draw=plan.count===7?pagerTombolaModel(base,plan,r):null;
    if(plan.count===7&&(!draw||!draw.saved))notes.push('Pager times have not been assigned yet.');
    else{var periods=threeWayPagerPeriods(r.date);threeWayPagerNames(r).forEach(function(name,index){notes.push('Pager turn '+(index+1)+': '+professionalName(name)+' • '+periods[index]+'.')})}
    notes.push(THREE_WAY_PAGER_GUIDANCE+'.');
  }
  else{
    var order=nightPlan?nightPlan.labourOrder:labourOrderFor(r);
    if(order){
      first.push(order.second_part_name);second.push(order.first_part_name);
      notes.push('First part Labour Ward / Pager: '+professionalName(order.first_part_name)+' • '+timing.firstPeriodDisplay+' • Second break.');
      notes.push('Second part Labour Ward / Pager: '+professionalName(order.second_part_name)+' • '+timing.secondPeriod+' • First break.');
    }else{
      notes.push(professionalName(r.pager)+' and '+professionalName(r.reliever)+' still need to decide who works each part of Labour Ward / Pager.');
      notes.push('Whoever works the first part takes second break. Whoever works the second part takes first break.');
    }
    if(r.mode==='7')notes.push(professionalName(r.seventh)+' is the seventh nurse and coordinates a break as required.');
  }
  var extras=additionalNurses(plan);if(extras.length)notes.push(extras.map(function(o){return o.nurse_name}).join(' + ')+' remain additional staff and take breaks as required.');
  return{first:first,second:second,notes:notes};
}

function renderBreaks(nightPlan){
  var model=nightPlan&&nightPlan.date===cur().date?nightPlan:buildNightPlan(cur()),base=model.base,r=model.effective,plan=model.staffing,staffingPending=model.provisional,labourPending=!r.sharedPagerThree&&r.mode!=='5'&&!model.labourOrder,pending=staffingPending||labourPending,count=plan.count,b=staffingPending?{first:[],second:[],notes:['Breaks are pending until the required staffing and allocations are finalised.']}:breakData(r,model);
  var fourRoles=plan.count===4&&fourNurseTheatreRoles(base);if(fourRoles)b={first:[fourRoles.second1,fourRoles.second2],second:[fourRoles.first1,fourRoles.first2],notes:['Provisional theatre-based groups. Coordinate breaks with the agreed Pager turns and available clinical cover.']};
  byId('breakDatePick').value=r.date;byId('breakModeStatus').textContent=count+' nurse'+(count===1?'':'s');
  var name=myName(),personal=personalAllocation(base,r,name),duty=personal.key;
  if(duty==='unallocated'&&!nightWorkingNames(base).some(n=>sameNurse(n,name)))duty='off';
  var absenceCount=changesFor(base.date).length,timing=model.timing,detail={duty,breakLabel:personal.breakLabel,date:r.date,formattedDate:fmt(r.date),nurseCount:count,absenceCount:absenceCount,pending:pending,pendingReason:fourRoles?'Four-person cover remains provisional. Coordinate breaks with Pager cover.':staffingPending?'Complete the remaining staffing allocation.':'Review the Labour Ward allocation.',labourPending:labourPending,provisionalFour:!!fourRoles,first:b.first.map(professionalName),second:b.second.map(professionalName),notes:b.notes,highlightedName:professionalName(name),firstDutyPeriod:timing.firstPeriodDisplay,secondDutyPeriod:timing.secondPeriod,dutyStartUtc:timing.startUtc,handoverUtc:timing.handoverUtc,dutyEndUtc:timing.endUtc,clockChange:clockChangeDetailFor(r.date),revision:model.revision,confirmed:model.confirmed};
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:breaks',{detail:detail}));
}

var fullRosterSnapshot=null;
function rosterSearchText(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function buildFullRosterRows(){
  return R.map(function(original,i){
    var base=Object.assign({},original);base.mode=String(baseEstablishmentSize(base));
    var r=applyChanges(base),changes=changesFor(base.date),overtime=overtimeFor(base.date),plan=staffingPlan(base),count=plan.count,extras=additionalNurses(plan),liveCount=changes.length+overtime.length,labourPending=!r.sharedPagerThree&&r.mode!=='5'&&plan.complete&&usesAgreedPagerOrder(r.date,count)&&!labourOrderFor(r),dutyTiming=nightDutyTiming(base.date);
    var review=savedNightReviewLabel(base,plan,r),status=review|| (nightRoleOverrides[base.date]?'Agreed night-only role change':liveCount?liveCount+' live staffing update'+(liveCount>1?'s':''):dutyTiming.isClockChange?'Clock change night • equal handover '+dutyTiming.handoverDisplay:'Standard calculated rotation');
    var members=nightWorkingNames(base).map(professionalName),dateLabel=fmt(r.date);
    var text=rosterSearchText(JSON.stringify(base)+' '+JSON.stringify(r)+' '+JSON.stringify(changes)+' '+JSON.stringify(overtime)+' '+members.join(' ')+' '+changes.map(function(change){return professionalName(change.absent_name)}).join(' ')+' '+dateLabel);
    var details=[{label:'First part',values:[professionalName(r.first1),professionalName(r.first2),dutyTiming.firstPeriodDisplay+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')],tone:'first'},{label:'Second part',values:[professionalName(r.second1),professionalName(r.second2),dutyTiming.secondPeriod+(dutyTiming.isClockChange?' · '+formatDutyHours(dutyTiming.partHours)+' actual':'')],tone:'second'}];
    if(count<5)details.push({label:'Status',values:['Additional overtime cover required'],tone:'warning'});
    else if(r.mode==='5')details.push({label:'Full-night Labour Ward / Pager',values:[professionalName(r.fullLW),'00:00–07:00'],tone:'reliever'});
    else if(r.sharedPagerThree)details.push({label:'Shared Labour Ward / Pager',values:plan.count===7&&(review==='Staffing decisions pending'||review==='Pager times to assign')?threeWayPagerNames(r).map(professionalName):threeWayPagerLines(r),tone:'pager'});
    else{var order=labourOrderFor(r,true)||(plan.complete&&!usesAgreedPagerOrder(r.date,count)?{first_part_name:r.pager,second_part_name:r.reliever}:null);if(order){details.push({label:'Pager turn 1',values:[professionalName(order.first_part_name),dutyTiming.firstPeriodDisplay],tone:'pager'});details.push({label:'Pager turn 2',values:[professionalName(order.second_part_name),dutyTiming.secondPeriod],tone:'reliever'})}}
    if(labourPending)details.push({label:'Shared Pager',values:[professionalName(r.pager),professionalName(r.reliever),'Parts to agree'],tone:'pager'});
    if(r.mode==='7'&&!r.sharedPagerThree)details.push({label:'Seventh nurse',values:[professionalName(r.seventh)]});
    if(extras.length)details.push({label:'Additional',values:extras.map(function(o){return o.nurse_name+' · as required'})});
    if(changes.length)details.push({label:'Absences',values:changes.map(function(c){return professionalName(c.absent_name)+' · '+(c.reason||'Unavailable')}),tone:'warning'});
    if(overtime.length)details.push({label:'Overtime',values:overtime.map(function(o){var allocated=plan.availableKeys.indexOf(o.allocation_key)>=0,extra=extras.some(function(x){return x.id===o.id});return o.nurse_name+' · '+(extra?'as required':allocated?(sixNurseAllocationCopy(o.allocation_key,plan,base.date)||{label:allocationLabel(o.allocation_key,plan.sharedPagerThree)}).label:'allocation to decide')})});
    var rosteredBase=rawBaseForDate(base.date),rosteredMembers=CORE_ALLOCATION_KEYS.map(function(key){return rosteredBase[key]}).filter(Boolean).map(professionalName);
    if(nightRoleOverrides[base.date])details.push({label:'Role change',values:[nightRoleOverrides[base.date].reason||'Agreed night-only roles'],tone:'warning'});if(r.notes)details.push({label:'Notes',values:[r.notes]});return {text:text,card:{index:i,date:dateLabel,isoDate:base.date,status:status,count:count,short:count<5,needsReview:!!review,hasAbsence:changes.length>0,members:members,rosteredMembers:rosteredMembers,details:details}};
  });
}
function renderRoster(reuseSnapshot){
  var q=rosterSearchText(byId('search').value).trim(),f=byId('filter').value||'all';
  if(!R.length){
    fullRosterSnapshot=null;byId('range').textContent='No published nights yet';
    if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:full-roster',{detail:{cards:[],selectedMonth:'',filter:f,periodTotals:{}}}));
    return;
  }
  if(reuseSnapshot!==true||!fullRosterSnapshot||fullRosterSnapshot.roster!==R){
    fullRosterSnapshot={roster:R,rows:buildFullRosterRows()};
    byId('range').innerHTML='<b>'+R.length+'</b> published nights • '+fmt(R[0].date)+' to '+fmt(R[R.length-1].date);
  }
  var cards=[],periodTotals={};
  function recordTotal(period,card){
    var total=periodTotals[period]||(periodTotals[period]={nights:0,short:0,review:0});
    total.nights++;if(card.short)total.short++;if(card.needsReview)total.review++;
  }
  fullRosterSnapshot.rows.forEach(function(row){
    if(q&&row.text.indexOf(q)<0)return;
    var card=row.card;
    recordTotal(card.isoDate.slice(0,7),card);recordTotal('all',card);
    if(f==='all'||f==='short'&&card.short||f==='review'&&card.needsReview||f==='absence'&&card.hasAbsence||f==='7'&&card.count>=7||String(card.count)===f)cards.push(card);
  });
  if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:full-roster',{detail:{cards:cards,selectedMonth:cur().date.slice(0,7),filter:f,periodTotals:periodTotals}}));
}

function requireOnline(){
  if(!navigator.onLine||forcedOfflineSession){setSync('offline','Offline • saved information');toast('The shared roster is unavailable. Your entries remain on screen and can be saved after the connection returns.');return false}
  if(sharedWritesBlocked()){setSync('error',compatibilityNeedsUpdate()?'Update required':'Editing paused');toast(sharedWriteNotice());renderWriteGuardState();return false}
  return true;
}

function formMessage(id,message,state){
  var el=byId(id);if(!el)return;
  if(id==='allocationFormMessage'){
    var mirror=byId('coverAllocationFeedback');
    if(mirror){mirror.textContent=message||'';mirror.className='formMessage'+(state?' '+state:'');}
  }
  if(id==='allocationFormMessage'&&window.dispatchEvent&&typeof CustomEvent==='function'){
    if(el.dataset.reactReady!=='true')el.textContent=message||'';
    el.className='formMessage'+(state?' '+state:'');
    window.dispatchEvent(new CustomEvent('roster:changes-feedback',{detail:{message:message||'',state:state||''}}));
    return;
  }
  el.textContent=message||'';el.className='formMessage'+(state?' '+state:'');
}

function showButtonConfirmation(button,restoredLabel){if(!button)return;setTimeout(function(){if(!button.isConnected)return;button.classList.add('saveConfirmed');button.textContent='✓ Saved';setTimeout(function(){if(!button.isConnected)return;button.classList.remove('saveConfirmed');button.textContent=restoredLabel},1100)},0)}

function markInvalid(id,invalid){var el=byId(id);if(el)el.classList.toggle('fieldInvalid',!!invalid)}

function normaliseNurseName(value){
  var name=String(value||'').trim().replace(/\s+/g,' ');
  if(name&&name===name.toUpperCase()||name&&name===name.toLowerCase())name=name.toLowerCase().replace(/(^|[\s'-])([a-z])/g,function(_,prefix,letter){return prefix+letter.toUpperCase()});
  return name;
}

function timedRequest(request){
  return withTimeout(request,15000);
}

function missingRpc(result){
  if(!result||!result.error)return false;
  var message=(result.error.message||'').toLowerCase();
  return result.error.code==='PGRST202'||message.indexOf('could not find the function')>=0||message.indexOf('function public.')>=0&&message.indexOf('does not exist')>=0;
}

function rpcError(result,messageId){
  if(!result||!result.error)return false;
  var message=(result.error.message||'').toLowerCase(),code=rosterErrorCode(result.error);
  setSync('error','Save failed');
  var compatibilityError=code==='CLIENT_UPDATE_REQUIRED'||code==='CLIENT_VERSION_BLOCKED'||code==='APP_MAINTENANCE';
  var notice=result.atomicRequired?'The database must be upgraded before this staffing change can be saved safely. No partial record was written.':code==='ROSTER_REVISION_CONFLICT'||code==='STALE_CLIENT'?conflictNotice(result):code==='CLIENT_UPDATE_REQUIRED'||code==='CLIENT_VERSION_BLOCKED'?'An important Night Roster update is required before shared changes can be made. You can still view the roster.':code==='APP_MAINTENANCE'?'Shared roster editing has been temporarily paused. You can still view the roster.':code==='PERMISSION_DENIED'||result.error.code==='42501'||message.indexOf('permission denied')>=0||message.indexOf('row-level security')>=0?'Your signed-in account does not currently have permission to save staffing changes.':code==='PLAN_INCOMPLETE'?'The latest night is not complete enough to save safely. Review the outstanding decisions first.':code==='STAFF_NOT_EFFECTIVE'?'One of the selected nurses is no longer available for this night. The latest roster has been loaded for review.':message.indexOf('duplicate')>=0||result.error.code==='23505'?'That nurse is already recorded for this night.':'The staffing change could not be saved. Try again, or copy diagnostics for the administrator.';
  if(compatibilityError)refreshCompatibilityState();
  formMessage(messageId,notice,'error');toast(notice);
  return true;
}

function staffingFormMatchesNight(field,date){
  var sheet=field.closest&&field.closest('[data-roster-night]');
  if(!sheet||sheet.dataset.rosterNight===date)return true;
  toast('The selected night changed. Reopen the form before saving.');
  return false;
}

async function saveNightChange(){
  var nurse=byId('absentName'),reasonField=byId('changeReason');
  if(staffingSaveInFlight||!nurse||!reasonField||!requireOnline())return;
  var base=cur(),absent=nurse.value,reason=reasonField.value,editing=!!editingAbsenceId;
  if(!staffingFormMatchesNight(nurse,base.date))return;
  var sheet=nurse.closest&&nurse.closest('[data-absence-edit-id]');
  if(sheet){
    var current=changesFor(base.date).find(function(item){return String(item.id)===sheet.dataset.absenceEditId});
    if(!current||String(current.updated_at||'')!==sheet.dataset.absenceEditUpdated||String(current.reason||'')!==sheet.dataset.absenceEditReason){
      renderChanges(base);return;
    }
  }
  if(!absent){markInvalid('absentName',true);formMessage('absenceFormMessage','Select the absent nurse before saving.','error');nurse.focus();return}
  markInvalid('absentName',false);
  return saveStaffingRecord('absence',base,'absence:add:'+base.date+':'+canonicalNurseName(absent)+':'+reason,function(commandId,expectedSyncRevision){
    return supa.rpc('record_night_absence_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_absent_name:absent,p_reason:reason});
  },function(){
    return changesFor(base.date).some(function(entry){return sameNurse(entry.absent_name,absent)&&entry.reason===reason});
  },'Absence saved for '+professionalName(absent),editing?null:function(){return undoAddedAbsence(base.date,absent)});
}

function recordAlreadyRemoved(result){
  if(!result||!result.error)return false;
  var message=(result.error.message||'').toLowerCase();
  return message.indexOf('no longer exists')>=0||message.indexOf('not found')>=0;
}

async function undoAddedAbsence(date,name){var item=(nightChanges[date]||[]).find(function(entry){return sameNurse(entry.absent_name,name)});if(!item){toast('That absence has already changed');return}setSync('saving','Undoing absence');var base=baseForDate(date),result=await runRosterMutation('absence:undo-add:'+date+':'+item.id,function(commandId,expectedSyncRevision){return supa.rpc('remove_night_absence_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_change_id:item.id,p_allocation_key:allocationKeyForName(base,item.absent_name)})},function(){return !changesFor(date).some(function(entry){return String(entry.id)===String(item.id)})});if(missingRpc(result)){setSync('error','Undo unavailable');toast('Undo requires the current database version. The absence was not changed.');return}if(rpcError(result))return;await loadSharedData();notifyRosterUpdate('staffing',date);toast('Absence undone')}

async function undoRemovedAbsence(date,item){setSync('saving','Restoring absence');var result=await runRosterMutation('absence:undo-remove:'+date+':'+canonicalNurseName(item.absent_name),function(commandId,expectedSyncRevision){return supa.rpc('record_night_absence_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:date,p_absent_name:item.absent_name,p_reason:item.reason||'Leave'})},function(){return changesFor(date).some(function(entry){return sameNurse(entry.absent_name,item.absent_name)})});if(missingRpc(result)){setSync('error','Undo unavailable');toast('Undo requires the current database version. The absence remains removed.');return}if(rpcError(result))return;await loadSharedData();notifyRosterUpdate('staffing',date);toast('Absence restored')}

async function undoAddedOvertime(date,name){var item=(nightOvertime[date]||[]).find(function(entry){return sameNurse(entry.nurse_name,name)});if(!item){toast('That overtime entry has already changed');return}setSync('saving','Undoing overtime');var result=await runRosterMutation('overtime:undo-add:'+date+':'+item.id,function(commandId,expectedSyncRevision){return supa.rpc('remove_night_overtime_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_overtime_id:item.id})},function(){return !overtimeFor(date).some(function(entry){return String(entry.id)===String(item.id)})});if(missingRpc(result)){setSync('error','Undo unavailable');toast('Undo requires the current database version. The overtime record was not changed.');return}if(rpcError(result))return;await loadSharedData();notifyRosterUpdate('staffing',date);toast('Overtime addition undone')}

async function undoRemovedOvertime(date,item){setSync('saving','Restoring overtime nurse');var result=await runRosterMutation('overtime:undo-remove:'+date+':'+canonicalNurseName(item.nurse_name),function(commandId,expectedSyncRevision){return supa.rpc('add_night_overtime_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:date,p_nurse_name:item.nurse_name})},function(){return overtimeFor(date).some(function(entry){return sameNurse(entry.nurse_name,item.nurse_name)})});if(missingRpc(result)){setSync('error','Undo unavailable');toast('Undo requires the current database version. The overtime record remains removed.');return}if(rpcError(result))return;await loadSharedData();notifyRosterUpdate('staffing',date);toast('Overtime nurse restored')}

async function removeNightChange(id,button){
  if(!requireOnline())return;
  if(pendingRemovals[id])return;
  var base=cur(),item=changesFor(base.date).find(function(c){return c.id===id});
  if(!item||!confirm('Remove '+item.absent_name+' from the absence list for '+fmt(base.date)+'?'))return;
  pendingRemovals[id]=true;if(button){button.disabled=true;button.textContent='Removing…'}setSync('saving','Removing absence');
  try{
    var allocationKey=allocationKeyForName(base,item.absent_name);
    var result=await runRosterMutation('absence:remove:'+base.date+':'+id,function(commandId,expectedSyncRevision){return supa.rpc('remove_night_absence_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_change_id:id,p_allocation_key:allocationKey})},function(){return !changesFor(base.date).some(function(entry){return String(entry.id)===String(id)})});
    if(result&&result.error&&!recordAlreadyRemoved(result)){rpcError(result);return}
    await loadSharedData();if(!recordAlreadyRemoved(result))notifyRosterUpdate('staffing',base.date);if(recordAlreadyRemoved(result))toast('Absence was already removed and the list has been refreshed');else toast('Absence removed',{label:'Undo',run:function(){return undoRemovedAbsence(base.date,item)}});
  }catch(error){setSync('error','Remove failed');failedAction('The absence could not be removed.',function(){return removeNightChange(id,button)});}
  finally{delete pendingRemovals[id];if(button&&button.isConnected){button.disabled=false;button.textContent='Remove'}}
}

async function saveOvertime(){
  var nurse=byId('overtimeName');
  if(staffingSaveInFlight||!nurse||!requireOnline())return;
  var base=cur(),name=normaliseNurseName(nurse.value);
  if(!staffingFormMatchesNight(nurse,base.date))return;
  if(!name){markInvalid('overtimeName',true);formMessage('overtimeFormMessage','Type the overtime nurse\'s name before adding.','error');toast('Type the overtime nurse\'s name first');byId('overtimeName').focus();return}
  if(activeNames(base).some(function(n){return n.toLowerCase()===name.toLowerCase()})){formMessage('overtimeFormMessage',name+' is already rostered for this night.','error');toast(name+' is already assigned on this night');return}
  if(overtimeFor(base.date).some(function(o){return o.nurse_name.toLowerCase()===name.toLowerCase()})){formMessage('overtimeFormMessage',name+' is already on the overtime list.','error');toast(name+' is already listed for overtime');return}
  var similar=overtimeFor(base.date).find(function(o){var a=o.nurse_name.trim().toLowerCase(),b=name.toLowerCase();return a.indexOf(b+' ')===0||b.indexOf(a+' ')===0});
  if(similar&&!confirm(name+' may be the same person as '+similar.nurse_name+'. Add both names as separate overtime nurses?')){formMessage('overtimeFormMessage','Check the existing entry for '+similar.nurse_name+' before adding another name.','error');return}
  markInvalid('overtimeName',false);
  await saveStaffingRecord('overtime',base,'overtime:add:'+base.date+':'+canonicalNurseName(name),function(commandId,expectedSyncRevision){
    return supa.rpc('add_night_overtime_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_nurse_name:name});
  },function(){
    return overtimeFor(base.date).some(function(entry){return sameNurse(entry.nurse_name,name)});
  },name+' added for overtime',function(){return undoAddedOvertime(base.date,name)},function(){rememberOvertimeName(name)});
}

async function removeOvertime(id,button){
  if(!requireOnline())return;
  if(pendingRemovals[id])return;
  var base=cur(),entry=overtimeFor(base.date).find(function(o){return o.id===id});
  if(!entry||!confirm('Remove '+entry.nurse_name+' from this night\'s overtime list?'))return;
  pendingRemovals[id]=true;if(button){button.disabled=true;button.textContent='Removing…'}setSync('saving','Removing overtime nurse');
  try{
    var result=await runRosterMutation('overtime:remove:'+base.date+':'+id,function(commandId,expectedSyncRevision){return supa.rpc('remove_night_overtime_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_overtime_id:id})},function(){return !overtimeFor(base.date).some(function(entry){return String(entry.id)===String(id)})});
    if(result&&result.error&&!recordAlreadyRemoved(result)){rpcError(result);return}
    await loadSharedData();if(!recordAlreadyRemoved(result))notifyRosterUpdate('staffing',base.date);if(recordAlreadyRemoved(result))toast(entry.nurse_name+' was already removed and the list has been refreshed');else toast(entry.nurse_name+' removed from overtime',{label:'Undo',run:function(){return undoRemovedOvertime(base.date,entry)}});
  }catch(error){setSync('error','Remove failed');failedAction('The overtime nurse could not be removed.',function(){return removeOvertime(id,button)});}
  finally{delete pendingRemovals[id];if(button&&button.isConnected){button.disabled=false;button.textContent='Remove'}}
}

var coverDraftBasis={};
function coverDraftStale(base){
  var date=base.date,draft=allocationDrafts[date],pager=labourOrderDrafts[date],basis=coverDraftBasis[date];
  return !!(basis&&(draft&&Object.keys(draft).length||pager&&!pager.automatic||seventhDecisionDrafts[date])&&allocationPlanChanged(date,basis));
}
function canEditCoverDraft(base){
  if(allocationSaveInFlight||!assignmentSheetAllows(base.date)||coverDraftStale(base))return false;
  var date=base.date;
  if(!coverDraftBasis[date]||!allocationDrafts[date]&&!(labourOrderDrafts[date]&&!labourOrderDrafts[date].automatic)&&!seventhDecisionDrafts[date])coverDraftBasis[date]=allocationWriteBasis(date);
  return true;
}
function selectCoverDraft(base,key,value){
  if(!canEditCoverDraft(base)){renderChanges(cur());return}
  var date=base.date;if(!allocationDrafts[date])allocationDrafts[date]={};
  allocationDrafts[date][key]=value;
  var plan=staffingPlan(base);updateAllocationSaveControl(base,plan);updateChangesWorkflow(base,plan);
  formMessage('allocationFormMessage','Selections ready to review.','');
}
function clearCoverDraft(date){
  delete coverDraftBasis[date];delete allocationDrafts[date];delete labourOrderDrafts[date];delete seventhDecisionDrafts[date];
}

function allocationWriteBasis(date){
  var base=rawBaseForDate(date),status=nightPlanStatuses[date],roles=nightRoleOverrides[date],cover=fiveCoverFor(date),order=labourOrders[date];
  var absences=changesFor(date).map(function(row){return [row.id,row.absent_name,row.replacement_name,row.reason]}).sort();
  var overtime=overtimeFor(date).map(function(row){return [row.id,row.nurse_name,row.allocation_key]}).sort();
  return JSON.stringify([base.mode,CORE_ALLOCATION_KEYS.map(function(key){return base[key]}),absences,overtime,cover&&cover.coverage_key,order&&order.first_part_name,order&&order.second_part_name,status&&status.revision,status&&status.published_at,roles&&roles.assignments,roles&&roles.reason]);
}
function allocationPlanChanged(date,basis){
  return !R.some(function(row){return row.date===date})||allocationWriteBasis(date)!==basis;
}
function allocationLocalConflict(result){
  if(!result||!result.error||result.error.code!=='LOCAL_ALLOCATION_STALE')return false;
  setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage);
  var message='This night changed during the save. Nothing was saved. Review the updated assignments before trying again.';
  formMessage('coverAllocationFeedback',message,'error');formMessage('allocationFormMessage',message,'error');toast(message);
  return true;
}

async function saveFiveCover(){
  if(!assignmentSheetAllows(cur().date)||coverDraftStale(cur())||!requireOnline())return;
  var base=cur(),plan=staffingPlan(base),pick=byId('fiveCoverPick'),key=pick&&pick.value;
  if(!key||plan.coverageChoices.indexOf(key)<0){formMessage('coverAllocationFeedback','Choose the allocation the reliever will cover.','error');toast('Choose the allocation the reliever will cover');return}
  var basis=allocationWriteBasis(base.date);setSync('saving','Saving reliever allocation');
  var result=await runRosterMutation('five-cover:'+base.date+':'+key,function(commandId,expectedSyncRevision){if(allocationPlanChanged(base.date,basis))return{error:{code:'LOCAL_ALLOCATION_STALE'}};return supa.rpc('apply_staffing_allocations_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'reliever',p_coverage_key:key,p_assignments:null,p_reliever_name:base.reliever})},function(){var stored=fiveCoverFor(base.date);return !!(stored&&stored.coverage_key===key)});
  if(allocationLocalConflict(result)||rpcError(result,'coverAllocationFeedback'))return;await loadSharedData();notifyRosterUpdate('allocation',base.date);toast(base.reliever+' saved before the overtime allocations');
}

function desiredAllocationsById(chosen){
  var desired={};Object.keys(chosen).forEach(function(key){desired[chosen[key]]=key});return desired;
}

async function readStoredAllocations(date,chosen){
  var result=await supa.from('night_overtime').select('id,allocation_key').eq('roster_date',date);
  if(result.error)return result;
  var desired=desiredAllocationsById(chosen),rows=result.data||[],selectedIds=Object.keys(desired);
  return{error:null,matches:selectedIds.every(function(id){return rows.some(function(row){return row.id===id})})&&rows.every(function(row){return(row.allocation_key||null)===(desired[row.id]||null)})};
}

async function saveFinalAllocationsV2510(event){
  if(event&&event.preventDefault)event.preventDefault();
  if(allocationSaveInFlight||!assignmentSheetAllows(cur().date)||coverDraftStale(cur()))return false;
  var button=event&&event.currentTarget||byId('saveAllocationsBtn'),base,chosen={},chosenCount=0,confirmationOnly=false,owner=currentUser,session=startupAttempt;
  var buttonLabel=button.textContent.trim()||(button.id==='saveCoverAllocationsBtn'?'Save and share cover':'Confirm and share changes');
  formMessage('allocationFormMessage','Preparing your allocations…','');
  try{
    if(!requireOnline()){formMessage('allocationFormMessage','Reconnect to the internet, then try saving again.','error');return false}
    base=cur();
    var currentPlan=staffingPlan(base);
    if(currentPlan.requiresSeventhDecision){formMessage('allocationFormMessage','Choose whether to use the seventh rotation or keep the permanent nurse in their original role.','error');toast('Complete the seventh-nurse decision first');var decisionCard=document.querySelector('.seventhDecisionCard');if(decisionCard)decisionCard.scrollIntoView({behavior:'smooth',block:'center'});return false}
    var selection=selectedCoverAssignments(base,currentPlan);
    if(currentPlan.requiresCoverageChoice||selection.missing.length){
      formMessage('allocationFormMessage','Choose a different nurse for each open role before saving.','error');
      return false;
    }
    var pagerForm=pagerOrderForm(base,currentPlan);
    if(usesAgreedPagerOrder(base.date,currentPlan.count)&&(!pagerForm||!pagerForm.first)){
      formMessage('allocationFormMessage','Choose who agreed to take Pager First Part before saving.','error');
      var pagerSelect=byId('twoNursePagerFirst');if(pagerSelect)pagerSelect.focus();
      return false;
    }
    var pagerOrder=pagerForm&&pagerForm.needsSave?pagerForm:null;
    chosen=selection.assignments;
    chosenCount=Object.keys(chosen).length;
    confirmationOnly=!chosenCount&&currentPlan.coreComplete&&!currentPlan.requiresCoverageChoice&&!currentPlan.requiresSeventhDecision&&!currentPlan.unresolved.length;
    if(!chosenCount&&!confirmationOnly){formMessage('allocationFormMessage','Complete the remaining allocation decisions before confirming the plan.','error');toast('The plan is not ready to confirm');return false}
    allocationSaveInFlight=true;setSync('saving','Saving this night\'s allocations');button.disabled=true;button.textContent='Saving…';formMessage('allocationFormMessage',pagerOrder?'Saving Pager parts…':'Saving '+chosenCount+' allocation'+(chosenCount===1?'':'s')+'…','');
    var activePagerSelect=byId('twoNursePagerFirst');if(activePagerSelect)activePagerSelect.disabled=true;
    var basis=allocationWriteBasis(base.date),expectedRevision=nightPlanStatuses[base.date]?Number(nightPlanStatuses[base.date].revision||0):0;
    var atomicResult=await runRosterMutation('plan:finalise:'+base.date+':'+expectedRevision,function(commandId,expectedSyncRevision){if(allocationPlanChanged(base.date,basis))return{error:{code:'LOCAL_ALLOCATION_STALE'}};return supa.rpc('finalise_night_plan_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_assignments:chosenCount?chosen:{},p_labour_first:pagerOrder?pagerOrder.first:null,p_labour_second:pagerOrder?pagerOrder.second:null,p_expected_revision:expectedRevision})},function(){var status=nightPlanStatuses[base.date],savedPlan=staffingPlan(baseForDate(base.date)),matches=Object.keys(chosen).every(function(key){return savedPlan.validAssignments.some(function(item){return item.allocation_key===key&&String(item.id)===String(chosen[key])})});var savedOrder=pagerOrder&&labourOrders[base.date];return !!(status&&status.published_at&&Number(status.revision||0)>expectedRevision&&matches&&(!pagerOrder||savedOrder&&sameNurse(savedOrder.first_part_name,pagerOrder.first)&&sameNurse(savedOrder.second_part_name,pagerOrder.second)))});
    if(allocationLocalConflict(atomicResult))return false;
    if(!missingRpc(atomicResult)){
      if(atomicResult&&atomicResult.error&&(rosterErrorCode(atomicResult.error)==='ROSTER_REVISION_CONFLICT'||/changed on another device|revision conflict|ROSTER_REVISION_CONFLICT/i.test(atomicResult.error.message||''))){var conflictMessage=conflictNotice(atomicResult);formMessage('allocationFormMessage',conflictMessage,'error');toast('A newer plan was loaded for review');await loadSharedData();return false}
      if(rpcError(atomicResult,'allocationFormMessage'))return false;
    }else if(confirmationOnly||pagerOrder){formMessage('allocationFormMessage','The plan could not be saved. Refresh the app and try again.','error');toast('Plan confirmation is unavailable');return false
    }else if(chosenCount){
      var result=await runRosterMutation('plan:legacy-allocations:'+base.date,function(commandId,expectedSyncRevision){if(allocationPlanChanged(base.date,basis))return{error:{code:'LOCAL_ALLOCATION_STALE'}};return supa.rpc('apply_staffing_allocations_v49',{p_operation_id:commandId,p_expected_sync_revision:expectedSyncRevision,p_client_version:APP_VERSION,p_roster_date:base.date,p_action:'allocations',p_coverage_key:null,p_assignments:chosen,p_reliever_name:base.reliever})},function(){var savedPlan=staffingPlan(baseForDate(base.date));return Object.keys(chosen).every(function(key){return savedPlan.validAssignments.some(function(item){return item.allocation_key===key&&String(item.id)===String(chosen[key])})})});
      if(allocationLocalConflict(result))return false;
      if(missingRpc(result)){formMessage('allocationFormMessage','The allocation service is unavailable. Ask the administrator to apply database schema 35. Nothing was changed.','error');toast('Allocation service requires a database update');return false}
      if(rpcError(result,'allocationFormMessage'))return false;
      var check=await timedRequest(readStoredAllocations(base.date,chosen));
      if(check.error){rpcError(check,'allocationFormMessage');return false}
      if(!check.matches){formMessage('allocationFormMessage','The database did not retain every selected allocation. Reload the latest plan and try again.','error');toast('Allocations need to be reviewed again');await loadSharedData();return false}
    }
    if(!pagerOrder)clearCoverDraft(base.date);
    var refreshed=await loadSharedData();
    if(confirmationOnly&&(!refreshed||Number((nightPlanStatuses[base.date]||{}).revision||0)<=expectedRevision)){
      formMessage('allocationFormMessage','Confirmation could not be verified. Refresh the roster and try again.','error');
      return false;
    }
    if(pagerOrder){
      var storedOrder=labourOrders[base.date];
      if(!storedOrder||!sameNurse(storedOrder.first_part_name,pagerOrder.first)||!sameNurse(storedOrder.second_part_name,pagerOrder.second)){
        formMessage('allocationFormMessage','The Pager save could not be verified. Refresh the roster and check before trying again.','error');
        return false;
      }
    }
    if(pagerOrder)clearCoverDraft(base.date);
    notifyRosterUpdate('allocation',base.date);var plan=staffingPlan(baseForDate(base.date)),saved=chosenCount-plan.unresolved.filter(function(key){return Object.prototype.hasOwnProperty.call(chosen,key)}).length;
    var success=pagerOrder?'Pager parts saved for everyone':plan.unresolved.length?(saved?saved+' allocation'+(saved===1?'':'s')+' saved':'No allocation saved')+' • '+plan.unresolved.length+' still to decide':confirmationOnly?'This night\'s plan confirmed for everyone':additionalNurses(plan).length?'Core plan published; additional staff remain as required':'This night\'s plan published for everyone';
    formMessage('allocationFormMessage',success,'success');showButtonConfirmation(button,buttonLabel);toast(success);return false;
  }catch(error){setSync('error','Save failed');formMessage('allocationFormMessage','Save stopped: '+(error&&error.message==='timeout'?'the connection timed out. Your selections are still here.':'the allocations could not be confirmed. Your selections are still here.'),'error');toast('The allocations could not be confirmed.',base?{label:'Review',run:function(){
    if(currentUser!==owner||startupAttempt!==session||!currentUserProfile)return;
    var sheet=byId('assignmentSheet');if(sheet&&sheet.open)sheet.close();
    if(selectPublishedDraftNight(base.date)){show('changes');setChangesStep(confirmationOnly?'confirm':'allocation',true)}
    else toast('The original night is no longer published.');
  }}:null);return false}
  finally{allocationSaveInFlight=false;if(button&&button.isConnected)button.textContent=buttonLabel;updateAllocationSaveControl(cur());if(base&&cur().date===base.date&&usesAgreedPagerOrder(base.date,staffingPlan(base).count))updateChangesWorkflow(cur(),staffingPlan(cur()));updateOfflineControls()}
}

function invalidateNightHistory(date){
  var dates=date?[date]:Object.keys(historyLoadedDates).concat(Object.keys(historyLoadingDates));
  dates.filter(function(value,index){return dates.indexOf(value)===index}).forEach(function(value){historyLoadedDates[value]=false;historyInvalidationVersions[value]=Number(historyInvalidationVersions[value]||0)+1;delete historyErrorDates[value]});
}

async function loadNightHistory(date,renderAfter,append){
  if(!date||historyLoadingDates[date])return;
  historyLoadingDates[date]=true;delete historyErrorDates[date];
  var generation=Number(historyInvalidationVersions[date]||0),client=supa;
  try{
    if(Number(schemaVersion||0)>=50){
      var cursor=append&&historyPageState[date]?historyPageState[date]:{},page=await supa.rpc('night_history_page_v50',{p_roster_date:date,p_before_at:cursor.next_before_at||null,p_before_id:cursor.next_before_id||null,p_limit:50});
      if(page.error)throw page.error;
      if(client!==supa||generation!==Number(historyInvalidationVersions[date]||0))return;
      var data=page.data||{},items=Array.isArray(data.items)?data.items:[],changes=[],overtime=[],roles=[];
      items.forEach(function(item){var payload=item&&item.payload;if(!plainSnapshotRecord(payload))return;if(item.source==='absence')changes.push(payload);else if(item.source==='overtime')overtime.push(payload);else if(item.source==='roles')roles.push(payload)});
      if(append){changeHistory[date]=(changeHistory[date]||[]).concat(changes);overtimeHistory[date]=(overtimeHistory[date]||[]).concat(overtime);roleOverrideHistory[date]=(roleOverrideHistory[date]||[]).concat(roles)}
      else{changeHistory[date]=changes;overtimeHistory[date]=overtime;roleOverrideHistory[date]=roles}
      historyPageState[date]={has_more:!!data.has_more,next_before_at:data.next_before_at||null,next_before_id:data.next_before_id||null};
    }else{
      var results=await Promise.all([supa.from('night_change_history').select('*').eq('roster_date',date).order('changed_at',{ascending:false}).limit(50),supa.from('night_overtime_history').select('*').eq('roster_date',date).order('changed_at',{ascending:false}).limit(50),nightRoleOverrideAvailable?supa.from('night_role_override_history').select('*').eq('roster_date',date).order('changed_at',{ascending:false}).limit(50):Promise.resolve({data:[],error:null})]);
      if(results.some(function(x){return x.error}))throw results.find(function(x){return x.error}).error;
      if(client!==supa||generation!==Number(historyInvalidationVersions[date]||0))return;
      changeHistory[date]=results[0].data||[];overtimeHistory[date]=results[1].data||[];roleOverrideHistory[date]=results[2].data||[];historyPageState[date]={has_more:false,next_before_at:null,next_before_id:null};
    }
    historyLoadedDates[date]=true;
  }catch(error){
    if(client===supa&&generation===Number(historyInvalidationVersions[date]||0)){historyErrorDates[date]=true;recordAppDiagnostic('history','load',error&&error.code||'error')}
  }finally{
    delete historyLoadingDates[date];
    if(client===supa&&currentUserProfile&&cur().date===date){
      if(generation!==Number(historyInvalidationVersions[date]||0))ensureNightHistory(date);
      if(renderAfter!==false){renderRecentActivity(date);renderChanges(cur())}
    }
  }
}

function ensureNightHistory(date){if(!historyLoadedDates[date]&&!historyErrorDates[date]&&navigator.onLine&&!forcedOfflineSession)loadNightHistory(date,true,false)}
function loadMoreNightHistory(date){if(historyPageState[date]&&historyPageState[date].has_more)return loadNightHistory(date,true,true)}


function setSharedSyncState(state,message){
  sharedSyncState=state||'live';sharedSyncMessage=message||'';
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state){
    var runtimeState=sharedSyncState==='reconnecting'?'reconnecting':sharedSyncState==='offline'?'offline':sharedSyncState==='stale'?'stale':sharedSyncState==='error'?'error':sharedSyncState==='access-lost'?'access-lost':sharedSyncState==='starting'?'starting':'live';
    if(runtimeState==='starting'&&window.AnaestheticRuntime.state.sync.value!=='starting')runtimeState='reconnecting';
    window.AnaestheticRuntime.state.sync.set(runtimeState,{message:sharedSyncMessage});
  }
  setSync(state==='live'?'':state,message||'');renderDiagnostics();
  if(window.dispatchEvent&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('roster:sync-state',{detail:{state:sharedSyncState}}));
}
async function syncServerClock(force){
  if(serverClockSyncInFlight||!navigator.onLine||!supa||!rosterCapabilities().serverClock)return false;
  if(!force&&Date.now()-serverClockLastAttempt<900000)return true;
  serverClockLastAttempt=Date.now();serverClockSyncInFlight=true;var sent=Date.now();
  try{
    var result=await withTimeout(supa.rpc('app_server_clock_v47'),2500,'Clock check timed out'),received=Date.now();
    if(result&&result.error)throw result.error;
    var value=result&&result.data;if(Array.isArray(value))value=value[0];
    if(value&&typeof value==='object'&&value.server_now)value=value.server_now;
    var accepted=window.AnaestheticRuntime&&window.AnaestheticRuntime.clock?window.AnaestheticRuntime.clock.addSample(String(value||''),sent,received):(window.AnaestheticDomain&&window.AnaestheticDomain.setServerClock&&window.AnaestheticDomain.setServerClock(String(value||''),sent,received));
    if(!accepted)throw new Error('Invalid server clock');
    recordAppDiagnostic('clock','sync','ok');return true
  }catch(error){recordAppDiagnostic('clock','sync',error&&error.code||'fallback');return false}
  finally{serverClockSyncInFlight=false}
}
function noteCompatibilityStartup(path){
  compatibilityStartupUseCount++;compatibilityStartupLastUsed=path;
  var previous=Number(appStorage.getItem('anaes_compat_startup_count')||0);
  appStorage.setItem('anaes_compat_startup_count',String(previous+1));
  appStorage.setItem('anaes_compat_startup_last',String(path||'unknown'));
  appStorage.setItem('anaes_compat_startup_last_at',new Date().toISOString());
  recordAppDiagnostic('compatibility','startup',path)
}
function commandKey(value){return String(value||'command').replace(/[^A-Za-z0-9_.:-]/g,'').slice(0,120)}
function rosterErrorCode(error){return window.AnaestheticRuntime&&window.AnaestheticRuntime.errors?window.AnaestheticRuntime.errors.code(error):String(error&&error.message||error&&error.code||'UNKNOWN')}
function mutationDateFromKey(key){var match=String(key||'').match(/(?:^|:)(20\d{2}-\d{2}-\d{2})(?=:|$)/);return match&&match[1]||null}
function conflictPlanSnapshot(date){try{var base=date&&baseForDate(date);if(!base)return null;var model=buildNightPlan(base);return{date:model.date,revision:model.revision,confirmed:model.confirmed,provisional:model.provisional,effective:model.effective,staffing:{count:model.staffing&&model.staffing.count,unresolved:model.staffing&&model.staffing.unresolved,assignments:model.staffing&&model.staffing.validAssignments},labourOrder:model.labourOrder}}catch(error){return null}}
function conflictSummary(before,after){
  if(!before||!after)return[];
  var changes=[],labels={first1:'First Part · position 1',first2:'First Part · position 2',second1:'Second Part · position 1',second2:'Second Part · position 2',pager:'Pager',reliever:'Reliever',seventh:'Seventh nurse',fullLW:'Labour Ward / Pager'};
  var sharedPager=!!((before.effective&&before.effective.sharedPagerThree)||(after.effective&&after.effective.sharedPagerThree));
  if(sharedPager)['pager','reliever','seventh'].forEach(function(key){labels[key]=allocationLabel(key,true)});
  Object.keys(labels).forEach(function(key){
    var left=before.effective&&before.effective[key],right=after.effective&&after.effective[key];
    if(JSON.stringify(left)!==JSON.stringify(right))changes.push({label:labels[key],before:left||'Unassigned',after:right||'Unassigned'})
  });
  var beforeCount=before.staffing&&Number(before.staffing.count),afterCount=after.staffing&&Number(after.staffing.count);
  if(Number.isFinite(beforeCount)&&Number.isFinite(afterCount)&&beforeCount!==afterCount)changes.push({label:'Staffing',before:beforeCount+' nurses',after:afterCount+' nurses'});
  var beforeTasks=before.staffing&&before.staffing.unresolved||[],afterTasks=after.staffing&&after.staffing.unresolved||[];
  if(JSON.stringify(beforeTasks)!==JSON.stringify(afterTasks))changes.push({label:'Outstanding decisions',before:beforeTasks.length?beforeTasks.map(function(key){return allocationLabel(key,!!(before.effective&&before.effective.sharedPagerThree))}).join(', '):'None',after:afterTasks.length?afterTasks.map(function(key){return allocationLabel(key,!!(after.effective&&after.effective.sharedPagerThree))}).join(', '):'None'});
  if(!!before.confirmed!==!!after.confirmed)changes.push({label:'Confirmation',before:before.confirmed?'Confirmed':'Not confirmed',after:after.confirmed?'Confirmed':'Not confirmed'});
  if(JSON.stringify(before.labourOrder||null)!==JSON.stringify(after.labourOrder||null))changes.push({label:'Labour Ward order',before:before.labourOrder?'Changed':'Not set',after:after.labourOrder?'Changed':'Not set'});
  return changes.slice(0,8)
}
function conflictNotice(result){
  if(result&&result.conflictRefreshFailed)return'This night changed on another device, but the latest roster could not be loaded. Reconnect and refresh before saving again.';
  var changes=result&&Array.isArray(result.conflictChanges)?result.conflictChanges:[];
  if(!changes.length)return'This night changed on another device. The latest version has been loaded, so review it before saving again.';
  var detail=changes.slice(0,3).map(function(change){return change.label+': '+change.before+' → '+change.after}).join('; ');
  return'This night changed on another device. '+detail+'. Review the latest version before saving again.'
}
async function ensureFreshBeforeMutation(){
  if(!rosterCapabilities().freshnessBarrier)return{ok:true,revision:Number(lastObservedSyncRevision||0)};
  if(!navigator.onLine||forcedOfflineSession)return{ok:false,error:{message:'STALE_CLIENT',code:'STALE_CLIENT'}};
  var result=await timedRequest(supa.from('app_sync_state').select('revision').eq('id',1).maybeSingle());
  if(result.error||!result.data)return{ok:false,error:result.error||{message:'STALE_CLIENT',code:'STALE_CLIENT'}};
  var revision=Number(result.data.revision||0);
  if(lastObservedSyncRevision===null){lastObservedSyncRevision=revision;return{ok:true,revision:revision}}
  if(revision!==Number(lastObservedSyncRevision)){
    var refreshed=await loadSharedData({background:true}),refreshFailed=!(refreshed&&!forcedOfflineSession&&sharedSyncState==='live');
    return{ok:false,error:{message:'ROSTER_REVISION_CONFLICT',code:'ROSTER_REVISION_CONFLICT'},revision:revision,conflictRefreshFailed:refreshFailed};
  }
  return{ok:true,revision:revision}
}
function uncertainRosterResponse(result){
  return result&&result.error&&[0,502,503,504].indexOf(result.status)>=0;
}
function uncertainRosterError(error){
  return !!(error&&(error.message==='timeout'||error.name==='AbortError'||error.name==='TypeError'||error.code==='TIMEOUT'||error.code==='ROSTER_RESPONSE_UNCERTAIN'));
}
function runRosterMutation(key,execute,verify,retryUncertain){
  if(rosterCommandInFlight[key])return rosterCommandInFlight[key];
  var previous=rosterCommandIds[key];
  if(previous&&(previous.owner!==currentUser||previous.session!==startupAttempt))previous=null;
  var operation=previous||{id:window.AnaestheticDomain&&window.AnaestheticDomain.commandId?window.AnaestheticDomain.commandId():'command-'+Date.now(),revision:null,owner:currentUser,session:startupAttempt},date=mutationDateFromKey(key),beforePlan=conflictPlanSnapshot(date);
  var owner=currentUser,session=startupAttempt,diagnostic=commandKey(key.split(':').slice(0,2).join(':'));
  rosterCommandIds[key]=operation;
  recordAppDiagnostic('mutation',diagnostic,'start');
  function sameSession(){return currentUser===owner&&startupAttempt===session}
  function verifiedResult(){
    recordAppDiagnostic('mutation',diagnostic,'verified-after-timeout');
    return{data:{verified:true,command_id:operation.id},error:null,recovered:true};
  }
  var work=(async function(){
    var uncertain=false,replayed=!!(previous&&previous.revision!==null);
    try{
      if(!retryUncertain||operation.revision===null){
        var freshness=await ensureFreshBeforeMutation();
        if(!freshness.ok){
          recordAppDiagnostic('mutation',diagnostic,'stale-client');
          return{data:null,error:freshness.error,conflictRefreshFailed:!!freshness.conflictRefreshFailed,conflictChanges:freshness.conflictRefreshFailed?[]:conflictSummary(beforePlan,conflictPlanSnapshot(date))};
        }
        operation.revision=Number(freshness.revision);
      }
      if(!sameSession())return{error:{code:'PERMISSION_DENIED'}};
      async function send(){
        var response=await timedRequest(execute(operation.id,operation.revision));
        if(uncertainRosterResponse(response)){
          var error=new Error('The server response could not be confirmed.');
          error.code='ROSTER_RESPONSE_UNCERTAIN';
          throw error;
        }
        return response;
      }
      var sendMeasured=window.AnaestheticRuntime&&window.AnaestheticRuntime.latency?function(){return window.AnaestheticRuntime.latency.measure('roster-mutation',send)}:send;
      var result;
      try{result=await sendMeasured()}catch(error){
        if(!retryUncertain||!uncertainRosterError(error)||!sameSession()||!navigator.onLine||forcedOfflineSession)throw error;
        // The server's operation log makes replay safe even if the first request committed.
        recordAppDiagnostic('mutation',diagnostic,'retrying-uncertain-response');
        replayed=true;
        result=await sendMeasured();
      }
      if(!sameSession())return{error:{code:'PERMISSION_DENIED'}};
      if(result&&result.error){
        var code=rosterErrorCode(result.error);
        if(code==='ROSTER_REVISION_CONFLICT'||String(result.error.message||'').indexOf('ROSTER_REVISION_CONFLICT')>=0){
          var refreshed=await loadSharedData({background:true});
          result.conflictRefreshFailed=!(refreshed&&!forcedOfflineSession&&sharedSyncState==='live');
          if(retryUncertain&&replayed&&!result.conflictRefreshFailed&&sameSession()&&typeof verify==='function'&&verify())return verifiedResult();
          result.conflictChanges=result.conflictRefreshFailed?[]:conflictSummary(beforePlan,conflictPlanSnapshot(date));
          recordAppDiagnostic('mutation',diagnostic,'revision-conflict');
        }
        return result;
      }
      recordAppDiagnostic('mutation',diagnostic,'committed');return result;
    }catch(error){
      uncertain=uncertainRosterError(error)&&operation.revision!==null;
      recordAppDiagnostic('mutation',diagnostic,error&&error.code||(uncertain?'timeout':'error'));
      if(uncertain&&sameSession()&&typeof verify==='function'){
        try{
          var refreshed=await loadSharedData({background:true});
          if(sameSession()&&refreshed&&!forcedOfflineSession&&sharedSyncState==='live'&&await Promise.resolve(verify())){
            uncertain=false;
            return verifiedResult();
          }
        }catch(refreshError){recordAppDiagnostic('mutation',diagnostic,'verify-failed')}
      }
      throw error;
    }finally{
      if(!uncertain||!sameSession())delete rosterCommandIds[key];
      delete rosterCommandInFlight[key];
    }
  })();
  rosterCommandInFlight[key]=work;return work;
}

async function loadSharedData(options){
  var background=!!(options&&options.background),loadStarted=window.performance&&performance.now?performance.now():Date.now();
  if(sharedLoadPromise){sharedReloadPending=true;sharedReloadPendingBackground=sharedReloadPendingBackground&&background;return sharedLoadPromise}
  var loadUser=currentUser,loadAttempt=startupAttempt,keepLoadedRoster=!!(currentUserProfile&&lastSuccessfulSyncAt&&R.length&&loadUser&&String(currentUserProfile.email||'').toLowerCase()===String(loadUser.email||'').toLowerCase());
  function sessionUnchanged(){return !!loadUser&&currentUser===loadUser&&startupAttempt===loadAttempt}
  if(!sessionUnchanged())return false;
  if(!background)document.body.classList.add('dataRefreshing');
  sharedLoadPromise=(async function(){
    try{
      sharedLoadFailureCode='';setSharedSyncState('starting','Opening shared roster');
      sharedLoadFailureStage='snapshot';setLaunchState('Preparing your night','Opening the shared roster…');
      var snapshot;if(preferCompatibilityStartup()){
        try{sharedLoadFailureStage='snapshot';setLaunchState('Preparing your night','Opening the protected Android roster…');snapshot=await requestStartupWithSessionRecovery(requestStartupSnapshotXhr)}catch(androidTransportError){
          if(androidTransportError&&androidTransportError.startupSessionFailed)throw androidTransportError;
          if(androidTransportError&&androidTransportError.code==='42501')throw androidTransportError;
          console.warn('Protected Android startup was unavailable; using compatibility reads',androidTransportError);noteCompatibilityStartup('android-fallback');
          snapshot=await requestCompatibilityStartup()
        }
      }else try{snapshot=await requestStartupWithSessionRecovery(requestStartupSnapshot)}catch(snapshotError){
        if(snapshotError&&snapshotError.startupSessionFailed)throw snapshotError;
        if(snapshotError&&snapshotError.code==='42501')throw snapshotError;
        console.warn('Protected startup snapshot was unavailable; using compatibility reads',snapshotError);noteCompatibilityStartup('snapshot-fallback');
        snapshot=await requestCompatibilityStartup()
      }
      if(!sessionUnchanged())return false;
      var profile=snapshot&&snapshot.profile;
      if(!plainSnapshotRecord(snapshot)||!plainSnapshotRecord(profile)||!profile.active||!Array.isArray(snapshot.rotation_versions)||!snapshot.rotation_versions.length||!plainSnapshotRecord(snapshot.roster_settings))throw new Error('The shared roster returned incomplete information.');
      var requiredRows=['night_changes','night_overtime','night_five_cover','night_labour_order','night_plan_status','night_role_overrides'];
      if(requiredRows.some(function(key){return !Array.isArray(snapshot[key])}))throw new Error('The shared roster returned incomplete staffing or allocations.');
      if(currentUser&&String(profile.email||'').toLowerCase()!==String(currentUser.email||'').toLowerCase()){var accessError=new Error('The shared roster returned the wrong account.');accessError.code='42501';throw accessError}
      var incomingRevision=Number(snapshot.sync_revision),incomingAccessEpoch=Number(snapshot.access_epoch||0);
      if(!Number.isSafeInteger(incomingRevision)||incomingRevision<0||!Number.isSafeInteger(incomingAccessEpoch)||incomingAccessEpoch<0)throw new Error('The shared roster returned an invalid revision.');
      if(lastObservedSyncRevision!==null&&incomingRevision<lastObservedSyncRevision){var staleError=new Error('An older roster snapshot was rejected.');staleError.code='STALE_SNAPSHOT';throw staleError}
      currentUserProfile=profile;try{appStorage.setItem('anaes_cached_profile',JSON.stringify(profile))}catch(error){}prepareAuthorisedShell(profile);
      nightChanges=rowsGroupedByDate(snapshot.night_changes);nightOvertime=rowsGroupedByDate(snapshot.night_overtime);fiveCoverChoices=rowsIndexedByDate(snapshot.night_five_cover);
      rosterSettings=snapshot.roster_settings;rotationVersions=snapshot.rotation_versions;
      labourOrderAvailable=true;labourOrders=rowsIndexedByDate(snapshot.night_labour_order);
      nightPlanStatuses=rowsIndexedByDate(snapshot.night_plan_status);
      nightRoleOverrideAvailable=true;nightRoleOverrides=rowsIndexedByDate(snapshot.night_role_overrides);
      nightTeamIdentities=rowsIndexedByDate(snapshot.night_team_identity||[]);
      if(plainSnapshotRecord(snapshot.app_settings)){appSettings=snapshot.app_settings}
      schemaVersion=Number(snapshot.schema_version||0);setAppCompatibility(snapshot.compatibility);
      lastObservedSyncRevision=incomingRevision;lastObservedAccessEpoch=incomingAccessEpoch;if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator)window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:incomingRevision,accessEpoch:incomingAccessEpoch});await syncServerClock(false);if(!sessionUnchanged())return false;if(typeof refreshShiftAvatar==='function')await refreshShiftAvatar();if(!sessionUnchanged())return false;
      rebuildCalculatedRoster();
      if(!initialNightChosen){nightSelectionMode='automatic';idx=startingIndex(appNow());automaticSelectedDate=R[idx].date;initialNightChosen=true}
      else if(nightSelectionMode==='automatic'){idx=startingIndex(appNow());automaticSelectedDate=R[idx].date}
      else{var selected=appStorage.getItem('anaes_selected_date'),selectedIdx=selected?R.findIndex(function(r){return r.date===selected}):-1;idx=selectedIdx>=0?selectedIdx:Math.min(idx,R.length-1)}
      invalidateNightHistory();lastSuccessfulSyncAt=new Date(appNowMs()).toISOString();forcedOfflineSession=false;sharedLoadFailureStage='';sharedLoadFailureCode='';saveOfflineSnapshot();setSharedSyncState('live','');render();renderDiagnostics();return true;
    }catch(error){
      if(!sessionUnchanged())return false;
      console.error('Shared roster startup failed during '+sharedLoadFailureStage,error);recordAppDiagnostic('startup',sharedLoadFailureStage,error&&error.code||'error');
      sharedLoadFailureCode=String(error&&((error.status&&String(error.status))||error.code)||'').replace(/[^A-Za-z0-9_.-]/g,'').slice(0,32);
      if(error&&(error.startupSessionFailed||startupAuthError(error)))sharedLoadFailureStage='session';
      if(error&&error.code==='42501'){sharedLoadFailureStage='access';forcedOfflineSession=false;return false}
      if(keepLoadedRoster){forcedOfflineSession=true;setSharedSyncState('offline','Showing the last loaded roster');updateOfflineControls();return true}
      var cached=currentUser&&cachedAllowedProfile(currentUser.email);if(!currentUserProfile&&cached)prepareAuthorisedShell(cached);
      forcedOfflineSession=true;if(cached&&restoreOfflineSnapshot()){updateOfflineControls();return true}forcedOfflineSession=false;
      setSharedSyncState('error','Shared data unavailable');return false
    }
  })();
  try{return await sharedLoadPromise}finally{if(window.AnaestheticRuntime&&window.AnaestheticRuntime.latency)window.AnaestheticRuntime.latency.record('shared-load',(window.performance&&performance.now?performance.now():Date.now())-loadStarted,true);if(!background)document.body.classList.remove('dataRefreshing');sharedLoadPromise=null;if(sharedReloadPending){var nextBackground=sharedReloadPendingBackground;sharedReloadPending=false;sharedReloadPendingBackground=true;setTimeout(function(){loadSharedData({background:nextBackground})},120)}}
}

function scheduleSharedReload(background){clearTimeout(reloadTimer);reloadTimer=setTimeout(function(){loadSharedData({background:background!==false})},350)}

async function checkSharedRevision(options){
  options=options||{};
  if(sharedSyncCheckInFlight||forcedOfflineSession||!currentUserProfile||!navigator.onLine||document.visibilityState==='hidden')return{skipped:true};
  sharedSyncCheckInFlight=true;
  try{
    var revisionRequest=function(){return Promise.all([
      supa.from('app_sync_state').select('revision').eq('id',1).maybeSingle(),
      supa.from('app_access_signal').select('access_epoch').eq('id',1).maybeSingle()
    ])},results=window.AnaestheticRuntime&&window.AnaestheticRuntime.latency?await window.AnaestheticRuntime.latency.measure('revision-check',revisionRequest):await revisionRequest();
    var result=results[0],accessResult=results[1],accessEpoch=accessResult&&!accessResult.error&&accessResult.data?Number(accessResult.data.access_epoch||0):null;
    if(accessEpoch!==null){
      if(lastObservedAccessEpoch===null)lastObservedAccessEpoch=accessEpoch;
      if(accessEpoch!==Number(lastObservedAccessEpoch||0)){
        var access=await checkCurrentAccessStatus(accessEpoch);
        if(access&&!access.active)return{changed:true,accessLost:true,revision:Number(lastObservedSyncRevision||0),accessEpoch:accessEpoch}
      }
    }
    if(result.error||!result.data){if(Date.now()-new Date(lastSuccessfulSyncAt||0).getTime()>30000)scheduleSharedReload(true);return{error:result.error||new Error('Revision unavailable'),accessEpoch:accessEpoch}}
    var revision=Number(result.data.revision||0);
    if(lastObservedSyncRevision===null){lastObservedSyncRevision=revision;return{changed:false,revision:revision,accessEpoch:accessEpoch}}
    if(revision!==Number(lastObservedSyncRevision)){
      if(options.reloadNow)await loadSharedData({background:true});else scheduleSharedReload(true);
      if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator)window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:revision,accessEpoch:accessEpoch===null?Number(lastObservedAccessEpoch||0):accessEpoch});
      return{changed:true,revision:revision,accessEpoch:accessEpoch};
    }
    return{changed:false,revision:revision,accessEpoch:accessEpoch};
  }finally{sharedSyncCheckInFlight=false}
}

function startSharedSyncMonitor(){
  if(sharedSyncTimer)return;
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler){
    sharedSyncTimer='runtime';
    window.AnaestheticRuntime.scheduler.every('shared-revision',function(){
      return realtimeSubscribed&&sharedSyncState==='live'?60000:15000
    },function(){
      if(window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())return;
      if(!realtimeSubscribed&&currentUserProfile&&navigator.onLine&&!forcedOfflineSession)subscribeToChanges();
      return checkSharedRevision()
    });
  }else sharedSyncTimer=setInterval(checkSharedRevision,15000)
}

function scheduleRealtimeReconnect(){
  if(realtimeReconnectTimer||forcedOfflineSession||!currentUserProfile||!navigator.onLine)return;
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())return;
  var delay=Math.min(30000,1000*Math.pow(2,realtimeRetryCount++));
  realtimeReconnectTimer=setTimeout(function(){realtimeReconnectTimer=null;subscribeToChanges()},delay);
}

function subscribeToChanges(){
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader()){
    realtimeSubscribed=false;if(changesChannel){supa.removeChannel(changesChannel);changesChannel=null}setSharedSyncState('live','');return;
  }
  var generation=++realtimeGeneration;realtimeSubscribed=false;if(realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}if(changesChannel)supa.removeChannel(changesChannel);
  var tables=['app_sync_state','app_access_signal','night_changes','night_overtime','night_change_history','night_overtime_history','night_five_cover','roster_settings','rotation_versions','night_plan_status','app_settings'];if(labourOrderAvailable)tables.push('night_labour_order');if(nightRoleOverrideAvailable)tables.push('night_role_overrides','night_role_override_history');if(rosterCapabilities().nightTeamIdentity)tables.push('night_team_identity');
  changesChannel=supa.channel('roster-live-v41');
  tables.forEach(function(table){changesChannel.on('postgres_changes',{event:'*',schema:'public',table:table},function(payload){
    if(table==='night_change_history'||table==='night_overtime_history'||table==='night_role_override_history'){
      var date=(payload.new&&payload.new.roster_date)||(payload.old&&payload.old.roster_date);if(date){invalidateNightHistory(date);if(currentUserProfile&&cur().date===date)ensureNightHistory(date)}
    }
    if(table==='app_access_signal'&&payload.new){
      var accessEpoch=Number(payload.new.access_epoch||0);
      if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator)window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:Number(lastObservedSyncRevision||0),accessEpoch:accessEpoch});
      if(accessEpoch!==Number(lastObservedAccessEpoch||0)){
        checkCurrentAccessStatus(accessEpoch).then(function(access){if(access&&access.active)scheduleSharedReload(true)});
      }
      return
    }
    if(table==='app_sync_state'&&payload.new&&window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator){
      window.AnaestheticRuntime.coordinator.announce('sync-revision',{revision:Number(payload.new.revision||0),accessEpoch:Number(lastObservedAccessEpoch||0)});
    }
    scheduleSharedReload(true);
  })});
  changesChannel.subscribe(function(status){if(generation!==realtimeGeneration)return;if(status==='SUBSCRIBED'){realtimeSubscribed=true;realtimeRetryCount=0;setSharedSyncState('live','');checkSharedRevision()}else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){realtimeSubscribed=false;setSharedSyncState('reconnecting','Reconnecting live updates…');recordAppDiagnostic('realtime','roster',status);scheduleRealtimeReconnect()}});
}

async function reconcileApplication(reason){
  applyThemePreference();
  if(!currentUserProfile)return false;
  if(!navigator.onLine){realtimeSubscribed=false;updateNetworkStatus();return false}
  lastResumeRefresh=Date.now();
  try{
    var sessionResult=supa&&supa.auth&&supa.auth.getSession?await supa.auth.getSession():null;
    if(sessionResult&&sessionResult.error)throw sessionResult.error;
    if(sessionResult&&sessionResult.data&&!sessionResult.data.session){setSharedSyncState('error','Sign-in needs attention');recordAppDiagnostic('lifecycle','session','missing');return false}
    await syncServerClock(false);
    var check=await checkSharedRevision({reloadNow:true});
    if(nightSelectionMode==='automatic')refreshAutomaticNightOnReturn();
    if(!realtimeSubscribed)subscribeToChanges();
    if(typeof verifyRuntimeHealth==='function')verifyRuntimeHealth();
    updateNetworkStatus();
    recordAppDiagnostic('lifecycle','resume',reason||'unknown');
    return !(check&&check.error)
  }catch(error){recordAppDiagnostic('lifecycle','resume',error&&error.code||'failed');setSharedSyncState('reconnecting','Reconnecting live updates…');scheduleRealtimeReconnect();return false}
}

function updateOfflineControls(){
  var offline=!navigator.onLine||forcedOfflineSession,writeBlocked=sharedWritesBlocked(),ids=['saveAllocationsBtn','saveCoverAllocationsBtn','saveNightRolesBtn','resetNightRolesBtn','saveTeamVersionBtn','confirmTeamVersionBtn','previewExtendBtn','extendBtn'];
  ids.forEach(function(id){var el=byId(id);if(el)el.disabled=offline||writeBlocked||((id==='saveTeamVersionBtn'||id==='confirmTeamVersionBtn')&&teamPeriodSaving)||el.dataset.workflowBlocked==='true'});
  var connection=byId('assignmentConnection');if(connection){connection.hidden=!offline&&!writeBlocked;connection.textContent=offline?'Offline · reconnect to save.':writeBlocked?sharedWriteNotice():'';}
  updateTeamSavingControls();
  var addAccount=byId('addAccountBtn');if(addAccount)addAccount.disabled=offline;
  var cover=byId('saveFiveCoverBtn');if(cover)cover.disabled=offline||writeBlocked;
  var labour=byId('saveLabourOrderBtn');if(labour)labour.disabled=offline||writeBlocked;
  renderWriteGuardState();updateStaffingActionAvailability();
}

function sharedTransportLive(){
  if(realtimeSubscribed)return true;
  return !!(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())
}
function updateNetworkStatus(){
  var live=sharedTransportLive();
  if(!navigator.onLine||forcedOfflineSession)setSharedSyncState('offline','');else if(currentUserProfile)setSharedSyncState(live?'live':'reconnecting',live?'':'Reconnecting live updates…');
  updateOfflineControls();
}

function chooseDate(inputId){
  var value=byId(inputId).value,previous=idx;if(!value){render();return}nightSelectionMode='manual';if(window.AnaestheticRuntime&&window.AnaestheticRuntime.state)window.AnaestheticRuntime.state.night.set('manual');
  if(value<R[0].date){idx=0;toast('The published roster begins on '+fmt(R[0].date));render();return}
  if(value>R[R.length-1].date){idx=R.length-1;toast('The roster is currently published only until '+fmt(R[R.length-1].date));render();return}
  var i=R.findIndex(function(r){return r.date>=value});idx=i<0?R.length-1:i;if(idx!==previous)document.body.setAttribute('data-date-direction',idx>previous?'next':'previous');if(R[idx].date!==value)toast('Next rostered night: '+fmt(R[idx].date));render();setTimeout(function(){document.body.removeAttribute('data-date-direction')},360);
}

function csvCell(value){return '"'+String(value==null?'':value).replaceAll('"','""')+'"'}

function exportCSV(){
  var headers=['Date','Actual nurse count','Status','First Part','Second Part','Pager','Reliever','Full-night Labour Ward / Pager','Third Pager nurse / historical seventh nurse','Additional staff','Absences','Overtime','Reliever cover choice','Notes'];
  var rows=R.map(function(original){
    var base=Object.assign({},original);base.mode=String(baseEstablishmentSize(base));var r=applyChanges(base),plan=staffingPlan(base),extras=additionalNurses(plan),changes=changesFor(base.date),overtime=overtimeFor(base.date);
    return[base.date,plan.count,planIsProvisional(base)?'Provisional':extras.length?'Core finalised; additional staff as required':'Final',r.first1+' + '+r.first2,r.second1+' + '+r.second2,r.mode==='5'?'':r.pager,r.mode==='5'?'':r.reliever,r.mode==='5'?r.fullLW:'',r.mode==='7'?r.seventh:'',extras.map(function(o){return o.nurse_name}).join(' + '),changes.map(function(c){return c.absent_name+' ('+(c.reason||'Unavailable')+')'}).join('; '),overtime.map(function(o){return o.nurse_name+' ('+(o.allocation_key?allocationLabel(o.allocation_key,plan.sharedPagerThree):'Awaiting allocation')+')'}).join('; '),plan.coverageKey?allocationLabel(plan.coverageKey):'',r.notes||''].map(csvCell).join(',');
  });
  download('anaesthetic-roster-v'+APP_VERSION.replace('.','-')+'.csv',headers.map(csvCell).join(',')+'\n'+rows.join('\n'),'text/csv');
}

async function backup(){
  if(!requireOnline())return;
  toast('Preparing roster-data export');
  var allHistory=await Promise.all([supa.from('night_change_history').select('*').order('changed_at',{ascending:false}),supa.from('night_overtime_history').select('*').order('changed_at',{ascending:false}),supa.from('night_role_override_history').select('*').order('changed_at',{ascending:false})]);
  if(allHistory.some(function(x){return x.error})){toast('The roster-data export could not be prepared');return}
  var createdAt=new Date().toISOString();download('roster-data-export-v'+APP_VERSION.replace('.','-')+'.json',JSON.stringify({created_at:createdAt,app_version:APP_VERSION,scope_note:'Roster and administrator data only. Private profile details and profile photos are excluded.',roster_settings:rosterSettings,rotation_versions:rotationVersions,night_changes:nightChanges,night_overtime:nightOvertime,absence_history:allHistory[0].data||[],overtime_history:allHistory[1].data||[],night_role_overrides:Object.values(nightRoleOverrides),night_role_override_history:allHistory[2].data||[],five_nurse_cover:fiveCoverChoices,labour_ward_orders:Object.values(labourOrders),night_plan_statuses:Object.values(nightPlanStatuses),night_team_identity:Object.values(nightTeamIdentities),app_settings:appSettings,authorised_accounts:authorisedAccounts},null,2),'application/json');appStorage.setItem('anaes_last_backup_at',createdAt);renderDiagnostics();
}

function fallbackUpdateMeta(){return{version:'',date:'',title:'Night Roster update',summary:'The latest Night Roster improvements are ready to install.',changes:['Reliability, clarity and interface improvements are ready.'],update_policy:'important'}}

function validUpdateMeta(value){return !!(value&&typeof value==='object'&&/^\d+(?:\.\d+)+$/.test(String(value.version||''))&&typeof value.title==='string'&&Array.isArray(value.changes)&&value.changes.length&&value.changes.every(function(item){return typeof item==='string'&&item.trim().length>0})&&(!value.update_policy||['automatic','quiet','normal','important'].indexOf(value.update_policy)>=0))}
function updateIsAutomatic(){return !!(pendingUpdateMeta&&(pendingUpdateMeta.update_policy==='automatic'||pendingUpdateMeta.update_policy==='quiet'))}
function cacheVersionNumber(value){var match=String(value||'').match(/anaesthetic-night-roster-v(\d+(?:-\d+)+)/);return match?match[1].replace(/-/g,'.'):''}
function waitingUpdateDeferralKey(){return'anaes_update_later_'+(waitingUpdateVersion||(pendingUpdateMeta&&pendingUpdateMeta.version)||'unknown')}
function clearUpdateNotice(){var banner=byId('updateBanner'),dialog=byId('updateDetails');if(banner)banner.classList.add('hidden');if(dialog&&dialog.open)dialog.close()}
function updateControllerIsCurrent(){return cacheVersionNumber(serviceWorkerCacheVersion)===APP_VERSION}
function waitingWorkerIsRedundant(){return !!(waitingUpdateVersion&&waitingUpdateVersion===APP_VERSION&&updateControllerIsCurrent())}
function classifyWaitingUpdate(){
  var incoming=waitingUpdateVersion||(pendingUpdateMeta&&pendingUpdateMeta.version)||'',active=cacheVersionNumber(serviceWorkerCacheVersion);
  if(incoming&&incoming!==APP_VERSION)return'new';
  if(incoming&&incoming===APP_VERSION&&active===APP_VERSION)return'current';
  if(incoming&&active===incoming)return'refresh';
  return'finish';
}
function workerCacheName(worker){
  if(!worker||typeof MessageChannel!=='function')return Promise.resolve('');
  return new Promise(function(resolve){
    var settled=false,channel=new MessageChannel(),timer=setTimeout(function(){if(!settled){settled=true;resolve('')}},900);
    channel.port1.onmessage=function(event){if(settled)return;settled=true;clearTimeout(timer);resolve(event.data&&event.data.type==='CACHE_VERSION'?String(event.data.value||''):'')};
    try{worker.postMessage({type:'GET_CACHE_VERSION'},[channel.port2])}catch(error){clearTimeout(timer);settled=true;resolve('')}
  });
}

function workerCacheHealth(worker,type){
  if(!worker||typeof MessageChannel!=='function')return Promise.resolve(null);
  return new Promise(function(resolve){
    var settled=false,channel=new MessageChannel(),timer=setTimeout(function(){if(!settled){settled=true;resolve(null)}},2500);
    channel.port1.onmessage=function(event){
      if(settled)return;var data=event&&event.data||{};
      if(data.type!=='CACHE_HEALTH')return;
      settled=true;clearTimeout(timer);resolve(data)
    };
    try{worker.postMessage({type:type||'VERIFY_CACHE'},[channel.port2])}catch(error){clearTimeout(timer);settled=true;resolve(null)}
  })
}
async function verifyAndRepairAppShell(force){
  var worker=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!worker)return null;
  if(!force&&Date.now()-lastCacheVerifyAt<15*60*1000)return null;
  if(cacheRepairInFlight)return cacheRepairInFlight;
  lastCacheVerifyAt=Date.now();
  cacheRepairInFlight=(async function(){
    var first=await workerCacheHealth(worker,'VERIFY_CACHE');
    if(!first){recordAppDiagnostic('update','cache-health','unavailable');return null}
    var missing=Array.isArray(first.missing)?first.missing:[];
    if(!missing.length){recordAppDiagnostic('update','cache-health','healthy');return first}
    recordAppDiagnostic('update','cache-health','repair-'+missing.length);
    var repaired=await workerCacheHealth(worker,'REPAIR_CACHE');
    if(!repaired||Array.isArray(repaired.missing)&&repaired.missing.length){recordAppDiagnostic('update','cache-health','repair-failed');return repaired}
    recordAppDiagnostic('update','cache-health','repaired');return repaired
  })();
  try{return await cacheRepairInFlight}finally{cacheRepairInFlight=null}
}
async function refreshControllerCacheVersion(){
  var worker=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!worker)return'';
  var value=await workerCacheName(worker);if(value){serviceWorkerCacheVersion=value;renderDiagnostics()}return value;
}
function verifyRuntimeHealth(){
  var release=installedReleaseState(),expected='anaesthetic-night-roster-v'+APP_VERSION.replaceAll('.','-'),healthy=RELEASE_HISTORY[0]&&RELEASE_HISTORY[0].version===APP_VERSION&&(!navigator.serviceWorker||!navigator.serviceWorker.controller||serviceWorkerCacheVersion==='Checking…'||serviceWorkerCacheVersion==='Not active'||serviceWorkerCacheVersion===expected);
  if(!healthy){recordAppDiagnostic('update','runtime-health','mismatch');verifyAndRepairAppShell(true);setSharedSyncState('error','App update needs attention');return false}
  if(release.stale){recordAppDiagnostic('update','runtime-health','stale-cache');verifyAndRepairAppShell(true);return false}
  verifyAndRepairAppShell(false);return true
}

function renderPendingUpdate(){
  var meta=pendingUpdateMeta||fallbackUpdateMeta(),serverRequired=compatibilityNeedsUpdate(),automatic=!serverRequired&&updateIsAutomatic(),incoming=waitingUpdateVersion||meta.version||'',state=waitingUpdateState||classifyWaitingUpdate(),version=incoming?'Version '+incoming+(meta.date?' · '+meta.date:''):'Update ready';
  var banner=byId('updateBanner'),bannerVersion=byId('updateBannerVersion'),bannerTitle=banner&&banner.querySelector('.updateBannerSummary b'),bannerSmall=banner&&banner.querySelector('.updateBannerSummary small'),sheetVersion=byId('updateDetailsVersion'),sheetTitle=byId('updateDetailsTitle'),sheetSummary=byId('updateDetailsSummary'),safety=byId('updateSafetyNote'),list=byId('updateChangesList'),laterBanner=byId('laterUpdateBtn'),laterSheet=byId('laterUpdateSheetBtn');
  if(banner)banner.classList.toggle('automatic',automatic);
  if(state==='finish'){
    if(bannerVersion)bannerVersion.textContent=(incoming?'Version '+incoming:'This version')+' is already open';
    if(bannerTitle)bannerTitle.textContent='Finish installing the update';
    if(bannerSmall)bannerSmall.textContent='One quick restart will sync the app cache.';
    if(sheetVersion)sheetVersion.textContent='Finish install · '+(incoming||APP_VERSION);
  }else if(state==='refresh'){
    if(bannerVersion)bannerVersion.textContent=(incoming?'Version '+incoming:'Current version')+' · app components';
    if(bannerTitle)bannerTitle.textContent='Finish refreshing Night Roster';
    if(bannerSmall)bannerSmall.textContent='The app is open, but updated components are still waiting.';
    if(sheetVersion)sheetVersion.textContent='Component refresh · '+(incoming||APP_VERSION);
  }else{
    if(bannerVersion)bannerVersion.textContent=serverRequired?'Safety update · '+version:(automatic?'Ready for next reopen · '+version:version);
    if(bannerTitle)bannerTitle.textContent=serverRequired?'Important Night Roster update required':'Night Roster update ready';
    if(bannerSmall)bannerSmall.textContent=serverRequired?'Shared changes stay paused until this update is installed.':(automatic?'No action required. It will install safely when Night Roster is next reopened.':(meta.title||'Review what changed or update now.'));
    if(sheetVersion)sheetVersion.textContent=serverRequired?'Required safety update · '+version:(automatic?'Automatic update · '+version:version);
  }
  if(sheetTitle)sheetTitle.textContent=serverRequired&&state==='new'?'Update required before shared changes':state==='new'?(meta.title||'Night Roster update'):'Finish installing '+(incoming||APP_VERSION);
  if(sheetSummary)sheetSummary.textContent=serverRequired&&state==='new'?'You can continue viewing the roster, but shared changes are disabled until this version is installed. Review what changed, then choose Update.':state==='new'?(meta.summary||'Review what is changing, then update when convenient.'):'The visible app and its cached PWA shell are temporarily on different states. Updating once will activate the waiting service worker and reopen Night Roster in sync.';
  if(safety){var copy=safety.querySelector('span');if(copy)copy.innerHTML=serverRequired?'<b>Your shared roster data stays intact.</b> Viewing remains available while shared editing waits for the required update.':automatic?'<b>Your shared roster data stays intact.</b> Close and reopen Night Roster to take this update automatically, or update now.':'<b>Your shared roster data stays intact.</b> The app will reopen once after the waiting update is activated.'}
  if(laterBanner)laterBanner.classList.toggle('hidden',serverRequired);
  if(laterSheet)laterSheet.classList.toggle('hidden',serverRequired);
  if(list)list.innerHTML=meta.changes.map(function(change){return'<li>'+esc(change)+'</li>'}).join('');
}

async function loadPendingUpdateMeta(){
  pendingUpdateMeta=fallbackUpdateMeta();renderPendingUpdate();
  try{var response=await fetch('./release.json?check='+Date.now(),{cache:'no-store',credentials:'same-origin'});if(!response.ok)throw new Error('Release information unavailable');var value=await response.json();if(validUpdateMeta(value))pendingUpdateMeta=value}catch(error){}
  if(!waitingUpdateVersion&&pendingUpdateMeta&&pendingUpdateMeta.version)waitingUpdateVersion=pendingUpdateMeta.version;
  waitingUpdateState=classifyWaitingUpdate();renderPendingUpdate();return pendingUpdateMeta;
}

async function showUpdate(registration){
  updateRegistration=registration;var waiting=registration&&registration.waiting;if(!waiting){clearUpdateNotice();renderWriteGuardState();renderDiagnostics();return}
  pendingUpdateMeta=null;waitingUpdateVersion=cacheVersionNumber(await workerCacheName(waiting));await loadPendingUpdateMeta();
  if(navigator.serviceWorker&&navigator.serviceWorker.controller)await refreshControllerCacheVersion();
  waitingUpdateState=classifyWaitingUpdate();
  if(waitingWorkerIsRedundant()||waitingUpdateState==='current'){
    try{waiting.postMessage({type:'ACTIVATE_UPDATE'})}catch(error){}
    finishUpdateActivation();renderWriteGuardState();renderDiagnostics();return
  }
  renderPendingUpdate();renderDiagnostics();
  sessionStorage.removeItem('anaes_update_later');
  if(sessionStorage.getItem(waitingUpdateDeferralKey())==='1'&&!updateIsAutomatic()&&!compatibilityNeedsUpdate()){renderWriteGuardState();return}
  var banner=byId('updateBanner');if(banner)banner.classList.remove('hidden');renderWriteGuardState();
}

function openUpdateDetails(){var dialog=byId('updateDetails');if(!dialog||!dialog.showModal)return;renderPendingUpdate();byId('updateDetailsStatus').textContent=compatibilityNeedsUpdate()?'Shared roster viewing remains available, but shared changes require this update.':updateIsAutomatic()?'This update will install on a future reopen even if you do nothing.':waitingUpdateState==='new'?'':'Night Roster will reopen once to finish synchronising this version.';if(!dialog.open)dialog.showModal()}

function dismissWaitingUpdate(){if(compatibilityNeedsUpdate()){toast('This safety update is required before shared changes can be made');renderPendingUpdate();return}sessionStorage.setItem(waitingUpdateDeferralKey(),'1');clearUpdateNotice();toast(updateIsAutomatic()?'Update will install when Night Roster is reopened':'Update saved for later')}

function finishUpdateActivation(){
  if(updateActivationTimer){clearTimeout(updateActivationTimer);updateActivationTimer=null}
  clearUpdateNotice();waitingUpdateVersion='';waitingUpdateState='new';
}
function resetUpdateButtons(){
  [byId('applyUpdateBtn'),byId('applyUpdateSheetBtn'),byId('diagnosticUpdateBtn')].forEach(function(button){if(button){button.disabled=false;button.textContent='Update'}});
}
function applyWaitingUpdate(){
  if(!updateRegistration||!updateRegistration.waiting){clearUpdateNotice();toast('Night Roster is already up to date');return}
  var pendingDrafts=allLocalChangesDraftParts(),status=byId('updateDetailsStatus');if(pendingDrafts.length){if(status)status.textContent='You have unfinished Changes selections. Save or clear them before updating so your work is not lost.';toast('Finish your unsaved Changes before updating');return}
  var buttons=[byId('applyUpdateBtn'),byId('applyUpdateSheetBtn'),byId('diagnosticUpdateBtn')];reloadForUpdate=true;sessionStorage.removeItem(waitingUpdateDeferralKey());buttons.forEach(function(button){if(button){button.disabled=true;button.textContent='Updating…'}});if(status)status.textContent='Activating the update. Night Roster will reopen automatically.';
  updateRegistration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
  if(updateActivationTimer)clearTimeout(updateActivationTimer);
  updateActivationTimer=setTimeout(async function(){
    if(!reloadForUpdate)return;
    var activeCache='';
    try{if(updateRegistration)await updateRegistration.update();activeCache=await refreshControllerCacheVersion()}catch(error){}
    var waiting=updateRegistration&&updateRegistration.waiting,incoming=waitingUpdateVersion||(pendingUpdateMeta&&pendingUpdateMeta.version)||'',activeVersion=cacheVersionNumber(activeCache||serviceWorkerCacheVersion);
    if(activeVersion&&incoming&&activeVersion===incoming){finishUpdateActivation();reloadForUpdate=false;window.location.reload();return}
    if(updateRegistration&&!waiting){finishUpdateActivation();reloadForUpdate=false;window.location.reload();return}
    if(waiting&&incoming===APP_VERSION){
      try{waiting.postMessage({type:'ACTIVATE_UPDATE'})}catch(error){}
      reloadForUpdate=false;resetUpdateButtons();waitingUpdateState='current';clearUpdateNotice();renderDiagnostics();
      if(status)status.textContent='This release is already open. The cached shell will finish synchronising quietly.';
      toast('Night Roster is current. Cache synchronisation will finish quietly.');return
    }
    reloadForUpdate=false;resetUpdateButtons();if(status)status.textContent='The newer update is still waiting. Close and reopen Night Roster, then try once more.';toast('Update is still waiting to activate');
  },8000);
}

function applyStandaloneUi(){
  pwaStandalone=isStandaloneApp();document.body.classList.toggle('standaloneApp',pwaStandalone);
  var install=byId('installBtn'),accountInstall=byId('accountInstallBtn');
  if(install)install.classList.toggle('hidden',pwaStandalone||(!deferredInstallPrompt&&!/iphone|ipad|ipod/i.test(navigator.userAgent)));
  if(accountInstall)accountInstall.classList.toggle('hidden',pwaStandalone);
}
function setupViewportState(){
  function update(){
    var viewport=window.visualViewport,active=document.activeElement,editable=!!(active&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)),height=viewport?viewport.height:window.innerHeight;
    document.documentElement.style.setProperty('--app-viewport-height',Math.round(height)+'px');
    document.documentElement.style.setProperty('--app-viewport-offset-top',Math.round(viewport?viewport.offsetTop||0:0)+'px');
    var keyboard=!!(viewport&&editable&&window.innerHeight-viewport.height>120);
    document.body.classList.toggle('keyboardVisible',keyboard);
  }
  if(window.visualViewport){window.visualViewport.addEventListener('resize',update);window.visualViewport.addEventListener('scroll',update)}
  window.addEventListener('orientationchange',function(){setTimeout(update,120)});
  document.addEventListener('focusin',function(){setTimeout(update,60)});document.addEventListener('focusout',function(){setTimeout(update,120)});update();
}
function setupPWA(){
  var install=byId('installBtn');
  applyStandaloneUi();setupViewportState();
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferredInstallPrompt=e;applyStandaloneUi();var guide=byId('installGuide');if(guide&&guide.open){byId('installGuideSteps').innerHTML=installGuideSteps();bindInstallGuideActions()}});
  install.onclick=async function(){if(deferredInstallPrompt){await runInstallPrompt();return}showInstallGuide()};
  window.addEventListener('appinstalled',function(){deferredInstallPrompt=null;applyStandaloneUi();toast('Night Roster installed')});
  byId('applyUpdateBtn').onclick=applyWaitingUpdate;byId('applyUpdateSheetBtn').onclick=applyWaitingUpdate;byId('openUpdateDetailsBtn').onclick=openUpdateDetails;byId('laterUpdateBtn').onclick=dismissWaitingUpdate;byId('laterUpdateSheetBtn').onclick=dismissWaitingUpdate;
  if(navigator.serviceWorker&&typeof navigator.serviceWorker.addEventListener==='function'&&typeof navigator.serviceWorker.register==='function'){
    navigator.serviceWorker.addEventListener('message',function(event){if(event.data&&event.data.type==='CACHE_VERSION'){serviceWorkerCacheVersion=event.data.value||'Unknown';renderDiagnostics();verifyRuntimeHealth()}});navigator.serviceWorker.addEventListener('controllerchange',function(){finishUpdateActivation();refreshControllerCacheVersion().then(verifyRuntimeHealth);if(reloadForUpdate){reloadForUpdate=false;window.location.reload()}else renderDiagnostics()});
    var check=function(){if(window.AnaestheticRuntime&&window.AnaestheticRuntime.coordinator&&!window.AnaestheticRuntime.coordinator.isLeader())return;if(updateRegistration&&navigator.onLine)updateRegistration.update().catch(function(){})};
    window.addEventListener('load',async function(){try{updateRegistration=await navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'});updateRegistration.addEventListener('updatefound',function(){var worker=updateRegistration.installing;if(!worker)return;worker.addEventListener('statechange',function(){if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdate(updateRegistration)})});await navigator.serviceWorker.ready;if(navigator.serviceWorker.controller){var activeCache=await refreshControllerCacheVersion();if(!activeCache)navigator.serviceWorker.controller.postMessage({type:'GET_CACHE_VERSION'});else verifyRuntimeHealth();await verifyAndRepairAppShell(!!(runtimeRecoveryStatus&&runtimeRecoveryStatus.safeMode))}else{serviceWorkerCacheVersion='Not active';renderDiagnostics()}if(updateRegistration.waiting)await showUpdate(updateRegistration);if(!window.AnaestheticRuntime||!window.AnaestheticRuntime.coordinator||window.AnaestheticRuntime.coordinator.isLeader())await updateRegistration.update();if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler)window.AnaestheticRuntime.scheduler.every('pwa-update',900000,check);else setInterval(check,900000)}catch(e){serviceWorkerCacheVersion='Not active';renderDiagnostics()}});
    window.addEventListener('focus',check);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')check()});
  }
  var closeInstall=byId('closeInstallGuide'),closeRelease=byId('closeReleaseNotes'),releaseDialog=byId('releaseNotes');if(closeInstall)closeInstall.onclick=function(){byId('installGuide').close()};if(closeRelease)closeRelease.onclick=function(){releaseDialog.close()};if(releaseDialog&&typeof releaseDialog.addEventListener==='function')releaseDialog.addEventListener('close',function(){if(releaseDialog.dataset.releaseMode==='current'||releaseDialog.dataset.releaseMode==='history')markCurrentReleaseSeen();releaseNotesQueued=false;showOnboardingIfNeeded()});showReleaseNotesIfNeeded();
  if(window.matchMedia){var standaloneQuery=window.matchMedia('(display-mode: standalone)');var standaloneChanged=function(){applyStandaloneUi()};if(standaloneQuery.addEventListener)standaloneQuery.addEventListener('change',standaloneChanged)}
  applyStandaloneUi();showSharedWelcomeIfRequested();
}


/* Education, onboarding and reusable feature-guide ownership. */
function educationVersions(){
  return{main:18,night:19,changes:18,actions:9,breaks:8,chat:5,roster:9,account:12}
}
function educationVersion(key){return Number(educationVersions()[key]||1)}
function educationState(){
  var state={main:0,night:0,chat:0,changes:0,actions:0,breaks:0,roster:0,account:0};
  try{var saved=JSON.parse(appStorage.getItem('anaes_education_state_v1')||'{}');Object.keys(state).forEach(function(key){if(Number(saved[key])>0)state[key]=Number(saved[key])})}catch(error){}
  if(appStorage.getItem('anaes_onboarding_complete_v34'))state.main=Math.max(state.main,2);
  if(appStorage.getItem('anaes_chat_intro_v37_31'))state.chat=Math.max(state.chat,1);
  return state
}
function educationSeen(key,version){return Number(educationState()[key]||0)>=Number(version||educationVersion(key))}
function markEducationSeen(key,version){
  var state=educationState();state[key]=Math.max(Number(state[key]||0),Number(version||educationVersion(key)));try{appStorage.setItem('anaes_education_state_v1',JSON.stringify(state))}catch(error){}
  if(key==='main')appStorage.setItem('anaes_onboarding_complete_v34','1');if(key==='chat')appStorage.setItem('anaes_chat_intro_v37_31','1');refreshEducationMarkers()
}
function refreshEducationMarkers(){
  ['changes','breaks','chat'].forEach(function(view){var button=document.querySelector('.bottom button[data-v="'+view+'"]');if(!button)return;button.classList.remove('educationNew');button.removeAttribute('data-education-label')})
}
function onboardingMiniNight(selected){
  return'<div class="onboardingProductPreview onboardingNightPreview" aria-hidden="true"><div class="onboardingPreviewHead"><span>YOUR NIGHT</span><small>Example</small></div><div class="onboardingPreviewPerson"><span class="onboardingPreviewAvatar">'+esc(selected?professionalName(selected).charAt(0).toUpperCase():'A')+'</span><div><b>'+esc(selected?professionalName(selected):'Your roster name')+'</b><small>Your allocation stays first</small></div></div><div class="onboardingPreviewFacts"><span><small>Duty</small><b>Second Part</b></span><span><small>Break</small><b>First break</b></span><span><small>Colleague</small><b>Team</b></span></div></div>'
}
function onboardingActionsPreview(){
  return'<div class="onboardingProductPreview onboardingActionsPreview" aria-hidden="true"><div><span>−</span><b>Add absence</b></div><div><span>+</span><b>Add overtime</b></div><div class="wide"><span>✓</span><b>Review this night</b><small>Open the exact outstanding decision</small></div></div>'
}
function featureEducationLabel(key){
  return key==='clockchange'?'Clock change':key==='night'?'Night':key==='changes'?'Changes':key==='actions'?'Actions':key==='breaks'?'Breaks':key==='chat'?'Chat':key==='roster'?'Full roster':key==='account'?'Account & Personalise':'Guide'
}
function featureEducationPage(key){
  if(key==='clockchange'){var date=onboardingClockChangeDate||cur().date,timing=nightDutyTiming(date),detail=clockChangeDetailFor(date);
    var pager=date<SHARED_PAGER_START_DATE?'':'<div class="onboardingCallout"><b>Pager with seven nurses</b><span>Three equal turns by elapsed time, from 23:30 to 07:00. The draw assigns the nurses to these turns.</span>'+threeWayPagerPeriods(date).map(function(period){return'<span>'+esc(period)+'</span>'}).join('')+'</div>';
    return'<div class="onboardingProductPreview clockChangeOnboardingPreview" aria-hidden="true"><div class="clockChangePreviewClock"><span>'+(timing.direction==='back'?'03':'02')+'</span><i>→</i><span>'+(timing.direction==='back'?'02':'03')+'</span></div><div class="clockChangePreviewSplit"><span><small>FIRST PART</small><b>'+esc(timing.firstPeriodDisplay)+'</b><em>'+esc(detail.partHoursLabel)+' actual</em></span><i></i><span><small>SECOND PART</small><b>'+esc(timing.secondPeriod)+'</b><em>'+esc(detail.partHoursLabel)+' actual</em></span></div></div><span class="onboardingEyebrow">Clock change night</span><h2 id="onboardingTitle">The app keeps both parts equal.</h2><p>'+esc(detail.transitionLabel)+'. Night Roster automatically moves the handover to <b>'+esc(detail.handoverDisplay)+'</b> so First Part and Second Part each work <b>'+esc(detail.partHoursLabel)+'</b> of real elapsed duty.</p><div class="onboardingCallout"><b>No manual adjustment needed</b><span>Theatre duty and break groups use the adjusted handover.</span></div>'+pager}
  if(key==='night')return onboardingMiniNight(myName())+'<span class="onboardingEyebrow">Night</span><h2 id="onboardingTitle">Find your part and the team.</h2><p>Your assignment, break and colleague appear above the team list. Tap Break to see the break groups, and check Shift timeline for duty timings. Use Changes to see what still needs cover.</p><p>With six nurses, the two Pager nurses agree their parts. Open Changes and choose who takes First Part, then save. For seven nurses, use Set Pager times in Changes to draw or assign the order. Reopen saved times to make changes.</p><p>Night shows a clock-change notice one rostered shift ahead. Open Timing details to see the theatre handover and Pager turns.</p>';
  if(key==='actions')return onboardingActionsPreview()+'<span class="onboardingEyebrow">Actions</span><h2 id="onboardingTitle">The centre + is your shortcut.</h2><p>Actions opens a focused sheet for the selected night. Absence and overtime open their entry forms directly. The first action opens the next step: review assignments, set Pager times or confirm the plan. Tap Done to return to your screen.</p><div class="onboardingFeatureList"><div><b>Staffing</b><span>Report an absence or add overtime cover</span></div><div><b>Next step</b><span>Open the remaining decision directly, or view assignments when the plan is ready</span></div><div><b>Communication</b><span>Share night plan refreshes the selected roster for Messenger or email; app-link sharing remains separate</span></div></div>';
  if(key==='account')return'<span class="onboardingEyebrow">Settings</span><h2 id="onboardingTitle">Settings live under your avatar.</h2><p>Tap your profile card to edit your name, photo and roster highlight. Your Google photo appears automatically when you have no uploaded photo and the Photo avatar is selected.</p><div class="onboardingFeatureList"><div><b>Appearance</b><span>Theme, text size, accent colour and motion in one place. System motion uses short transitions; Reduced keeps the controls still.</span></div><div><b>Notifications &amp; security</b><span>Manage alerts and your sign-in options</span></div><div><b>Our shift</b><span>The name, picture and colour shared with the team</span></div><div><b>Help &amp; app information</b><span>Guides, installation, sharing and updates</span></div></div><p>Save my personalisation saves your profile and appearance preferences. Save for everyone updates the shared shift identity.</p><p class="onboardingFootnote">Your approved email controls access. Use profile photos without patient information.</p>';

  if(key==='roster')return'<span class="onboardingEyebrow">Full roster</span><h2 id="onboardingTitle">See the wider roster.</h2><p>In Team assignments, tap View full roster, then choose a month or All published months. Each compact night row shows its staffing count and status. Expand it to see the assigned names and times, then choose Open night for the live plan. Back to Full roster returns to your list without clearing the filters.</p><div class="onboardingFeatureList"><div><b>Find a night</b><span>Search names or filter shortages, absences and nights needing review. If a match is outside the chosen month, tap Search all months to keep your search and staffing filter. Tap an active count again to clear that staffing filter.</span></div><div><b>Open the plan</b><span>Expand a date for its assignments, then choose Open night for roles and breaks</span></div><div><b>Workload</b><span>Expand the workload section for effective nights and Saturday/Sunday totals</span></div></div><p class="onboardingFootnote">Totals include overtime and exclude absences; they do not rebalance the rotation. Administrators manage future permanent team changes in Roster Management, with preview and confirmation before saving.</p>';
  if(key==='chat')return'<div class="onboardingProductPreview featureChatPreview" aria-hidden="true"><span>'+interfaceIcon('chat')+'</span><div><i></i><i></i><i></i></div></div><span class="onboardingEyebrow">Team Chat</span><h2 id="onboardingTitle">Team chat, when you need it.</h2><p>Team chat reaches everyone on tonight’s roster. Private drafts stay with the person you were writing to.</p><div class="onboardingFeatureList"><div><b>Team</b><span>Coordinate with tonight’s whole roster</span></div><div><b>Private</b><span>Message one registered team member</span></div><div><b>Alerts</b><span>Notifications are optional and can be changed in Account</span></div><div><b>Safety</b><span>Roster coordination only, never patient-identifiable or clinical information</span></div></div><p class="onboardingFootnote">Chat never changes the roster. Record an agreed staffing or role change separately in Changes.</p>';
  if(key==='changes')return'<span class="onboardingEyebrow">Changes</span><h2 id="onboardingTitle">Staffing first, assignments together.</h2><p>Add an absence or overtime and check the selected date before saving. If the roster moves while you are editing, Return to draft night keeps your entry on its original date. Assignments also stays with its original night if the date moves. The staffing list shows who is working; each more button is for correcting or removing that record.</p><p>The normal calculated roster is automatic. Open Assignments for every cover and role choice. Fill any vacancies and save the team. Optional night-only changes live under Edit assignments once the required cover is saved, with a reason and a separate save.</p><p>With six nurses, record which Pager nurse agreed to First Part; the other takes Second Part. With seven nurses, save the team, then use Set Pager times to draw or assign the turns.</p><p>Closing the sheet keeps your selections on this device, but unsaved choices are not shared. Activity keeps the record of saved changes.</p>';

  return'<span class="onboardingEyebrow">Breaks</span><h2 id="onboardingTitle">Your break, then the groups.</h2><p>Your card shows your break or why none is listed. First break and Second break list their times beside the names, using the same saved allocation as Night.</p><div class="onboardingFeatureList"><div><b>Theatre parts</b><span>First Part takes Second break; Second Part takes First break</span></div><div><b>Labour Ward / Pager</b><span>At five nurses, full-night cover coordinates a break when clinical cover allows. At seven, Pager turns start at 23:30 and the three nurses coordinate their breaks around cover.</span></div><div><b>Clock changes</b><span>Duty and break periods follow the equal real-time handover automatically</span></div></div>'
}
function appGuidePage(){
  return'<span class="onboardingEyebrow">Tutorial & app guide</span><h2 id="onboardingTitle">Learn the whole app or jump to one feature.</h2><p>The complete tutorial and these short lessons are built from the same current feature guide.</p><div class="appGuideList appGuideListExpanded"><button type="button" class="appGuidePrimary" data-guide-action="tutorial"><span class="appGuideIcon">▶</span><span><b>Replay complete tutorial</b><small>All current and recently added features, step by step</small></span><i>›</i></button><button type="button" data-guide-feature="night"><span class="appGuideIcon">'+interfaceIcon('night')+'</span><span><b>Night</b><small>Your assignment, timeline, Team allocation and activity</small></span><i>›</i></button><button type="button" data-guide-feature="changes"><span class="appGuideIcon">'+interfaceIcon('staffing')+'</span><span><b>Changes</b><small>Staffing, cover assignments and activity on one page</small></span><i>›</i></button><button type="button" data-guide-feature="actions"><span class="appGuideIcon">+</span><span><b>Actions</b><small>Absence, overtime, review, messaging and sharing shortcuts</small></span><i>›</i></button><button type="button" data-guide-feature="breaks"><span class="appGuideIcon">'+interfaceIcon('task')+'</span><span><b>Breaks</b><small>Your break and the shared schedule</small></span><i>›</i></button><button type="button" data-guide-feature="chat"><span class="appGuideIcon">'+interfaceIcon('chat')+'</span><span><b>Team Chat</b><small>Shared shift chat, private messages and optional alerts</small></span><i>›</i></button><button type="button" data-guide-feature="roster"><span class="appGuideIcon">☷</span><span><b>Full roster</b><small>The wider published roster and role groups</small></span><i>›</i></button><button type="button" data-guide-feature="account"><span class="appGuideIcon">Aa</span><span><b>Account & Personalise</b><small>Me, Our Shift, appearance, notifications and passkeys</small></span><i>›</i></button><button type="button" data-guide-action="share"><span class="appGuideIcon">↗</span><span><b>Share & install</b><small>QR code, phone sharing and install help</small></span><i>›</i></button><button type="button" data-guide-action="updates"><span class="appGuideIcon">↺</span><span><b>What’s new & version history</b><small>Latest improvements and every previous release</small></span><i>›</i></button></div>'
}
function onboardingPages(){
  if(onboardingGuideMenu)return[appGuidePage()];if(onboardingFeatureKey||onboardingChatIntro)return[featureEducationPage(onboardingFeatureKey||'chat')];
  var accountName=currentUserProfile&&currentUserProfile.display_name||'',selected=myName()||TEAM.find(function(name){return sameNurse(name,accountName)})||'';
  return[
    '<span class="onboardingEyebrow">Welcome</span><h2 id="onboardingTitle">First, which roster name is yours?</h2><p>Night Roster uses this to bring your own allocation and break to the front on this device.</p><div class="onboardingIdentityPreview"><span>'+(selected?esc(professionalName(selected).charAt(0).toUpperCase()):'?')+'</span><div><b>'+(selected?esc(professionalName(selected)):'Choose your roster name')+'</b><small>'+(selected?'Highlights your own night on this device':'You can change this later in Account')+'</small></div></div><label class="onboardingNameLabel"><span>Roster name</span><select id="onboardingNamePick"><option value="">Choose your name</option>'+TEAM.map(function(name){return'<option value="'+esc(name)+'" '+(sameNurse(name,selected)?'selected':'')+'>'+esc(professionalName(name))+'</option>'}).join('')+'</select></label><p class="onboardingFootnote">This never changes the shared roster or anyone else’s allocation.</p>',
    featureEducationPage('night'),
    featureEducationPage('changes'),
    featureEducationPage('actions'),
    featureEducationPage('breaks'),
    featureEducationPage('chat'),
    featureEducationPage('roster'),
    featureEducationPage('account'),
    '<div class="onboardingProductPreview onboardingSharePreview" aria-hidden="true"><span>QR</span><div><b>Share Night Roster</b><small>Scan, send or copy the public app link</small></div></div><span class="onboardingEyebrow">Share, install & help</span><h2 id="onboardingTitle">You can always find your way back.</h2><p>Share Night Roster uses a QR code or your phone’s share sheet. Account also keeps installation help, What’s new, version history and this complete tutorial available at any time.</p><div class="onboardingFeatureList"><div><b>Install</b><span>Add the PWA for a full-screen experience and automatic update checks</span></div><div><b>What’s new</b><span>See the improvements worth knowing after an update</span></div><div><b>Tutorial & app guide</b><span>Replay everything or jump straight to one feature</span></div></div><button type="button" class="onboardingShareShortcut" data-share-night-roster><span><b>Share Night Roster</b><small>Show the QR code or use another app</small></span><i>›</i></button>'
  ]
}
function bindGuideActions(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-feature]'),function(button){button.onclick=function(){var key=button.getAttribute('data-guide-feature');onboardingGuideMenu=false;onboardingReplay=true;onboardingFeatureKey=key||'';onboardingChatIntro=key==='chat';onboardingStep=0;onboardingDirection=1;renderOnboarding()}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-view]'),function(button){button.onclick=function(){var view=button.getAttribute('data-guide-view'),dialog=byId('onboardingDialog');onboardingGuideMenu=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();show(view)}});
  Array.prototype.forEach.call(document.querySelectorAll('[data-guide-action]'),function(button){button.onclick=function(){var action=button.getAttribute('data-guide-action'),dialog=byId('onboardingDialog');if(action==='tutorial'){onboardingGuideMenu=false;onboardingReplay=true;onboardingFeatureKey='';onboardingChatIntro=false;onboardingStep=0;onboardingDirection=1;renderOnboarding();return}onboardingGuideMenu=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();if(action==='account')showAccountSheet();else if(action==='share')showShareApp();else if(action==='updates'){renderReleaseNotes(true);var release=byId('releaseNotes');if(release&&!release.open)release.showModal()}}})
}
function renderOnboarding(){
  var dialog=byId('onboardingDialog'),content=byId('onboardingContent'),pages=onboardingPages();if(!dialog||!content)return;
  onboardingStep=Math.max(0,Math.min(pages.length-1,onboardingStep));var feature=onboardingFeatureKey||onboardingChatIntro?'feature':onboardingGuideMenu?'guide':'main';dialog.dataset.onboardingPage=feature==='main'?String(onboardingStep):feature;dialog.classList.toggle('onboardingFeatureIntro',feature==='feature');dialog.classList.toggle('onboardingGuideMode',feature==='guide');
  content.innerHTML=pages[onboardingStep];content.classList.remove('onboardingContentIn','onboardingContentBack');void content.offsetWidth;content.classList.add(onboardingDirection<0?'onboardingContentBack':'onboardingContentIn');
  byId('onboardingProgress').innerHTML=pages.map(function(_,index){return'<span class="'+(index===onboardingStep?'active':'')+'" aria-hidden="true"></span>'}).join('');byId('onboardingProgress').setAttribute('aria-valuenow',String(onboardingStep+1));byId('onboardingProgress').setAttribute('aria-valuemax',String(pages.length));
  byId('onboardingStepLabel').textContent=feature==='guide'?'Tutorial & app guide':feature==='feature'?'Quick tip · '+featureEducationLabel(onboardingFeatureKey||'chat'):(onboardingStep+1)+' of '+pages.length;
  byId('onboardingBackBtn').classList.toggle('hidden',feature!=='main'||onboardingStep===0);byId('onboardingNextBtn').textContent=feature==='guide'?'Done':feature==='feature'?'Got it':onboardingStep===pages.length-1?'Open my night':'Continue';byId('onboardingSkipBtn').textContent=feature==='main'?'Skip tutorial':'Close';byId('onboardingSkipBtn').classList.toggle('hidden',feature!=='main'||onboardingStep===pages.length-1);
  var select=byId('onboardingNamePick');if(select)select.onchange=function(){if(select.value)appStorage.setItem('anaes_my_name',select.value);else appStorage.removeItem('anaes_my_name');renderOnboarding()};var shareShortcut=document.querySelector('[data-share-night-roster]');if(shareShortcut)shareShortcut.onclick=function(){var dialog=byId('onboardingDialog');if(dialog&&dialog.open)dialog.close();showShareApp()};bindGuideActions();
  if(dialog.open){content.scrollTop=0;var heading=byId('onboardingTitle');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true})}}
}
async function finishOnboarding(){
  var dialog=byId('onboardingDialog');
  if(onboardingGuideMenu){onboardingGuideMenu=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();toast('App guide closed');return}
  if(onboardingFeatureKey||onboardingChatIntro){var key=onboardingFeatureKey||'chat';if(key==='clockchange')markClockChangeEducationSeen(onboardingClockChangeDate);else markEducationSeen(key,educationVersion(key));onboardingFeatureKey='';onboardingClockChangeDate='';onboardingChatIntro=false;onboardingReplay=false;if(dialog&&dialog.open)dialog.close();toast(key==='clockchange'?'Clock-change timing understood':featureEducationLabel(key)+' guide completed');return}
  var wasReplay=onboardingReplay,select=byId('onboardingNamePick');if(select&&select.value)appStorage.setItem('anaes_my_name',select.value);onboardingDeferredSession=false;markEducationSeen('main',educationVersion('main'));['night','changes','actions','breaks','chat','roster','account'].forEach(function(key){markEducationSeen(key,educationVersion(key))});onboardingCandidate=false;onboardingReplay=false;onboardingProfileDraft=null;if(dialog&&dialog.open)dialog.close();render();toast(wasReplay?'Tutorial completed':'Your night is ready')
}
function skipOnboardingForNow(){
  var dialog=byId('onboardingDialog');onboardingDeferredSession=true;onboardingCandidate=false;onboardingReplay=false;onboardingProfileDraft=null;markEducationSeen('main',educationVersion('main'));if(dialog&&dialog.open)dialog.close();toast('Tutorial available in Account')
}
function showOnboardingIfNeeded(){
  if(!currentUserProfile||!onboardingCandidate||releaseNotesQueued||onboardingDeferredSession||educationSeen('main',1))return;var dialog=byId('onboardingDialog');if(!dialog||!dialog.showModal||dialog.open)return;onboardingFeatureKey='';onboardingClockChangeDate='';onboardingChatIntro=false;onboardingGuideMenu=false;onboardingReplay=false;onboardingDirection=1;onboardingStep=0;renderOnboarding();setTimeout(function(){if(currentUserProfile&&!onboardingDeferredSession&&!educationSeen('main',1)&&!dialog.open)dialog.showModal()},cinematicMotionAllowed()?520:40)
}
function showFeatureEducation(key,force){
  if(['changes','breaks','chat'].indexOf(key)<0||!currentUserProfile||!educationSeen('main',2))return;if(!force)return;
  var dialog=byId('onboardingDialog'),release=byId('releaseNotes');if(!dialog||!dialog.showModal||dialog.open||release&&release.open)return;onboardingFeatureKey=key;onboardingChatIntro=key==='chat';onboardingGuideMenu=false;onboardingReplay=false;onboardingDirection=1;onboardingStep=0;renderOnboarding();setTimeout(function(){if(currentUserProfile&&onboardingFeatureKey===key&&!dialog.open)dialog.showModal()},cinematicMotionAllowed()?240:20)
}
function showClockChangeEducation(date,force){
  var timing=nightDutyTiming(date);if(!timing.isClockChange||!currentUserProfile)return;if(!force&&(!educationSeen('main',2)||clockChangeEducationSeen(date)))return;
  var dialog=byId('onboardingDialog'),release=byId('releaseNotes');if(!dialog||!dialog.showModal||dialog.open||release&&release.open)return;onboardingFeatureKey='clockchange';onboardingClockChangeDate=date;onboardingChatIntro=false;onboardingGuideMenu=false;onboardingReplay=false;onboardingDirection=1;onboardingStep=0;renderOnboarding();setTimeout(function(){if(currentUserProfile&&onboardingFeatureKey==='clockchange'&&onboardingClockChangeDate===date&&!dialog.open)dialog.showModal()},cinematicMotionAllowed()?240:20)
}
function bindFeatureEducation(){
  refreshEducationMarkers();
  window.addEventListener('roster:viewchange',function(event){var view=event&&event.detail&&event.detail.view;if(['changes','breaks','chat'].indexOf(view)>=0)refreshEducationMarkers()});
  window.addEventListener('roster:release-action',function(event){var detail=event&&event.detail||{},dialog=byId('releaseNotes');if(detail.action==='history'){renderReleaseNotes(true);return}if(dialog&&dialog.open){markCurrentReleaseSeen();dialog.close()}if(detail.action==='guide'){openOnboardingReplay();return}if(detail.action==='share'){showShareApp();return}if(detail.action==='view'&&detail.value){show(detail.value)}})
}
function bindOnboarding(){
  var dialog=byId('onboardingDialog'),next=byId('onboardingNextBtn'),back=byId('onboardingBackBtn'),skip=byId('onboardingSkipBtn');if(!next||!back||!skip)return;
  next.onclick=async function(){rememberOnboardingProfile();var last=onboardingPages().length-1;if(onboardingStep<last){onboardingDirection=1;onboardingStep++;renderOnboarding()}else{next.disabled=true;next.textContent=onboardingFeatureKey||onboardingChatIntro||onboardingGuideMenu?'Closing…':'Saving…';await finishOnboarding();next.disabled=false}};back.onclick=function(){if(onboardingStep>0){onboardingDirection=-1;onboardingStep--;renderOnboarding()}};skip.onclick=function(){if(onboardingGuideMenu||onboardingFeatureKey||onboardingChatIntro)finishOnboarding();else skipOnboardingForNow()};
  if(dialog&&typeof dialog.addEventListener==='function')dialog.addEventListener('cancel',function(event){if(onboardingFeatureKey||onboardingChatIntro){event.preventDefault();finishOnboarding();return}if(onboardingGuideMenu){onboardingGuideMenu=false;onboardingReplay=false;return}event.preventDefault();skipOnboardingForNow()})
}

function accessRequestDisplayName(user){
  var metadata=user&&user.user_metadata||{},name=String(metadata.full_name||metadata.name||'').trim();
  if(name)return name.slice(0,100);
  var email=String(user&&user.email||'').trim(),local=email.split('@')[0]||'New roster member';
  return local.replace(/[._-]+/g,' ').replace(/\b\w/g,function(ch){return ch.toUpperCase()}).slice(0,100);
}
async function ensureAccessRequest(user){
  if(!user||!user.id||!user.email)return{status:'error'};
  var existing=await supa.from('access_requests').select('status').eq('user_id',user.id).maybeSingle();
  if(!existing.error&&existing.data)return{status:existing.data.status};
  if(existing.error&&existing.error.code!=='PGRST116')return{status:'error'};
  var created=await supa.from('access_requests').insert({user_id:user.id,email:user.email.toLowerCase(),display_name:accessRequestDisplayName(user),status:'pending'});
  if(created.error)return{status:'error'};
  if(window.dispatchAccessRequestPush){try{await window.dispatchAccessRequestPush(user.id)}catch(error){}}
  return{status:'pending',created:true};
}

async function authorizeUser(user,session){
  if(!user)return showAuth();if(session)rememberAuthSession(session);var attempt=++startupAttempt;currentUser=user;setLaunchState('Preparing your night',navigator.onLine?'Checking your account and shared roster…':'Showing the last saved roster');
  var sharedReady=await loadSharedData();if(attempt!==startupAttempt)return;
  if(!sharedReady&&sharedLoadFailureStage==='access'){
    var request;
    try{var status=await supa.rpc('my_access_status_v49');if(status.error)throw status.error;var access=status.data;request=access&&access.display_name&&!access.active?{status:'inactive'}:await ensureAccessRequest(user)}catch(error){showLaunchRecovery('Your account access could not be checked. Check your connection and try again.');return}
    if(attempt!==startupAttempt)return;
    await supa.auth.signOut({scope:'local'});clearPrivateDeviceData();currentUser=null;currentUserProfile=null;
    if(request.status==='inactive')showAuth('App access for '+user.email+' has been deactivated. Contact a roster administrator to restore it.',true);
    else if(request.status==='pending')showAuth(request.created?'Your access request has been sent. A roster administrator needs to approve it before you can enter.':'Your access request is still waiting for administrator approval.');
    else if(request.status==='rejected')showAuth('Your access request was not approved. Contact the roster administrator if you think this should be reviewed.',true);
    else showAuth('This account is not approved for Night Roster yet. Try again later or contact the roster administrator.',true);
    return
  }
  if(!sharedReady&&sharedLoadFailureStage==='session'){clearPrivateDeviceData();currentUser=null;currentAccessToken='';currentUserProfile=null;showAuth('Your saved sign-in has expired. Sign in again to open the shared roster.',true);return}
  if(!sharedReady){var stage={session:'your saved sign-in',snapshot:'the protected roster',staffing:'shared staffing',allocations:'selected-night allocations',support:'roster support data'}[sharedLoadFailureStage]||'the shared roster',code=sharedLoadFailureCode?' (code '+sharedLoadFailureCode+')':'';showLaunchRecovery('The connection stopped while opening '+stage+code+'. Try again.');return}
  accessLossInFlight=false;
  var isAdmin=currentUserProfile&&currentUserProfile.user_role==='admin';
  var profilePromise=Promise.resolve();if(!forcedOfflineSession)profilePromise=withTimeout(loadOwnProfile(),6000,'Profile details did not respond.').catch(function(){profileFeatureAvailable=false;currentPrivateProfile=null});
  if(!forcedOfflineSession)subscribeToChanges();startSharedSyncMonitor();if(isAdmin&&!forcedOfflineSession)withTimeout(loadAccounts(),6000,'Account list did not respond.').catch(function(){});finishLaunch(true);
  await profilePromise;if(attempt!==startupAttempt)return;showOnboardingIfNeeded();
}

function bind(){
  initTheme();if(typeof prepareAdminInformationArchitecture==='function')prepareAdminInformationArchitecture();window.addEventListener('beforeunload',protectLocalChangesDraft);launchSlowTimer=setTimeout(function(){setLaunchState('Still connecting','Finishing the shared roster connection…')},12000);prepareChangesView();setupPWA();bindOnboarding();bindFeatureEducation();byId('launchRetryBtn').onclick=retryLaunchConnection;byId('launchOfflineBtn').onclick=useSavedRosterAtLaunch;
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.lifecycle)window.AnaestheticRuntime.lifecycle.setResumeHandler(reconcileApplication);
  window.addEventListener('online',function(){updateNetworkStatus();if(forcedOfflineSession){loadSharedData({background:true}).then(function(ready){if(ready&&!forcedOfflineSession){subscribeToChanges();startSharedSyncMonitor()}else updateOfflineControls()})}});
  window.addEventListener('offline',function(){realtimeSubscribed=false;updateNetworkStatus()});
  window.addEventListener('roster:peer-revision',function(event){var detail=event&&event.detail||{},revision=Number(detail.revision),accessEpoch=Number(detail.accessEpoch);if(Number.isFinite(accessEpoch)&&accessEpoch!==Number(lastObservedAccessEpoch||0)){checkCurrentAccessStatus(accessEpoch).then(function(access){if(access&&access.active&&Number.isFinite(revision)&&revision!==Number(lastObservedSyncRevision||0))scheduleSharedReload(true)});return}if(Number.isFinite(revision)&&revision!==Number(lastObservedSyncRevision||0))scheduleSharedReload(true)});
  window.addEventListener('roster:tab-leader',function(event){
    var isLeader=!!(event&&event.detail&&event.detail.isLeader);
    if(!isLeader){
      realtimeSubscribed=false;
      if(realtimeReconnectTimer){clearTimeout(realtimeReconnectTimer);realtimeReconnectTimer=null}
      if(changesChannel){supa.removeChannel(changesChannel);changesChannel=null}
      setSharedSyncState(navigator.onLine?'live':'offline','');
      recordAppDiagnostic('tabs','leadership','follower');
      return
    }
    recordAppDiagnostic('tabs','leadership','leader');
    if(currentUserProfile&&navigator.onLine&&!forcedOfflineSession)subscribeToChanges()
  });
  window.addEventListener('scroll',scheduleScrollChrome,{passive:true});
  if(window.AnaestheticRuntime&&window.AnaestheticRuntime.scheduler){
    window.AnaestheticRuntime.scheduler.every('automatic-night',60000,refreshAutomaticNightOnReturn,{immediate:true});
    window.AnaestheticRuntime.scheduler.every('freshness-label',30000,function(){if(currentUserProfile)setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage)});
  }else{
    setInterval(refreshAutomaticNightOnReturn,60000);freshnessTimer=setInterval(function(){if(currentUserProfile)setSync(sharedSyncState==='live'?'':sharedSyncState,sharedSyncMessage)},30000)
  }
  updateScrollChrome();
  window.addEventListener('roster:activity-acknowledge',function(){acknowledgeNightActivity(cur().date);renderRecentActivity(cur().date)});
  window.addEventListener('roster:product-notice',function(event){var message=event&&event.detail&&event.detail.message;if(typeof message==='string')toast(message)});
  window.addEventListener('roster:product-refresh',async function(event){
    var id=event.detail&&event.detail.id,user=currentUser,attempt=startupAttempt,ok=false;
    try{
      if(currentUserProfile&&navigator.onLine&&!Object.keys(rosterCommandInFlight).length)
        ok=!!(await loadSharedData({background:true}))&&!forcedOfflineSession; // A saved fallback can also return true.
    }catch(error){}
    if(currentUser!==user||startupAttempt!==attempt)return;
    window.dispatchEvent(new CustomEvent('roster:product-refreshed',{detail:{id:id,ok:ok}}));
  });
  window.addEventListener('roster:activity-open',function(event){var index=Number(event&&event.detail&&event.detail.index);if(Number.isInteger(index)&&recentActivityItems[index])openActivityDetail(recentActivityItems[index],recentActivityDate)});
  window.addEventListener('roster:clock-change-guide',function(event){
    var advance=event.detail&&event.detail.date;
    var notice=advance?nextShiftClockChangeNotice(cur().date):null;
    if(!advance||notice&&notice.info.date===advance)showClockChangeEducation(advance||cur().date,true);
  });
  window.addEventListener('roster:share-action',function(event){var action=event&&event.detail&&event.detail.action;if(action==='native')nativeShareNightRoster();else if(action==='copy')copyNightRosterLink();else if(action==='install'){var share=byId('shareAppDialog');if(share&&share.open)share.close();showInstallGuide(true)}});
  window.addEventListener('roster:changes-action',function(event){var detail=event&&event.detail||{};if(detail.action==='history-retry'){var retryDate=cur().date;delete historyErrorDates[retryDate];loadNightHistory(retryDate,true,false);renderChanges(cur())}else if(detail.action==='record')showRecordActions(detail.kind,detail.id,detail.name);else if(detail.action==='pager-draw')openPagerDrawForNight(cur().date);else if(detail.action==='allocation')setChangesStep('allocation',true);else if(detail.action==='history'){var date=cur().date;if(historyExpandedDates[date]&&historyPageState[date]&&historyPageState[date].has_more)loadMoreNightHistory(date);else{historyExpandedDates[date]=!historyExpandedDates[date];renderChanges(cur())}}else if(detail.action==='allocation-select')selectCoverDraft(cur(),detail.key,detail.value);else if(detail.action==='allocation-mounted')updateAllocationSaveControl(cur());else if(detail.action==='absence-save')saveNightChange();else if(detail.action==='overtime-save')saveOvertime();else if(detail.action==='absence-cancel')cancelAbsenceEdit();else if(detail.action==='role-select')selectDraftNightRole(cur(),detail.key,detail.value);else if(detail.action==='role-reason'){var roleBase=cur(),reasonDraft=nightRoleOverrideDrafts[roleBase.date];if(reasonDraft&&assignmentSheetAllows(roleBase.date)&&!nightRoleDraftStale(roleBase,reasonDraft)){reasonDraft.reason=detail.value;renderChanges(roleBase)}}else if(detail.action==='role-cancel'){if(nightRoleSaveInFlight)return;var roleBase=cur();formMessage('nightRoleFeedback','');delete nightRoleOverrideDrafts[roleBase.date];renderChanges(roleBase);var editor=document.querySelector('.nightRoleEditor');if(editor&&nightWorkingNames(roleBase).length!==4)editor.open=false}else if(detail.action==='role-save')saveNightRoleOverride(cur());else if(detail.action==='role-reset')resetNightRoleOverride(cur());else if(detail.action==='staffing-input'){updateStaffingActionAvailability();markInvalid('absentName',false);markInvalid('overtimeName',false);formMessage('absenceFormMessage','');formMessage('overtimeFormMessage','')}else if(detail.action==='staffing-mounted')updateStaffingActionAvailability()});
  window.addEventListener('roster:return-to-staffing-draft',function(event){
    if(!selectPublishedDraftNight(event.detail&&event.detail.date))event.preventDefault();
  });
  window.addEventListener('roster:open-night',function(event){var date=event&&event.detail&&event.detail.isoDate;if(!date)return;var next=R.findIndex(function(night){return night.date===date});if(next<0){toast('This night is no longer in the published roster.');renderRoster();return}rosterReturnDate=date;nightSelectionMode='manual';idx=next;appStorage.setItem('anaes_selected_date',date);show('today');var heading=byId('nightSectionTitle');if(heading)heading.focus({preventScroll:true})});
  window.addEventListener('roster:account-action',function(event){var detail=event&&event.detail||{};if(detail.action==='theme')setThemePreference(detail.value);else if(detail.action==='passkey-remove')deletePasskey(detail.value);else if(detail.action==='profile-input')updateProfileSaveState();else if(detail.action==='profile-save')saveProfile();else if(detail.action==='profile-photo')chooseProfilePhoto(detail.value);else if(detail.action==='profile-photo-remove')removeProfilePhoto();else if(detail.action==='shift-photo')chooseShiftPhoto(detail.value);else if(detail.action==='shift-photo-remove')removeShiftPhoto();else if(detail.action==='shift-save')saveShiftPersonalisation();else runAccountAction(detail.action)});
  window.addEventListener('roster:admin-account-action',function(event){var detail=event&&event.detail||{};if(detail.action==='add')addAuthorisedAccount();else if(detail.action==='approve')approveAccessRequest(detail.value);else if(detail.action==='reject')rejectAccessRequest(detail.value);else if(detail.action==='toggle')toggleAuthorisedAccount(detail.value);else if(detail.action==='role')changeAuthorisedAccount(detail.value,detail.role)});
  window.addEventListener('roster:quick-action',function(event){var action=event&&event.detail&&event.detail.action;if(action)performQuickAction(action)});
  byId('loginTab').onclick=function(){setAuthMode('login')};byId('signupTab').onclick=function(){setAuthMode('signup')};byId('authSubmitBtn').onclick=submitAuth;byId('authGoogleBtn').onclick=signInWithGoogle;byId('authPasskeyBtn').onclick=signInWithPasskey;byId('authPasskeyBtn').classList.toggle('hidden',!passkeySupported());byId('forgotPasswordBtn').onclick=requestPasswordReset;byId('cancelRecoveryBtn').onclick=function(){setAuthMode('login')};byId('authPassword').onkeydown=function(e){if(e.key==='Enter')submitAuth()};byId('authPasswordConfirm').onkeydown=function(e){if(e.key==='Enter')submitAuth()};
  byId('accountBtn').onclick=showAccountSheet;byId('closeAccountSheet').onclick=function(){byId('accountSheet').close()};byId('accountSignOutBtn').onclick=function(){byId('accountSheet').close();signOutUser()};byId('addPasskeyBtn').onclick=addPasskey;byId('accountOnboardingBtn').onclick=openOnboardingReplay;byId('accountInstallBtn').onclick=async function(){byId('accountSheet').close();if(deferredInstallPrompt){deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;byId('installBtn').classList.add('hidden')}else showInstallGuide()};byId('accountVersionHistoryBtn').onclick=function(){byId('accountSheet').close();renderReleaseNotes(true);byId('releaseNotes').showModal()};Array.prototype.forEach.call(document.querySelectorAll('[data-theme-choice]'),function(button){button.onclick=function(){setThemePreference(button.getAttribute('data-theme-choice'))}});byId('adminSettingsBtn').onclick=function(){activeAdminTab='home';show('admin')};byId('closeAdminBtn').onclick=function(){show('today')};var healthRefresh=byId('refreshAdminHealthBtn');if(healthRefresh)healthRefresh.onclick=function(){if(typeof loadAdminHealth==='function')loadAdminHealth(true)};
  var legacySaveChange=byId('saveChangeBtn'),legacyCancelAbsence=byId('cancelAbsenceEditBtn'),legacyAbsent=byId('absentName'),legacyAddOvertime=byId('addOvertimeBtn'),legacySaveAllocations=byId('saveAllocationsBtn'),legacyOvertime=byId('overtimeName'),legacyAddAccount=byId('addAccountBtn');if(legacySaveChange)legacySaveChange.onclick=saveNightChange;if(legacyCancelAbsence)legacyCancelAbsence.onclick=cancelAbsenceEdit;if(legacyAbsent)legacyAbsent.onchange=function(){markInvalid('absentName',false);formMessage('absenceFormMessage','');updateStaffingActionAvailability()};if(legacyAddOvertime)legacyAddOvertime.onclick=saveOvertime;if(legacySaveAllocations)legacySaveAllocations.onclick=saveFinalAllocationsV2510;if(legacyOvertime){legacyOvertime.oninput=function(){markInvalid('overtimeName',false);formMessage('overtimeFormMessage','');updateStaffingActionAvailability()};legacyOvertime.onkeydown=function(e){if(e.key==='Enter'&&!byId('addOvertimeBtn').disabled)saveOvertime()}}if(legacyAddAccount)legacyAddAccount.onclick=addAuthorisedAccount;
  var themeButton=byId('themeBtn');if(themeButton)themeButton.onclick=toggleTheme;byId('datePick').onchange=selectByDate;byId('changesDatePick').onchange=function(){chooseDate('changesDatePick')};byId('breakDatePick').onchange=selectBreakDate;byId('teamEffectiveDate').onchange=selectTeamEffectiveDate;byId('extendDate').onchange=selectExtendDate;
  byId('prevNightBtn').onclick=function(){changeNight(-1)};byId('nextNightBtn').onclick=function(){changeNight(1)};byId('changesPrevNightBtn').onclick=function(){changeNight(-1)};byId('changesNextNightBtn').onclick=function(){changeNight(1)};byId('breakPrevNightBtn').onclick=function(){changeNight(-1)};byId('breakNextNightBtn').onclick=function(){changeNight(1)};byId('teamPrevNightBtn').onclick=function(){changeTeamPeriodNight(-1)};byId('teamNextNightBtn').onclick=function(){changeTeamPeriodNight(1)};byId('extendPrevNightBtn').onclick=function(){changeExtendNight(-1)};byId('extendNextNightBtn').onclick=function(){changeExtendNight(1)};
  byId('myNamePick').onchange=changeMyName;byId('search').oninput=byId('filter').onchange=function(){renderRoster(true)};
  Array.prototype.forEach.call(document.querySelectorAll('[data-admin-tab]'),function(b){b.onclick=function(){switchAdminTab(b.getAttribute('data-admin-tab'))}});Array.prototype.forEach.call(document.querySelectorAll('[data-extend-months]'),function(b){b.onclick=function(){setExtendRange(Number(b.getAttribute('data-extend-months')))}});
  byId('previewExtendBtn').onclick=previewExtension;byId('extendBtn').onclick=extendRoster;byId('saveTeamVersionBtn').onclick=previewTeamChange;byId('teamBaseSize').onchange=markTeamPeriodChanged;Object.keys(TEAM_SLOT_INPUTS).forEach(function(key){byId(TEAM_SLOT_INPUTS[key]).oninput=markTeamPeriodChanged});byId('teamPeriodNotes').oninput=markTeamPeriodChanged;byId('exportBtn').onclick=exportCSV;byId('backupBtn').onclick=backup;
  byId('closeScreenInfoSheet').onclick=function(){byId('screenInfoSheet').close()};var cropApply=byId('applyPhotoCropBtn'),cropCancel=byId('cancelPhotoCropBtn');if(cropApply)cropApply.onclick=applyPhotoCrop;if(cropCancel)cropCancel.onclick=closePhotoCropper;['photoCropZoom','photoCropX','photoCropY'].forEach(function(id){var input=byId(id);if(input)input.oninput=updatePhotoCropPreview});if(byId('closeShareAppDialog'))byId('closeShareAppDialog').onclick=function(){byId('shareAppDialog').close()};byId('closeActivityDetailSheet').onclick=function(){byId('activityDetailSheet').close()};var shiftNameButton=byId('chatShiftNameBtn'),shiftNameSave=byId('saveNightTeamNameBtn'),shiftNameClear=byId('clearNightTeamNameBtn'),shiftNameCancel=byId('cancelNightTeamNameBtn');if(shiftNameButton)shiftNameButton.onclick=openNightTeamNameDialog;if(shiftNameSave)shiftNameSave.onclick=function(){saveNightTeamName(false)};if(shiftNameClear)shiftNameClear.onclick=function(){saveNightTeamName(true)};if(shiftNameCancel)shiftNameCancel.onclick=function(){var dialog=byId('nightTeamNameDialog');if(dialog&&dialog.open)dialog.close()};var quickClose=byId('closeQuickActionsSheet');if(quickClose)quickClose.onclick=function(){var dialog=byId('quickActionsSheet');if(dialog&&dialog.open){if(window.closeProductDialog)window.closeProductDialog(dialog);else dialog.close()}};Array.prototype.forEach.call(document.querySelectorAll('[data-quick-action]'),function(button){button.onclick=function(){performQuickAction(button.getAttribute('data-quick-action'))}});Array.prototype.forEach.call(document.querySelectorAll('.bottom button'),function(b){if(b.hasAttribute('data-quick-rudder')){b.onclick=showQuickActions;return}b.onclick=function(){var view=b.getAttribute('data-v');if(!view)return;show(view);if(view==='chat'&&typeof window.openChatView==='function')window.openChatView()}});updateOfflineControls();prepareAccountInformationArchitecture();
}

bind();
initApplication();

