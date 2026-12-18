# VFTS 3521-G / Library A4 site redesign

## Protected invariant
- Do not edit, delete, rewrite, reformat, rename, or move any original archive body under content/.
- Presentation templates, styles, navigation, search, and generated indexes may change as needed.
- When a design change would require modifying archive source text, implement the change around the rendered content instead.

## Phase 1
- Replaced the home page with a library dashboard and section navigation.
- Added a responsive visual system through an additive stylesheet.
- Reworked section listing and search presentation.

## Phase 2
- Reworked archive-page framing and metadata presentation.
- Kept original archive bodies untouched.
- Replaced HTML-string injection in the access notice with DOM nodes and textContent.

## Phase 3
- Replaced generic taxonomy navigation with direct links to Case File, Character, Settings, Timeline, and Search sections.
- Added active-state and mobile navigation styling.

## Phase 4
- Added section-specific visual identities for anomaly files, character profiles, setting references, timelines, stories, and version notes.
- Connected record lists, taxonomy links, and search results through category/tag links.
- Kept restricted records out of the public full-text search index.
- Made list visibility and archive-page lock states use the existing reader/observer/admin/narrator levels.
- Added a session-role indicator to the navigation.
- Front-end gating is a narrative/UI feature, not security: protected HTML remains in static output.

## Preview
- Hugo builds run in GitHub Actions.
- The workflow uploads a preview artifact and does not deploy to the production Pages repository.
