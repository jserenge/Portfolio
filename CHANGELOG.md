# Changelog

- **Phase 1 — Branding:** Removed symbol logos and the public Design System footer link; retained the text wordmark and robot-based social preview.
- **Phase 2 — Layout:** Expanded the content shell, tightened the hero, clarified its audience and outcomes, and improved orbit controls and spacing.
- **Phase 3 — Navigation:** Simplified the primary navigation and moved solutions, AI, career and FAQ content into their retained sections, with legacy route stubs.
- **Phase 4 — Work gallery:** Added the filterable, hash-synced gallery, accessible detail dialog and click-to-load report embeds, all driven by `Portfolio_Content/work.json`.
- **Phase 5 — Testimonials:** Equalized card heights, pinned attribution, and displayed a neutral role fallback for Vincent Ronoh pending confirmation.
- **Phase 6 — Home page:** Reduced the home page to its primary story, added a labelled synthetic-data interaction and an editable ROI estimate with its formula.
- **Phase 7 — Quality:** Added Nairobi/Kenya search metadata and Person/ProfessionalService structured data; documented the remaining content and asset needs.

## Spacing measurements

The measurements below compare the original shell (`max-width: 1280px`, `--edge: clamp(20px, 5.55vw, 80px)`, `--section: clamp(50px, 6vw, 88px)`) with the updated shell (`max-width: 1440px`, `--edge: clamp(24px, 4vw, 64px)`, `--section: clamp(64px, 8vw, 112px)`). Shell widths are the outer content width; section padding is per side.

| Viewport | Shell before | Shell after | Section padding before | Section padding after |
| ---: | ---: | ---: | ---: | ---: |
| 1280px | 1138px | 1178px | 77px | 102px |
| 1440px | 1280px | 1325px | 86px | 112px |
| 1920px | 1280px | 1440px | 88px | 112px |

At 1920px, the shell's outside margins decrease from 320px each to 240px each. The hero is capped at 80vh on desktop.

Responsive spot checks measured the hero at 650px in a 375×812 viewport, 721px in 1280×900 and 1440×900, and 865px in 1920×1080 (about 80vh at each). All six requested viewport widths were checked in light and dark themes for horizontal overflow.

## Content and assets to supply

- Approved report thumbnails for the gallery entries; the shared placeholder remains until supplied.
- Any intended finance YoY, operations or risk dashboard mockups. No standalone examples for those mockups were found in the repository.
- Vincent Ronoh's confirmed role.
- Verifiable project outcome figures and supporting evidence. No unverified values are published or animated.
- Approved public Microsoft Fabric Publish-to-web URLs for reports that should become live embeds, plus confirmation that their data is appropriate for unrestricted public access.
