# Maintaining the Jeremiah Serenge portfolio

## Public sections

- `/work/` contains the project archive, applied ML examples and production ML lifecycle.
- `/solutions/` contains the commercial solutions, expertise, data lifecycle and technology options. The hero discipline links target the matching expertise anchors.
- `/about/` contains the founder profile, career history, CV and FAQ.
- `/method/`, `/applied-ml/`, `/career/` and `/faq/` remain as noindex stubs linking to their new sections.

The home page is intentionally limited to the hero, client-name strip, business problems, featured work, four delivery steps, testimonials, ROI calculator and closing enquiry. The small weekday chart in `Website/src/work.mjs` is synthetic demonstration data, not a client result. Keep project outcomes in `Portfolio_Content/work.json` as `null` until there is verifiable evidence. The calculator's editable starting assumptions and displayed formula are in `Website/src/commercial.mjs` and `Website/src/site.js`; they are illustrative, not measured savings or a quotation.

## Commercial content

- Edit `Portfolio_Content/commercial.json` for the brand story, homepage order of featured projects, commercial solutions, engagement steps and archive filter labels.
- Use a stable solution ID in case studies and enquiry links. `/Portfolio/lets-talk/?path=discovery&solution=platforms` preselects the data-platform offer and the discovery conversation.

## Orbit and services

- Edit Portfolio_Content/expertise.json. Add a service to a discipline’s services array with a name and description. Optional label is a shorter display name for orbit pills. Use aliases to preserve other names used in existing materials. The full list is in the Expertise sections, even when a service is outside the current orbital selection.
- To add or rename a discipline, set its id, name, question, colour, dark-mode colour and service business details. Use its id in project filters and lifecycle links. Removing a discipline requires reassigning any case study and lifecycle references to it. The hero legend, project filters and consultation project types use the same configuration.
- Adjust orbit.lapSeconds for speed. Outer rings move slightly slower. Change orbit.radii to edit or add ring paths, and orbit.tilt and orbit.roll to adjust the projection. orbit.layouts is a descending list of minimum stage widths with maximum label and particle counts. Keep a 0-width item as the smallest fallback.
- The animation preserves the prototype’s projection and two-layer approach. Three shared rings leave space for the robot and labels. Orbital slots rotate through the service catalogue and the renderer hides pills that would collide, cross the stage edge or cover the bulb and face.
- To replace the robot, supply transparent WebP files at Website/public/media/hero and update dimensions and source widths in Website/src/consultancy.mjs. Archive the original asset in Brand_Assets/Hero and verify the face clearance in Website/src/animation/hero-orbit.js.
- Edit the shared palette in Website/public/site.css and each discipline’s colour in expertise.json. Update the design system page and Brand_Assets/design-system.md after palette changes.

## Add a case study

1. Add cleared or redacted images to `Website/public/media` and approved architecture files to `assets/flowcharts` or `assets/docs`. Keep original sensitive screenshots out of published evidence.
2. Append a record to `Portfolio_Content/projects.json`. Keep a unique slug and id, and use one or more discipline ids. Set the catalogue industry, business problem, engagement type and relevant commercial solution ids. Include the challenge, implementation, sources, technology, deliverables, evidence and supported outcomes. Add deployment details when the source supports them.
3. Use links for supporting material and include an alt description and optional caption for every image. The JSON order sets the archive order. The build publishes declared evidence and approved local walkthroughs.
4. Rebuild and review the project in Selected Work and at /Portfolio/work/YOUR-SLUG/. Verify the filters, links and case metrics before publishing.

For featured work, use `caseStudy.headline` and `caseStudy.change` with the project’s `problem` and `application` fields to explain the business case up front. Use `caseStudy.implementation` for the expandable technical steps. The `industryExamples` in `commercial.json` use existing industry filter IDs and cite cases that substantiate the examples.

Use the optional `demo` object only when the interactive asset is supplied and ready for the intended audience. Set `kind` to `synthetic` or `original`, provide either an HTTPS `url` or a repository-relative `path` under `assets/`, and include a short `note` when visitors need access information. The site renders a separate launch action from the case-study action and labels the evidence.

For an embedded BI report, set `demo.embed.url` to the supplied HTTPS iframe address and `demo.embed.title` to a descriptive title. Set `demo.url` to the supplied full-report URL when it differs. For an original-data embed, record written publication clearance in `demo.clearance`. The case page lazy-loads the frame and offers an Open full report link. Cases without a supplied report use synthetic previews where applicable.

## Applied machine learning

- Edit Portfolio_Content/appliedMl.json for the featured case-study order, twelve production ML stages and available enterprise capabilities. An applied case references a chart key from that file in its project record. Keep the case summary separate from the illustrative dataset that explains its method.
- Each chart shows an illustrative data label. Use approved data only with a documented source. Keep measured results in the case’s impact field, and omit unsupported deployment claims.
- Update the production lifecycle and its feedback loop when changing how evaluation, registration, monitoring and retraining connect. The nine-stage technical data lifecycle remains in expertise.json.

## Client experience and testimonials

- Edit clientExperience.json to maintain the Dataposit organization names and engagement summary. Add only approved logos to Brand_Assets/Client_Logos before considering public use.
- Edit `testimonials.json` using the contributor’s approved wording and attribution. A record is published only when `approved` and `published` are both true and the quote contains text. Use `related` for a relevant case-study slug and document provenance in [Testimonials](TESTIMONIALS.md). Keep unpublished drafts private.

## Other content

- Edit the questions and plain-language answers in faq.json. Review estimates and commercial language when changing scope or pricing.
- Edit the technical sequence in the lifecycle array in expertise.json. Include purpose, tools, deliverables, business value and the next handoff. Link any relevant discipline ids.
- Update dates and roles in career.json, credential titles and issuers in certifications.json and contact details in contact.json.
