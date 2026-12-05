# Proportional automated UI checks

Use when implementing or hardening a rendered interface. Automated checks complement [visual QA](visual-qa.md); they do not measure beauty, prove full accessibility compliance or establish user preference.

## Start with the project

Inspect existing scripts, test runner, component library and browser tools. Reuse available checks before adding dependencies. A small alignment change normally needs the affected viewport/state and an adjacent-width regression check. A new critical flow warrants its meaningful behavior and failure-path checks. Do not install a test framework solely to complete a checklist.

| Risk | Useful check | Interpret the result |
| --- | --- | --- |
| Broken build or UI runtime | Existing type/build checks; browser uncaught errors and relevant console failures | Fix errors caused by the change; distinguish existing warnings and unavailable services |
| Accidental page overflow | Compare document scroll/client width at narrow and desktop sizes; inspect offending elements | Intentional tables/carousels can scroll locally; page-width arithmetic alone does not identify the cause |
| Broken navigation | Exercise primary local routes, direct entry, refresh and hash targets | Do not crawl unrelated third-party sites or trigger destructive/paid operations |
| Missing accessible names | Existing accessibility scanner or DOM inspection of interactive controls | Inspect computed/semantic naming, including aria-labelledby and icon-only buttons; empty textContent alone is insufficient |
| Form and overlay regressions | Test pending/error/success, keyboard opening/dismissal, focus restoration and input retention | Inspect open surfaces as well as their triggers; use mocks/test accounts where appropriate |
| Unintended visual changes | Matched screenshots at the same viewport, fixture, fonts, theme and animation state | Review differences; accept only intended changes, not whatever makes the test pass |
| Motion/accessibility | Reduced-motion emulation and actual interaction | Static images cannot prove smoothness, timing or performance on real mobile hardware |
| Asset and layout instability | Image loading/failure, reserved dimensions, existing performance tooling | Report actual observations/measurements; avoid fabricated performance scores |

## Verify a reference comparison

Use the [component comparison workflow](visual-exploration.md#compare-reference-components) to pair the same semantic component, variant and state in both builds. Reuse the project's browser tools to capture bounding boxes and computed styles after fonts load. For example, measure a CTA's height, horizontal padding, radius and label metrics; check its parent gap and line wrapping if those numbers match but it still looks different. Compare desktop and phone results independently. Verify each corrected difference with a second measurement or matched rendered crop, then exercise the real input and sample its transition.

## Sample intermediate frames

For each distinct implemented motion taken from a reference, exercise the real control at desktop and mobile widths with normal motion enabled. Use mouse or keyboard on desktop and touch for the mobile equivalent. Note hover-only behavior and any intentional mobile substitutions.

1. Capture the starting state, trigger the interaction, sample during the movement, then verify the settled state and functional outcome. For a fade check opacity strictly between endpoints; for reorder track the same item's position; for a scrubber compare pixels or content at an intermediate drag position. For staged transitions sample each handoff. An animation handle alone cannot confirm visible movement.
2. For short transitions, collect computed styles or bounding boxes across animation frames, or inspect a short clip or image sequence. Compare with the reference at a comparable input and viewport. An intermediate value can verify interpolation; frame-rate or smoothness claims require separate measurements.
3. Try rapid repeat or reversal where supported and confirm the latest input wins. With reduced motion enabled, verify the same final content, selection and focus. Report widths, actual inputs, evidence and untested cases; label phone emulation separately from physical-device tests.

## Small browser-check recipe

Adapt to the project's available browser API; do not assume a particular runner exists.

1. Start the documented local app or use the authorized preview with synthetic/test data.
2. Load the changed route with controlled content, viewport and theme. Collect runtime errors before navigation so early failures are visible.
3. Exercise the primary action and relevant failure state using existing fixtures. Check keyboard reachability and accessible names for changed controls.
4. Inspect page overflow at a narrow width and desktop, then inspect the actual element/state responsible for a failure.
5. Capture and compare relevant screenshots; for motion also trigger, interrupt and repeat the effect with reduced motion.
6. Fix observed issues, repeat affected checks, and stop when scoped risks are resolved. Record pass/fail/not-run with route, viewport, state and evidence.

Keep automated detectors narrowly factual. Repeated one-off colors can motivate a token review, but may be intentional. Card count, gradients, rounded corners or a popular font do not establish poor design. Preserve product judgment and never rewrite a sound interface just to silence a style heuristic.

## Evidence boundaries

A missing tool is a not-run result. Source review is not a screenshot check; desktop emulation is not device testing; a clean scanner is not a WCAG certificate. Tests that submit forms or mutate data need an authorized test environment and safe fixtures. Do not upload private pages, screenshots or source to third-party scanners without authorization. Follow host browser and permission rules; no check requires disabling them.
