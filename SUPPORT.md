# Cellwise support

## Supported scope

Cellwise is an open-source Word add-in for A1-style formulas in document tables. Its manifest requires WordApi 1.3. Microsoft's API reference lists Word 2016 version 1612 (build 7668.1000) as supporting this requirement set, but the manifest validator reports Word 2019 or later on Windows and Cellwise has not been tested in Word 2016; treat Word 2016 compatibility as unverified. The project owner tested installation and formulas in Microsoft 365 and Word 2021 using both the ZIP and Windows installer routes. The network-share catalog method is for testing only, not production. See the [installation guide](https://imakkushwaha555.github.io/CellWise/install.html) and [Word version compatibility guide](https://imakkushwaha555.github.io/CellWise/older-word-versions.html).

## Installation

The project-owner-tested Windows installation path is described in the [step-by-step installation guide](https://imakkushwaha555.github.io/CellWise/install.html). It uses Microsoft's shared-folder trusted catalog, which is intended for testing and is not supported for production.

Release v1.0.1 is available on GitHub with `Cellwise-Setup-1.0.1.exe` and `Cellwise-1.0.1.zip`.

For compatibility details and the built-in formula alternative on older Word builds, see the [Word version compatibility guide](https://imakkushwaha555.github.io/CellWise/older-word-versions.html). For the ZIP route, extract the package to a folder, share that folder, register its UNC path under **File > Options > Trust Center > Trust Center Settings > Trusted Add-in Catalogs**, enable **Show in Menu**, then reopen Word and add Cellwise from **Home > Add-ins > More Add-ins > SHARED FOLDER**. In some Word builds the dialog is opened through **Advanced** instead.

The project owner tested the ZIP and installer routes in Word 2021 and Microsoft 365. The Windows installer prototype accepts an existing UNC share and registers it for the current user; it does not create the share.

## Using Cellwise

1. Place your cursor inside any cell of a Word table.
2. The task pane shows the active cell address, for example `A1`.
3. Enter a formula beginning with `=`, for example `=SUM(B2:B5)` or `=A1+B1`.
4. Choose **Apply**.
5. Choose **Recalculate table** after changing input values.

The first cell of each table is `A1`. Columns increase left to right: `A`, `B`, `C`, ..., `Z`, `AA`, `AB`, and so on. Rows increase top to bottom: `1`, `2`, `3`, and so on.

## Supported formulas

| Function | Example |
|----------|---------|
| SUM | `=SUM(B2:B5)` |
| AVERAGE | `=AVERAGE(A1:A4)` |
| MIN | `=MIN(B1:B3)` |
| MAX | `=MAX(B1:B3)` |
| COUNT | `=COUNT(A1:A3)` |
| ABS | `=ABS(-15)` |
| ROUND | `=ROUND(10/3,2)` |

Operators: `+`, `-`, `*`, `/`, `^`, `%`

## Remove Cellwise

1. Open Word.
2. Choose **Insert > My Add-ins > My Add-ins**.
3. Select Cellwise and choose **Remove**.
4. Close and reopen Word.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Task pane does not open | Manifest not uploaded correctly | Re-upload `manifest.xml` via **Insert > My Add-ins > Upload My Add-in** |
| "Place the cursor inside a table cell." | Selection not inside a table cell | Click inside a Word table cell |
| Formula has no effect | Content-control tag conflict | Clear cell content, then re-apply formula |
| Task pane does not load | Add-in host policy or network issue | Check that `taskpane.html` opens in your browser; check Word add-in policies with your administrator |

## Privacy

Cellwise reads table values through the Office.js host API and evaluates formulas locally in the add-in. It contains no telemetry and does not send document contents to Cellwise. The add-in files are downloaded from the configured HTTPS host; Office.js is loaded from Microsoft’s official Office.js URL.

## Report a problem

Open an issue: https://github.com/imakkushwaha555/CellWise/issues

Include your Word version, operating system, and a description of the problem. Never attach documents or personal data.

Not affiliated with or endorsed by Microsoft.
