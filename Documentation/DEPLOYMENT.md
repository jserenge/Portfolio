# Preview and GitHub Pages deployment

## Review the redesign branch

The live website serves `master` from the repository root. The redesign branch has a preview workflow that builds the website and attaches `jayswork-portfolio-site` to the run. It does not deploy Pages.

To review from a fresh clone:

```powershell
git switch codex/jayswork-blueprint-redesign
npm.cmd --prefix Website run dev
```

Use [the local preview](http://127.0.0.1:4173/Portfolio/) or download the build artifact from the [GitHub Actions runs](https://github.com/jserenge/Portfolio/actions) and serve its contents from `/Portfolio/` with a local static server. The archive is a static site and its URLs expect that prefix.

## Consultation email delivery

The Let’s Talk form reuses the public Web3Forms access key already configured in the legacy root index.html. The build can override it through PORTFOLIO_FORM_KEY. An empty value or missing/invalid key uses the email draft and copy fallback. The preview reports success only when the gateway confirms acceptance.

Use PORTFOLIO_REQUIRE_FORM=1 to fail a deployment build if the key is missing or malformed. Before publication, submit one clearly marked test using sample details in the final hosting environment and confirm receipt at the configured email address. A syntactically valid key and passing local success/error tests do not verify delivery.

## Publish after approval

1. Keep the current `master` commit recorded as the rollback target. Review the source diff and the preview build of the redesign branch.
2. After approval, merge the redesign. Use a GitHub Actions Pages workflow on `master` to build `Website/dist` and deploy that directory. The workflow must run `node Website/build.mjs` on Node 22 or newer.
3. Use the repository’s Pages settings to change the source to **GitHub Actions** when the Pages workflow is ready. The workflow should configure Pages, upload `Website/dist` as a Pages artifact and deploy it with the `github-pages` environment. Grant `contents: read`, `pages: write` and `id-token: write` to the steps that need them. [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
4. Verify `/Portfolio/`, `/Portfolio/work/`, a direct project URL, the FAQ and Let’s Talk pages and `/Portfolio/sitemap.xml` on GitHub Pages. Keep the `/Portfolio/` base in build configuration and the final browser URL.

To roll back publication, restore Pages to **Deploy from a branch**, with `master` and `/(root)` as the source. The branch keeps the legacy root site and assets intact. If Pages source settings or the legacy root later change, use the recorded pre-redesign commit to restore the published source.
