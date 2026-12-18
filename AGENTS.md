<!-- PROPOSED PROJECT-SPECIFIC SECTION — DO NOT APPLY UNTIL IMPLEMENTATION PLAN IS APPROVED -->

## Burmese Translation QA Studio — Project Rules

### Project Identity, Authority & Workflow Order
- **Project:** Burmese Translation QA Studio (`qa-studio`).
- **First Module:** Markdown Structure Parity Checker is the first bounded module within Burmese Translation QA Studio (not a separate replacement project). Implement and review one bounded module before deciding subsequent module scope; do not implement validation categories in parallel.
- **Product Owner:** Depar holds final approval authority over scope, architecture, dependencies, and UI design. AI suggestions remain proposals until Depar confirms them.
- **Workflow Order:** UI design (supplied by Depar) and UI development must happen before validation-feature implementation. Do not finalize project-specific `AGENTS.md` rules or begin validation-feature coding until the implementation plan is approved.

### Confirmed Tech Stack & Package Management
- **Stack:** React, TypeScript, Next.js, Tailwind CSS.
- **Package Manager (`pnpm` Only):** Use `pnpm` exclusively for all project-authored install, script, and execution instructions. Do not use `npm`, `yarn`, or `bun`. Preserve `pnpm-lock.yaml` in Git.
- **Scripts:** Always inspect `package.json` before referencing or running scripts. Only use scripts that actually exist (`dev`, `build`, `start`, `lint` in the initial scaffold); do not assume unconfigured scripts (such as `test`) exist.
- **Dependencies:** Do not install, upgrade, or remove packages without concrete need, clear rationale, and Depar's explicit approval.

### Code Quality, Design & Scope Boundaries
- Prefer idiomatic framework-native capabilities over unnecessary libraries or abstractions.
- Keep TypeScript strict and code clear, simple, and explainable so Depar can understand and explain every part of the implementation to an interviewer; explain non-obvious code and technical decisions.
- **UI Design Ownership:** Depar provides the UI design direction. Do not invent or finalize the UI design without Depar's direction and approval.
- **Confirmed Exclusions:** Keep the existing external CLI unchanged. Exclude Tech Section validation. Exclude database and authentication in the current MVP concept. Do not add unapproved features.

### Safety, Secrets & Truthfulness
- Never request, store, output, or commit API keys, tokens, passwords, or secrets in prompts, source control, or documentation.
- Do not run destructive commands, change dependencies or lockfiles, or modify Git history (commit, push, branch, merge) without explicit authorization.
- Separate **Confirmed**, **Proposed**, **Open**, and **Needs verification** items clearly. Never claim builds, lints, tests, runtime checks, or file inspections without direct evidence.