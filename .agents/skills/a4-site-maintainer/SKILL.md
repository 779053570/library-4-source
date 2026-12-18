---
name: a4-site-maintainer
description: Use when modifying the Library A4 Hugo/PaperMod site, its archive navigation, taxonomy, search, visual system, access-state presentation, preview workflow, or browser checks.
---

# Library A4 Site Maintainer

## Before changes
1. Read the repository instructions and the current Library A4 record in the persistent memory repository.
2. Inspect the current branch, commit, open PRs, workflow state, and the exact files involved.
3. Define the intended behavior and a concrete acceptance check before editing.
4. Never assume memory describes the current branch accurately; verify the live source.

## Protected data
- Treat every file under the content directory as owner-authored archive material.
- Do not modify, rename, move, normalize, reformat, or delete archive files or front matter without explicit owner permission.
- Implement presentation and navigation changes in Hugo layouts, partials, CSS, JavaScript, generated indexes, or build tooling.
- Never copy restricted archive text into tests, logs, screenshots, documentation, or search indexes.

## Hugo implementation
- Prefer Hugo-native APIs such as GetTerms, RelPermalink, taxonomy pages, resource pipelines, and template partials over manually constructing URLs.
- Preserve static HTML and progressive enhancement.
- Use semantic landmarks, headings, lists, labels, and native links.
- Avoid duplicate layout logic; extract shared behavior only when the rendering contexts are genuinely equivalent.
- Keep visual styles in clear, documented layers and tokens.
- Respect light and dark themes, mobile widths, keyboard focus, and reduced-motion preferences.

## Search and access-state rules
- Public full-text search must index only records explicitly allowed by the public indexing rule.
- For Pagefind, mark only eligible public record content with data-pagefind-body; do not add it globally until all intended pages are accounted for.
- Front-end role gating is a narrative/UI feature, never authentication or confidentiality.
- Never claim that hidden static HTML is private.
- Validate search against known public records and confirm that known restricted records do not appear as result URLs.

## Verification
1. Build with the repository's pinned Hugo version and recursive PaperMod submodule checkout.
2. Generate the search index after Hugo output is built.
3. Run browser smoke tests against the generated public directory.
4. Check home, category/tag roots, a term page, search, archive details, and mobile overflow.
5. Review links, browser console, failed network requests, keyboard operation, and both themes.
6. Distinguish build success from functional, accessibility, privacy, and visual acceptance.

## Change control
- Work on an isolated vfts3521-g/* branch.
- Do not edit the content directory, force-push, merge a PR, deploy, or modify production secrets without explicit approval.
- Use small reviewable commits with clear messages.
- Record every meaningful repository change, motivation, paths, before/after SHAs, validation result, limitations, and rollback in just-gpt.
