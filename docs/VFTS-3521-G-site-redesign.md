# VFTS 3521-G / Library A4 site redesign

## Protected invariant
- Do not edit, delete, rewrite, reformat, rename, or move any original archive body under `content/`.
- Presentation templates, styles, navigation, search, and generated indexes may change as needed.
- When a design change would require modifying archive source text, implement the change around the rendered content instead.

## Delivery approach
1. Establish an isolated branch and verify the current publishing pipeline.
2. Refresh the home page, section indexes, and search interface without changing content files.
3. Improve archive-page presentation while rendering the original body unchanged.
4. Audit front-end access presentation and clearly separate narrative access effects from actual security.
5. Improve navigation, mobile behavior, accessibility, performance, and regression checks.
6. Prepare an independent preview deployment; never repoint the production Pages source as a shortcut.

## Phase 1
- Replaced the home page with a library dashboard and section navigation.
- Added a responsive visual system through an additive stylesheet.
- Reworked section listing and search presentation.
- Search results use DOM text nodes rather than interpolated HTML.
- Public search index behavior remains governed by the existing `access_level` filter in `layouts/index.json`.

## Phase 2
- Reworked archive detail-page framing and metadata presentation.
- Kept the original rendered archive body in its own `.post-content` container without editing any source archive.
- Replaced HTML-string injection in the front-end access notice with DOM nodes and `textContent`.
- Access restrictions remain front-end presentation only. Public static output is not confidential.

## Phase 3
- Replaced the generic category/tag-only main navigation with links to the existing Case File, Character, Settings, Timeline, and Search sections.
- Kept taxonomy pages available through the existing category/tag URLs.
- Added compact active-state and mobile navigation styling.

## Preview
- Hugo builds succeed on GitHub Actions.
- The workflow uploads a preview artifact and does not deploy to the production Pages repository.
- The artifact is built with the production site base URL so relative links remain correct when inspected locally.
