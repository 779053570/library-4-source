# Repository-wide working instructions

These instructions apply to every AI agent and contributor working in this repository. For the Library A4-specific implementation guide, also read `.agents/skills/a4-site-maintainer/SKILL.md` and `docs/VFTS-3521-G-site-redesign.md`.

## Continuity and persistent memory

The user's long-term project history and cross-conversation memory are maintained separately in the GitHub repository `779053570/just-gpt`. Treat that repository as the canonical external memory for project decisions and work history.

At the start of work on an existing project:
1. Read the relevant project record in `just-gpt`, including `MEMORY.md`, the project file, and relevant operation/decision logs.
2. Verify the live source repository state: branch, HEAD SHA, open PRs, changed files, workflow runs, and review state. Never assume a prior summary is current.
3. Identify the user's current goal, protected files, explicit permissions, and acceptance criteria before editing.

During work:
1. Preserve the reason behind important decisions, not just the final implementation.
2. Distinguish completed, in-progress, failed, pending, and unverified work.
3. Record failed approaches and their causes so future sessions do not repeat them.
4. Prefer small, reviewable changes with explicit validation over speculative bulk edits.

After every meaningful stage:
1. Record the change, motivation, affected paths, commit/branch/PR references, validation results, known limitations, and rollback path in the corresponding `just-gpt` project and operation records.
2. Update its quick-recovery summary when the active task or next step changes.
3. Verify the archive write by reading the updated file back. Never claim an archive write succeeded without confirmation.

If the current conversation may be approaching its context limit, stop feature work long enough to write a handoff containing the current goal, exact repository state, decisions, changes, test results, unresolved issues, protected boundaries, and next action. Do not rely on chat history alone for continuity.

## Repository identity and commit convention

- GPT-authored commits, PRs, documentation, comments, and summaries must use the prefix `VFTS 3521-G`.
- Use isolated branches named `vfts3521-g/*`; do not use spaces in branch names.
- Keep pull requests as Draft until the work is ready for review.

## Protected boundaries

- Files under `content/` are original user-authored source material. Do not edit, delete, move, rename, reformat, normalize front matter, or rewrite them without explicit user permission.
- Do not modify production/default-branch deployment configuration, production Pages repositories, secrets, or credentials.
- Do not merge, deploy, force-push, or alter production state without explicit user authorization.
- Do not add backend dependencies or imply that client-side role/access presentation provides real authentication or confidentiality.
- Keep work focused on the requested product outcome. For the Library A4 redesign, visual quality and reading experience are the primary deliverables; engineering cleanup is subordinate.

## Design and implementation discipline

- Treat the website as a designed archival interface, not a generic documentation theme.
- Build a coherent visual language across masthead, archive identifiers, status labels, typography, surfaces, spacing, navigation, taxonomy, search, and reading layouts.
- Keep Chinese long-form body text highly readable; reserve monospace for identifiers, timestamps, codes, and system metadata.
- Maintain semantic color tokens across light/dark themes and verify actual contrast rather than relying on visual intuition.
- Design home, archive index, taxonomy root, taxonomy term, archive detail, and search pages for their distinct purposes while retaining a consistent system.
- Check long titles/identifiers, rich Markdown content, metadata groups, taxonomy links, keyboard focus, reduced motion, and responsive behavior.
- Inspect the real rendered DOM and screenshots before adding selectors or declaring visual acceptance. Do not infer PaperMod structure or CSS cascade behavior.
- Verify desktop, tablet, and mobile layouts, and both light and dark themes. Build success alone is not visual acceptance.

## Verification and reporting

- Use the repository's actual workflow/toolchain and inspect the exact HEAD SHA associated with each run.
- A failed, cancelled, skipped, or pending run is not a pass. Read the failing step and test output before changing code.
- When artifacts exist, inspect them; when no artifact is produced, state that visual review remains outstanding.
- Report what was actually changed and tested. Never invent screenshots, test results, or completion status.
