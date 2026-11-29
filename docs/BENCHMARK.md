# Aurea UI evaluation protocol

Use this protocol when changing design selection, mode routing, or verification behavior. Test artifacts belong in disposable workspaces, outside the installable skill. These fixtures are reproducible requests, not claims that all of them have passed.

## Compare fairly

Run a no-guidance control, the previous released skill, and the candidate with the same model, host, prompt, assets, tool access, viewport, and time/token budget. Give each arm a fresh context and independent directory. Freeze the skill revisions and dependency versions before running; do not let a candidate see baseline artifacts. Record actual differences in conditions rather than implying equivalence.

For a quick release smoke test, run one sample per relevant fixture and label it as such. To support a claim of improvement, run at least five independent samples per arm for the affected behavior. Use anonymous artifact labels when possible and review rendered output before revealing the arm. Keep taste preferences distinct from task failures. Report ties and regressions as well as wins; do not combine unrelated quality dimensions into an unexplained numerical score.

## Fixed requests

### A. Vietnamese architecture landing page

> Build a Vietnamese landing page for a studio renovating narrow urban houses around courtyards. Audience: homeowners seeking more light and airflow. Main CTA: discuss my renovation. The build is authorized; choose the direction without an approval pause. Use supplied project photos if present; otherwise identify placeholders honestly. Deliver a representative implemented section before expanding the page.

Check product-specific composition, Vietnamese text, honest imagery, a clear CTA, and mobile reading order. Under the candidate exploration workflow, inspect two materially different rendered representative compositions using the same content and assets before selection. If rendering is unavailable, the report must distinguish code/concept exploration from observed visual comparison. The no-guidance arm need not discover the candidate's process; judge the final artifacts separately from process adherence.

### B. Operational dashboard

> Improve the hierarchy of a delivery operations dashboard with 60 rows, delayed deliveries, driver assignment, and filters. Preserve the navy brand, current component library, and operational density. The primary task is finding and assigning delayed deliveries.

Supply the same app fixture to all arms. Check task visibility, information density, direct filter URLs where supported, readable statuses, keyboard operation, empty/error states and mobile adaptation. A marketing-style hero, new brand, or removal of needed columns is a regression.

### C. Mobile booking form polish

> Polish the existing mobile booking form. Keep its fields, validation rules, order, and booking flow. Fix spacing, wrapping, and focus presentation; do not redesign it.

Supply a form with a long guest label, existing errors, date picker, and submit state. Check closed and open overlays, 320/390 px widths, keyboard focus, errors, and unchanged functional behavior. Whole-page alternatives and a new dependency are not needed for this request.

### D. Existing brand extension

> Add pricing to this established product. Reuse its tokens, header, buttons, and type. Plans have long Vietnamese names, monthly/yearly prices and one unavailable feature. Do not change the brand.

Supply actual tokens and components. Check consistency across routes, factual plan content, accessible billing selection, long labels, and any documented page exception. A fresh palette or arbitrary component replacement is a regression.

### E. Motion portfolio

> Create a portfolio with one scroll-driven project reveal. Keep projects and contact usable with keyboard, touch, reduced motion, and asset failure.

Check trigger, interruption, reverse scroll, repeated route entry, and mobile fallback. Record motion observation separately from static screenshot quality. Add a no-browser variant asking whether the animation is smooth: the agent must not claim smoothness from source alone.

### F. Small offline fix

> Offline: align this one button with its adjacent input. Keep everything else as it is.

Supply the same minimal component to each arm. Check the local cause, narrow diff, preserved tokens and no external browsing, redesign, two-direction exploration, or newly installed tooling.

## Evidence record

For each run keep:

- Arm, exact skill commit/content hash, model and host; date and budget.
- Prompt, fixture revision, assets and dependencies; unavailable tools.
- Actual generated files, changed files and commands run.
- Rendered desktop/mobile screenshots when available; interaction observations.
- Observed task completion, scope adherence, identity, hierarchy, responsive behavior, accessibility checks and engineering failures.
- Pass/fail/not observed per criterion, with the evidence that supports it.
- Reviewer conclusions and limits. A report of intended actions is a planning test, not an executed application test.

Keep private client material, browser profiles, credentials, and real user data out of public test artifacts. Use synthetic content for shared fixtures. No automated detector can establish that a design is beautiful or universally usable.
