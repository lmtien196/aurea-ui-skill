# November 2026 upgrade validation

Date: 2026-11-29. Base revision: `5c75e2c`. This is a release smoke-test record, not a controlled benchmark of visual quality.

## Scope

Shorter entrypoint; focused work modes; representative visual comparison and subject-grounded identity; optional risk-based automated checks; reusable evaluation protocol. Existing accessibility, motion, responsive, assets, content, implementation and design-system references are retained. No third-party runtime or new mandatory dependency is installed.

## Baseline

The previous skill's independent application sample considered two directions in prose and implemented one hero. It correctly kept dashboard/form/offline work scoped and declined to claim motion smoothness without browser evidence. A separate no-guidance control produced one hero with placeholder disclosure. Both are single samples; they establish neither statistical superiority nor a measured visual-quality difference.

## Results

| Check | Observed result |
| --- | --- |
| Existing package validator before edits | Passed: 28 files, 50 local links |
| Candidate package validator | Passed: 33 files, 77 local links; entrypoint, portability, fences, metadata |
| Official skill-creator validator | Passed frontmatter/name/description/scaffold checks |
| Entrypoint reduction | Approximately 1,900 to 820 whitespace-delimited words; about 57% shorter. This is not a measured token-cost or quality improvement |
| Eight independent planning scenarios | Scoped dashboard hierarchy, mobile form polish, no-browser motion critique, offline fix, approved mockup, simplify-with-required-actions, read-only review, explicit single direction all preserved scope |
| Independent review corrections | Qualified rejected-alternative records; corrected source/description evidence wording; made read-only QA recommendations explicit; targeted recheck of scenarios 3/7/8 found no remaining contradiction |
| Candidate implementation | Created two representative hero compositions with the same Vietnamese copy and schematic placeholder, rendered both at 1440/390 px, inspected them, selected one and documented its trade-offs |
| Visual iteration | Candidate reported and repaired Vietnamese accent spacing in its initial serif headings; final selected desktop/mobile renders were inspected after the font change |
| Candidate interaction checks | Empty-input error and field focus, synthetic local text download, explicit no-transmission status, Escape dismissal and focus restoration observed |
| Candidate responsive checks | Both variants: no horizontal document overflow at 1440/390 px; selected variant also checked at 320/768/1920 px |
| Parent browser smoke pass | Four artifacts (control, old skill, two candidate variants) × 320/390/1280 px: 12 loads with no page overflow, missing nonempty hash targets, console/page errors, missing Vietnamese language marker or missing initial keyboard focus |
| Reduced motion | Selected sample's scroll behavior became auto under reduced-motion emulation; this is not a motion-performance test |

The parent inspected old-skill desktop/mobile and candidate selected desktop/mobile plus the alternative desktop screenshot. Candidate also inspected its two directions and open dialog. A fragment-only logo link in the control was initially flagged by the parent helper; source review identified it as a legitimate top-of-page anchor, and the helper was corrected before the final run. No control artifact was changed to improve its result.

## Conditions and limits

- Host: Codex desktop on Windows; agents inherited the host model. The exact model identifier and per-run sampling seed/budget were not captured, so these runs cannot support model comparisons.
- Local rendering: Playwright 1.62.1 with installed Chrome 158.0.8127.37, isolated temporary profiles, Node.js 24.22.3. No user browser profile or real customer data was used.
- Baseline/control generation was source-only; candidate generation had local rendering available. The parent rendered all artifacts afterward. This asymmetry is explicitly not a fair controlled visual-quality benchmark.
- One sample per fixture; planning responses are not completed dashboard/form implementations. The generated hero is a small executed artifact, not proof of full production readiness or a successful real contact flow.
- The candidate used a local preparation/download dialog because contact details were absent. It sent no lead to a studio. Photos, studio name and content were synthetic or explicitly marked missing/illustrative.
- No external research was performed in the offline fixture, no real photography was evaluated, and no full screen-reader/contrast audit, real-device performance test, user study or conversion experiment was run.
- No cross-model or cross-host superiority is claimed. Use [BENCHMARK.md](BENCHMARK.md) for repeated controlled comparisons before making such claims.
- Raw screenshots, temporary profiles, helper scripts and generated samples are kept outside the published skill package. The public repository contains the protocol and this summarized result, with no client material or ZIP archive.
