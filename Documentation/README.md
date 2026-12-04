# Lola Analytics website

The consultancy website uses static HTML, CSS and browser-native JavaScript. The standard build produces 38 routes, including 26 case studies, a four-offering solution catalogue, AI, Applied ML, Method, Ask Me Anything and Let’s Talk. The original site remains at the repository root.

## Local preview

From the repository root with Node.js 22 or newer, run npm.cmd --prefix Website run dev, then open http://127.0.0.1:4173/Portfolio/. Rebuild with npm.cmd --prefix Website run build when editing content. To choose a different port, set $env:PORTFOLIO_PORT before starting the server.

Set `$env:PORTFOLIO_REVIEW_CASES='1'` for a local build that includes the Sales Pipeline Intelligence draft. This opt-in build produces 39 routes and places that case first in Featured Work for review. The GitHub build uses the standard configuration.

The local build uses Satoshi WOFF2 files from the original Fontshare kit in the workspace. Review builds without the kit use a system typeface. See the deployment guide for production font setup.

| Path | Contents |
| --- | --- |
| Brand_Assets/ | Original artwork, portrait, Lola Analytics logo exports and design system |
| Design_References/ | Six original Stitch exports and the supplied SYS.01 hero prototype |
| Animation_References/ | Earlier animation source references and attribution |
| Portfolio_Content/ | Commercial solutions, services, lifecycle, archive filters, case studies, career, credentials, FAQ, client names and testimonial approvals |
| Website/ | Static templates, browser scripts, styles and responsive media |
| Website/dist/ | Generated site for the /Portfolio/ URL prefix |
| Documentation/Screenshots/ | Review captures for desktop and mobile |

## Source notes

The supplied CV and published portfolio support the career history and project summaries. The CV remains private and the public CV link is labelled as an archive. Project outcomes with numbers are attributed to the CV when the supporting evidence does not include baselines, sample sizes or monitoring periods. The public MoPhones demo may require Streamlit sign-in.

The six organizations in Client Experience were served through Dataposit. Names are displayed as text. All three published testimonials have approval for their edited wording and attribution.

See [the case-study refinement review](CASE_STUDY_REFINEMENT.md), [how to maintain the content and orbit](CONTENT_GUIDE.md), [how to deploy the site](DEPLOYMENT.md), the [project inventory](PROJECT_INVENTORY.md) and the [recovery report](PORTFOLIO_RECOVERY.md).
