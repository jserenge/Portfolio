# Updating portfolio content

## Add a case study

1. Put publishable case-study visuals into `assets/images/` and public architecture material into `assets/flowcharts/` or `assets/docs/`. Use source files approved for public sharing and descriptive filenames.
2. Append one entry to `Portfolio_Content/projects.json`. Copy the structure from an existing case. The order in the JSON determines the catalogue order.
3. Pick a distinctive, permanent `slug` made of lowercase letters, numbers and hyphens. Choose a unique `id`, such as `PRJ-18`. For `filters`, use one or more discipline IDs from `expertise.json`.
4. Fill in `title`, `type`, `summary`, `problem`, `solution`, `sources`, `method`, `stack`, `deliverables`, `impact` and `lesson`. Use two to five short `steps` for the architecture diagram. In `impact`, cite the source and describe the measurement context when it is available.
5. Add supporting evidence to `links` with objects such as `{"label":"Open published architecture","path":"assets/flowcharts/example.html"}` or a public HTTPS URL in a `url` field. To show an image in the case study, add `visuals` with entries containing `path`, `alt` and an optional `caption`.
6. Run the build and open the catalogue and the new direct URL at `/Portfolio/work/YOUR-SLUG/`. The site generates page metadata, navigation and the sitemap automatically.

The build copies local assets referenced by the published content, including images referenced by linked walkthroughs. It fails when a declared case-study asset is missing. Original legacy assets remain at their original paths in Git.

## Update other content

- `career.json` separates the date-backed experience, education and undated practice milestones.
- `certifications.json` holds credential names and issuers. Use titles from the source credential.
- `expertise.json` holds the six discipline descriptions and lifecycle stages. Each stage includes purpose, tools, deliverables, business value and the next handoff.
- `faq.json` holds the expandable questions and answers. Treat time windows as estimates tied to scope and readiness.
- `contact.json` controls public contact details and the link to the already-public archived CV.

Before publishing a project, check that client names, screenshots, datasets and business metrics are cleared for public use. Keep source evidence for claims in the content review materials.
