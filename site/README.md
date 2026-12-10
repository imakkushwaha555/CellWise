# Documentation site

This directory contains a dependency-free static documentation site. It is built with `npm run pages:build` into the ignored `_site/` folder. The build generates the original 1280 x 640 social-preview PNG without external packages and copies the add-in's built `dist/` files to the site root so the hosted task-pane resources share the same HTTPS origin.

Build using the repository's configured GitHub Pages and repository URLs:

```powershell
$env:CELLWISE_BASE_URL = 'https://imakkushwaha555.github.io/CellWise'
$env:CELLWISE_REPOSITORY_URL = 'https://github.com/imakkushwaha555/CellWise'
npm run pages:build
```

The build rejects non-HTTPS URLs, repository names other than `CellWise`, and mismatched GitHub Pages/repository owners. The repository and Pages site are already live. Local documentation edits do not update the published site; do not push or redeploy them without explicit user approval.

The generated site contains a landing page, four tutorials, two installation/compatibility guides, per-page SEO metadata, JSON-LD, a sitemap, robots rules, and the add-in resources. It uses no remote fonts, analytics, or JavaScript framework. The formula and installation visuals are explicitly labeled as illustrations, not live Word screenshots. The install guide links to the Microsoft Learn sideloading tutorial video.

The deployment uses GitHub's [custom Pages workflow](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). Office add-in host limitations and testing requirements should be checked against Microsoft's [Office Add-in testing guidance](https://learn.microsoft.com/en-us/office/dev/add-ins/testing/test-debug-office-add-ins).
