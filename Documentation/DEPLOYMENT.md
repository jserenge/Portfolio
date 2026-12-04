# Preview and GitHub Pages deployment

## Review the redesign branch

The Lola Analytics branch has a preview workflow that builds the website and attaches `jayswork-portfolio-site` to the run. Production uses the separate Pages workflow on `master`.

To review from a fresh clone:

```powershell
git switch codex/lola-analytics
npm.cmd --prefix Website run dev
```

Use [the local preview](http://127.0.0.1:4173/Portfolio/) or download the build artifact from the [GitHub Actions runs](https://github.com/jserenge/Portfolio/actions) and serve its contents from `/Portfolio/` with a local static server. The archive is a static site and its URLs expect that prefix.

## Satoshi webfonts

The build reads the unchanged official WOFF2 files from `FontshareKit-2612000335/Satoshi/Fonts/WEB/fonts` for local preview. Set `PORTFOLIO_FONT_DIRECTORY` to use a different local directory containing the same files. Keep the supplied font kit and licence in the local workspace. The Fontshare FFL permits self-hosting on the owner's website. The public source and review artifacts omit the font binaries.

Before merging the typography update, provide the four unchanged files through repository GitHub Actions secrets. For each original WOFF2 file, base64-encode its bytes and use the corresponding secret below. Each name and file must match. The production build requires all four files and stops if any is missing or invalid. It serves the files from the existing Pages site using `@font-face`.

| Actions secret | Original file |
| --- | --- |
| `SATOSHI_REGULAR_WOFF2` | `Satoshi-Regular.woff2` |
| `SATOSHI_MEDIUM_WOFF2` | `Satoshi-Medium.woff2` |
| `SATOSHI_BOLD_WOFF2` | `Satoshi-Bold.woff2` |
| `SATOSHI_ITALIC_WOFF2` | `Satoshi-Italic.woff2` |

## Consultation email delivery

The discovery and detailed project brief forms reuse the public Web3Forms access key already configured in the legacy root index.html. The build can override it through PORTFOLIO_FORM_KEY. A missing or invalid key uses the email draft and copy fallback. The form reports success only when the gateway confirms acceptance.

Use PORTFOLIO_REQUIRE_FORM=1 to fail a deployment build if the key is missing or malformed. To verify email delivery, submit one clearly marked test using sample details in the final hosting environment and confirm receipt at the configured email address. A syntactically valid key and passing local success/error tests do not verify delivery.

## Publish from master

1. Set the repository’s Pages source to **GitHub Actions**. The production workflow is `.github/workflows/jayswork-pages.yml`. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
2. Changes to website source, portfolio content, or assets on `master` trigger the workflow. To deploy manually, choose **Deploy Jayswork to GitHub Pages** in Actions and run it on `master`.
3. The build job runs on Node 22 and uploads `Website/dist`. The deploy job publishes that artifact using the `github-pages` environment.
4. Verify `/Portfolio/`, `/Portfolio/solutions/`, `/Portfolio/work/`, `/Portfolio/applied-ml/`, a recovered case-study URL, the FAQ, both Let’s Talk paths and the sitemap. Confirm Satoshi is served from Pages and a new visitor starts in light mode.

To roll back publication, restore Pages to **Deploy from a branch**, with `master` and `/(root)` as the source. The branch keeps the legacy root site and assets intact. If Pages source settings or the legacy root later change, use the recorded pre-redesign commit to restore the published source.
