# Cellwise

Excel-style A1 formulas for tables in Microsoft Word, without helper rows or columns. Cellwise is an open-source add-in that evaluates formulas locally. **Not affiliated with or endorsed by Microsoft.**

[![CI](https://github.com/imakkushwaha555/CellWise/actions/workflows/ci.yml/badge.svg)](https://github.com/imakkushwaha555/CellWise/actions/workflows/ci.yml)
[![Release](https://github.com/imakkushwaha555/CellWise/actions/workflows/release.yml/badge.svg)](https://github.com/imakkushwaha555/CellWise/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-2f2343.svg)](LICENSE)
[![Downloads](https://img.shields.io/github/downloads/imakkushwaha555/CellWise/total)](https://github.com/imakkushwaha555/CellWise/releases)

> **Setup status:** Release v1.0.1 is available on GitHub with `Cellwise-Setup-1.0.1.exe` and `Cellwise-1.0.1.zip`. The project owner tested the ZIP and Windows installer routes in Microsoft 365 and Word 2021 through a shared-folder catalog. Microsoft documents this catalog route for testing only, not production deployment; see the installation guide before choosing a route.

## What Cellwise does

Word already supports spreadsheet-style references in its built-in formula fields, and can also insert positional formulas such as `SUM(ABOVE)` or `SUM(LEFT)`. Cellwise is a separate task-pane workflow for applying and recalculating a documented formula subset using table-relative references such as `B2`. Neither workflow requires adding visible `A`, `B`, `C` headers or `1`, `2`, `3` row labels.

- Apply formulas such as `=SUM(B2:B5)` and `=A1+B1` to the selected table cell.
- Recalculate formulas that Cellwise has stored in the table.
- Use A1-style columns beyond `Z` (`AA`, `AB`, and onward).
- Keep calculation in the add-in: there is no telemetry or document-data upload.

The drawing below is an **illustration**, not a screenshot of a live Word session. See the [installation guide](site/install.html) for step diagrams and a Microsoft tutorial video.

![Illustration of a Word-style table where Cellwise uses A1 positions to calculate a total; not a live application screenshot.](assets/formula-example.svg)

## Quick example

In the total cell, enter `=SUM(B2:B5)` and choose **Apply**. The first table cell is `A1`; `B2` means the second column of the second table row. Choose **Recalculate table** after changing input values.

For installation, see the [step-by-step guide](site/install.html); for older Word builds, see the [compatibility guide](site/older-word-versions.html). For formulas, see [sum a column in a Word table](site/sum-a-column.html).

## Formula reference

| Category | Supported syntax |
| --- | --- |
| Cell references and ranges | `A1`, `AA2`, `B2:B5` |
| Functions | `SUM`, `AVERAGE`, `MIN`, `MAX`, `COUNT`, `ABS`, `ROUND` |
| Operators | `+`, `-`, `*`, `/`, `^`, `%` |
| Grouping | Parentheses, for example `=(A1+B1)^2` |

This is Cellwise's own, intentionally small formula language—not full Excel compatibility. Range calculations use numeric cells; empty or non-numeric cells are skipped. A direct reference to an empty or non-numeric cell is treated as zero. See the [complete formula guide](site/excel-like-formulas.html) and [current tests](TESTING.md).

## A1 addressing rules

- The top-left cell of each table is `A1`.
- The first table row is row `1`, even when it contains column headings.
- Columns increase left to right: `A` through `Z`, then `AA`, `AB`, and so on.
- Rows increase from top to bottom: `1`, `2`, `3`, and so on.
- References are relative to the table containing the selected cell; they do not address another table or workbook.

More examples are in the [cell-reference guide](site/cell-references.html).

## Install and test

**Important:** the project owner tested installation and formulas in Microsoft 365 and Word 2021 using both the ZIP and Windows installer routes. In a live Word session during this update, `=SUM(B2:B3)` in cell B4 displayed `30`. Cellwise requires WordApi 1.3. Microsoft's API reference lists that requirement set in Word 2016 version 1612 (build 7668.1000), but the manifest validator reports Word 2019 or later on Windows and Cellwise has not been tested in Word 2016; treat Word 2016 compatibility as unverified. The Windows installer and shared-folder catalog route are for testing, not production deployment. See the [installation guide](site/install.html) and [Word version compatibility guide](site/older-word-versions.html).

### Offline mode

Cellwise caches the task pane files after the first successful load from GitHub Pages. On subsequent launches, Word loads the cached copy and Cellwise works offline. Formula evaluation has always been local — no document data is sent to any service.

- **First launch:** internet access is required to download the task pane from GitHub Pages.
- **Later launches:** the cached task pane loads locally; no internet is needed.
- **Updates:** when a new version is published on GitHub Pages, the next online launch downloads the updated files and caches them.

### Build from source and sideload for testing

Prerequisites: Node.js 24 and a Word host with add-in sideloading enabled.

```powershell
npm ci
npm run build
npm run certs
npm run serve
```

Keep the local development server running. In Word 2021, register the localhost or network catalog, then open **Home > Add-ins > Advanced** and select **SHARED FOLDER**. For Office on the web, use **Insert > My Add-ins > Upload My Add-in**. Follow the [testing checklist](TESTING.md). The certificate command may require a local trust confirmation.

### Windows installer prototype

The installer requires a hosted HTTPS add-in and an **existing writable UNC network share**. It registers that share in the current user's trusted add-in catalog. Microsoft documents this network-share route for testing only and does not support it for production. The installer does not create the share or install certificates. The owner tested this route in Word 2021: after the installer registered the share, Cellwise appeared under **Home > Add-ins > Advanced**. The ZIP was also tested in Word 2021 through a manually registered shared-folder catalog. See [installer build and test steps](INSTALLER_TESTING.md).

The unsigned installer may trigger Windows SmartScreen or unknown-publisher warnings. Signing does not guarantee that warnings disappear; reputation and local policy also matter. The project has not applied to the [SignPath Foundation](https://signpath.org/), and eligibility or acceptance is not confirmed.

### Organization deployment

An organization administrator may deploy Office add-ins through Microsoft 365 centralized deployment. That requires an eligible organization and administrator access; it is not a consumer, self-service install. No production deployment route is currently verified for this project.

There is no MSI package. MSI was deferred; see [DECISIONS.md](DECISIONS.md).

## Privacy

Cellwise reads table values through the Office.js host API and evaluates formulas in the add-in. The project contains no telemetry or code that sends document contents to a Cellwise service. The add-in's HTML and JavaScript are downloaded from the configured HTTPS host; the Office.js library is loaded from Microsoft's official Office.js URL. Internet access is needed to download hosted code, but document content is not sent to the code host by this project.

## FAQ

### How do I use Excel-style cell references in Word tables?

Place the cursor in the destination cell, enter an A1 formula such as `=A1+B1` or `=SUM(B2:B5)`, and choose **Apply**. The first cell of that table is `A1`. Word's own formula field also accepts spreadsheet-style references; Cellwise provides a separate task-pane workflow.

### How do I sum a column in a Word table?

Enter a range formula such as `=SUM(B2:B5)` in the total cell and adjust the range to include the numeric cells you want. Choose **Recalculate table** after changing the inputs. See the [sum-a-column tutorial](site/sum-a-column.html).

### Does Word already support table formulas?

Yes. Microsoft's [Word formula-field reference](https://learn.microsoft.com/en-us/office/vba/api/word.selection.insertformula) documents spreadsheet-style references and position-based forms. Cellwise is an alternative task-pane workflow with a small independent formula subset; it does not replace Word's built-in fields.

## Documentation

- [Installation guide](site/install.html)
- [Cellwise on older Word versions](site/older-word-versions.html)
- [Sum a column in a Word table](site/sum-a-column.html)
- [Calculate an average in a Word table](site/averages.html)
- [Understand Word table cell references](site/cell-references.html)
- [Excel-like formulas in Word tables](site/excel-like-formulas.html)
- [Troubleshooting and tests](TESTING.md)
- [Installer test plan](INSTALLER_TESTING.md)

The documentation and add-in site is hosted through GitHub Pages. See [site build and verification](site/README.md).

## Project status

The formula engine, mock Word client tests, packaging prototype, and release workflow are present. The project owner tested installation and formula use in Microsoft 365 and Word 2021. Current automated checks and remaining unverified items are recorded in [PROGRESS.md](PROGRESS.md), [DECISIONS.md](DECISIONS.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) when available.

## Roadmap

The immediate roadmap is a clean Windows VM install/uninstall test, code signing, and a supported production installation route.

## Contributing and support

For installation, UNC catalog setup, Word troubleshooting, and uninstall steps, read [SUPPORT.md](SUPPORT.md). Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change. Bug reports and feature ideas can use the repository's issue templates. Until maintainers configure a private vulnerability-reporting contact, do not post security-sensitive details in a public issue; see [SECURITY.md](SECURITY.md).

## License and disclaimer

Cellwise is licensed under the [MIT License](LICENSE). Product and repository details are in [NOTICE](NOTICE).

Not affiliated with or endorsed by Microsoft.
