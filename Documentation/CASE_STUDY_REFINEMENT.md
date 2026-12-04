# Case study refinement review

The refinement builds on `4d74f5f` on `codex/lola-analytics`. Review screenshots use the local Satoshi WOFF2 files with `PORTFOLIO_REVIEW_CASES=1`. The standard Pages build features the documented Sales Analytics Dashboard first and omits the Sales Pipeline Intelligence draft pending confirmation of operational scope. Tender Radar and Credit Performance Intelligence follow in both builds.

## Before and after

| Area | Before | Local review |
| --- | --- | --- |
| Commercial offers | Six service categories | Four business offers with enterprise, open-source and hybrid options. Customer intelligence and managed support remain available in the archive filters and enquiry form. |
| Featured work | Four case studies shown as alternating rows | Sales Pipeline Intelligence leads, with Tender Radar and Credit Performance Intelligence supporting it. The main archive link follows all three. |
| Credit case | Loan Portfolio Dashboard | Credit Performance Intelligence uses the same case, original URL and redacted image. The supplied paginated reporting description has its own evidence status. |
| Work archive | 26 projects | 27 entries with the addition of the Sales Pipeline Intelligence review. The existing engagements, proposals, reference architectures and demonstrations remain discoverable. |
| AI | AI examples alongside Applied ML and in the archive | A dedicated AI page and homepage introduction. The six-step pathway presents an indicative pilot, safeguards, rollout and monitoring alongside documented work. |
| Navigation and contact | Career Journey in primary navigation. Timeline required for the detailed enquiry. | AI in primary navigation. Career Journey linked from About, CV in the footer, and timeline and budget optional. |
| Readability | Teal links measured 4.35:1 on the secondary surface | Text links on that surface use the existing focus-colour token at 6.42:1. The token values, typography and light default remain intact. |

The original orbital artwork and animation engine are used as supplied. Discover, Engineer, Analyse, Predict and Automate still expose the full set of 57 capabilities. Career Journey, all existing case routes and the seven historical evidence redirects continue to resolve under `/Portfolio/`.

## Integrated previews

- [Homepage offers](Screenshots/Case_Study_Review/home-offers.png)
- [Homepage featured work](Screenshots/Case_Study_Review/home-featured.png)
- [Sales Pipeline Intelligence](Screenshots/Case_Study_Review/sales-pipeline-intelligence.png) · `/Portfolio/work/sales-pipeline-intelligence/`
- [Tender Radar](Screenshots/Case_Study_Review/tender-radar.png) · `/Portfolio/work/tender-radar/`
- [Credit Performance Intelligence](Screenshots/Case_Study_Review/credit-performance-intelligence.png) · `/Portfolio/work/loan-portfolio-dashboard/`
- [AI, in the right order](Screenshots/Case_Study_Review/ai.png) · `/Portfolio/ai/`

The [project inventory](PROJECT_INVENTORY.md) records the source and evidence for all 27 entries. The [historical recovery report](PORTFOLIO_RECOVERY.md) documents the baseline archive audit, inaccessible material and confidentiality decisions.

## Outstanding items

| Item | Review status |
| --- | --- |
| Sales implementation | Confirm which CRM ingestion, data preparation, detection, diagnostic and action-queue features shipped. Confirm refresh cadence, stalled-record rules and the definition of opportunity value at risk. The local case is labelled implementation review and excluded from the sitemap. |
| Tender scoring and operations | Confirm the scoring methodology, operational collection frequency, reviewer workflow and application tracking. The supplied designs are labelled illustrative. |
| Credit reporting | The founder confirmed the engagement matches the historical Loan Portfolio Dashboard. An approved paginated example would substantiate the printable deliverable shown in the brief. |
| Clearances and measured results | The original credit navigation is used within a redacted illustration. Sales and Tender use labelled schematics pending cleared production screenshots. Measured business outcomes for the three cases remain outstanding. |
| Testimonials | The three approved quotes are published in the local preview as standalone endorsements. Each project connection requires separate confirmation. |
| Booking and WhatsApp | `BOOKING_URL`, the free-call wording and the WhatsApp link occur in the supplied standalone examples. Existing enquiry and email routes are used in the reviewed integration. Booking and WhatsApp publication require confirmation of availability and terms. |
| Contact delivery | The build uses the configured contact address and existing Web3Forms endpoint. The detailed brief permits blank budget and timeline. Real inbox receipt requires a live test and authorisation to submit it. |
| AI and branding | Confirm the founder’s commercial brand and the draft wording of the six-step model for publication. The pilot timing is indicative. |
| Production | The owner authorised the release. Sales Pipeline Intelligence remains available in local review builds pending confirmation of delivered features. |

## Verification

The static build generated 39 routes with all four original Satoshi webfont files. Chrome verified 38 primary routes, 129 distinct internal URLs and assets, and seven historical evidence redirects. Eight representative routes passed overflow checks at 360, 390, 768, 1024, 1440 and 1920 pixels. The checks covered keyboard focus, disclosures, responsive navigation, light default, robot depth, pause and reduced motion, image loading, archive filters, the calculator, and existing Applied ML and MLOps views.

Sampled light-theme text and focus pairs measured 4.70:1 to 14.71:1. The checks used the [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).

The detailed form accepted blank budget and timeline with a simulated successful gateway response. The introductory enquiry exposed the email draft and copy controls when the simulated gateway returned an error. No message was sent.

The GitHub profile returned HTTP 200. LinkedIn refused the automated request with HTTP 403. The MoPhones Streamlit URL returned HTTP 200, but its analysis interface did not render during the fresh-browser check. Both existing links remain in the preview.
