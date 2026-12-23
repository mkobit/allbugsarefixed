---
name: blog-idea-kickoff
description: Use when starting a new blog post or research idea in this repo — capturing a fresh topic, beginning research on a queued idea, or moving a blog idea from seed into the researching stage. Triggers include "new blog idea", "start a post", "research this topic", "add to the blog queue", "brainstorm a post".
metadata:
  author: mkobit
  version: "1.0"
---

# Blog idea kickoff

Take a blog idea through seed capture and research kickoff.
First read `src/content/blog/AGENTS.md`, which owns the authoring boundary, the `## Scratch` rules, and the lifecycle.

**Do not write narrative prose anywhere, including inside `## Scratch`.**

This skill covers seed to researching only.
Do not advance past research on your own.

## Seed capture (no folder yet)

1. Check for an existing idea, so you do not pour a duplicate: `bd search <slug-words>`.
2. Derive the slug from the title once.
   `bun new-idea "<Title>"` lowercases the title and replaces runs of non-alphanumerics with `-`.
   The beads `--var slug` must match it, or the bead and folder will not line up.
3. Pour the lifecycle molecule:
   ```bash
   bd mol pour blog-lifecycle --var slug=<kebab-slug> --var title="<Title>"
   ```
4. Record the raw idea on the seed bead, and flag anything unverified:
   ```bash
   bd update <seed-id> --notes '- Angle: ...
   - Source: <link>
   - UNVERIFIED: <claim to confirm>'
   ```

## Research kickoff

Start this only when research actually begins.

1. Close the seed and claim researching:
   ```bash
   bd close <seed-id> --reason "research started"
   bd update <researching-id> --claim
   ```
2. Create the folder and `index.mdx`, which includes the `## Scratch` scaffold:
   ```bash
   bun new-idea "<Title>"
   ```
3. Fill the scaffolded `## Scratch` subsections with facts and sources.
