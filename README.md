# 微信小程序信息抓取 Skill

这是一个给 Codex 使用的本地 skill，用来从 PC 微信已经打开过的小程序缓存中直接提取结构化数据，而不是依赖人工点击界面。

它适合抓取这类信息：

- 产品目录
- 分类树
- 产品表格
- 产品详情字段
- PDF 手册链接
- 适合导出到 Excel 的结构化数据

## 这个 Skill 能做什么

- 自动定位 PC 微信小程序缓存包
- 解密并解包 `V1MMWX` 格式的加密 `.wxapkg`
- 分析 `app-service.js`、`app-config.json` 和页面代码
- 还原小程序调用的接口，包括：
  - 接口域名
  - 请求方法
  - 请求头
  - token / authorization
  - 签名逻辑
  - 分页参数
- 直接调用接口抓取分类和产品数据
- 生成并校验 Excel 工作簿，常见结构为：
  - `分类汇总`
  - `全部产品`
  - 每个分类一个独立 sheet

## 适用场景

当你已经在 PC 微信里打开过某个小程序，并希望让 Codex：

- 抓取某个分类下的所有产品
- 抓取整个产品目录
- 汇总成 Excel
- 避开界面自动化，直接走接口

就可以使用这个 skill。

## 安装方法

先克隆本仓库，然后把 skill 目录复制到 Codex 的本地 skills 目录中。

### Windows PowerShell

```powershell
.\install.ps1
```

或者手动复制：

```powershell
Copy-Item .\wechat-miniapp-crawler "$env:USERPROFILE\.codex\skills\wechat-miniapp-crawler" -Recurse -Force
```

### macOS / Linux

```bash
mkdir -p "$HOME/.codex/skills"
cp -R ./wechat-miniapp-crawler "$HOME/.codex/skills/wechat-miniapp-crawler"
```

如果安装后没有立即显示，重启 Codex 一次即可。

## 使用方式

先在 PC 微信中打开目标小程序，确保它的缓存包已经落到本地。然后对 Codex 说：

```text
Use $wechat-miniapp-crawler to extract all product data from the WeChat mini program I just opened and export it to Excel.
```

中文示例：

```text
用 $wechat-miniapp-crawler 抓取我刚打开的微信小程序里“滤波器”分类的所有产品信息，并导出 Excel。
```

## 仓库包含的脚本

本仓库自带一个通用的 PC 微信小程序解包脚本：

```text
wechat-miniapp-crawler/scripts/unpack_pc_wxapkg_cli.mjs
```

调用方式：

```powershell
node .\wechat-miniapp-crawler\scripts\unpack_pc_wxapkg_cli.mjs <appid> <source.wxapkg> <out_dir>
```

示例：

```powershell
node .\wechat-miniapp-crawler\scripts\unpack_pc_wxapkg_cli.mjs wx1234567890abcdef "C:\path\to\__APP__.wxapkg" ".\work\unpacked"
```

## 工作流程概览

这个 skill 的典型流程是：

1. 找到最近打开的小程序缓存包
2. 解包并提取源码
3. 定位接口配置和页面逻辑
4. 找到目标分类和产品接口
5. 处理分页并抓全数据
6. 展开字段并整理为结构化表格
7. 导出并校验 Excel

## 注意事项

- 这个 skill 适用于用户自己能够访问、并且已经在本机微信里打开过的小程序。
- 不同小程序的接口风格差异很大，可能使用不同的：
  - 授权头
  - token
  - 签名算法
  - 表单编码或 JSON 编码
  - 分页格式
- 因此这个 skill 的核心不是写死某个接口，而是指导 Codex 先分析小程序代码，再重建正确请求。
- 导出 Excel 时，建议结合 Codex 的表格能力一起使用。

## 已验证过的本地模式

这个 skill 的方法已经在以下类型的小程序上验证过：

- 一六微波：表单编码请求，带 MD5 签名
- 芯谷微电子：JSON 请求，带 `authorization` 请求头

这些例子只是模式参考，不代表别的小程序也完全一样。

## License

MIT
