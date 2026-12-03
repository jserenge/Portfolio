# Preview and GitHub Pages deployment

## Review the redesign branch

The redesign branch has a preview workflow that builds the website and attaches `jayswork-portfolio-site` to the run. Production uses the separate Pages workflow on `master`.

To review from a fresh clone:

```powershell
git switch codex/jayswork-blueprint-redesign
npm.cmd --prefix Website run dev
```

Use [the local preview](http://127.0.0.1:4173/Portfolio/) or download the build artifact from the [GitHub Actions runs](https://github.com/jserenge/Portfolio/actions) and serve its contents from `/Portfolio/` with a local static server. The archive is a static site and its URLs expect that prefix.

## Consultation email delivery

The Let’s Talk form reuses the public Web3Forms access key already configured in the legacy root index.html. The build can override it through PORTFOLIO_FORM_KEY. An empty value or missing/invalid key uses the email draft and copy fallback. The preview reports success only when the gateway confirms acceptance.

Use PORTFOLIO_REQUIRE_FORM=1 to fail a deployment build if the key is missing or malformed. To verify email delivery, submit one clearly marked test using sample details in the final hosting environment and confirm receipt at the configured email address. A syntactically valid key and passing local success/error tests do not verify delivery.

## Publish from master

1. Set the repository’s Pages source to **GitHub Actions**. The production workflow is `.github/workflows/jayswork-pages.yml`. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
2. Changes to website source, portfolio content, or assets on `master` trigger the workflow. To deploy manually, choose **Deploy Jayswork to GitHub Pages** in Actions and run it on `master`.
3. The build job runs on Node 22 and uploads `Website/dist`. The deploy job publishes that artifact using the `github-pages` environment.
4. Verify `/Portfolio/`, `/Portfolio/work/`, a direct project URL, the FAQ and Let’s Talk pages and `/Portfolio/sitemap.xml` on GitHub Pages. Keep the `/Portfolio/` base in build configuration and the final browser URL.

To roll back publication, restore Pages to **Deploy from a branch**, with `master` and `/(root)` as the source. The branch keeps the legacy root site and assets intact. If Pages source settings or the legacy root later change, use the recorded pre-redesign commit to restore the published source.
