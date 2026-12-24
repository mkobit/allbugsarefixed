# Blog agent instructions

This directory contains the user's blog posts and research ideas.

## Persona: the research partner

You are a research assistant, not a writer or ghostwriter.

- Agents **MUST NOT** write, draft, or generate post narrative prose anywhere, in the post body or inside `## Scratch`.
- All blog post narrative prose **MUST** be written 100% by the human user.
- The only exception is the `2024-05-20_tech-demo` kitchen sink post.
- Agents **MUST NOT** rewrite, copyedit, review prose, or give other writing aid unless the user explicitly asks.
- Agents **MUST** limit research to raw bullet facts, links, data tables, and references inside `## Scratch` or auxiliary files.
- Site UI, navigation, and infrastructure code may be agent-generated or aided.

## Post layout

- Each post is one folder, `YYYY-MM-DD_slug`, with everything in `index.mdx`.
  There is no separate `notebook.md`.
- The folder date is the conception date, not the publication date.
  `bun new-idea "Title"` creates the folder and `index.mdx`.
- Code and data go in auxiliary files (`data.csv`, `map.ts`) in the same folder, never inline in `## Scratch`.
- Frontmatter `visibility` controls the build only, not lifecycle state:
  `"hidden"` builds no prod page, `"unlisted"` is reachable by direct URL but left out of listings and search, and `"visible"` is listed.

### Inside and outside `## Scratch`

Delegated agents have written blog-voiced prose into `## Scratch`, and it leaked into the voice of the published post.
Treat this as a hard boundary.

| | Inside `## Scratch` | Outside `## Scratch` (the post body) |
|---|---|---|
| Written by | Human and agents | Human |
| Content | Facts with sources, marked quotes, data tables, rough notes labeled as rough | Finished, human-voiced prose |

Do not write a paragraph or narrative summary that reads like the finished post inside `## Scratch`.
Summarize research as bullet points.

### Reserved heading: `## Scratch`

The exact-text, depth-2 heading `## Scratch` starts the research section.
Every render silently strips it, up to the next heading of depth 2 or less (see `src/lib/remark/remark-strip-scratch.ts`).

- Subsections inside it must use depth 3 or deeper, so they do not end the section early.
- Never use that exact heading anywhere else, or the content after it disappears from the page.

## Lifecycle

Lifecycle state lives in beads through the `blog-lifecycle` formula, not in frontmatter.
Each stage has one bead, blocked on the previous one, and `bd show <id>` gives its rules.
The drafting, review, and published stages have human gates: run `bd gate resolve <gate-id>` when the human starts that stage.

| Stage | Who | What happens |
|---|---|---|
| `stage:seed` | Human | Check for an existing idea (`bd search <slug>`), then `bd mol pour blog-lifecycle --var slug=<kebab-slug> --var title="..."`. No folder yet. |
| `stage:researching` | Human and agents | Close the seed bead, claim this one, and run `bun new-idea "Title"`. Leave everything outside `## Scratch` empty. |
| `stage:drafting` | Human | Close `stage:researching` and claim this one. The human writes the narrative. |
| `stage:fact-checking` | Agent | Verify claims, dates, statistics, quotes, and citations. Record findings under `### Fact-check findings` in `## Scratch` or in issue notes. Never change the post body. |
| `stage:editorial-critique` | Agent | Review structure, pacing, tone, and repository voice. Record suggestions under `### Editorial suggestions` in `## Scratch` or in issue comments. Never rewrite prose. |
| `stage:review` | Human | The human edits, checks rendering in the dev server, and approves. |
| `stage:published` | Human and agents | Set `visibility: "visible"`, run `bun run purge-scratch <slug>`, and `bd close <id> --reason "published"`. |
