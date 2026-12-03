# Maintaining Jayswork

## Orbit and services

- Edit Portfolio_Content/expertise.json. Add a service to a discipline’s services array with a name and description. Optional label is a shorter display name for orbit pills. Use aliases to preserve other names used in existing materials. The full list is in the Expertise sections, even when a service is outside the current orbital selection.
- To add or rename a discipline, set its id, name, question, colour, dark-mode colour and service business details. Use its id in project filters and lifecycle links. Removing a discipline requires reassigning any case study and lifecycle references to it. The hero legend, project filters and consultation project types use the same configuration.
- Adjust orbit.lapSeconds for speed. Outer rings move slightly slower. Change orbit.radii to edit or add ring paths, and orbit.tilt and orbit.roll to adjust the projection. orbit.layouts is a descending list of minimum stage widths with maximum label and particle counts. Keep a 0-width item as the smallest fallback.
- The animation preserves the prototype’s projection and two-layer approach. Three shared rings leave space for the robot and labels. Orbital slots rotate through the service catalogue and the renderer hides pills that would collide, cross the stage edge or cover the bulb and face.
- To replace the robot, supply transparent WebP files at Website/public/media/hero and update dimensions and source widths in Website/src/consultancy.mjs. Archive the original asset in Brand_Assets/Hero and verify the face clearance in Website/src/animation/hero-orbit.js.
- Edit the shared palette in Website/public/site.css and each discipline’s colour in expertise.json. Update the design system page and Brand_Assets/design-system.md after palette changes.

## Add a case study

1. Add approved images to assets/images and architecture files to assets/flowcharts or assets/docs.
2. Append a record to Portfolio_Content/projects.json. Keep a unique slug and id, and use one or more discipline ids for filters. Include the business problem, solution, sources, method, tools, deliverables, verified impact where available, lessons and two to five short diagram steps. Add application and deployment details when supported by the source.
3. Use links for supporting material and visuals for approved images with path, alt and optional caption. The order in the JSON is the public catalogue order. The build copies declared assets and images referenced by linked local walkthroughs.
4. Rebuild and review the project in Selected Work and at /Portfolio/work/YOUR-SLUG/. Verify the filters, links and case metrics before publishing.

## Applied machine learning

- Edit Portfolio_Content/appliedMl.json for the featured case-study order, twelve production ML stages and available enterprise capabilities. An applied case references a chart key from that file in its project record. Keep the case summary separate from the illustrative dataset that explains its method.
- Each chart shows an illustrative data label. Use approved data only with a documented source. Keep measured results in the case’s impact field, and omit unsupported deployment claims.
- Update the production lifecycle and its feedback loop when changing how evaluation, registration, monitoring and retraining connect. The nine-stage technical data lifecycle remains in expertise.json.

## Client experience and testimonials

- Edit clientExperience.json to maintain the Dataposit organization names and engagement summary. Add only approved logos to Brand_Assets/Client_Logos before considering public use.
- Edit testimonials.json to add authentic, approved text. If a photo is approved, add a responsive image under Website/public/media and set photo to its relative path. A record is published only when approved and published are both true and quote contains text. Keep draft quotations private.

## Other content

- Edit the questions and plain-language answers in faq.json. Review estimates and commercial language when changing scope or pricing.
- Edit the technical sequence in the lifecycle array in expertise.json. Include purpose, tools, deliverables, business value and the next handoff. Link any relevant discipline ids.
- Update dates and roles in career.json, credential titles and issuers in certifications.json and contact details in contact.json.
