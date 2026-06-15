---
name: wechat-miniapp-crawler
description: Use when the user wants to extract structured data from a WeChat mini program, especially product catalogs, categories, product details, manuals, or tables, by reading PC WeChat mini program cache packages instead of operating the UI. Includes workflows for locating wxapkg caches, unpacking PC encrypted mini program packages, reverse engineering app-service.js endpoints, calling APIs, and exporting verified Excel workbooks.
metadata:
  short-description: Crawl WeChat mini program product data from local cache
---

# WeChat Mini Program Crawler

Use this skill when the user asks to crawl, extract, scrape, or export a WeChat mini program's product/catalog/table data, especially after they have opened the mini program in PC WeChat. Prefer direct cache/API extraction over Computer Use UI automation unless the user explicitly asks for UI operation.

## Core Workflow

1. Locate the latest mini program cache package:
   - Search under `%APPDATA%\Tencent\xwechat\radium\users\*\applet\packages\*\*\__APP__.wxapkg`.
   - Sort by `LastWriteTime`; the mini program the user just opened is usually the newest.
   - The appid is the package folder name, such as `wx12b3...`.

2. Unpack the package:
   - If the package begins with `V1MMWX`, use `scripts/unpack_pc_wxapkg_cli.mjs`.
   - Command shape:
     ```powershell
     node <skill_dir>\scripts\unpack_pc_wxapkg_cli.mjs <appid> <source.wxapkg> <out_dir>
     ```
   - Search the unpacked files, mainly `app-service.js`, `app-config.json`, and `page-frame.html`.

3. Identify the app and data flow:
   - Search for app/company/category/product keywords from the user request.
   - Search interface markers: `https://`, `baseUrl`, `request`, `wx.request`, `uni.request`, `api/`, `category`, `product`, `search`, `list`, `detail`, `params`, `models`.
   - Extract the API wrapper/config module, including base URL, headers, token/signature, request body encoding, and endpoint paths.
   - Read page modules for the target page to understand how the UI groups categories and maps detail fields.

4. Call APIs directly:
   - Reproduce the mini program request format exactly: method, query string, body type, headers, auth/token/signature.
   - Start with category/tree/list APIs; then call product list/detail/search APIs for the target category.
   - Watch for pagination fields such as `totalElements`, `totalPages`, `page`, `pageSize`, `last`, `numberOfElements`; fetch all pages or confirm the API is unpaged.
   - If one category count equals a round number such as 100 or 200, verify it is not a page limit.

5. Normalize product details:
   - Prefer structured fields returned by APIs over OCR or UI text.
   - Many mini programs return `header/content`, `paramNames/params`, or row arrays; preserve the original field labels.
   - Include useful audit columns: parent category, category ID, category path, product ID, model, manual/PDF URL, raw file name, notes, share/download flags when available.
   - Preserve newlines or separators inside values like rejection-band specs; do not flatten away meaningful units.

6. Export a verified workbook:
   - Use the Spreadsheets skill when creating `.xlsx`.
   - Recommended workbook structure:
     - `Category Summary` or the user's preferred localized equivalent
     - `All Products` or the user's preferred localized equivalent
     - one worksheet per category
   - Freeze the header row, add filters, wrap text, and set reasonable column widths.
   - Save under the workspace `outputs` folder.

7. Verify before reporting completion:
   - Read the exported `.xlsx` back.
   - Confirm sheet count, category count, product counts, and one or more known sample products.
   - Compare API `totalElements`/declared totals with row counts when available.
   - Mention any ambiguity, such as whether similarly named categories outside the requested root were included.

## Useful Patterns

PowerShell cache search:

```powershell
Get-ChildItem -Recurse -Filter __APP__.wxapkg "$env:APPDATA\Tencent\xwechat\radium\users" |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 20 FullName,Length,LastWriteTime
```

Focused code search after unpacking:

```powershell
rg -n "https?://|baseUrl|request|wx\.request|uni\.request|api/|category|product|search|list|detail|params" <unpacked_dir>\app-service.js
rg -n "<target keyword>|category|product|model|filter|search|list|detail" <unpacked_dir>\app-service.js
```

## Known Local Examples

- Yiliu Microwave: encrypted PC package, API uses `https://ylwb.cetc13.cn:8000`, form URL encoding, MD5 signature over `path?token=...&sortedParams`.
- IC Valley / Xingu Microelectronics: encrypted PC package, uni-app, API uses `https://psapi.ic-valley-xg.com/api/v1`, header `authorization: ad0papa`, JSON body.

Use these only as patterns; always re-read the current mini program's code because each app may use different auth, signatures, endpoints, and data shapes.
