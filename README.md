# Burmese Translation QA Studio

A focused web application for reviewing Burmese Markdown translations without needing to run the existing CLI directly.

> **Current Status:** Setup / scaffold stage only (`qa-studio` v0.1.0). Only the Next.js starter scaffold and configuration exist right now. The QA Studio UI and validation features are **not yet implemented**.

## Purpose and Intended Users

- **Real-World Problem:** Burmese Markdown translations—especially AI-assisted translations—can introduce structural breakage, glossary mistakes, Burmese text issues, or unwanted output artifacts.
- **Intended Users:** Translators and reviewers who want to inspect Source Markdown alongside Translated Markdown and review categorized quality issues in a browser.

## Confirmed Tech Stack and Package Manager

Verified from `package.json`:

- **Framework:** Next.js (`16.5.3`)
- **UI Library:** React (`19.3.1`) and React DOM (`19.3.1`)
- **Language:** TypeScript (`^5`)
- **Styling:** Tailwind CSS (`4.3.3`) with `@tailwindcss/turbopack` (`4.3.3`)
- **Package Manager:** `pnpm` only (`"packageManager": "pnpm@12.28.0"`). Do not use `npm`, Yarn, or Bun, and preserve `pnpm-lock.yaml`.

## Prerequisites

- **pnpm:** `12.28.0` (pinned via `"packageManager": "pnpm@12.28.0"` in `package.json`)

> Note: `package.json` does not declare a specific Node.js version constraint.

## Installation and Local Development (`pnpm` Only)

Install dependencies and start the local development server using `pnpm`:

```bash
pnpm install
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser. Because application features are not implemented yet, the local server only serves the starter scaffold.

## Available Scripts

Scripts actually defined in `package.json`:

- `pnpm dev` — Run the Next.js development server (`next dev`)
- `pnpm build` — Build the application (`next build`)
- `pnpm start` — Start the production Next.js server (`next start`)
- `pnpm lint` — Run ESLint (`eslint`)

> Note: No `test` script or automated test runner is configured in `package.json`.

## Current Repository Status (Implemented Now)

- Initial Next.js, React, TypeScript, and Tailwind CSS project scaffold (`qa-studio`).
- Development scripts (`dev`, `build`, `start`, `lint`) and `pnpm` lockfile/workspace configuration.
- **Not yet implemented:** QA Studio user interface, Markdown input forms or file upload, Markdown Structure Parity Checker, validation API/logic, sample fixtures, and automated tests.

## Development Workflow and Approval Sequence

1. Project setup and Git/GitHub initialization.
2. **UI design and UI development (directed by Depar), which must happen before validation-feature implementation.**
3. Final implementation plan preparation and approval by Depar (required before finalizing project-specific `AGENTS.md` instructions or implementing application validation features).
4. Implementation of the first validation module, review, testing, and interview preparation.

## Planned Product Direction (Proposed — Not Yet Implemented)

The functionality below describes the planned direction and is **not implemented** yet. Technical architecture, routing, validation dependencies, and final UI design remain subject to Depar's approval.

- **Intended Workflow:** Provide Source Markdown and Translated Markdown (via paste, file upload, or demo samples), run validation, review summary metrics and categorized issues, and reset or export results.
- **First Planned Module:** **Markdown Structure Parity Checker** — the first bounded module within **Burmese Translation QA Studio** (not a separate replacement project). It will be implemented and reviewed before scoping later modules.
- **Future Validation Categories (Roadmap Context Only):** Structure, Glossary, Burmese text quality, and Output hygiene. These categories will not be implemented in parallel.

## Confirmed MVP Boundaries and Exclusions

- **Tech Section validation:** Excluded from this application.
- **Existing CLI:** Must remain unchanged.
- **Database and authentication:** Excluded in the current MVP concept.
- **Scope control:** No unapproved new features or dependencies may be added without Depar's approval.
- **UI design ownership:** Depar provides the UI design direction.
- **Deployment:** Out of scope at the current stage.

## Verification Status

- No build, lint, test, install, or runtime verification results are claimed in this documentation.