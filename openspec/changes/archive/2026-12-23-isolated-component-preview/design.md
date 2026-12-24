## Context

The repository has React primitives in `src/components/ui/` and Astro widgets in `src/components/`.
To see one of them, a developer or an agent has to find or write a blog post that uses it.
The build is static (`output: 'static'`), end-to-end tests use `Bun.WebView` with Chrome, and there is no Playwright dependency.
Storybook was researched and rejected, so the change adds no preview framework dependency.

## Goals / Non-Goals

**Goals:**
- Render one fixture variant alone, in light or dark theme, at a chosen viewport.
- Capture screenshots with one command, with deterministic file names.
- Keep every preview route and fixture out of the production build, with a test as proof.

**Non-Goals:**
- A fixture for every component. The first set is `badge`, `blog-card`, `button`, `callout`, `data-table`, and `latex`; more are added when needed.
- Ad hoc props in the URL. Props are declared in the fixture files, and hot reload applies edits.
- Pixel comparison against baseline images.
- Component states that need interaction, such as hover or an open dialog.

## Decisions

**Inject the route in development only.**
A small Astro integration calls `injectRoute` for `/preview/[...slug]` when `command === 'dev'`.
The page is outside `src/pages/`, so `astro build` does not see it.
Alternatives: a page in `src/pages/` that returns no paths in production (the route file and its imports are still part of the build), or an environment flag for a separate preview build (slower, and the flag can leak into a deploy).

**Two fixture registries.**
React fixtures are elements with sample props in `fixtures.tsx`, which unit tests can import.
Astro widget fixtures are a component and its props in `astro-fixtures.ts`, which only Astro can import.
The page hydrates React fixtures through one island that receives ids, because Astro cannot serialize elements or functions as island props, and cannot hydrate a component that is selected at run time.

**Theme from the URL.**
`?theme=light|dark` is written to the stored theme before `ThemeInit` runs, so the page and the theme hooks agree.

**Capture with `Bun.WebView` and the Astro development server.**
`scripts/capture-screenshots.ts` starts the server, reads the variant list from `/preview/`, and clips each screenshot to the preview root.
Output goes to `.scratch/screenshots/<component>/<variant>--<theme>--<width>x<height>.png`, which Git ignores.
The proposal mentions Playwright; the repository already drives Chrome through Bun, so no dependency is added.

**Pre-bundle `react-dom/client` for the development server.**
Without this entry in `vite.optimizeDeps.include`, no React island hydrates under `astro dev`, on the preview or on any other page.

## Risks / Trade-offs

- [Vite under Bun loops without end when its port is in use] → The script gets a free port first and sets `strictPort`.
- [Vite under Bun cannot listen on a loopback-only host] → The capture server listens on `0.0.0.0` while the command runs, as `bun start` already does with `--host`.
- [The development build differs from production output] → Screenshots are for inspection. The end-to-end tests still check the production build.

## Adversarial review and mitigations

This review was done by the implementer, not by a separate reviewer.

- **The exclusion test passes because it checks for nothing.** The capture test starts the development server and gets a preview page with the same names, so a rename breaks one of the two tests.
- **A blog post links or names the preview and breaks the leak check.** The check searches for `data-abf-preview` and `PreviewIsland`, which prose does not normally contain.
- **A screenshot is taken before hydration or font loading.** The script waits for the island, fonts, and images, and fails after 30 seconds.
- **Light and dark captures are the same image.** This occurred during development, when a script name collision stopped `ThemeInit`. The end-to-end test compares the two files.
- **A fixture breaks when a component API changes.** Fixtures are type-checked, and each React variant renders in a unit test.
- **Captures run in parallel and overwrite the stored theme.** One command captures one view at a time. Two commands at once use different ports, which means different origins and separate storage.
- **The stored theme stays on the development origin after a manual visit with `?theme=`.** The effect is limited to local development. The theme control changes it back.

## Migration Plan

No migration. To roll back, remove the integration from `astro.config.mjs` and delete `src/preview/` and the capture script.

## Open Questions

- None.
