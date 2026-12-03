# Jayswork portfolio

The redesign is a static, dependency-free site generated with Node.js. The project catalogue produces an index page for every case study, including when linked directly under the GitHub Pages path `/Portfolio/`. The legacy portfolio lives at the repository root and remains the current GitHub Pages source.

## Local preview

From the repository root, with Node.js 22 or newer:

```powershell
npm.cmd --prefix Website run dev
```

Open [the local portfolio](http://127.0.0.1:4173/Portfolio/). Re-run `npm.cmd --prefix Website run build` after editing source, then refresh. The server listens on loopback only. To choose another port in PowerShell, set `$env:PORTFOLIO_PORT = '4182'` before starting it. For a production build alone, run `npm.cmd --prefix Website run build`.

| Path | Contents |
| --- | --- |
| `Brand_Assets/` | Original PNG, lossless WebP and the design system |
| `Design_References/` | Six unchanged Stitch HTML exports |
| `Animation_References/` | Locally preserved Fluid Trail source and its attribution |
| `Portfolio_Content/` | Projects, career, expertise, certification, FAQ and contact JSON |
| `Website/` | Static templates, styling, locally hosted media, browser scripts and build tooling |
| `Website/dist/` | Generated web root, including sitemap, robots file and direct case-study URLs |
| `Documentation/Screenshots/` | Desktop and mobile review captures |

See [content editing](CONTENT_GUIDE.md) and [GitHub Pages deployment](DEPLOYMENT.md).

## Source notes

The updated CV supplied in the chat governs recent roles and credentials. The original public portfolio, its public CV and its existing project diagrams and walkthroughs supply historical project evidence. The public CV download is labeled as an archive. The updated CV was used as a source and is kept outside the repository.

Project outcomes with numbers are described as CV-reported. The source lacks verification details for some baselines, sample sizes and monitoring periods. Cases without reported outcomes state what was delivered and which measurements are pending. Career milestones are presented as a progression, with exact dates included for roles and education supported by the supplied materials.

Tender RADAR, customer segmentation and the fund-flow research use overview diagrams based on the updated CV. No internal files, records or screenshots are included for those projects. The public MoPhones demo link redirects to Streamlit sign-in. The enquiry form prepares an email and provides a copy option. Actual delivery requires the visitor to send the draft from their mail app or webmail.
