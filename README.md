# WeChat Mini Program Crawler Skill

A Codex skill for extracting structured data from PC WeChat mini program caches without operating the mini program UI.

It is useful for product catalogs, category trees, product tables, product detail fields, manuals, and similar mini program data that is loaded from web APIs.

## What It Does

- Locates PC WeChat mini program cache packages.
- Decrypts and unpacks `V1MMWX` encrypted `.wxapkg` packages.
- Guides Codex to inspect `app-service.js`, `app-config.json`, and page bundles.
- Reconstructs mini program API calls, including headers, body format, tokens, and signatures.
- Crawls category/product data directly from APIs.
- Exports verified Excel workbooks with:
  - `Category Summary`
  - `All Products`
  - one sheet per category

## Install

Clone this repository, then copy the skill folder into your Codex skills directory.

### Windows PowerShell

```powershell
.\install.ps1
```

Or manually:

```powershell
Copy-Item .\wechat-miniapp-crawler "$env:USERPROFILE\.codex\skills\wechat-miniapp-crawler" -Recurse -Force
```

### macOS / Linux

```bash
mkdir -p "$HOME/.codex/skills"
cp -R ./wechat-miniapp-crawler "$HOME/.codex/skills/wechat-miniapp-crawler"
```

Restart Codex after installing if the skill does not appear immediately.

## Usage

Open the target mini program in PC WeChat first so its package is cached locally. Then ask Codex:

```text
Use $wechat-miniapp-crawler to extract all product data from the WeChat mini program I just opened and export it to Excel.
```

Chinese-language task example:

```text
Use $wechat-miniapp-crawler to extract all products from the "filter" category in the WeChat mini program I just opened, and export the result to Excel.
```

## Included Script

The skill includes:

```text
wechat-miniapp-crawler/scripts/unpack_pc_wxapkg_cli.mjs
```

Command:

```powershell
node .\wechat-miniapp-crawler\scripts\unpack_pc_wxapkg_cli.mjs <appid> <source.wxapkg> <out_dir>
```

Example:

```powershell
node .\wechat-miniapp-crawler\scripts\unpack_pc_wxapkg_cli.mjs wx1234567890abcdef "C:\path\to\__APP__.wxapkg" ".\work\unpacked"
```

## Notes

- This is intended for data the user can access through their own installed/opened mini program.
- Different mini programs use different APIs, headers, tokens, signatures, and pagination. The skill guides Codex to inspect each app rather than assuming one fixed API.
- For Excel output, combine this with Codex's spreadsheet capabilities.

## License

MIT
