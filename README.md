# Jeremiah Serenge


Independent data and analytics consultancy by Jeremiah Daniel Serenge.

The static site source is in [Website](Website/). See the [local preview](Documentation/README.md), [content guide](Documentation/CONTENT_GUIDE.md), [project inventory](Documentation/PROJECT_INVENTORY.md), [recovery report](Documentation/PORTFOLIO_RECOVERY.md) and [deployment guide](Documentation/DEPLOYMENT.md).

## Add a work-gallery report

Edit [`Portfolio_Content/work.json`](Portfolio_Content/work.json) to add a gallery card. Give it a unique kebab-case `id`, a title, one or more category IDs (`bi`, `data-engineering`, `analytics`, `ml`, `automation-ai`), tools, a one-line business question, status, thumbnail path and descriptive `thumbAlt`. Use `outcome: null` unless a result is independently verified. `caseStudyUrl` must point to an existing `/work/` project; use `null` when there is no case study. Keep `dataNote` set to `"Synthetic data"` for illustrative previews. Three entries may have `"featured": true` to appear on the home page.

Add approved thumbnails under `Website/public/media/` and use their public-relative path, such as `media/reports/example.webp`. Until then, the shared placeholder is shown. Do not publish client data or imply that synthetic previews are client evidence.

To publish a report from Microsoft Fabric, first obtain approval for Publish to web and the exact public report URL. Set the entry's `status` to `"live"` and `embedUrl` to that HTTPS URL; leave the thumbnail in place as the pre-load fallback. The page injects the iframe only after the visitor selects **Load interactive report**. Keep the report's sharing settings and data suitable for unrestricted public access. Never put credentials or private embed URLs in this file. Rebuild with `npm --prefix Website run build` and review `/Portfolio/work/`.
