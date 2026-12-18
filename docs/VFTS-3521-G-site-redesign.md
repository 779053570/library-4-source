# VFTS 3521-G / Library A4 site redesign

## Protected invariant
- Do not edit, delete, rewrite, reformat, rename, or move any original archive body under `content/`.
- Presentation templates, styles, navigation, search, and generated indexes may change as needed.
- When a design change would require modifying archive source text, implement the change around the rendered content instead.

## Delivery approach
1. Establish an isolated branch and verify the current publishing pipeline.
2. Refresh the home page, section indexes, and search interface without changing content files.
3. Improve archive-page presentation while rendering the original body unchanged.
4. Audit access-control expectations and clearly separate narrative access effects from actual security.
5. Improve mobile behavior, accessibility, performance, and regression checks.
6. Prepare an independent preview deployment; never repoint the production Pages source as a shortcut.

## Current branch
`vfts3521-g/site-preview`

## Phase 1
- Replaced the home-page presentation with a library dashboard and section navigation.
- Added a responsive visual system through an additive stylesheet.
- Reworked list and search presentation.
- Search results are rendered with DOM text nodes rather than interpolated HTML.
- Public index behavior remains governed by the existing `access_level` filter in `layouts/index.json`.

## Important security note
This repository is a static site. Browser-side role checks and hidden elements are not real access control: if restricted source content is built into public HTML, a visitor can still retrieve it. A real confidentiality boundary requires server-side authorization or keeping restricted source out of the public build.
