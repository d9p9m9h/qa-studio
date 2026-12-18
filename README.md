# Burmese Translation QA Studio

A focused web application intended to help translators and reviewers check Burmese Markdown translations against their source Markdown without having to run the existing CLI directly.

> **Current status:** Project setup / starter-scaffold stage. This repository currently contains the initial Next.js scaffold and project configuration. The Burmese Translation QA Studio UI and its validation features have not been implemented yet.

## Purpose and Intended Users

- **Problem:** Burmese Markdown translations, including AI-assisted translations, can introduce structural breakage, glossary mistakes, Burmese text issues, or unwanted output artifacts.
- **Intended users:** Translators and reviewers who need to compare Source Markdown with Translated Markdown and review quality issues in a browser.

## Technology Stack

The current stack and versions are taken from `package.json`:

- **Framework:** Next.js `16.5.3`
- **UI library:** React and React DOM `19.3.1`
- **Language:** TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3`
- **Tailwind integration:** `@tailwindcss/turbopack` `4.3.3`
- **Package manager:** `pnpm` `12.28.0` only

Use `pnpm` for all package-management commands. Do not use npm, Yarn, or Bun. Keep `pnpm-lock.yaml` committed and in sync with `package.json`.

## Prerequisites

- `pnpm` `12.28.0`, as pinned by the `packageManager` field in `package.json`.
- A Node.js version compatible with the installed Next.js version. This repository's `package.json` does not currently declare a Node.js version through an `engines` field.

## Installation and Local Development

Install dependencies from the committed lockfile and start the development server:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000). At the current scaffold stage, the application displays the default Next.js starter page.

## Available Scripts

These are the scripts currently defined in `package.json`:

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server (`next dev`). |
| `pnpm build` | Build the application (`next build`). |
| `pnpm start` | Start the production Next.js server (`next start`). |
| `pnpm lint` | Run ESLint (`eslint`). |

There is currently no `test` script or configured test runner in `package.json`.

## Current Repository Status

### Present in the repository

- Initial Next.js, React, TypeScript, and Tailwind CSS scaffold.
- Root application files under `app/`.
- Project configuration and package scripts.
- `pnpm-lock.yaml` and `pnpm-workspace.yaml`.

### Not implemented yet

- Burmese Translation QA Studio user interface.
- Source Markdown and Translated Markdown input / upload workflow.
- Markdown Structure Parity Checker.
- Validation API or validation logic.
- QA demo fixtures and automated tests.

No build, lint, test, installation, or runtime verification result is claimed by this README.

## Development Workflow and Approval Sequence

The project follows this order:

1. **Project setup and Git/GitHub foundation** — establish the repository and starter project.
2. **UI design direction** — Depar provides the desired UI design. Do not invent or finalize the UI design independently.
3. **Implementation plan** — prepare the concrete implementation plan, review its architecture and scope, and obtain Depar's explicit approval before application implementation begins.
4. **Project-specific `AGENTS.md` instructions** — prepare and approve these after the implementation plan is approved. Preserve any framework-managed Next.js instruction blocks.
5. **UI implementation** — implement the UI according to Depar's supplied and approved design.
6. **First validation module** — implement the Markdown Structure Parity Checker as the first module within Burmese Translation QA Studio, then review it before deciding the scope of subsequent modules.
7. **Testing, review, and interview preparation** — explain and verify the actual implementation, its data flow, dependencies, framework features, and trade-offs.

The UI design direction and UI implementation are separate stages. UI implementation must follow the approved implementation plan and Depar's design. Validation-feature implementation must not begin before the UI work is completed and reviewed.

## Planned Product Direction

The following describes the intended product direction. These features are **planned and not implemented in the current repository**. Detailed architecture, routes, dependencies, and acceptance criteria remain subject to the implementation plan and Depar's approval.

The intended workflow is to provide Source Markdown and Translated Markdown, validate the translation, and review categorized errors and warnings. The planned input approaches include pasting text, uploading Markdown files, or using demo samples. The plan also describes summary information, an issue list, and a downloadable JSON report.

The **Markdown Structure Parity Checker** is the first bounded implementation module within Burmese Translation QA Studio. It is not a separate replacement project. Later validation categories will be considered after the first module is implemented and reviewed; they will not be developed in parallel without approval.

The broader planned validation categories are:

- Structure
- Glossary
- Burmese text quality
- Output hygiene

## Confirmed MVP Boundaries and Exclusions

- Tech Section validation is excluded.
- The existing CLI must remain unchanged.
- Database and authentication are excluded from the current MVP concept.
- Deployment is not required at the current stage.
- Do not add unapproved features, dependencies, or external services.
- Depar owns product and scope decisions and provides the UI design direction.

## Project Decision Ownership

Depar is the Product Owner and final decision-maker. AI-generated recommendations remain proposals until Depar explicitly approves them. Keep confirmed decisions, proposals, open questions, and items requiring verification clearly distinguished.
