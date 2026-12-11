# Client report cleanup

The [path manifest](client-data-paths.txt) lists the files identified in the tracked tree and checked against available history. It includes raw report screenshots, HTML report wrappers, client-specific manuals and proposals withheld pending clearance, and review media derived from original report pixels. The audit covered tracked media, report HTML and documentation previews. The personal portrait, architecture diagrams, synthetic charts, public case summaries and the public client-name list are retained.

| Group | Reason for removal |
| --- | --- |
| 15 files under `assets/images/` | Source report exports covering lending, sales and margin, appraisal, HR and service-desk operations. |
| 9 files under `assets/docs/` | Report galleries and named-client or internal workflows reserved for clearance. |
| 3 files under `Website/public/media/recovered/` | Earlier redactions included pixels from original reports. |
| 2 files under `Documentation/Screenshots/Case_Study_Review/` | Website captures include the earlier credit report preview. |

## Merge and deploy

1. Review and merge the cleanup pull request into `master`. The normal GitHub Pages workflow builds from that merge.
2. After deployment, verify the old image endpoints return 404, legacy HTML addresses redirect to safe case studies, and the public build contains only the synthetic or cleared report previews. Check prior Actions artifacts and other separately hosted copies for exposed reports. Delete affected artifacts through GitHub after approval.
3. Keep the merge and deployment separate from history rewriting. GitHub blobs and prior branch and pull request refs can still expose earlier versions.

## Rewrite history after explicit approval

1. Freeze all pushes and coordinate with contributors and fork owners. Make a restricted backup, record branch protections, and install `git-filter-repo` version 2.47 or newer. Use a fresh mirror clone outside the working repository.

   ```powershell
   git clone --mirror https://github.com/jserenge/Portfolio.git Portfolio-history-cleanup.git
   Set-Location Portfolio-history-cleanup.git
   git show-ref | Set-Content -LiteralPath ../portfolio-refs-before.txt
   git filter-repo --sensitive-data-removal --invert-paths --paths-from-file ../client-data-paths.txt
   ```

   Copy the reviewed manifest beside the mirror before running the filter. Add any additional renamed or copied paths identified during the final audit. Use Git’s object listing and branch and tag trees to check the results against the manifest. Inspect `filter-repo/changed-refs` inside the mirror for affected pull refs and save the first changed commits reported by the tool.

2. Confirm the branch and tag inventory still matches the pre-rewrite snapshot, then coordinate any temporary branch protection changes. Re-add `origin` if the filter removed it. Force-push only after the owner has approved the rewrite, ref changes and coordinated push freeze.

   ```powershell
   git remote add origin https://github.com/jserenge/Portfolio.git
   git push --force --mirror origin
   ```

   Skip `git remote add` if `origin` remains configured. GitHub pull-request refs are read-only. Resolve failures for writable refs before restoring protections.

3. Ask GitHub Support to dereference affected PRs and remove cached views or orphaned LFS objects as applicable. Supply the repository, affected PR count, first changed commits and any LFS report. Coordinate with fork owners and have contributors re-clone. Redeploy and verify Pages from the rewritten `master`. External copies require separate cleanup. [GitHub history cleanup guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
