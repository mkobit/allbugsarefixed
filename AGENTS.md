# Project agent instructions

This repository contains a personal blog and research notes.

## Before you submit changes

Never commit directly to `main`.
Use a branch and a PR.

Run `mise run check`, or each command below.
They mirror [reusable-check.yml](.github/workflows/reusable-check.yml).
Do not bypass checks.
All tests and linting must pass.

1. `bun scripts/verify-versions.ts`
2. `bun run verify:css`
3. `bun run lint`
4. `bun run openspec:validate`
5. `bun run typecheck`
6. `bun run test` (excludes the browser tests under `tests/e2e/`)
7. `bun run coverage`
8. `bun run build`
9. `bun run test:e2e` (needs Chrome or Chromium for `Bun.WebView`; set `BUN_CHROME_PATH` if Bun cannot find it)

Use `bun run <script>`, not bare `bun <script>`.
Bare `bun test` and `bun build` run Bun's own test runner and bundler instead of this project's scripts.

In a Docker Sandbox, run the checks without an interactive login:

```bash
sbx env exec .sbx/sbxenv.yaml -- mise run check
```

## Issue tracking

This project uses `bd` (beads) for issue tracking.
Run `bd prime` for workflow context before you create or update issues, if your harness did not already run it.
Push local issue history to origin with `bd dolt push` after you close work.
When the implementation approach is not decided yet, describe the problem or goal in the issue and leave the solution for the design phase.
Do not write a specific technical approach into an issue until it is verified or decided.

## Specs

This project uses OpenSpec with a project-local `beads-driven` schema at `openspec/schemas/beads-driven/`.
Reserve OpenSpec for larger platform features (new widgets, UX/UI elements, other platform-supported capabilities) and for infrastructure or tooling proposals that help write faster, deploy, or improve tracking.
Lightweight operational or authoring workflows (for example the `blog-idea-kickoff` skill) are a bead plus a directly built `.claude/skills/<name>/SKILL.md`, not an OpenSpec change.

- Invoke OpenSpec with `bun x openspec` or `bun run openspec:*`, never bare `openspec`, including where a generated skill or command shows the bare form.
  A bare `openspec` can resolve to a stale global version instead of the one pinned in `package.json`.
- To track the full change lifecycle in beads, run `bd mol pour openspec-workflow --var change_name=<name>`.
- `design.md` must include an `## Adversarial review and mitigations` section before you create `tasks.md` or stage beads issues.
- Before you write `tasks.md`, re-read the component and file lists in `proposal.md` against the decisions and exclusions in `design.md`, and reconcile any divergence.
- After you write `tasks.md`, hydrate it into beads with `bd mol pour openspec-sync --var change_name=<name>`.
- Add the label `meta:openspec:<name>` by hand to the "Expand Tasks" bead and to all child task beads, because `bd` formulas do not interpolate variables inside `labels` arrays (see `abf-2cq`).
- When an OpenSpec epic closes in beads, reconcile the `tasks.md` checkboxes with actual bead and PR status, then run `bun x openspec archive <name>`.

## Architecture and style

- Astro is glue: data fetching, routing, and top-level rendering of React components.
  Put logic and styled components in React (`.tsx`), typically in `src/components/ui`.
- A task that adds or changes a hydrated React island (`client:load`, `client:visible`, `client:idle`) needs runtime hydration verification in a real browser, not only typecheck and lint.
- ESLint is the formatter.
  Do not use Prettier.
- Use sentence case for headings and titles.
- Use semantic line breaks (one sentence per line) in Markdown and MDX.

### CSS

- Colocate CSS Modules (`<component>.module.css`) with React components in `src/components/ui/`.
- Express component variants with `data-*` attributes (`data-variant`, `data-size`) typed as TypeScript string literal unions.
- Do not add new `tailwind-variants` (`tv()`) or Tailwind utility chains to UI components.
- Scope component selectors inside `@layer components`.
  Use private custom properties (`--_*`) with `:where(&[data-*])` to keep specificity low.
- Consume design tokens through `var(--color-*)` or `src/lib/tokens.gen.ts`.
- Style prose content in `@layer typography` with `:where()` selectors.
- Use container queries, not viewport queries, for component-level responsive layout.
- Prefer native `<dialog>` and the Popover API with `@starting-style` over external overlay libraries.
- Run `bun run tokens:check` when you change design tokens in `src/styles/global.css`.
  CI does not run it.

Before HTML, CSS, or client-side JavaScript work, get current guidance from the `modern-web-guidance` package (skill at `.agents/skills/modern-web-guidance`):

```bash
bun x modern-web-guidance search "<query>"
bun x modern-web-guidance retrieve "<id>"
```

## Blog and research

Before any work on posts, research notes, or blog ideas, read and strictly follow [src/content/blog/AGENTS.md](src/content/blog/AGENTS.md).

## Package installs

`bunfig.toml` sets `minimumReleaseAge` to mitigate supply chain risk.
If it blocks a recently released package, do not try to force the install.
Use an older version and tell the user about the limitation.
