<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## UrduGo project skills

Read the matching local skill before starting a design task. Explicit skill requests take precedence.

- `$frontend-design` — use [Frontend Design](docs/skills/frontend-design/SKILL.md) for learner and admin screens, components, visual polish and UI reviews.
- `$ui-ux-pro-max` — use [UI/UX Pro Max](docs/skills/ui-ux-pro-max/SKILL.md) for new design directions, design systems and UX research. Run its local search from the repository root with the `nextjs` stack. Treat results as suggestions within UrduGo's design. Skip duplicate design workflows and unrelated backend tasks.

Reuse existing components in `src/components`, feature patterns and tokens in `src/app/globals.css`. Preserve the dark-green identity and Markhor mascot unless a redesign is requested. Check mixed RTL Urdu and LTR English/Roman Urdu, Nastaliq line height, and long answers at phone widths. Verify keyboard focus, reduced motion and feedback that works without color.

Check `PROJECT_STATUS.md` and `PROJECT_ROADMAP.md` for phase work. Follow `PRODUCT_REQUIREMENTS.md` and the relevant acceptance criteria. For lesson changes, preserve server-side grading and use `npm run dev:local` for isolated Docker-backed review. Run checks relevant to the change and report what was verified.
