# Progress Log

Newest first. One entry per work session: what was done, verified, and what's
next. **Update this at the end of every session** — it's the cheapest way for
any agent (or human) to resume without re-reading the codebase.

## 2026-12-10 - Resolve the dev rebase conflicts

- Resolved five conflicts on top of `d399a45`. The resolved source matches the original local commit, and the production build passed. Staging and rebase completion need a terminal with write access to the Git index.

## 2026-12-10 - Verify the pending dev changes

- The production build and whitespace check passed. Publishing is pending because this session cannot write the Git index or resolve `github.com`.

## 2026-12-10 - Enlarge Review Graph icons

- Increased vessel and receiving-station icon dimensions by 5% in the graph and legend. CSS compilation passed.

## 2026-12-10 - Restore content-sized header actions

- Contracts and Start Tracing use their visible labels to determine width and retain their original horizontal padding and 44 px minimum height. Desktop page links still use a 20 px gap.
- TypeScript and Tailwind checks passed. The browser render did not return measurements.

## 2026-12-10 - Use approved pixel art in Review Graph

- Recreated the yellow tuna can and coral cargo crate from the approved previews as transparent sprites. The graph and legend share the two assets, which total 850 bytes.
- TypeScript, CSS compilation, and rendered node and legend markup passed in both languages. Chrome was unavailable for a live check.

## 2026-12-10 - Even out desktop header link spacing

- Sized page links to their visible labels so each pair has a 20 px gap in English and Vietnamese. The navigation group stays centered at the same position when switching languages, and the right-side controls retain their fixed widths.
- TypeScript passed. An isolated Edge render at the 1280 px desktop breakpoint verified all five gaps and the positions of the right-side controls in both languages. The live preview was unreachable.

## 2026-12-10 - Refine Vietnamese copy for seafood traceability

- Rewrote Vietnamese landing, navigation, Explorer, Contact, and TrustGraph copy using consistent seafood and blockchain terminology. Localized known trace values at display time while preserving source records, identifiers, and custom field-app text.
- TypeScript, whitespace, and runtime checks passed for trace translations, English passthrough, custom values, and dynamic copy. The local preview was unreachable for a browser check.

## 2026-12-10 - Distinguish receiving stations in Review Graph

- Gave receiving stations cyan pixel-art building icons on the graph and in its legend. Vessel markers use the yellow tuna can. TypeScript, CSS compilation, and rendered markup checks passed for both languages. Chrome was unavailable and the local preview was unreachable.

## 2026-12-10 - Keep header buttons in place across languages

- Sized each translated navigation control for its wider label and fixed the language switcher width. TypeScript and Tailwind compilation passed. The local preview was unreachable for a browser check.

## 2026-12-10 - Adjust desktop navigation alignment

- Shifted the desktop page links right by 5% of the header's inner width.

## 2026-12-10 - Simplify the TrustGraph heading

- Removed the Review Graph label above the TrustGraph Protocol 2.0 heading.

## 2026-12-10 - Simplify the footer

- Removed the Contact Us column and the Investor link. The desktop footer now uses three columns.

## 2026-12-10 - Link TORO's social profiles in the footer

- Replaced the footer's social placeholders with TORO's Facebook, X, and LinkedIn profiles. Each opens in a new tab.

## 2026-12-10 - Temporarily hide the landing epilogue

- Hid the epilogue and its Team links in the header and footer. Set `SHOW_LANDING_EPILOGUE` to `true` in `src/lib/landing.ts` to restore them together.

## 2026-12-10 - Remove the Contact typography editor

- Removed the local editor package, Contact button, and save endpoint. The saved TORO wordmark color and font now live in Contact's stylesheet.
- TypeScript and an isolated production build passed. Verified the editor is absent from Contact's HTML and client JavaScript and the save endpoint is absent from the route manifest.

## 2026-12-10 - Share smooth scrolling across TORO pages

- Reused Home's desktop wheel easing across the dapp. Home keeps its chapter stops, while the other pages scroll continuously. Touch, reduced motion, and nested scroll areas use native scrolling.
- TypeScript, whitespace, and simulated wheel checks passed for Home, Explorer, passports, Review Graph, and Contact. Browser verification was blocked by unavailable Chrome and an unreachable local Edge preview.

## 2026-12-10 - Stagger content as skeletons resolve

- Added a short staggered fade for Contact fields, Explorer batch chips and passport details, and Review Graph panels. The landing can fades in when its 3D render is ready.
- The reveal uses opacity alone, starts when content is ready, and is skipped with reduced motion. Explorer keeps cached chips visible during refresh.
- The production build passed. Edge verified the Contact CSS stagger and reduced-motion behavior in isolation. The full browser navigation check timed out.

## 2026-12-10 - Open Explorer details with a passport skeleton

- Show the responsive passport skeleton with the requested code as soon as an in-app detail link or search is submitted. Use the same skeleton for the route fallback, and suppress the global progress bar while the passport skeleton is visible.
- A production build and a 390 px Chromium check passed. With the TORO-01 response held, the skeleton appeared before the response, had no horizontal overflow, and respected reduced motion. Releasing the response opened the Yellowfin passport.

## 2026-12-10 - Speed up page navigation

- Kept Home, Explorer, Contact, and Review Graph static and generated indexed passports at build time. Live passports render on demand and revalidate after one minute. The page and API share cached devnet lookups, and missing batches can be retried immediately.
- Prefetched Contact and Review Graph while the mobile menu is closed, and prefetched live passports on hover or keyboard focus. Recent route state stays available, and Explorer reuses its batch list for 20 seconds before refreshing it in place.
- Added a Contact skeleton that appears as soon as navigation starts and uses the same layout and painted background as the form. Verified the skeleton in Edge with the Contact JavaScript held, mobile prefetching, Explorer data reuse, Contact draft retention, and return to Home. The production build and mocked-RPC checks passed.

## 2026-12-10 - Smooth landing scrollbar clicks

- The landing scrollbar now follows the site's smooth-scroll setting and respects reduced motion. TypeScript and whitespace checks passed. Browser verification was blocked because Chrome was unavailable and the local preview was unreachable.

## 2026-12-10 - Give the landing sky more room

- Lowered the opening horizon from about 41% to 52% of the viewport in the WebGL scene and fallback. Added space below the header for the headline and used the header height to keep the sun and moon visible on short screens.
- TypeScript source, whitespace, and projection checks passed. The local browser preview was unreachable.

## 2026-12-10 - Match header control heights

- Aligned the desktop Contracts link with the language switcher using the same 44 px minimum height. TypeScript and compiled CSS checks passed. The local browser preview was unreachable.

## 2026-12-09 - Diagnose Lantern's Windows pnpm launcher

- Confirmed Lantern's editor archive exists. The pnpm 12.4.2 Windows shim points to an uninstalled shell placeholder. The bundled Node launcher resolves the cached Windows executable and reports the project's pinned version.

## 2026-12-09 - Clarify cross-project typography editor installation

- Documented how to pack the editor into the consuming project, install a downloaded archive by absolute path, and target an app in a pnpm workspace. Verified npm can install and import the archive from a separate project.

## 2026-12-09 - Package the typography editor for other projects

- Extracted the browser editor and stylesheet save handler into `tools/local-typography-editor`, with setup examples for Vite and the Next.js App Router. Contact now uses the shared package. Its existing wordmark overrides were migrated to `app/contact/typography-overrides.css`.
- Installed the npm archive in a clean project and verified imports, CSS writes, concurrent edits, clearing saved values, Vite middleware, and local request guards. TORO TypeScript and whitespace checks passed.

## 2026-12-09 - Preview Contact typography locally

- On the local development server, open Contact and choose **Edit typography**. Click a text element to preview font size, color, and family. **Reset preview** restores the saved style, and **Apply** saves the edited values in `app/contact/typography.json`.
- TypeScript and source-write checks passed, including validation, merging, clearing overrides, and production and origin guards. The browser could not connect to the local preview.

## 2026-12-09 - Give the Contact heading a gold accent

- Blended the Contact page's paper beige with the site's gold for the TORO wordmark in both languages.

## 2026-12-09 - Match Contact waves to the landing page

- Reused the landing page's painted sky and shallows for Contact, and replaced the thin wave lines with layered teal swells and cream foam inspired by the reference. Placed the contact copy against the sky and the pilot form beside it on desktop.
- The production build and pre-rendered Contact content passed. Canvas checks covered desktop and mobile frame sizes, pause, offscreen rendering, and reduced motion. The local browser preview timed out.

## 2026-12-09 - Animate the Contact page ocean

- Put the contact copy and pilot form in front of a full-width animated ocean and keep the email and trace links in the foreground. The form stacks below the copy on phones.
- Added pause and resume for the waves. The canvas stays still with reduced motion and pauses while out of view.
- Verified desktop wave playback, pause and resume, mobile layout width, and reduced motion in Edge. TypeScript and whitespace checks passed.

## 2026-12-09 - Redesign Contact as a field form

- Set the pilot form on a warm, ruled surface against the site's navy. Use the existing TORO-01 can render as a direct link to its trace record.
- Kept the inquiry flow and localized the new copy in English and Vietnamese. TypeScript and whitespace checks passed.

## 2026-12-09 - Give Contact a full-width harbor scene

- Blend the existing fishing-boat artwork into the page, give the pilot headline more room, and style the inquiry form with a translucent navy surface, ruled fields, and a full-width send button.
- Localized the form heading. The harbor motion uses CSS and honors reduced-motion preferences. Reviewed the Contact route in Edge at 1440px and 390px, and TypeScript passed.

## 2026-12-09 - Reuse recent pages and refresh live Explorer data

- Prefetch navbar destinations, retain up to three recent routes, and reuse route payloads for five minutes.
- Keep the recent batch list visible during refresh. Load unindexed passports through the batch API, cache committed records, and retry unavailable lookups in place.
- Exclude archived builds under `dist` from TypeScript. The standard production build and route checks passed for Contact, Explorer, indexed and unindexed passports, and the batch API's invalid-code response.
- Edge showed the Explorer loading message. The Contact draft cleared on the first development-server return, and the server disconnected on retry. State retention still needs a production-browser check.

## 2026-12-09 - Refine the contact page

- Pair the pilot inquiry form with a Fraunces headline, a high-contrast email link, and TORO's painted fishing boat. Stack the form above the artwork on phones.
- Keep the submission flow and both locales. Focus the confirmation heading after a successful send and honor reduced motion for the artwork and controls.
- Reviewed desktop and mobile layouts in Edge. A mocked submission check passed for pending, error, retry, and confirmation. TypeScript passed with the stale `dist` copies excluded.

## 2026-12-09 - Keep the current page visible during navigation

- Start navigation immediately and let Next.js prepare the destination while the current page remains visible. Restore default navbar prefetching and replace route skeletons and full-screen fades with a two-pixel gold indicator for waits past 140 ms. The indicator stays still with reduced motion.
- Show landing content while the ocean scene initializes and remove the separate passport entrance fade. Keep loading placeholders for data and tools within their sections.
- Production compilation, static generation, scoped TypeScript, and whitespace checks passed. The local browser preview timed out.

## 2026-12-09 - Show a plain white landing loader

- Replace the landing route's illustrated skeleton with a viewport-height white screen and retain the screen-reader loading message. Edge reported a white background and confirmed that the loading screen clears when the landing content renders.

## 2026-12-09 - Use a simple fade between pages

- Replace the native crossfade with a stationary navy fade that starts on click. The router swaps pages beneath the fade, then reveals the destination or its loading view. Keep the navbar interactive and honor reduced motion.
- Verified in Edge that the fade starts on Home before Contact opens, covers the swap into Explorer, and clears after navigation. Scoped TypeScript and whitespace checks passed.

## 2026-12-09 - Crossfade route backgrounds

- Blend the outgoing and incoming scenes over 480 ms for same-tab internal links and Explorer searches. Preserve the loading skeletons for slow navigation, use a lighter fallback fade for unsupported browsers and browser history, and respect reduced motion.
- Verified the crossfade timing and navigation across Landing, Explorer, Contact, and Review Graph in Edge. A click during the browser's snapshot capture required a retry. TypeScript passed with the stale `dist/publish-build-c27c9dfc` copy excluded, and `git diff --check` passed.

## 2026-12-09 - Match loading skeletons to page backgrounds

- Keep route-specific skeleton content and align each loading view with its page: the landing ocean, Contact harbor, underwater TrustGraph hero, and full-width Explorer search. Retain the passport-shaped trace-detail skeleton and match the Explorer placeholders to its six batch chips.
- `git diff --check` passed. The full TypeScript check remains blocked by pre-existing errors under ignored `dist/publish-build-c27c9dfc`.

## 2026-12-09 - Keep Explorer batches visible across navigation

- Cache successfully loaded live batches in the client module and reuse them immediately when returning to Explorer, while refreshing in the background. Share in-flight requests so leaving during the initial load does not discard the result.
- Browser verification confirmed the batch list is present immediately after navigating Explorer → landing → Explorer. `git diff --check` passed; the full TypeScript check remains blocked by pre-existing errors under ignored `dist/publish-build-c27c9dfc`.

## 2026-12-09 - Enable smooth scrolling across pages

- Apply the landing page's native smooth scrolling globally, while retaining the reduced-motion override that disables it for users who request less motion.

## 2026-12-09 - Keep the full ocean scene on low-end devices

- Removed device/network heuristics and the timeout that forced phones into the static fallback. The full scene now attempts to load on all devices; slow rendering lowers its pixel budget without switching scenes, and page motion no longer waits for WebGL. Reduced-motion preferences and actual renderer failures still have their existing handling.
- Browser verification with 2 GB memory and 2 CPU cores reached full scene mode with page motion enabled. Scoped TypeScript checks passed.

## 2026-12-09 - Hide the painted poster while the 3D ocean loads

- Start loading the 3D scene immediately and keep the painted boat/sky poster for actual renderer failures only. The canvas fades in after its first successful frame and respects reduced-motion settings.
- Browser verification with delayed texture requests confirmed the poster stays hidden during loading and the full scene appears when ready. The scoped landing-ocean TypeScript check passed; the full check still reports stale errors under ignored `dist/publish-build-c27c9dfc`.

## 2026-12-09 - Blur pages while content becomes ready

- Added a loading blur over the landing page until the ocean scene is ready, then fades it away. Shared page transitions now enter from a soft blur, and route loading veils remain until busy content resolves; effects respect reduced-motion settings.

## 2026-12-09 - Stabilize Explorer loading layout

- Reserve the live-batch chip layout while Explorer data loads so the page does not grow when results arrive. The shared blur veil now follows the loading state and fades away when the data resolves.
- Browser verification confirmed the Explorer remains at a stable size while results are delayed, then reveals the loaded content without a layout jump.

## 2026-12-09 - Add page-specific navigation skeletons

- Added distinct loading layouts for the landing story, Contact form, Review Graph, and Explorer search; the Explorer detail route retains its passport-shaped skeleton. The skeletons reflect each page's content and honor reduced-motion preferences.
- TypeScript and whitespace checks passed.

## 2026-12-09 - Shorten the theme control labels

- Changed the English landing-page theme toggle labels from Night mode/Day mode to Dark/Light.
- Verified the source strings, scoped TypeScript, and whitespace checks.

## 2026-12-09 - Smooth page transitions

- Added a root App Router template that fades and gently lifts each newly opened page into view without animating the shared navigation. The transition is disabled when reduced motion is requested.
- Browser verification confirmed the transition runs on client-side navigation and is disabled for reduced motion. TypeScript checking and whitespace checks passed.

## 2026-12-09 - Add loading feedback to Explorer details

- Added a passport-shaped route skeleton while trace lookups resolve, animated the loaded detail content in, and restored the shared fixed navigation header on detail routes. Adjusted the hero spacing so it clears the header and honored reduced-motion preferences.
- Browser verification confirmed the skeleton appears during a devnet lookup, its shimmer is disabled with reduced motion, and the final detail page has the header with no mobile overflow. TypeScript checking and `git diff --check` passed.

## 2026-12-09 - Reduce Review Graph startup and idle work

- Split the simulator into a lazy client chunk, load it when its wrapper nears the viewport, and show a size-matched network skeleton until ready. The route canvas now draws a static graph at rest, avoids per-frame DOM node writes, and animates only during analysis or a short focus reveal.
- Browser verification confirmed the lazy simulator loads and analysis still returns the focused Collusion result. TypeScript checking reported no diagnostics in the changed graph page or simulator; `git diff --check` passed.

## 2026-12-09 - Keep Review Graph risk focus persistent

- Applied the selected scenario's node and edge focus as soon as Collusion or Anomaly is chosen, retained it during and after analysis, and cleared it only when returning to Normal flow or resetting. Dimmed unrelated flagged edges and suppressed their arrowheads/message pulses so they no longer flash bright.
- Browser checks confirmed 6 collusion nodes and 2 anomaly nodes highlight on tab selection and remain highlighted with unrelated nodes dimmed after analysis.

## 2026-12-09 - Set the Contact form glass to dark gray

- Changed the panel to translucent charcoal and restored light text and focus-label colors, retaining the existing blur and glass border.
- Browser verification confirmed the dark-gray surface, `blur(5px)`, and readable light labels.

## 2026-12-09 - Simplify the Review Graph hero

- Removed the long Graph & AI subtitle and the Read the whitepaper hero link in English and Vietnamese. Kept the motion toggle and reflowed the title header.
- Browser checks confirmed both texts are absent and the title/toggle do not overlap at desktop or mobile widths.

## 2026-12-09 - Lighten the Contact form glass

- Changed the form panel to translucent light gray while retaining its inherited blur, border, and shadow. Darkened form labels, success copy, and focus labels for contrast; strengthened error text.
- Browser verification confirmed the light-gray surface, `blur(5px)`, and readable dark labels.

## 2026-12-09 - Focus Review Graph analysis results

- On completed analysis, pulse the scenario's flagged edges, enlarge and glow their endpoint nodes, and softly dim unrelated nodes and links. Collusion and anomaly now return their own title, description, and risk score; normal flow remains undimmed.
- Browser checks confirmed collusion highlights 6 nodes at 78%, anomaly highlights 2 nodes at 97%, and normal flow highlights none at 12%. Verified focused/muted node styles and reset behavior. TypeScript validation remains blocked by pre-existing errors in generated `dist/publish-build-c27c9dfc` files.

## 2026-12-09 - Give the Review Graph whitepaper an editorial layout

- Replaced the rounded, gradient panels with a restrained document layout: thin section rules, open layer rows, and unboxed incentive/business-model blocks. Removed the decorative number above each architecture layer.
- Browser checks confirmed the layer details align correctly on desktop, stack on mobile without horizontal overflow, and display no generated layer number. TypeScript validation remains blocked by pre-existing errors in generated `dist/publish-build-c27c9dfc` files and `TrustGraphSimulator.tsx`.

## 2026-12-09 - Match Contact text to landing colors

- Removed the email box and its adjacent motion control, moved the link directly below the intro, and matched the landing hero's dark teal/blue heading and white body text. Mobile and desktop browser checks confirmed the unboxed link, removed control, intact form, and no horizontal overflow.
- Removed the text shadows from the Contact intro and email link.
- Switched the intro to the landing hero's dark teal title color so it remains legible over the bright sky without a shadow; the email stays light over the water.
- Widened the intro copy so it wraps above the harbor waterline instead of letting the final line blend into the sea; matched the email link to the dark teal text because it now sits over the sky.
- Changed the email link to white at rest and on hover.

## 2026-12-09 - Refine Contact copy contrast and alignment

- Kept the harbor artwork untinted, returned the copy to high-contrast navy and teal, tightened the heading and intro to fit the sky, and top-aligned the desktop copy with the form. Browser checks confirmed desktop/mobile layout, reduced-motion fallback, and email link; the form behavior is unchanged. Workspace TypeScript checking remains blocked by pre-existing errors in generated `dist/publish-build-c27c9dfc` files and `TrustGraphSimulator.tsx`.

## 2026-12-09 - Break the Review Graph whitepaper into scannable sections

- Added distinct reading panels, converted the five architecture layers to numbered responsive cards, and grouped incentives and business models into cards. Desktop and mobile browser checks confirmed the new hierarchy and no horizontal overflow.

## 2026-12-09 - Keep the Contact email readable over water

- Set the email in ivory on a navy backing and matched the pause control. Replaced the intro drift and entrance with a repeating teal sweep across the headline. Standalone Edge checks passed at 320, 1024, and 1440 px for layout, pause and resume, and reduced motion.

## 2026-12-09 - Make Review Graph's tuna cans more recognizable

- Enlarged the cans and added stepped lids, pull tabs, and a wider fish label. The legend uses the same design, and link clearance follows the enlarged markers. Edge checks passed at 320 and 1440 px.

## 2026-12-09 - Raise the Contact form and strengthen text contrast

- Aligned the form with the intro on desktop and removed the oversized gap above it on mobile. Increased font weights and added a subtle light shadow to the intro text. A standalone Edge layout check verified the positions at mobile and desktop widths.

## 2026-12-09 - Add idle motion to the Contact intro

- Added a 4 px drift to the Contact label, headline, and intro after their entrance. An Edge stylesheet fixture verified the drift, pause and resume, reduced motion, and the static form. The local preview was unavailable because loopback access was blocked.

## 2026-12-09 - Remove the left-hand gradient from the Contact sky

- Removed the dark gradient on the sky artwork and used darker text over the lighter sky. The CSS and sampled text contrast checks passed.

## 2026-12-09 - Brighten the Review Graph tuna cans

- Gave vessel cans lemon-yellow labels and station cans golden-yellow labels, with warm lids and rims. Flagged cans keep their yellow labels and use the alert outline. Verified both fills and the anomaly outline in Edge at 320 and 1440 px.

## 2026-12-09 - Match the Contact form to the ocean palette

- Used TORO's deep-ocean navy for the translucent form panel and retained its 5 px backdrop blur.

## 2026-12-09 - Use pixel-art tuna cans in Review Graph

- Replaced the 40 node markers and their legend symbols with small pixel-art tuna cans. Label colors distinguish vessels, stations, and flagged nodes. Links use the new marker dimensions to keep arrowheads clear.
- TypeScript and Edge checks passed on desktop and mobile. Verified the icons, selection, message direction, and all three scenarios.

## 2026-12-09 - Remove the Contact background tint

- Removed the full-page harbor tint at all widths. Stylesheet checks confirmed the artwork still uses its per-layer blur.

## 2026-12-09 - Frost the Review Graph and enlarge nodes

- Replaced the graph's gradient and grid with a flat navy tint over the blurred ocean scene. Enlarged and filled vessel circles and station diamonds, and gave the links and arrowheads clearance around the markers.
- TypeScript and standalone Edge checks passed. Verified blur, marker sizes, all 40 nodes, and graph interactions at desktop, tablet, and mobile widths.

## 2026-12-09 - Restyle the Contact form panel

- Changed the panel to a muted teal with light translucency and a 5 px backdrop blur confined to the panel. Removed the field focus animation and kept the static outline.

## 2026-12-09 - Improve Review Graph contrast

- Matched the graph to TORO's deep-ocean palette. Separated the plotting area with an inset blue frame and increased the contrast and stroke weight of connections, arrowheads, and message markers.
- Matched canvas colors to the legend and verified that paths align with nodes inside the new frame. TypeScript and standalone Edge checks passed from 320 to 1440 px, including reduced motion and all three scenarios.

## 2026-12-09 - Smooth Contact motion and animate field focus

- Moved the harbor blur onto individual artwork layers, kept the wake still, and simplified water drift and boat bobbing. The translucent form uses a static tint.
- Added a focus-ring entrance for form fields and a slow pulse for the turquoise headline text. The ambient motion control pauses the harbor and headline pulse.
- Scoped TypeScript passed. An Edge stylesheet fixture verified focus feedback, pause behavior, and reduced-motion settings. Frame rates were not measured.

## 2026-12-09 - Refine the Contact submit button

- Gave Send message an ivory fill, more space between the label and arrow, and a deep teal hover state with white text. Removed the hover glow.

## 2026-12-09 - Show message direction in Review Graph

- Restyled the free-form graph as a printed chart with circular vessel markers and diamond station markers. Arrowheads identify receivers, and moving markers show the simulated message flow.
- The node inspector shows senders and receivers separately. TypeScript and Edge verified the directional lists, motion preferences, and scenario behavior at desktop and mobile widths.

## 2026-12-09 - Clarify the Contact submit hover state

- Brightened the Send message button on hover, added a gold outline and glow, and nudged the arrow up and right when motion is enabled. CSS and text contrast checks passed.

## 2026-12-09 - Animate the Contact intro

- Added a staggered rise and fade for the Contact label, heading, and intro. Changed the heading highlight to bright turquoise and respected the system reduced-motion preference.
- CSS and scoped TypeScript checks passed. The live browser preview was unavailable in this environment.

## 2026-12-09 - Restyle the free-form Review Graph

- Restored the scattered 40-node layout with gentle node drift. Redrew it as a dark nautical chart with fine links, ringed nodes, and distinct colors for flagged connections.
- The motion toggle pauses the graph as well as the ocean backdrop. Edge and TypeScript verified the node count, inspection, scenario changes, and analysis flow.

## 2026-12-09 - Restore the full Review Graph network

- Restored 24 vessel nodes and 16 station nodes in two labeled banks. Links stay quiet in the overview and stand out when selected or flagged by a scenario. Node positions and normal links are repeatable across reloads.
- TypeScript and Edge verified the full node count, node inspection, all scenarios, and analysis completion and reset at desktop, tablet, and mobile widths.

## 2026-12-09 - Show vessel handoffs in Review Graph

- Replaced the randomized network with a labeled scenario chart for vessels, landing stations, cold storage, and processing. Flagged paths identify repeated cross-checks and the bypassed landing record. Every node can be inspected with a pointer or keyboard.
- Added a crossing tuna shoal and faster, separate water and light layers behind the hero. Preserved the background blur, pause control, and reduced-motion mode.
- TypeScript and standalone Edge checked node inspection, all three scenarios, scan completion and reset, and the background controls from 320 to 1440 px.

## 2026-12-09 - Rebuild the harbor scene and make the graph explorable

- Contact layers the painted sky, moving water, and a separately bobbing boat behind the form. Review Graph has a looping underwater current and light shafts. Both scenes have blur overlays, pause controls, and reduced-motion support.
- Expanded the network map and moved scenario selection into its toolbar. Selecting a node on the map or from the inspector highlights its links and shows its connection count.
- The isolated production build and TypeScript passed. Standalone Edge checks covered desktop, mobile, and reduced motion in English and Vietnamese, including the graph scenarios and mocked contact responses.

## 2026-12-09 - Add motion to Contact and Review Graph

- Added slow drift and water reflections to Contact with a pause control. Review Graph now shows signals moving through the network, a sweep during analysis and a risk meter that responds to the selected scenario.
- TypeScript and standalone Edge checks covered both routes at mobile and desktop widths, including reduced motion, the backdrop pause control, the full scan and mocked contact responses.

## 2026-12-09 - Add ocean artwork and glass surfaces to Review Graph and Contact

- Moved the graph into a wide simulator with scenario controls and a risk readout. Kept the four whitepaper sections and linked to them from the hero. Removed the report button that had no action.
- Used the landing page's painted shallows and fishing scene for the two pages. Contact has a single glass form with visible field labels and a direct email link.
- The isolated production build passed. Scoped TypeScript and Edge checks passed in English and Vietnamese from 320 to 1440 px. Edge exercised all graph scenarios and the scan reset, plus contact submission with mocked success and failure responses.

## 2026-12-09 - Roll back the Review Graph and Contact redesign

- Restored both pages, the simulator, and their locale entries to the saved dev version. Removed the two redesign stylesheets.

## 2026-12-09 - Match Review Graph and Contact to the landing page

- Put the Review Graph simulator in the opening layout and retained the complete whitepaper below it.
- Reused the landing palette, Fraunces headings, and fishing-boat artwork for the Contact form. The existing contact endpoint and bilingual copy remain in use.
- TypeScript passed. The layouts rendered at desktop and mobile widths in Edge. The running development preview was missing its JavaScript bootstrap chunks, which blocked interactive verification there.

## 2026-12-08 - Set separate Process Overview demo videos

- Wired the mobile app and web UI buttons to their respective YouTube videos in both the dialog player and the YouTube link.

## 2026-12-08 - Record the dev-only publishing workflow

- Documented `origin/dev` as the only push target. The landing and Explorer changes passed a production build, and the sandbox rewrites were unchanged.

## 2026-12-08 - Fix Explorer stylesheet compilation

- Removed the stray brace after the journey overview styles. The stylesheet passed Tailwind and Next.js CSS Modules processing, and TypeScript passed.

## 2026-12-08 - Give the Explorer result an illustrated passport

- Reused the landing artwork for a species-led passport and separated the trace code and QR from the key facts. The journey overview distinguishes recorded and missing stages and jumps to each stage's details.
- Edge verified the artwork, QR, stage links, and catch-only status on bilingual fixtures from 320 to 1440 px.

## 2026-12-08 - Unify Explorer lookup and results

- Moved recently co-signed batch IDs directly below the lookup as clickable suggestions. Missing and unavailable results offer the same form for editing a code or retrying.
- Updated the passport with a navy summary, an aligned facts strip, numbered journey entries, and lighter proof sections.
- TypeScript passed. Edge checked sample layouts from 320 to 1440 px in English and Vietnamese, covering the suggestion links, QR, journey stages, signatures, and lookup recovery.

## 2026-12-07 - Refine the Explorer search and catch register

- Replaced the centered search with a left-aligned lookup over the landing page's painted underwater scene. The register shows species, batch code, and recording time in flat rows.
- TypeScript passed. Edge checked the English and Vietnamese layouts from 320 to 1440 px using populated, loading, empty, and error fixtures. The search handler also passed a route-encoding check.

## 2026-12-07 - Restore the original Process Overview design

- Restored the original gold station rings, blue record bars, and color-coded connectors. Kept the Staff and Consumer labels, traveling route light, and both demo buttons.
- TypeScript passed. An isolated Edge check confirmed stage and connector alignment, reduced motion, and no horizontal overflow in English and Vietnamese from 320 to 1440 px.

## 2026-12-07 - Redesign Explorer for quick scanning

- Reused the landing page's painted boat scene, display type, and ocean palette. The search has a visible code label and action. The recent batch list leads with species and shows the code and signing time.
- The passport leads with the recorded species and groups the trace code, QR, product facts, and links to the journey and verification. Existing stage and signature data remain available.
- TypeScript passed. Checked English and Vietnamese render fixtures in Edge at five widths from 320 to 1440 px, including loading, empty, unavailable, and unrecognized-code states. Filesystem permissions blocked the isolated production build, and network restrictions prevented a live devnet check.

## 2026-12-07 - Refine the restored process diagram

- Grouped staff logging at the event-based hypergraph and kept the consumer QR branch connected directly to the database. Used gold for the supply-chain route and quieter strokes for data flow.
- TypeScript passed. Standalone Edge checks verified all six stages, connector endpoints, reduced motion, and overflow in English and Vietnamese from 320 to 1440 px.

## 2026-12-07 - Restore and simplify the original process diagram

- Restored the six connected stations and the original branches into the hypergraph, database, and monitoring. Simplified the station icons, record bars, and connector strokes. Kept the cyan Staff labels and the consumer’s QR lookup at distribution.
- The layout switches to a vertical route on narrow screens. Edge checks passed in English and Vietnamese at six widths from 320 to 1440 px, including station alignment and reduced motion.

## 2026-12-07 - Integrate the field-app Explorer updates from main

- Kept the responsive Explorer and prerendered demo passports. Added the live batch list and co-signer details from main, and preserved the sandbox rewrites.
- TypeScript and the isolated production build passed. Mocked RPC checks covered the batch list, case-insensitive lookup, signer data, and RPC failures. The generated demo passport and sandbox rewrite order were also verified.

## 2026-12-07 - Explorer follows the Toro field app

- `/explorer` now lists the batches co-signed in the Toro field app (toro.com.vn/sandbox), read live from Solana devnet (`/api/field-batches`). The old program's mock lots are no longer listed; their pages still open by code (TORO-01…).
- `/explorer/[id]` falls back to the field-ledger program (`FIELD_PROGRAM_ID`, PDA `["batch", sha256(code)]`) when a code is not in the static index. `src/lib/field-batch.ts` reads it with no indexer and no new dependency. The passport shows the catch as stage 1, a "Two people, two signatures" card (both signer keys, data hash, batch account, commit time) and stages 2-5 as not recorded yet.
- `next.config.ts` forwards `/sandbox` and `/sandbox/monitor` to the sandbox's Vercel projects. This replaces the archived repo's `sandbox-route` branch.
- Build passed. A browser check against devnet passed 14 of 14 checks, in English and Vietnamese.

## 2026-12-07 - Redesign Process Overview as a field log

- Replaced the icon grid and boxed connectors with six numbered stops along a thin gold route. Staff logging has a single cyan label, and the last stop shows the consumer QR action.
- Set the trace records, SMPC verification, and monitoring beside the route on desktop and below it on mobile. Kept both video demos and gave the route a single light pass on entry.
- TypeScript passed. Standalone Edge checks covered both languages, the 320 px layout, route alignment, reduced motion, and both demo dialogs with focus restoration.

## 2026-12-07 - Make Explorer results responsive

- Replaced the fixed phone-width result with a dark TORO layout. Desktop places the traceability journey beside the Solana chain of custody. Mobile stacks them below the lot code, QR, and product facts.
- Updated the unrecognized-code screen to use the same layout. The search page, data sources, and sandbox routes were left untouched.
- The production build passed. Edge checks on the rendered pages confirmed the layout, QR visibility, and 44 px controls from 320 to 1440 px, including a long unrecognized code.

## 2026-12-07 - Identify who performs each process action

- Added staff and consumer prefixes to the logging and QR scanning labels in English and Vietnamese. TypeScript and server-rendered label checks passed.

## 2026-12-07 - Give the hero emphasis an ocean-blue accent

- Changed the italic word in the opening headline to a richer ocean blue by day and a lighter blue at night. Verified that both color rules parse.

## 2026-12-07 - Cast the whale's glow into the ocean

- Strengthened the whale's bioluminescence and made it cast a blue halo into the water and air. The halo follows the body, and nearby wave crests pick up its light.
- TypeScript passed. An isolated Edge WebGL check confirmed the halo underwater and during the breach, separately verified light on the waves, and checked that the glow fades out in daylight.

## 2026-12-07 - Brighten the whale through the breach

- Added a soft fill and stronger highlights to the whale. Its blue bioluminescence stays bright across the waterline at night, with a short trail of glowing droplets in the air.
- TypeScript passed. A standalone Edge WebGL check rendered the whale and its particles underwater and above the surface, including a daylight breach.

## 2026-12-07 - Standardize landing-page typography, color, and spacing

- Applied six text styles across the eight chapters, shared spacing, and a coordinated palette for daylight and dark water. Kept the chapter numerals and reserved gold for route highlights and the main trace action.
- Matched map labels and demo controls to the compact text size. Limited the hero title width to leave room for the animated fishing boat.
- Verified the isolated production build and checked heading sizes, map labels, mobile route alignment, and horizontal overflow in English and Vietnamese at five widths from 320 to 1440 px. Checked the night toggle in the lightweight scene and reviewed the desktop hero with WebGL active.

## 2026-12-07 - Review landing-page typography and color

- Reviewed the landing styles and proposed a shared type scale, reusable foreground colors for bright and dark scenes, and consistent spacing across chapters.
- The proposal is ready for review. Contrast still needs a browser check against the moving ocean scene during implementation.

## 2026-12-07 - Load the Factory demo player up front

- Changed the Factory phone's YouTube iframe to eager loading and enabled inline playback on iOS. The player waits for the viewer to press Play.
- TypeScript passed. Local network restrictions blocked a browser playback check.

## 2026-12-07 - Animate the Process Overview

- Added a soft viewport entrance. As the gold light reaches each stop, the waypoint brightens and the stage icon lifts slightly. The motion stops offscreen and follows the reduced-motion preference.
- TypeScript passed. Standalone Edge checks confirmed arrival timing for all six stops in the vertical and horizontal routes, including reduced-motion behavior.

## 2026-12-07 - Investigate unstyled local reloads

- Confirmed that Next.js 15.5.15 uses the same `.next` directory for `dev` and `build`. The root layout imports the global stylesheet, and the landing components import their CSS modules. A build in the live checkout can replace the dev server's CSS output.
- Local HTTP access and the Chrome executable were unavailable, so the failing request could not be captured. The isolated build check was blocked by filesystem permissions. The new CSS modules and pnpm lockfile were untracked at inspection time.

## 2026-12-07 - Polish the Process Overview

- Aligned the six stages on a gold route, kept the traveling light with a softer pulse, and gave the records and verification details quieter styling. Clarified the transport and QR labels in English and Vietnamese.
- TypeScript passed. Standalone Edge checks covered route alignment, overflow, and reduced motion from 320 to 1440 px in both languages. Both demo dialogs passed open, close, player removal, and focus restoration checks. Local HTTP restrictions prevented a full landing-page check.

## 2026-12-06 - Animate the process route

- Enlarged the gold stage icons and replaced the route chevrons with a traveling light and a softly pulsing halo. The vertical mobile route has its own pulse. The static route remains visible with reduced motion enabled.
- TypeScript passed. Edge checked alignment, desktop pulse movement, and reduced-motion behavior across six widths in both locales.

## 2026-12-06 - Redraw the process icons

- Restored gold on the stage and signature icons. Replaced the stock outlines with solid silhouettes and removed the rings around those icons.

## 2026-12-06 - Restrain the process icon palette

- Switched the stage and outcome icons to pale ink with a single slate-blue outline. Gold still marks the route and its stage numbers. Demo play icons stay neutral on hover.

## 2026-12-06 - Simplify the demo controls and overlay

- Replaced the decorated demo buttons with underlined actions and a single play symbol. Removed the frame around the overlay so the title, close control, and YouTube link sit directly around the video.
- TypeScript passed. Edge verified both buttons, dismissal, and focus restoration on desktop and at 320 × 568.

## 2026-12-06 - Refine the process demo controls

- Gave the app and web buttons distinct phone and browser icons with gold and ocean-blue accents. Reworked the overlay around a wider video frame, an editorial heading, and a close control sized for touch.
- The isolated production build and TypeScript passed. Reviewed the desktop overlay in Edge and verified both buttons, player removal, and focus restoration at desktop and 320 × 568. Live YouTube playback was outside the scoped visual check.

## 2026-12-06 - Add video overlays to the process chapter

- Added bilingual app and web demo buttons below the diagram. Both use the current TORO YouTube video, which is also shown in the Factory chapter.
- The isolated production build passed. Standalone Edge verified both buttons and confirmed that dismissal removes the iframe and restores focus, including at 320 × 568.

## 2026-12-06 - Add the supply-chain process chapter

- Added the approved horizontal route below the tuna can as chapter 05 and renumbered the chapters after it. The diagram shows the proposed logging, QR lookup, SMPC verification, and monitoring workflow over the shared ocean scene.
- Added English and Vietnamese labels. TypeScript passed, and standalone Edge checks verified alignment and overflow at six widths from 320 to 1440 px in both languages.
- The isolated production build passed. Its prerendered landing page contains all six stages immediately after the tuna-can chapter.

## 2026-12-06 - Preview a nautical process chart

- Rendered a third desktop concept that places six stages on a gold arc around the shared records hub, with QR lookup, SMPC roles, and admin monitoring visible below the route.

## 2026-12-06 - Preview a vertical supply-chain route

- Rendered and visually checked a second Vietnamese desktop concept. A vertical product journey sits beside the signature, data, and monitoring flow. Customer QR lookup connects directly to the database.

## 2026-12-06 - Preview the supply-chain process chapter

- Rendered a Vietnamese desktop concept for the chapter below the tuna can. It uses the existing ocean artwork, a gold route for the six stages, and separate tracks for logging and QR lookup.
- Visually checked the rendered labels and role colors. The landing page awaits design approval.

## 2026-12-06 - Reduce tuna crowding in the landing ocean

- Replaced eight evenly spaced schools with two occasional passes of three and four similarly sized yellowfin. The deepest part of the dive has open water between other wildlife.
- Matched routine swimming to roughly one body length per second, with staggered spacing, steady bodies, and quick tail beats. Two tuna accelerate and bank away during the net cast.
- TypeScript passed. Sampled the animation paths across phone, desktop, and ultrawide camera projections to check spacing in frame, cruise speed, and turning direction. Live browser viewing was blocked by the missing Chrome executable and restricted local HTTP access.

## 2026-12-06 - Improve the mobile UI

- Added a compact, bilingual navigation menu and working landing links for Docs, About, and Team.
- Reduced mobile chapter spacing, enlarged the Factory player, and made Charted Course fit the screen with numbered ports and a vertical milestone list. Touch scrolling stays native, with the dive hook showing progress.
- Increased mobile tap targets and adjusted the Explorer, lot details, TrustGraph, and Contact layouts for narrow screens.
- The isolated production build passed. Standalone Edge checks covered five public pages at widths from 320 to 1440 px and verified the mobile menu's controls and language switch in a short viewport.

## 2026-12-06 - Align Charted Course milestones with the route

- Used the route's port coordinates to position the milestone columns and added a guide from each port to its label. The chart and milestones scroll together on narrow screens.
- TypeScript passed. Standalone Edge checks verified all five guides, label fit, and horizontal scrolling in English and Vietnamese at widths from 320 to 1440 px.

## 2026-12-06 - Remove the landing chapter dividers

- Removed the line and gold diamond between chapters. Kept the existing open-water spacing.

## 2026-12-05 - Simplify the Expansion map

- Removed the globe outline and grid, focused the view on Europe and Asia, and used fine static pilot connections with a gold marker for Quy Nhơn. All four port names stay visible.
- TypeScript passed. Standalone Edge checks confirmed the geography loads and the port labels fit at map widths from 272 to 704 px.

## 2026-12-05 - Restore the original Expansion design

- Restored the map artwork, route animations, responsive layout, and copy from the version of the landing page before the Expansion redesigns.

## 2026-12-05 - Add painted cargo tags to Expansion

- Replaced the route map with three painted brass cargo tags that sit over the deep-sea scene. Busan, Tokyo, and Rotterdam each show a national flag, and the chapter identifies Quy Nhơn as the pilot origin.
- TypeScript passed. Standalone Edge checks verified artwork loading, the contact link, and layout in English and Vietnamese at 320, 390, 768, and 1024 px.

## 2026-12-05 - Paint the Expansion map

- Added layered turquoise, ultramarine, and coral brushwork. The projected coastlines stencil the land pigments, and the pilot connections and port labels sit above the art.
- TypeScript passed. Standalone Edge checks verified that both assets load and all four labels fit at map widths from 288 to 832 px.

## 2026-12-05 - Redesign the Expansion map

- Focused the map on the spread from Quy Nhơn to Busan, Tokyo, and Rotterdam. The blue geography fades into the ocean, and dashed gold connections indicate pilot destinations. Kept the shared chapter heading and partner action.
- TypeScript passed. Standalone Edge checks confirmed all four labels fit without overlap at map widths from 288 to 832 px. The production build was blocked by a Windows permission error when Next.js created its output directories.

## 2026-12-05 - Explore alternatives to the Expansion map

- Mocked up three map replacements using the existing chapter heading and pilot destinations. The port manifest is the suggested direction. The cargo stencils and pilot invitation give more weight to shipping and partner recruitment respectively.
- Checked the three concepts for overlap and horizontal overflow in standalone Edge at 320, 390, 736, and 1024 px. The landing page awaits a design choice.

## 2026-12-05 - Separate the landing chapters

- Added responsive open-water space and a small gold divider before each chapter after the hero. The numbered headings and section content retain their existing layouts.
- TypeScript passed. Standalone Edge layout checks verified the seven dividers, transparent sections, and centered content at mobile and desktop widths. Local HTTP access blocked a full-page preview.

## 2026-12-05 - Match Charted Course to the other chapters

- Applied the shared chapter heading with 05 behind the title and removed the solid navy section background so the ocean shows through.
- TypeScript and heading render checks passed. Standalone Edge checks confirmed the centered title, number overlap, and transparency at mobile and desktop viewport sizes.

## 2026-12-05 - Show the Factory YouTube player directly

- Replaced the phone's click-to-load screen with a YouTube iframe in the initial markup. The browser lazy-loads it near the viewport, and playback starts with the player's Play button.
- TypeScript and an initial HTML render check passed. Live playback could not be verified because Chrome DevTools could not find Chrome.

## 2026-12-05 - Repair the restored Charted Course layout

- Moved the restored chart and milestone layout into the landing CSS module. The navy panel sits over the ocean, the map has a constrained width, and milestone numbers sit above their titles.
- TypeScript passed. Standalone Edge checks verified the five-column desktop layout, the swipeable Vietnamese mobile layout, and the solid chart palette.

## 2026-12-05 - Restore Charted Course from main

- Restored the centered heading, dark navy chart, scroll-driven ship, and original milestone layout from local main at `56f1d9d`. The traveled route uses solid gold. Mobile milestones scroll horizontally with snap points.
- TypeScript passed. Render checks passed for English and Vietnamese. Local browser verification was blocked.

## 2026-12-05 - Use solid colors in Charted Course

- Replaced the traveled route gradient with solid gold and kept its breathing animation and the dashed planned route.
- TypeScript and source checks passed.

## 2026-12-05 - Refine the landing tuna can

- Rebuilt the can shell with rolled seams and a recessed, brushed-steel lid. Enlarged the yellowfin illustration and moved the trace QR to a dedicated back panel.
- Regenerated the lightweight WebP from the updated model at 41 KB. TypeScript passed, and standalone Edge WebGL renders showed both label faces.

## 2026-12-05 - Remove ambient rising bubbles

- Removed the continuous bubble animation from the landing ocean. The fishing net still releases a brief burst of bubbles on impact.
- TypeScript passed. The scene was checked in code.

## 2026-12-05 - Prerender public pages and enlarge the tuna can

- Enlarged the landing can on mobile and desktop. Added brushed steel, stamped lid rings, and a higher-contrast label with a real trace QR. Replaced the HDR download with local lights and added a 50 KB WebP render for browsing without WebGL.
- Rendered the landing artwork and lot records in the first HTML response. Slow connections, reduced motion, and limited hardware use the lighter ocean. The full scene adjusts its render resolution when it slows down, the can and graph pause offscreen, and the factory video loads on demand.
- The isolated production build generated all 14 public pages, including 10 lot pages. The contact submission endpoint and unverified-code lookup still run on demand.
- A standalone Edge check selected the lightweight ocean with simulated 3G and four CPU cores. Local HTTP access was blocked, so testing covered the generated HTML and the isolated browser component.

## 2026-12-05 - Soften the whale splash on the camera

- Increased the lens droplets from 37 to 78 and rendered them as tiny, translucent pixels. They slide away sooner, and the initial wash is less opaque.
- TypeScript and canvas checks passed at three viewport sizes. Chrome was unavailable for a live preview.

## 2026-12-05 - Enlarge the Expansion map

- Moved the map beneath the Expansion heading and used the full globe on desktop with a closer view of the shipping lanes on mobile. Brightened the three routes and made all four port names visible at rest. The earlier Charted Course enlargement was removed.
- TypeScript passed. Standalone Edge checks confirmed the chapter fits and all four port labels are visible without overlap in both languages at six sizes from 320 to 1440 pixels. The local server was blocked from binding to localhost.

## 2026-12-05 - Restore the original Charted Course design

- Brought back the winding chart, compass, wave lines, and separate milestone grid. Brightened the ports, route, and labels, and added a synchronized breathing effect to the current port and traveled segment.
- Edge checks passed for both languages from 320 to 1440 pixels. The traveled path ends at the active port, the ship follows that path, and reduced motion keeps the chart still. The full TypeScript check encountered concurrent landing-page changes to the ocean loader, map props, and scrolling wrapper.

## 2026-12-05 - Enlarge the Epilogue sponsors

- Increased the logo size and kept the slow carousel with proportional artwork. Recognition has its own panel below the sponsor strip.
- TypeScript passed. Standalone Edge checks verified the loop, separation, and reduced-motion layout at widths from 320 to 1440 pixels. At 320 by 568, the chapter scrolls vertically.

## 2026-12-05 - Enlarge the Charted course map

- Widened the nautical chart and increased its vertical range. The solid traveled route, dashed planned legs, and gold current port use larger marks, and the mobile chart uses larger numbered stops.
- TypeScript and layout checks passed. Standalone Edge checks covered both languages at six viewport sizes, with and without reduced motion. The chapter scrolls vertically at 320×568. The local server was blocked from binding to localhost.

## 2026-12-05 - Clarify the Charted Course roadmap

- Connected the five numbered milestones with a solid gold route up to MVP Development and a dashed route for future phases. Aligned desktop ports with their milestones and used a vertical route on mobile.
- Added a one-time route draw and a gentle pulse at the current port while the chart is visible. Reduced motion keeps the full route and current marker visible without animation.
- TypeScript and whitespace checks passed. Standalone Edge checks verified English and Vietnamese, the layout from 320 to 1440 pixels, and both motion settings. Windows denied the Next.js dev server permission to open its local port.

## 2026-12-05 - Restore the Epilogue sponsor animation

- Restored the original slow loop and faded edges. Each logo keeps its intrinsic proportions, and the duplicate row wraps at the same spacing as the first. Reduced motion displays a single static row.
- Standalone Edge checks passed for the loop seam and reduced-motion layout at 320, 768, and 1152 pixels.

## 2026-12-05 - Refine the whale close pass and lens droplets

- Replaced the lingering lens droplets with pixel sprites and stepped trails. Lengthened the whale by 22% and banked its close pass, using the animated model bounds to keep it beyond the near clipping plane.
- TypeScript passed. Standalone Edge checks verified droplet rendering and runoff at two screen sizes and checked model clearance across portrait, desktop, and widescreen camera aspects.

## 2026-12-05 - Fix map imports for Vercel

- Updated the expansion map to import its geographic functions and projection type from the project's declared D3 dependency. TypeScript passed, and sampled coordinates along all three map routes matched the previous imports.

## 2026-12-05 - Repair the Epilogue partner strip

- Replaced the image-sized marquee with five equally sized logo slots. The logos stay in view while loading and expose partner names to screen readers. Kept the chapter heading, awards, and crew links.
- TypeScript and whitespace checks passed. Standalone Edge checks covered both languages at desktop and narrow content widths, including reduced motion. Localhost was unreachable for a full-page browser check.

## 2026-12-05 - Add night mode to the landing ocean

- Added a reversible Day mode and Night mode control in English and Vietnamese. The scene passes through sunset as the sun sinks, the moon rises, and moonlight takes over the sky and water.
- Brightened the jellyfish bells and tentacles at night. Added blue bioluminescence to the humpback's skin and a drifting plankton wake. The lightweight scene has its own sun and moon, with an immediate switch for reduced motion.
- TypeScript passed. Standalone Edge checks verified daylight, dusk, the moon at night, the return to daylight, underwater rendering without shader errors, and the reduced-motion fallback. The Next.js production build stopped during page-data collection, and Windows denied directory creation in an isolated build.

## 2026-12-05 - Add a humpback to the landing ocean

- Built an original humpback with painted skin, throat pleats, and articulated flippers and tail. It makes distant underwater circuits and occasionally passes close enough to fill the view.
- Slowed the rise, roll, and descent of the breach. Its impact drives a breaking swell shared by the ocean and the boat, followed by spray across the viewport and droplets that run down the lens.
- TypeScript passed. Standalone Edge WebGL checks rendered the daytime and nighttime breach and underwater passes without shader errors. The lens wash covered the test viewport. Close-pass geometry covered the sampled frame at portrait, desktop, and widescreen aspect ratios.

## 2026-12-05 - Restore native build dependencies for Vercel

- Restored platform-specific optional packages omitted by the pnpm migration. The lockfile now includes the Linux Lightning CSS and Tailwind Oxide bindings used by PostCSS, along with the native packages for Next.js and esbuild. Used the versions and integrity hashes from the previous npm lockfile.
- The pnpm frozen-lockfile check, Linux x64 dependency graph check, and TypeScript check passed. Registry DNS blocked a fresh install, and Windows denied creation of a Next.js build directory during the production build. Vercel deployment remains unverified.

## 2026-12-05 - Center the phone in The Factory

- Put the phone between the chapter story and production record on desktop, with the can count as the main statistic. On narrow screens the record sits below the story and phone. The layout uses spacing without divider lines.
- Added a slow idle drift to the title, story, and totals. It pauses outside the chapter and respects reduced motion. TypeScript and standalone Edge checks passed for both languages. The layout fits a single screen at the tested sizes from 390x720 up. Live video playback was not part of the standalone check.

## 2026-12-05 - Remove dividers from The Factory

- Removed the animated connector and horizontal rules. Spacing and typography group the production totals and the six record fields.

## 2026-12-05 - Redesign The Factory chapter

- Kept the layered 02 heading and portrait app demo. Connected the fish received and cans produced with a line that draws as the chapter enters view, and set the six production details in an open ledger. The demo keeps its full-video link, and the production record keeps its Solscan link.
- Standalone Edge checks covered English and Vietnamese, reduced motion, and viewport sizes from 320x568 to 1440x900. The chapter fits below the navigation at the tested sizes from 390x720 up and scrolls vertically at 320x568. Windows denied directory creation during the Next.js production build, so video playback was not verified.

## 2026-12-05 - Attempt to install improve-animations

- The Codex project install stopped because the shell could not resolve the npm registry or GitHub. The skill still needs to be installed from a network-enabled shell.

## 2026-12-05 - Fit the landing chapters below the navigation

- Applied The Proof's serif headings, background numbers, and compact layouts from The Catch through the Epilogue. Removed middle-dot separators in English and Vietnamese. Kept the factory phone demo, five on-chain signatures, five voyage phases, map, and partner logos.
- TypeScript and whitespace checks passed. Standalone Edge layout checks fit all seven chapters below the navigation at 1440×900, 1024×600, and 390×720 in both languages. Some chapters need vertical scrolling at 320×568. Windows denied directory creation during the Next.js production build.

## 2026-12-05 - Compact The Factory chapter

- Put the fish input and can output above a compact production record. Kept all six detail fields and the Solana link visible, and removed middle-dot separators in English and Vietnamese.
- Kept the field app video in a portrait phone frame. Enlarged the frame, cropped the edges of the embed inside the screen, and linked the caption to the full video.
- TypeScript and whitespace checks passed. The final browser playback check was blocked by local browser and YouTube access errors.

## 2026-12-05 - Fit The Catch on one screen

- Centered the chapter below the fixed navigation and moved the eight catch facts into a full-width manifest with gold highlights for species and weight. The layout reflows for small screens and can grow when the content needs more room.
- Tightened the English and Vietnamese headlines and story copy, keeping the catch data and Solana record link visible without middle-dot separators.
- TypeScript and the design detector passed. Inspected the desktop layout in Edge. The full build encountered Windows errors writing or finding generated Next.js files.

## 2026-12-05 - Center landing chapters after wheel scrolling

- Added resting positions for all eight landing chapters. Mouse-wheel momentum now settles nearby chapter content in the usable viewport below the fixed navigation. The hero rests at the top of the page, and taller chapters settle only near their midpoint so their edges remain reachable.
- Production build passed. Tested wheel input in both directions against the prerendered landing layout in Edge at 390, 768, and 1440 pixels. Checked that another wheel gesture can leave each chapter and keyboard input interrupts the animation.

## 2026-12-05 - Remove The Catch text shadow

- Removed the chapter-wide text shadow while preserving the compact layout and gold highlights.

## 2026-12-05 - Tighten The Catch and highlight the key facts

- Placed the story beside a compact manifest on desktop and reduced the chapter spacing. Highlighted species and weight in gold, kept all eight catch fields visible, and removed the repeated pull quote and middle-dot separators.
- Production build and whitespace checks passed. Verified both language versions in Edge from 320 to 1440 pixels.

## 2026-12-05 - Make the underwater tuna easier to recognize

- Gave the yellowfin and bluefin fuller bodies, narrower tail bases, crescent tails, and visible rows of finlets. Lengthened the yellowfin's gold fins and kept the bluefin stockier with a darker back.
- Enlarged the schools and the tuna that dodge the cast, staggered the schools, and started the dodge earlier to give the larger fish room around the net.
- TypeScript and whitespace checks passed. Inspected standalone Edge WebGL frames of the schools and a net dodge using the landing scene and its textures.

## 2026-12-05 - Improve text contrast in The Catch

- Tinted the ocean-blue headline accent toward white and strengthened the contrast of the story, manifest labels, and Solana link. Added a deep-navy text shadow so the brighter water can still show through around the lettering.
- Production build passed. In Edge, checked the prerendered section against the shallows artwork at five widths from 320 to 1440 pixels.

## 2026-12-05 - Model the boat after the Bình Định reference

- Rebuilt the fishing boat with a raised red bow, blue hull, gold trim, a compact wheelhouse, and a covered aft deck. The animated flag now flies from the forward mast. The lightweight scene uses a still rendered from the same model.
- Fixed the boat at one small world scale and framed it by distance. Adjusted the cast landing point to fit the underwater view with the boat in the foreground.
- Checked the WebGL scene in Edge, simulated boat and net framing at nine viewport sizes, and passed TypeScript and whitespace checks. The production build hit a Windows permission error under `.next`.

## 2026-12-05 - Redesign The Catch layout

- Set the headline beside the story and pull quote on desktop and stacked them on mobile. Moved all eight catch details into a full-width manifest and placed the Solana record directly below it. Kept the chapter colors and localized copy.
- Production build passed. Checked the prerendered section in Edge at six widths from 320 to 1440 pixels and verified the manifest columns, text fit, and record link.

## 2026-12-05 - Let the fisherman cast independently of scroll

- The fisherman now casts and hauls on a timer with varying gaps between attempts. Scroll moves the camera through the waterline while the cast, tuna dodges, and empty haul play out in real time.
- Rebuilt the net with woven diamond mesh, a braided-looking rim cord, and separate sinkers. The mesh flexes underwater, the rope bows before tightening, and bubbles rise from the impact zone at different speeds and fade near the surface.
- TypeScript, whitespace, and simulations of timing, rope attachment, bubble rise, and the haul passed. Chrome was unavailable for live playback.

## 2026-12-05 - Bring the fishing boat into the foreground

- Moved the boat closer and added hull trim, framed cabin windows, deck fittings, and a bow rail. The Vietnamese flag stays attached to the mast while gusts carry folds across the fabric and its star.
- Verified framing across eight simulated viewport sizes, checked the flag and ocean scene in standalone Edge WebGL renders, and passed TypeScript and whitespace checks. Localhost access blocked an end-to-end landing page check.

## 2026-12-05 - Follow the fishing net below the surface

- Scrolling toward The Catch plays the cast, follows the same weighted net and rope beneath the waves, and ends with the fisherman hauling the empty net back up. Three tuna bank and dive around the mesh as it opens.
- Checked the rope attachment, camera framing, and tuna clearance in simulations at four aspect ratios. TypeScript and whitespace checks passed. Chrome was unavailable, and loopback access blocked live playback.

## 2026-12-05 - Keep the opening copy together during the dive

- The title, story, and dive link now share a gentle lift and an eased fade. Their layout spacing holds through the scroll transition, and the fade reverses on the way back up.
- TypeScript and simulated scroll checks passed at three viewport heights. Chrome DevTools could not launch Chrome for live playback.

## 2026-12-05 - Make the opening drift visible

- Increased the idle lift to roughly 14 pixels for the title and 10 for the story text. Both ease through a five-second loop that starts as each entrance finishes.
- TypeScript, CSS timing checks, and the diff check passed. Chrome was unavailable for live playback.

## 2026-12-05 - Add idle motion to the opening text

- The title and story text drift upward by about 3 pixels and return over an eight-second loop after their entrances. The drift respects reduced-motion preferences.
- TypeScript, CSS timing checks, and the diff check passed. Chrome was unavailable for live playback.

## 2026-12-05 - Morph the loading icons

- Interpolated the outline and interior stroke through the fish, boat, can, and scan shapes. The last shape morphs back into the first, and reduced motion uses the opening fish frame.
- Verified all 48 GIF frames and inspected the intermediate shapes for each transition.

## 2026-12-05 - Soften the opening animation

- Lowered the story copy, lot details, and dive link by another 3% of the viewport height. The title fades in as one block with a short upward drift, followed by the story and dive link.

## 2026-12-05 - Show a looping icon while the ocean loads

- Replaced the loading wordmark and progress bar with a centered GIF that cycles through fish, boat, can, and scan icons. Reduced motion uses a still frame, and screen readers retain the localized loading status.
- Verified the four GIF frames, loop, and still image. The Draw-backs repository was unavailable for a direct comparison.

## 2026-12-05 - Stagger the opening title and story

- Added an upward reveal for both title lines, followed by the description, lot details, and dive link. The sequence starts when the ocean loading screen clears, respects reduced motion, and yields to keyboard focus on the dive link.
- TypeScript, CSS timing checks, and the diff check passed. Live playback was blocked by localhost permissions and the missing Chrome executable.

## 2026-12-05 - Nudge the opening story down

- Lowered the description, lot details, and scroll link by 3% of the viewport height.

## 2026-12-05 - Raise the opening story further

- Moved the description, lot details, and scroll link up by another 10% of the viewport height. Short viewports keep the group below the title.

## 2026-12-05 - Reposition the opening title and story around the waterline

- Centered the opening title in the sky and brought the story, lot details, and scroll link up over the water in the 3D scene. The lightweight scene uses its own waterline for placement.
- TypeScript and diff checks passed. Live browser verification was blocked by the unavailable Chrome executable and an Edge debugging connection timeout.

## 2026-12-05 - Load the landing ocean before revealing the story

- Prerendered a TORO loading screen and tied its removal to the first rendered WebGL frame. Data Saver, slow connections, lower-powered devices, reduced motion, WebGL failure, and a five-second post-hydration timeout use a static ocean with two WebP assets.
- Deferred the can, QR, map, and field demo until visitors approach their chapters. Added skeletons that reserve their space and use a static can image in lightweight mode.
- TypeScript, diff checks, and simulated first-frame, timeout, and fallback checks passed. The production build compiled but failed during page-data collection for Explorer and Trust Graph. A retry hit a Windows permission error under `.next`. Live verification was blocked by restricted loopback connections and the missing Chrome executable.

## 2026-12-05 - Give the opening content more waterline clearance

- Lifted the title and added a staggered entrance for its lines, the story copy, and the dive link. The entrance respects reduced-motion preferences.

## 2026-12-05 - Simplify the opening composition

- Replaced the staggered headline with a compact two-line title on wide screens. Set it in ocean ink with a tonal italic accent and grouped the opening story, lot details, and dive link on the left.

## 2026-12-05 - Redesign the opening composition

- Set the headline on three staggered lines with a masked entrance. Moved the story, lot details, and dive link into a supporting row over the water that stacks on mobile.
- Kept the cloud-colored accent, the existing scroll fade into The Catch, and the original ocean scene.
- TypeScript and compilation passed. The full build failed during page-data collection for `/explorer`, and Chrome DevTools could not launch Chrome for a visual check.

## 2026-12-05 - Restore the bright hero headline

- Returned the opening headline to white with ocean-blue emphasis and applied the existing text shadow for readability over the sky.

## 2026-12-05 - Restore the opening and Catch text colors

- Undid the palette swap. The opening uses its navy and teal heading and warm-white copy, and The Catch uses its white and ocean-blue heading and translucent white copy.

## 2026-12-05 - Swap the opening and Catch text colors

- Swapped the headline, emphasis, and introductory paragraph colors between the opening and The Catch.

## 2026-12-05 - Restore the hero headline palette

- Restored the navy heading and teal emphasis while retaining the brighter opening paragraph and the waterline fade.

## 2026-12-04 - Move the opening copy upward through the fade

- The hero copy keeps rising as it fades at the waterline. Its movement and opacity reverse when scrolling back up.
- Simulated the transition in three viewport layouts. Chrome DevTools could not launch Chrome for live verification.

## 2026-12-04 - Restore the earlier landing chapter layouts

- Restored the pre-redesign catch, factory, proof, scan, roadmap, and expansion layouts while preserving the current ocean scene, hero, and fishing-hook scroll control.
- Checked the restored chapters in Edge. TypeScript and the diff check passed.

## 2026-12-04 - Brighten the landing hero copy

- Set the opening paragraph in warm white with a subtle text shadow. Replaced the dotted metadata line with a localized lot tag beside the network name.

## 2026-12-04 - Keep the opening copy in view during the dive fade

- Held the opening copy in the viewport after a short rise and tied its opacity and the scroll cue to the hero's exit progress. Scrolling back above the surface restores the copy. Reduced-motion users keep the regular scroll-through layout.
- Checked fade and return timing for three viewport layouts and ran TypeScript and diff checks. Chrome DevTools could not launch Chrome, and the headless Edge check timed out.

## 2026-12-04 - Restore the navy and teal hero colors

- Restored the hero's navy text and dark teal accent in the current layout.

## 2026-12-04 - Restore the previous landing hero

- Restored the previous hero copy, layout, and scroll cue in English and Vietnamese. The waterline transition stays in place.

## 2026-12-04 - Switch to The Catch at the waterline

- Faded the opening copy as it scrolls out and timed the camera dive to The Catch entering the viewport. The timing follows the chapter position when the hero is taller than the screen.
- Verified the timing across three viewport layouts and 600 wave samples per layout. Live browser verification was blocked by the missing Chrome executable and local socket restrictions.

## 2026-12-04 - Improve landing hero contrast

- Set the hero headline, body copy, and lot label in deep indigo, with a plum accent on the italic word.
- TypeScript and diff checks passed. Live preview was blocked by the local server's port permissions and the missing Chrome executable.

## 2026-12-04 - Give the fishing hook inertia

- Replaced the fixed-duration swing with a damped pendulum. Acceleration of the line drives the hook, and water drag settles it upright while its eye stays on the progress line.
- TypeScript and simulated slow pulls, quick pulls, direction reversals, and reduced-motion checks passed at up to 120 Hz. Chrome DevTools could not launch Chrome for live playback.

## 2026-12-04 - Animate the fishing hook as it moves

- The hook pivots around its eye in response to scroll direction and settles upright when movement stops. The page's reduced-motion preference disables the swing.
- TypeScript, diff checks, and simulated direction, settling, and reduced-motion checks passed. Chrome DevTools could not launch Chrome for live playback.

## 2026-12-04 - Refine the fishing-hook scroll indicator

- Centered the track within its previous vertical span and reduced its height to two-thirds. Used a thinner blue track, a seafoam fishing line, and a gold hook with a deep-navy eye.
- Checked the height and centering at desktop, mobile, and short viewport sizes. Chrome DevTools could not launch Chrome for a live preview.

## 2026-12-04 - Add a fishing-hook scroll indicator

- Added a vertical fishing line and draggable hook to the landing page. The hook follows document scroll through the ocean story. The landing page uses the hook in place of the visible native scrollbar.
- TypeScript and simulated scroll, slider, and resize checks passed. Live browser verification was blocked by the missing Chrome executable and restricted local connections.

## 2026-12-04 - Show landing information inline

- Removed the dark chapter overlay. Kept the catch fields, production and cold-storage records, all five proof records, the field app video, and every roadmap date and status visible inline.
- Verified the clear ocean background, all five proof links, and no horizontal overflow at 390 px in Edge. TypeScript and the diff check passed.

## 2026-12-04 - Make landing chapters easier to explore

- Added chapter links, a compact catch manifest, expandable production and cold-storage records, and a five-stage on-chain receipt. The field app video loads when opened. The QR and explorer action now sit together beside the 3D can.
- Made roadmap phases and expansion ports selectable by mouse, touch, or keyboard. Kept the existing ocean descent, smooth scrolling, and localized story content.
- Verified the accordion, video mount and removal, roadmap, port selection, and QR in Edge. Checked English and Vietnamese at a 390 px viewport for horizontal overflow.

## 2026-12-04 - Add momentum to landing-page scrolling

- Wheel and trackpad scrolling respond quickly during input and coast to a stop when input pauses. Reversing direction interrupts the glide.
- Simulated wheel input at 60 and 120 Hz verified matching coast distances, direction reversal, page boundaries, keyboard interruption, and reduced-motion behavior. Chrome DevTools could not find a local Chrome executable for live testing.

## 2026-12-04 - Restore the landing page before scrollytelling

- Removed GSAP, ScrollTrigger, Lenis, and the chapter-synced sequence. Restored the earlier wheel smoothing, continuous ocean descent, chapter entrances, voyage chart behavior, and standalone product viewer.
- Kept the animated boat, fisherman, and waterline lighting, including the later flag clearance and shaft projection fixes.
- TypeScript, the frozen lockfile check, and the diff check passed.

## 2026-12-04 - Pass a reef wall on the way down

- Reverted the trench sequence and replaced the seabed after the tuna wipe with rock outcrops along one side of open water. A second school swims out from the reef.
- The reef stays in world space and passes above the descending camera. The water darkens with depth while the existing waterline-anchored sunbeams keep their projection.
- TypeScript, diff checks, and ray-projection checks passed. The reef was visible at the reveal and out of frame in deep water at all five sampled aspect ratios.

## 2026-12-04 - Leave the sunlight above the dive

- Kept the painted shafts connected to the waterline during entry. After submersion, the camera descends past the lit area, and the shafts and fish highlights leave the view together.
- TypeScript passed. Projection checks at six aspect ratios confirmed the shafts move upward and clear the trench view. Chrome DevTools could not launch Chrome for live playback.

## 2026-12-04 - Look over the trench before the deep dive

- The camera glides over the shelf rim, tilts steeply down into a Mariana-inspired trench, then descends between layered rock walls. The shelf ends at the opening and the walls fade into deep water.
- TypeScript and diff checks passed. Sampled camera clearance throughout the dive and projected the opening at five aspect ratios. The local browser preview loaded without its page assets, so the full scene could not be verified live.

## 2026-12-04 - Camera movement through the sunlit shelf

- The camera follows the yellowfin before the wipe, banks toward the sandy shelf as the fish clear, and glides forward past the rocks. A second school rises from the seagrass before the deeper dive.
- Scroll changes the position of the existing painted shafts in both the ocean shader and the fish lighting. The artwork keeps its angle and blends out at the sides.
- TypeScript and numerical checks for camera travel, shaft movement, and uninterrupted underwater descent passed. Live playback could not be verified because the browser debugger did not attach.

## 2026-12-04 - Yellowfin wipe into the production record

- A school of yellowfin swims across the lens between The Catch and the production record. The scrubbed transition reveals a brighter sandy slope with animated caustics, rocks, and seagrass.
- Timed the production copy to the school’s exit. The can now appears beside the trace QR, and reduced motion and painted fallback retain ordinary chapter scrolling.
- Checked the foreground pass and revealed chapter in desktop Edge. TypeScript, diff checks, and fish coverage samples at six aspect ratios passed.

## 2026-12-04 - Keep the boat flag below the navbar

- Limited the opening boat scale to the space between the navbar and waterline. The hull still follows the same wave support during the opening dive.
- TypeScript passed. Projected the animated flag over two minutes at seven viewport sizes and measured at least 15 pixels of navbar clearance in every sample.

## 2026-12-04 - Stay underwater after the opening

- Kept the boat, fisherman, gulls and sky in the opening. Scrolling down crosses the waterline once and continues into deeper water through the later chapters.
- Removed the village and resurfacing path. The can, QR and trace content remain part of the underwater sequence.
- Verified the opening and deep-water voyage in desktop Edge. TypeScript and sampled camera-depth checks passed.

## 2026-12-04 - Fishing village at the end of the dive

- Replaced the factory hallway and lid wipe with a continuous ascent into a fishing village. The waterfront has stilt houses, palms, wooden piers and the fishing boat under a warmer evening sky.
- Kept the can at product-shot scale and refined the lid, pull tab and label. The scan chapter still pairs the model with its trace QR.
- Checked the village and scan chapter in desktop Edge. TypeScript and the diff check passed.

## 2026-12-04 - Close the light gap after submerging

- Carried the painted shaft roots up to the top of the view as the last visible wave leaves the frame. The shared projection keeps the rays straight and the tuna highlights aligned.
- Sampled the dive at five viewport sizes. The diffuse-only band disappeared in every fully submerged sample. TypeScript passed. Chrome DevTools could not launch Chrome for playback.

## 2026-12-04 - Continuous landing page scrollytelling

- Lenis and GSAP ScrollTrigger share the chapter positions with the ocean camera, headings, can, and voyage chart. Chapter measurements refresh as their content resizes.
- Kept the ocean, cold-room reveal, can assembly, and proof marks in one WebGL canvas. A close pass behind the can lid hides the scene change. The can returns beside the existing HTML QR and carries the same trace URL on its label.
- Removed the individual entrance fades. Reduced motion uses the painted fallback and native scrolling. The chapter text and links retain their normal reading order.
- Verified the ocean, lid wipe, factory backdrop, proof marks, and scan shot in desktop Edge. TypeScript, frozen lockfile validation, and wipe coverage and scan alignment checks at six viewport sizes passed.
- The isolated production build hit a Windows permission error while creating its Next.js output directories.

## 2026-12-04 - Straighten the underwater light shafts

- Projected the original painted shafts on a single plane. The animated waterline clips the view, and diffuse light fills the water above the painted roots. Individual fades still drive the fish highlights.
- TypeScript passed. Checked that diagonal strokes stay straight and the texture does not fold across five viewport sizes. Chrome DevTools could not launch Chrome for playback.

## 2026-12-04 - Natural gait on the fishing boat

- Timed the outbound and return steps individually. Added heel-to-toe foot roll, steadier hip travel, an asymmetric arm swing while he carries the net, and a head-led turn with actual pivot steps.
- Inspected 12 offline rendered WebGL model poses and sampled foot contact, heading, hip travel, net release and the painted fallback at three widths. Live Chrome playback was unavailable.

## 2026-12-04 - Fisherman walking, casting and hauling

- Kept each planted foot fixed on the deck and shifted the hips over the supporting feet. Added a windup and follow-through, released the net into a separate flight path, and timed the haul as three pulls with pauses to re-grip.
- Used the same step, cast and haul timing in the painted fallback. Sampled planted foot positions, net release, haul pauses, reduced motion and three fallback widths. Chrome DevTools could not launch Chrome for playback.

## 2026-12-04 - Connect underwater light to the waves

- Fit the painted light to the viewport and aligned the shaft roots with the animated waterline. The light now fades with depth across the full width. The illustrated fallback trims its painting along the same wave curve as the canvas.
- TypeScript and CSS compilation passed. Projection samples at five viewport sizes stayed within the artwork and reached the visible waterline. The fallback clip matched the canvas wave profile within a quarter pixel. Chrome DevTools was unavailable for playback.

## 2026-12-04 - One Vietnamese fisherman

- Replaced the two crew members with one fisherman in both render paths. Shaped his wide cloth sun hat, faded blue work shirt, rolled sleeves, knee-length shorts, and bare feet from the supplied reference.
- Added knee articulation and weight shifts during the cast and haul. He looks down toward the water and checks the empty net before returning to the cabin.
- Checked the single character, deck scale, cast cycle, reduced motion, and painted fallback at three widths. Chrome DevTools was unable to launch Chrome for playback.

## 2026-12-04 - Clear the waterline during the dive

- Made the seagulls share the boat's animated waterline clipping. The meniscus and surface reflections fade as the camera submerges.
- Masked the painted surface strip in the shallow-water artwork in both render paths while keeping the light shafts below it.
- TypeScript passed. Sampled the waterline across four viewport shapes and 80 wave phases. Live Chrome verification was blocked by the missing Chrome executable.

## 2026-12-04 - Individual painted sunlight shafts

- Isolated seven shafts from the original shallows painting. Each shaft fades independently in place, and tuna highlights use the same visibility. The illustrated fallback uses the same masks and shows the original painting with reduced motion.
- Checked each mask and fade cycle against the original artwork. TypeScript and CSS compilation passed. Chrome DevTools was unavailable for live playback.

## 2026-12-04 - Fishing boat crew

- Two fishermen leave the cabin, cast a net, haul it back empty, and return inside. The sequence repeats every 29 seconds in both the WebGL scene and the painted fallback. Reduced motion keeps the crew in the cabin.
- TypeScript and animation checks passed for departure, cast, splash, retrieval, return, loop reset, and three fallback widths. Chrome DevTools could not start a browser for visual playback.
- Production compilation and type checking passed. Prerendering failed on missing Next.js page modules, and an isolated build attempt hit a filesystem permissions error.

## 2026-12-04 - Wave-driven underwater sunlight

- Refracted the original painted light with the ocean's moving wave slopes. Crests focus the shafts and troughs spread them, so nearby shafts brighten, shift, and fade at different times. Tuna highlights use the same light as the backdrop.
- Added staggered fades to the painted fallback. TypeScript and CSS compilation passed, and numerical samples across three horizontal spans confirmed independent fades and texture movement. Chrome DevTools could not start because Chrome was unavailable.

## 2026-12-04 - Jellyfish glow

- Added a soft cyan halo around the bell with fainter light along the tentacles. The glow pulses gently with the jellyfish and follows their smaller scale.
- TypeScript and model checks passed. Live WebGL preview was unavailable.

## 2026-12-04 - Smaller jellyfish

- Reduced every jellyfish's scale by 35% in the landing page ocean scene. TypeScript passed. Chrome was unavailable for live preview.

## 2026-12-04 - Boat visibility and drifting clouds

- Tied the fishing boat's visibility to the same animated waterline as the ocean so the boat clears the frame as the camera dives.
- Added two cloud layers that travel across the sky at different speeds in both the WebGL scene and the illustrated fallback.
- TypeScript passed. Checked boat visibility across four viewport shapes and 40 wave phases, and verified that both cloud crops contain visible cloud and transparent sky. Live Chrome playback was unavailable. The production build hit a permissions error in `.next`.

## 2026-12-04 - Smooth landing page scroll

- Eased vertical wheel input and the Catch link on the landing page. The ocean camera follows the browser's scroll position, and touch gestures, keyboard scrolling, and reduced-motion preferences retain native behavior.
- The production build, TypeScript, and simulated wheel input checks passed. Live verification was blocked by the unavailable Chrome executable and local connection restrictions.

## 2026-12-04 - Removed the ocean pause control

- Removed the landing page pause button and its animation state. The ocean continues to respect reduced-motion settings.

## 2026-12-04 - Restored underwater texture framing

- Restored the earlier shallow-water crop and faded the artwork at its edges to prevent stretched bands. The water and tuna still share the same painted-light coordinates.
- TypeScript passed. Sampling at four viewport sizes showed fewer rays struck the top texture edge, and edge samples fade out. Chrome was unavailable for live playback.

## 2026-12-04 - Sunlight from the original artwork

- Removed the procedural light shafts, flare overlay, and fallback refraction overlay. The sky, surface highlights, and underwater artwork align to sunlight from the upper right.
- Tuna highlights sample the original shallow-water artwork and stay on the scales. TypeScript and shader wiring checks passed. Chrome was unavailable for live playback.

## 2026-12-04 - Underwater sunbeams and simpler jellyfish

- Added visible shafts beneath the surface. The water and tuna share the same moving light field, so fish brighten and pick up a brief glint as they cross a shaft.
- Simplified the jellyfish to a translucent bell with a softer rim, eight trailing tentacles, and two central arms.
- Checked that both shallow schools cross the lit areas, the light fades at depth, and the simplified model geometry is valid. Chrome was unavailable for live playback.

## 2026-12-04 - Detailed jellyfish and tuna

- Replaced the jellyfish with a sculpted translucent bell, scalloped rim, visible internal canals, and tapered tentacles that trail independently as the bell contracts.
- Refined both tuna models with thicker beveled fins, a fuller snout, and modeled eyes, gills, and mouths. Schools share geometry while their tails animate independently.
- TypeScript and model geometry checks passed. Chrome was unavailable for live playback.

## 2026-12-03 - Yellowfin and bluefin tuna models

- Modeled two original 3D tuna silhouettes for the underwater schools. Both have tapered bodies, dark backs, silver bellies, finlets, and animated crescent tails. Yellowfin have longer golden fins, and bluefin have fuller shoulders and shorter fins.
- TypeScript and geometry checks passed for both models. Chrome was unavailable for live preview.

## 2026-12-03 - Continuous underwater descent

- Extended the camera descent beyond the Catch chapter. Tuna schools, pulsing jellyfish, and drifting particles sit at different depths and pass upward as the camera descends toward the seabed.
- Anchored the painted water textures in the scene and darkened the water as the light fades. The illustrated fallback also shifts fish layers on scroll.
- Verified the camera keeps descending and passes fixed world landmarks at four viewport sizes. Chrome was unavailable for live preview.

## 2026-12-03 - Curved waterline rises and falls

- Restored the curved waterline and added a slow vertical camera bob that fades as the camera dives. The boat and wave shading share the same curved crossing.
- Checked the waterline motion at five viewport sizes. Chrome was unavailable for live preview.

## 2026-12-03 - Level waterline camera

- Leveled the ocean camera and projected the near waterline onto a flat viewing plane. The boat shader shares that same crossing, while small waves still bend the waterline as they pass.
- Verified the flat baseline and remaining wave movement at five viewport sizes. Chrome was unavailable for live preview.

## 2026-12-03 - Calm surface with passing swells

- Replaced continuous rolling waves with gentle ripples and a passing swell roughly every ten seconds. The boat lifts as the swell reaches it, and foam at the hull fades as the swell passes. Matched the motion in the illustrated fallback.
- Sampled two swells over twenty seconds at four viewport sizes and checked that the boat stays framed and partly submerged. Chrome was unavailable for live preview.

## 2026-12-03 - Layered waves and painted reflections

- Added a slower cross swell and smaller wind ripples. The 3D surface now carries painted sky reflections, warm sunlight strokes, and broken foam along wave crests. Fine highlights follow the waves in the illustrated fallback.
- Checked that the boat stays framed and partly submerged over 48 wave phases at four viewport sizes. Chrome was unavailable for live preview.

## 2026-12-03 - Fishing boat visibility and detail

- Kept the cabin and rigging visible by applying water clipping to the submerged hull. Reframed the boat for phone and desktop widths and held the opening view a little longer before the dive.
- Rounded the hull and added curved rails, ropes, and fenders. Gave the waves brighter crest edges and stronger brush-painted foam around the hull.
- Checked boat framing and cabin clearance over 48 wave phases at four viewport sizes. Chrome was unavailable for live verification.

## 2026-12-03 - Unslop installation attempt

- Verified the upstream Codex installation path for Unslop. The installer could not reach GitHub from this session, so the skill remains uninstalled.

## 2026-12-03 - Boat sits in the water

- Set the boat's draft and sampled the waves at the bow, stern, and both sides. The sea now hides the submerged hull when viewed from above, and painted foam and shadow follow the hull on the water surface.
- Synced the illustrated fallback boat to its wave animation. Checked hull immersion over 48 wave phases at four viewport sizes. Live browser playback remains unverified.

## 2026-12-03 - More visible wave crests

- Raised the 3D swells, widened the cream foam, and darkened the troughs. Lit the underside of crests during the dive and strengthened the wave line in the illustrated fallback.
- Sampled the opening camera and wave geometry at four viewport sizes to verify taller swells preserve the split above and below the surface. Live preview remains unavailable without Chrome.

## 2026-12-03 - Brush-painted 3D ocean

- Reused the original painted boat art as a material texture on the 3D models. Added irregular brush marks to the rolling crests and foam, and brought forward the brushwork from the painted sky and shallow-water artwork.
- Confirmed the sampled plank is fully opaque and contains tonal variation. Browser playback remains unverified because the Chrome executable is unavailable.

## 2026-12-03 - Three-dimensional ocean crossing

- Replaced the landing background's stacked scenes with a single scroll-driven WebGL view. The camera passes through the same animated wave field that lifts the modeled fishing boat. Painted cloud and water textures, a foamy waterline, gulls, bubbles, and schools of tuna establish the scene above and below the surface.
- Kept the illustrated fallback for unavailable WebGL. Validated the model geometry and camera crossing at four viewport sizes and passed TypeScript and the design detector. Browser access to the local preview was blocked.

## 2026-12-03 - Stronger ocean and cloud motion

- Added a separate passing cloud layer, larger moving swells, faster foam, and visible ripple bands that travel through the shallows. The water texture and deeper currents move at different speeds.
- Verified the crest, foam, and bubble positions change over time at four viewport widths. Chrome DevTools verification remains blocked by the missing Chrome executable.

## 2026-12-03 - Continuous painted ocean descent

- Unified the landing backdrop so the painted sky, Vietnamese fishing boat, and gulls scroll past an animated foam line into newly illustrated shallows. Rising bubbles and refracted light carry the transition into the deep-water tuna schools.
- Added a localized pause control and a still composition for reduced-motion preferences. TypeScript, the Impeccable detector, and wave geometry checks at 390, 768, 1024, and 1440 pixels passed. Browser verification was blocked by local connection permissions and the missing Chrome executable.

## 2026-12-03 - Painted waterline and bubbles

- Extended the animated waterline below the opening viewport. Painted foam strokes and rising bubbles pass into the shallows, which fade into a new painted underwater backdrop behind the existing tuna schools and currents.
- TypeScript and the Impeccable detector passed. Checked wave and bubble geometry at 390, 768, and 1440 pixels. Live browser verification remains pending because Chrome DevTools MCP could not reach the npm registry.

## 2026-12-03 - Surface scrolls out before the Catch

- Contained the animated sky, boat, and surface waves in the opening viewport. They scroll away with the hero, leaving the underwater currents and tuna behind the remaining chapters.
- Verified the surface and underwater markup render independently, and that the surface uses hero-relative positioning without waiting for client-side scroll tracking.

## 2026-12-03 - Continuous animated ocean scene

- Made the boat, painted sky, sunlight, and gulls independent animated layers. The surface waves are drawn on canvas and the shared backdrop moves up through the waterline as the hero scrolls away, revealing the currents and tuna below.
- TypeScript passed, and the wave renderer produced changing paths at phone, tablet, and desktop widths. Browser verification remains pending because Chrome DevTools MCP could not reach the npm registry.

## 2026-12-03 - Painted surface and underwater chapters

- Redesigned the opening with a bright gouache-style Vietnamese fishing boat scene. The painted water fades into the restored animated underwater backdrop at the Catch chapter.
- Moved the interactive can beside the QR and trace action. TypeScript and CSS checks passed, and the Impeccable detector found no issues. Browser verification remains pending because Chrome DevTools MCP could not reach the npm registry.

## 2026-12-03 - Above-water landing backdrop

- Replaced the underwater backdrop with an open-sea dawn scene. Clouds, light beams, waves, a flock of seagulls, and a fishing boat animate across the shared backdrop. Reduced motion pauses the scene.
- TypeScript and CSS checks passed. Chrome DevTools MCP is registered, but its npm package was unavailable in the local cache, so browser verification is pending.

## 2026-12-03 - Browser debugging workflow

- Recorded Chrome DevTools MCP as the UI debugging tool. Local registration was blocked by write access to the Codex config, and the execution environment could not resolve the npm registry. The landing-page can render is still unverified.

## 2026-12-03 - Animated landing background

- Added a shared ocean backdrop across the landing page with drifting currents and schools of tuna. The CSS animations respect the browser's reduced-motion setting.
- TypeScript passed. Confirmed in Edge that the water and fish keep moving behind the hero and the Factory chapter.

## 2026-12-03 - Landing page restored

- Restored the landing page from before the cinematic redesign.

## 2026-12-03 - pnpm migration

- Imported the npm lockfile into pnpm 10.33.3 and retained the direct dependency versions. Updated the setup and script commands and made IDL sync work on Windows.
- The frozen lockfile check and TypeScript check passed. A clean pnpm install is pending because the registry is unreachable and the local store lacks required packages. The production build also hit a Windows permissions error while writing Next.js output.

## 2026-12-03 - Local setup check

- Confirmed Node.js 24.15.0 and npm 11.13.0. The dapp uses the checked-in trace index and IDL for local development. Only contact email delivery requires RESEND_API_KEY.
- This environment could not resolve registry.npmjs.org. Offline npm ci reported two missing lockfile entries, and offline npm install could not find zustand 5.0.13 in the cache.
- Resume with npm install on a network-enabled machine, then run npm run dev. Local startup is pending dependency installation.

## 2026-11-16 — Repo split: dapp and contracts are now separate repos (session 13)

**Problem:** one repo held the Anchor program, the Next.js dapp, and shared
docs. Contract CI (Rust/Anchor) and dapp CI (Node/Vercel) ran on every change,
and the two halves could not be versioned independently.

**Done (this repo):**
- Split from the monorepo with history preserved (`git filter-repo
  --path ui/ --path docs/ --path AGENTS.md --path-rename ui/:`): **105 of 138
  commits** retained. The originals remain untouched in the archived monorepo.
- The dapp no longer reads `../contracts/solana/target/idl/toro.json` (a
  gitignored build directory). The IDL is now a **vendored artifact** at
  `src/idl/toro.json`, synced with `npm run idl:sync`.
- New `src/lib/toro.ts` is the single source of truth for `PROGRAM_ID` and
  Solscan URLs; the ID was hardcoded in `page.tsx` (×2),
  `TraceDetailClient.tsx`, `Navbar.tsx`, `Footer.tsx`.
- Added `npm run index`; `.gitignore` now covers `*.tsbuildinfo`; untracked
  `tsconfig.tsbuildinfo`.

**Verified:** `npx tsc --noEmit` clean; `npm run build` green (18 pages, all
10 lots prerendered); IDL path resolves from `scripts/`; `BorshEventCoder`
constructs against the vendored IDL.

**Next:**
- [ ] Push this repo to its own remote; add a Vercel project rooted here
- [ ] Push `toro-contracts` to its own remote; add Anchor CI there
- [ ] Consider publishing `@toro/idl` from the contracts repo to replace the
      sibling-directory `idl:sync` copy

## 2026-10-25 — Fresh demo wave TORO-06..10 on devnet (session 12)

**Problem:** the 5 explorer demo cans (TORO-01..05) were seeded with
May–July 2024 story dates, so the explorer looked a year+ stale.

**Done:**
- `contracts/solana/scripts/seed.ts`: added a second wave of 5 traces
  (TORO-06..10, batches WILD-CATCH-006/007/008/010, FARM-003/004) with
  October 2026 story dates (catches Oct 2–12, arrivals through Oct 25).
  Old TORO-01..05 left untouched; script stays idempotent per ID.
- Seeded devnet (33 new txs, deployer `Eo2TdLWCT4beSXA7qjTZaUFYRNsrW5e37rGtqD38BHft`;
  some 429 retries, all confirmed).
- Re-ran the indexer: `traceIndex.json` now has 10 lots / 12 batches.
- `ui/app/explorer/page.tsx`: demo-lot chips were `Object.keys(...).slice(0, 5)`,
  which kept showing the oldest 5. Now picks the 5 lots with the latest
  on-chain tx timestamp (batches' trace + lotTraces, packagingDate fallback),
  so chips always feature the freshest cans.

**Verified:** new lots confirmed on devnet (all txs 2026-10-25); index shows
Oct 2026 catch dates for TORO-06..10; `tsc` clean; `npm run build` green
(18 pages, all 10 lots prerendered at `/explorer/[id]`).

**Next:**
- [ ] Redeploy Vercel so the live site serves the new index + chip logic
- [ ] If TORO-01..05 should retire from the index, they must be removed
      on-chain (no delete instruction) or filtered in the indexer

## 2026-10-10 — Contact form with Resend partner emails (session 11)

**Done:** new `/contact` page (EN/VI, dark editorial: name / email /
company / message, idle → sending → success/error states) +
`POST /api/contact` (`ui/app/api/contact/route.ts`): required-field and
email-regex validation, then a styled HTML "Partner inquiry" email sent
via Resend to the 3 team inboxes from `contact@toro.com.vn`. New locale
file `src/locales/contact.ts` registered in `src/lib/i18n.tsx`; Navbar
gained a Contact link (`nav.contact`, en+vi); the landing Expansion CTA
now points at `/contact` instead of the crew's X profile. Added
`resend@6.32.1`; `ui/.env` (holds `RESEND_API_KEY`) added to
`.gitignore` — the key was never tracked.

**Fix — silent false success:** the Resend SDK never throws on API
errors, it returns `{ data, error }`. The original `await
resend.emails.send()` inside try/catch therefore returned
`{ success: true }` even when Resend rejected the send. The route now
checks `error` → logs it and returns 502, and includes `data.id` on
success.

**Verified:** `npx tsc --noEmit` clean; `npm run build` green
(`ƒ /api/contact`, `○ /contact`, 13 pages). Live route tests: `{}` → 400,
bad email → 400, valid payload with an invalid key → 502 with no email
sent. One real send through the route reported `last_event: delivered`
to all 3 recipients (confirmed by the user). Account check:
`toro.com.vn` is already `verified` in Resend (DKIM `resend._domainkey`
+ SPF CNAME `send` live in DNS), so `contact@toro.com.vn` sends for real.

**Next:**
- [ ] HTML-escape user input in the email template (template injection)
- [ ] `reply_to` = submitter so the team can hit Reply
- [ ] Rate limiting / honeypot on the public POST
- [ ] Footer "Contact Us" column still `mailto:hello@toro.io` + `#`
- [ ] Page `metadata` for `/contact` (client page needs a server layout)
- [ ] Set `RESEND_API_KEY` in Vercel (user handling deployment)

## 2026-09-30 — Unverified-product warning for unknown lots (session 7)

**Done:** visiting `/explorer/TORO-xyz` (or any code missing from
`traceIndex.json`) now renders a caution page instead of the bare
"Product not found": amber warning card with the scanned code, what-to-do
steps (don't trust it as TORO, check with local distributor/retailer,
report tampering), plus a "TORO only vouches for verifiable on-chain
journeys" disclaimer. EN + VI strings in `src/locales/trace.ts`
(`detail.unverified`); phone-sheet layout matches the verified passport.
Buttons: Back to Explorer, Try demo lot TORO-01.

**Fix 2 — dropped `output: "export"` from `ui/next.config.ts`:** static
export can only render the 5 IDs in `generateStaticParams()`, so unknown
scans threw `missing param ... in generateStaticParams()` before ever
reaching the warning. Without it, known lots still pre-render (SSG) and
unknown codes render on demand (`dynamicParams = true` on `[id]/page`).
`distDir: "dist"` kept. Vercel serves this hybrid mode natively.

**Restyle (session 8):** first version looked like generic SaaS (centered
pastel badge, amber box, numbered pills, stacked buttons). Rebuilt in the
landing's voice: dark deep-ocean sheet, ghost ∅ numeral, gold mono kicker
(`Unverified scan · No on-chain record`), Fraunces light headline, mono
ledger rows (scanned code / ○ no record), ghost-numeral step rows, quiet
growing-underline CTAs. No boxes, no badges. New locale keys
`statusLabel` / `noRecord` (en+vi).

**Balance pass (session 8):** page read too dark-blue, so the ledger block
became one crisp white slip (scanned code + ○ no-record in deep navy on
white, ghost ∅ watermark) with a rotated outlined red `UNVERIFIED` /
`Chưa xác thực` void stamp (`voidStamp` key, en+vi). Everything else stays
dark editorial. Later: dropped the `Try demo lot TORO-01` CTA (and its
locale keys); only `Back to Explorer` remains.

**Fix 3 — Vercel `routes-manifest.json` missing (session 9):** Vercel looks
for `.next/routes-manifest.json`, but `next.config.ts` still had
`distDir: "dist"` left over from the static-export days. Dropped the custom
`distDir` (back to Next.js default `.next`), deleted the stale `ui/dist/`
artifacts. If the Vercel project has a custom "Output Directory" set,
clear it to the default. AGENTS.md build note updated.

## 2026-10-03 — Proper social unfurl card (session 10)

**Problem:** pasting any TORO link on X unfurled the bare
`tuna_on_can.png` product shot (also off-ratio at 1053×496 vs the 1.91:1
crawlers want).

**Fix:** new `ui/scripts/og-card.py` (pillow) composes `public/og-card.png`
at 1200×630 in the landing's voice: `Dark_bg.png` hero art, ocean glow,
mono kicker + gold rule, NewYork serif headline ("Every tuna can
remembers the ocean."), tuna art right. `layout.tsx` OG + Twitter images
now point at it with correct dimensions. Re-run the script to tweak.

**Verified:** `tsc` clean, `build` green, prerendered HTML carries absolute
`og:image` / `twitter:image` at 1200×630. NOTE: X caches cards aggressively,
re-scrape via the X card validator after deploying, and repeat for
`toro.com.vn` once the custom domain serves the new bundle.

**Verified:** `npx tsc --noEmit` clean; `npm run build` green;
`next start` serves both `/explorer/TORO-01` and `/explorer/TORO-xyz`
with HTTP 200, warning strings present in the client chunk, zero
missing-param errors in the server log.

## 2026-09-30 — Re-applied broken hero 3D can fix (session 6)

**Found:** session 5's fix never landed in the working tree —
`ui/components/Can3D.tsx` still had `<Environment preset="city" />` plus the
stale `/trace/TORO-01` QR URL.

**Fix (`ui/components/Can3D.tsx`):**
- Replaced CDN HDR preset with procedural `<Environment resolution={256}>` +
  `<Lightformer>` studio rig (ocean/gold). Zero network requests.
- Wrapped scene in `<Suspense fallback={null}>`.
- Added WebGL-unavailable detection → static `tuna_on_can.png` fallback.
- Fixed QR URL to `/explorer/TORO-01`. Lightformer `scale` uses 3-tuples
  (`[4,2,1]`) to satisfy R3F types.

**Verified:** `npx tsc --noEmit` clean; `npm run build` green (11 pages).

## 2026-09-30 — Fixed broken hero 3D can (session 5)

**Root cause:** `Can3D` used drei's `<Environment preset="city" />`, which
fetches `city.hdr` from `raw.githack.com` at runtime. That CDN now returns
**HTTP 403**, so the env-map suspense rejects and the whole canvas tree
breaks (white dead area in the hero). Nothing to do with the dynamic import
from session 4 — the chunk split is fine.

**Fix (`ui/components/Can3D.tsx`):**
- Replaced the CDN HDR preset with procedural `<Environment resolution>`
  + `<Lightformer>` studio rig in TORO's ocean/gold palette. Zero network
  requests, same metallic reflections.
- Wrapped the scene in `<Suspense fallback={null}>` so any future async
  asset failure can't hang the canvas again.
- Added WebGL-unavailable detection: headless browsers / disabled GPUs now
  get a static `tuna_on_can.png` render instead of a dead canvas.

**Verified:**
- `npx tsc --noEmit` clean; `npm run build` green.
- three.js ships in its own split chunk; the `githack` URL survives only as
  dead bundled string in drei (never called).

## 2026-09-30 — Landing enhancement pass (session 4)

**Done (all 7 review items):**
1. Hero dual CTA: quiet gold "Trace this can →" link next to "Read its
   story" (kept the no-buttons minimalism). New `landing.hero.traceCta`
   key (en+vi).
2. Metadata: OG + Twitter cards (`tuna_on_can.png`), sharper description,
   `metadataBase`, `alternateLocale: vi_VN`.
3. Chapter numbering: Voyage → "Chapter 05", Expansion → "Chapter 06"
   (Your Turn already claimed 04; Epilogue stays unnumbered).
4. Perf: new `LazySection` (IntersectionObserver) + `next/dynamic` for
   `Can3D` (ssr:false, async) and `ExpansionMap` (loads only when scrolled
   near). `/` dropped **313 kB → 17.6 kB page, 478 kB → 184 kB first load**.
5. Voyage mobile/Safari: "YOU ARE HERE" tag now shows on mobile; ship only
   renders where `CSS.supports("offset-path", path(...))` (older iOS Safari
   gets beam + ports + tag, no stranded ship); phase cards are a snap-scroll
   row on phones, 5-col grid on desktop.
6. Reduced motion: global CSS kill-switch for ambient loops
   (marquee/map/ping/pulse/spin) + `useReducedMotion` guard on hero
   parallax (content stays put).

**Verified:**
- `npx tsc --noEmit` clean; `npm run build` green.
- `dist/index.html` contains "Trace this can", Chapters 05/06, OG +
  Twitter meta.

**Next:**
- [ ] Real-device check: ship animation on iOS Safari, hero CTA tap targets
- [ ] Link-unfurl preview check (OG image 1053×496, slightly off 1.91:1)
- [ ] Consider compressing 1.5 MB `Dark_bg.png` hero background

## 2026-09-30 — Route rename /trace → /explorer + themed explorer (session 3)

**Done:**
- Hard-renamed `ui/app/trace/` → `ui/app/explorer/` (user chose no redirect
  shim; old printed `/trace/...` QRs will 404). Updated every reference:
  Navbar links + detail-hide rule, Footer link, FooterWrapper trace-footer
  rule, detail back-link, landing `TRACE_URL` + story CTA, Can3D QR texture
  URL, search-page push. Also wired the previously missed `t.nav.home`.
- Explorer search is no longer a generic tool page: chapter-style kicker +
  Fraunces display headline (same language as the landing), plus demo-lot
  chips (TORO-01..05 from `traceIndex.json`). New dict keys
  `trace.search.kicker` / `demoLabel` (en+vi).
- Detail passport now renders as a glowing phone sheet (`rounded-[32px]` +
  ocean glow + border) on a dark ambient backdrop on tablet/desktop, while
  staying fullscreen on phones for the QR-scan flow.
- Docs: AGENTS.md route map, PROJECT-STATE, LANDING-REDESIGN updated.
- Housekeeping: deleted stale `ui/dist/` + `ui/.next/` caches (both
  gitignored) after the rename left ghost `dist/types/app/trace/*` refs
  that broke `tsc` and the build.

**Verified:**
- `npx tsc --noEmit` clean; `npm run build` green — routes now
  `/explorer`, `/explorer/TORO-01..05`, `/trustgraph`; `dist/explorer.html`
  prerenders English default.

**Next:**
- [ ] Reprint / resticker real cans with `/explorer/...` QRs (old ones 404)
- [ ] Visual pass in `npm run dev`: explorer search + phone-sheet framing,
  VI toggle overflow check
- [ ] Optional: camera QR-scan hero on explorer (needs HTTPS + permission
  UX), on-chain value localization

## 2026-09-30 — EN/VI locale refactor completed (continued from dead agent)

**Done:**
- Resumed the half-finished EN (default) / VI i18n refactor. Infra already
  existed (`ui/src/lib/i18n.tsx` provider + `ui/src/locales/{landing,nav,
  trace,graph,story}.ts`, Navbar toggle, `layout.tsx` wrapped in
  `I18nProvider`, `html lang="en"`).
- Fixed **broken build**: `TraceTreeAnimation.tsx` referenced deleted
  `stages`/`branches` vars (prior agent added `buildStoryData` but never
  wired it). Now resolves locale strings via `useT()` + `useMemo`, effect
  re-runs on locale change; ORIGIN/CONSUMERS/legend translated.
- Finished landing: proof body + spec labels + `PartnerStrip` label now from
  `t.landing` (was hardcoded English).
- Wired trace search page (`t.trace.search`) and `TraceDetailClient`
  (`t.trace.detail`: stages, KPIs, labels, certs, custody, not-found;
  `fmtDate` now follows active locale `vi-VN`/`en-US`).
- Wired trustgraph whitepaper page + `TrustGraphSimulator` (`t.graph`,
  `t.graph.sim`); fixed `en.sim` dict which still contained Vietnamese
  strings; fixed VI typos (`rồi khỏi`→`rời khỏi`, `đốI tác`→`đối tác`,
  `ngườI`→`người`, `thờigian`→`thời gian`).
- Left untranslated (proper nouns / non-user text): port names on
  `ExpansionMap`, chain data (species/dates/tx sigs), `StageCard` +
  `TraceTimeline` (unused dead code), static `metadata` in `layout.tsx`.

**Verified:**
- `npx tsc --noEmit` clean; `npm run build` green (11 pages).
- `dist/index.html` prerenders English default ("Every can", `lang="en"`);
  trace detail pages are client-rendered so locale resolves at runtime via
  localStorage (`toro-locale`).

**Next:**
- [ ] Visual pass in `npm run dev`: toggle VI/EN on every route, check for
  overflow (VI strings run longer, esp. simulator buttons + custody rows)
- [ ] Decide whether on-chain data values (species, regions) stay in source
  language or get mapped per locale
- [ ] Remove or revive dead `TraceTreeAnimation` / `StageCard` /
  `TraceTimeline` components

## 2026-09-26 — Landing page story redesign (session 1, continued)

**Done:**
- Rewrote `ui/app/page.tsx` from the SaaS template into 5 story chapters +
  epilogue, all sourced from `traceIndex.json` lot TORO-01 (see
  `docs/LANDING-REDESIGN.md` for the map):
  0. **The Can** — minimal full-screen hero, scroll-parallax can, no buttons
  1. **The Catch** — real catch manifest (species/method/region/weight/HACCP)
     with light-ray ocean visuals
  2. **The Factory** — in→out kg narrative + spec sheet + kept field-app video
  3. **The Proof** — "5 signatures · 1 can" chain-of-custody receipt with
     shortened tx sigs → Solscan
  4. **Your Turn** — QR of the trace URL + CTA
  5. **Epilogue** — partners marquee, awards, crew, one-breath roadmap
- Added Fraunces (display) + JetBrains Mono (chain data) via Google Fonts
  `<link>` in `layout.tsx`; `.font-display` / `.font-mono-data` utilities in
  `globals.css`.
- Removed: stats bar, "Why Toro" card grid, full debut/achievements/timeline
  sections, old can-annotation SVG overlay.

**Verified:**
- `npx tsc --noEmit` clean; `npm run build` green (static export, 11 pages).
- Prerendered `dist/index.html` contains the real TORO-01 data
  (Bình Định, Yellowfin, Longline, 3,900 cans, chain-of-custody block).

**Next:**
- [ ] Visual pass in `npm run dev` (fonts, spacing, motion on real viewport)
- [ ] Hero copy A/B with the team; possibly a chapter transition polish
- [ ] Optional future: pinned can companion, sound design (see redesign doc)

**Polish (same session):** removed the dotted "spec-sheet" row separators
(user feedback: read as AI-generated). `SpecRow` is now a stacked
label-over-value pair; signature rows are borderless hover links. Build re-verified.

**Copy pass (same session):** removed every prose em-dash per user feedback
("too AI-sounding"). Rewrote affected sentences with commas/colons ("caught off
Bình Định, and every step since…"; "Top 5 Startup, THE NEXGEN 2026"). Empty-data
markers changed "—" → "…"; comment separators → "·". Fixed an unclosed curly
quote in the Catch chapter. Build re-verified.

**Epilogue rework (same session):** partners marquee is now its own full-bleed
strip with edge fade masks (`mask-image` gradient) and a seamless two-copy
loop; removed from the epilogue grid. Roadmap rebuilt as `Voyage`: mission-log
headline ("The voyage so far."), scroll-driven gradient beam (ocean→gold) that
lights 28% of the track and stops at the active phase with a glowing head +
"YOU ARE HERE" tag; phase nodes/cards with ghost numerals and status colors.
Build re-verified.

**Voyage v2 (same session):** straight track replaced with a nautical chart —
hand-drawn-style swirly SVG route (`ROUTE` bezier path) through 5 ports, dotted
planned course + glowing ocean→gold traveled line (scroll-driven `pathLength`),
a little gold ship that sails via CSS `offset-path` with `offset-rotate: auto`,
compass rose + wave decorations, "YOU ARE HERE" at the active port. Ship stop
fraction measured by sampling the path (`getPointAtLength`); route coordinates
rescaled to rendered width so the ship tracks the drawn line at any size.
Status verbs nautified ("Made port / Underway / Next port / Charted"). Build
re-verified.

**Expansion map (same session):** new chapter between Voyage and Epilogue —
`ui/components/ExpansionMap.tsx` (react-simple-maps v5 + d3-geo, React-19
compatible). Dark nautical map framed on Quy Nhơn (gold pulsing home port)
with dotted great-circle lanes flowing to Busan, Tokyo, Rotterdam; mono port
labels; minimal geography fill so nothing feels crowded. Copy frames it as a
pilot-partner call ("built for real supply chains, not demos"); CTA links to
the crew's X (swap href when a proper contact exists). Map data:
world-atlas countries-110m copied to `ui/public/maps/` (bundled with the
static export, no CDN). New CSS: `.map-route-flow` (flowing dots),
`.map-port-ping`. Build + static-serve smoke test verified.

**Expansion map v2 (same session):** switched from zoomed-in mercator to
full-world `geoNaturalEarth1` (whole globe visible like the user's reference),
added ocean `Sphere` + faint `Graticule` grid, map framed as an instrument
panel (header with legend `● home port ● pilot market ┄ demo lane`, footer
caption). Port screen positions verified numerically against the viewBox; Busan
label moved above its node to avoid the arc. Build re-verified.

**Expansion map v3 (same session):** user clarified the reference was for the
global feel only. Removed the instrument-panel chrome (border/header/footer)
so the map blends into the section. Ports are now plain dots with invisible
18px hit areas; name/sub labels fade in on hover as floating text (no tooltip
box, `.map-port-label`). Caption under the map hints "hover a port". Build
re-verified.

**StampButton (same session):** new reusable `ui/components/StampButton.tsx`,
TORO's primary-CTA theme — double-ring border like a passport/custody stamp,
mono uppercase tracking-wide gold type, hand-stamped -1deg tilt that presses
straight + glows on hover. Replaces the generic gold pill on the Expansion
CTA; reuse for any primary action. Build re-verified. User pass: dropped the
glow shadow + trailing arrow, label now "Become a partner". Build re-verified.

**Trace page enhancement (same session):** four agreed upgrades to
`ui/app/trace/[id]/TraceDetailClient.tsx`, keeping the light mobile
product-passport style:
1. **Chain-of-custody receipt** replaces the weak "XÁC THỰC BLOCKCHAIN" shield
   card — dark evidence block at the end: all 5 records (incl. Inventory,
   which the timeline skipped) with shortened tx sigs → Solscan, live
   signature count ("N chữ ký · 1 sản phẩm"), recorder key, program id,
   cluster.
2. **Multi-batch support** — batch chips under the section title; KPIs,
   stage 1/2/3 details, and certs follow the selected batch (was silently
   hardcoded to batches[0]).
3. **Pending states** — missing fields render "Chưa ghi nhận" with a clock
   icon instead of "…" (Detail component + custody rows).
4. **Removed hardcoded distributor card** ("Tokyo Distributor").
Also: Inventory stage added to the timeline (stage 2, batch-level tx link fix:
stages ≤3 resolve from batch trace), share/copy-link button under the QR.
Build re-verified.

**Trace page fixes (same session):** removed "N chữ ký · 1 sản phẩm" counter
from the custody receipt; added "Explorer" nav link → /trace (Navbar, with
active state); `fetchProductLot` is now case-insensitive + trims input. Build
re-verified.

## 2026-09-26 — Codebase audit + project memory (session 1)

## 2026-12-28 — Achievements on the landing page

New landing chapter 08 `Achievements` (`app/LandingPageClient.tsx`, styles at the end of `landing-content.module.css`): VTV2 video (Facebook embed) plus six award cards that open a full-size dialog. Strings in `src/locales/achievements.ts` (EN + VI, names from the original file names), images in `public/achievements/` (Thailand photo has contact details blurred). No separate page.

## 2026-12-28 — Landing design pass: layout, hover, page change

Production build passes. The rules now in force are in `docs/LANDING-REDESIGN.md`, "Current design rules".
- **Layout:** chapters live in `app/LandingChapters.tsx` + `app/landing-story.module.css`, one claim and one picture each, rewritten copy in EN and VI. `app/ProcessDiagram.tsx` is removed. A first version with cream logbook panels and Bricolage Grotesque was rejected as off-theme; records now hang from a longline and headings use Philosopher. Chapters no longer fill the screen; one rope (`components/StoryRope.tsx`) runs through them.
- **Motion:** `components/useSurfacing.ts` (titles settle out of refraction, blocks rise), per-control hovers in `app/globals.css`, painted swell in `app/PageChange.tsx`, also for browser back and forward.
- **Scene:** two jellyfish in the margins, tuna schools further back, antialiasing on.
- **Factory video** is a poster that loads YouTube on click.
- **Scroll** (`components/useSmoothScroll.ts`, `src/lib/scroll-pace.ts`): paced wheel, keys and `#links`; a little slower around a chapter, never snaps. Touch and reduced motion stay native.
