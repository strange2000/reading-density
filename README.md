<div align="center">

<img src="docs/banner.svg" alt="reading-density — 字放大、行距收紧，同样把字放大 31%，一屏少损失一半内容" width="100%">

<h1>📖 阅读密度 · Reading Density</h1>

<p>
<b>🌐 语言 / Language</b><br>
<a href="README.md"><img src="https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-%E5%BD%93%E5%89%8D-brightgreen?style=for-the-badge" alt="current" height="28"></a>
<a href="README.en.md"><img src="https://img.shields.io/badge/English-%E5%88%87%E6%8D%A2%E8%AF%AD%E8%A8%80-2f6feb?style=for-the-badge" alt="switch language" height="28"></a><br>
<sub>当前：简体中文　·　Switch to English →</sub>
</p>

<p>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3da639?style=for-the-badge" alt="MIT"></a>
<a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.3.1-ff8f2e?style=for-the-badge" alt="0.3.1"></a>
<a href="#-安装小米浏览器"><img src="https://img.shields.io/badge/platform-%E5%B0%8F%E7%B1%B3%E6%B5%8F%E8%A7%88%E5%99%A8%20%C2%B7%20%E6%89%A9%E5%B1%95-2f6feb?style=for-the-badge" alt="platform"></a>
<br>
<a href="#-隐私"><img src="https://img.shields.io/badge/%E4%B8%8D%E8%81%94%E7%BD%91-%E7%BA%AF%E6%9C%AC%E5%9C%B0-8b96a8?style=for-the-badge" alt="offline"></a>
<a href="#"><img src="https://img.shields.io/badge/size-15%20KB-c85cff?style=for-the-badge" alt="size"></a>
<a href="https://github.com/strange2000/reading-density/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/strange2000/reading-density/check.yml?style=for-the-badge&amp;label=check" alt="check"></a>
</p>

<p><b>把网页里没有信息量的空白收掉，让同一个屏幕装下更多字。</b><br>
只改文字元素的字号、行高与段距 —— 不动任何布局，所以它不会把网站搞塌。</p>

</div>

> ### 🎯 它解决的问题
> 浏览器自带的「文字大小」只能**整体放大**：字号变大，行距跟着按比例变大，一屏能看的字反而更少。
> 「网页缩放」更粗，连图片和按钮一起放大，经常要横向拖动。
>
> 这个扩展把**字号**和**间距**拆成两个独立的旋钮。同样把字放大 31%，浏览器要少看四成内容，这里只少两成半。

## 📊 跟浏览器自带功能的区别

<p align="center">
  <img src="docs/screenshot-before-3x4.jpg" width="45%" alt="开启前">
  <img src="docs/screenshot-after-3x4.jpg" width="45%" alt="开启后">
</p>
<p align="center"><sub>左：网页原样　·　右：字号 21px + 密度 100%</sub></p>

同一篇文章、同一块屏幕（1080×2400）：

| 方案 | 行数/屏 | 每行字数 | 一屏字数 | 相对原样 |
| --- | --- | --- | --- | --- |
| 网页原样（16px / 行高 1.75） | 26.9 | ~22 | **~590** | 基准 |
| 浏览器「文字大小」放大到 21px | 20.5 | ~17 | **~350** | **少 41%** |
| **本扩展 21px + 密度 100%** | **26.4** | **~17** | **~450** | **少 24%** |

把字放大同样的 31%，浏览器要牺牲四成内容，这个扩展只牺牲两成半——**损失挽回了一半**。

说句实话：字变大了，一屏不可能一个字不少（每行装得下的字必然变少）。能做的只是**把行高一起压下来，把损失砍掉一半**。浏览器做不到这件事，因为它的行高是跟着字号算的。

## 🚀 安装（小米浏览器）

1. 从 [Releases](https://github.com/strange2000/reading-density/releases) 或本地打包得到 `阅读密度-x.y.z.zip`
2. 打开小米浏览器 → 右下角 **⋯ 菜单** → **扩展程序**
3. 右上角 **⋯** → **导入本地扩展文件** → 选中那个 zip
4. 如果提示「已存在」，先在扩展列表里删掉旧版再导入
5. 装完请**刷新已打开的网页**，扩展才会注入

> 需要 Android 版小米浏览器（扩展功能在 20.x 上实测通过）；桌面版 Chrome/Edge 同样可以加载。

## 🎛️ 怎么用

点地址栏旁的扩展图标，面板里只有两个旋钮：

- **字号**：12–24px，0.5 步进
- **密度**：0–100%，`0` = 完全等于网页原样，`100` = 这个字号允许的最紧

三个快捷预设：`原样` / `紧凑` / `极简`，点了旋钮会自动跳过去。

**对比原样**：一键临时切回网页本来的排版，设置一点不动，再点恢复。适合「我想确认一下这站原来长什么样」。

**站点记忆**：每个网站的结构千差万别，所以支持按域名单独存一份设置。
- `本站独立` —— 把当前值存成这个域名的专属配置，以后打开自动套用
- `跟随全局` —— 删掉这条，回到全局默认

**恢复默认设置**：清空所有设置（含站点配置），两步确认 + 3 秒超时，防止误触。

## 🔒 隐私

- **不联网**：代码里没有任何 `fetch` / `XMLHttpRequest`，不请求任何第三方服务
- **不收集**：没有统计、没有埋点、没有账号
- **不上传**：所有设置只存在 `chrome.storage.local`，即你本机
- **不需要额外网站权限**：只做样式注入，不读取页面内容
- **`tabs` 权限只读域名**：仅用于识别当前是哪个网站、好按站点存设置；不读页面内容、不读浏览历史、不遍历其他标签页

## 🧩 原理

一句话：**给文字元素加一段带 `!important` 的样式表**，只碰四个属性——`font-size`、`line-height`、`margin`、`padding`（仅引用块）。

- 覆盖 `p / li / dd / dt / figcaption / blockquote / td / th`
- 兜底 `div:not(:has(> 块级子元素))`，照顾百度百科这类用 div 当段落的站点
- **绝不触碰** `display / position / width / flex`，所以不会破坏布局
- 代码块（`pre`）字号固定 13px，避免横向溢出

## ⚠️ 已知限制

- 只对 `http/https` 生效，`file://` 本地页面不注入
- 用 div 且含块级子元素拼正文的站点，可能覆盖不到
- 极少数站点的非正文文字（如标签、按钮）可能被一起放大，关掉开关即可恢复
- `:has()` 需要较新的 Chromium 内核（小米浏览器 20.x 已支持）

## 🛠️ 从源码构建

图标在仓库里以 `ext/icons/*.png.b64` 存档（二进制无法直接提交），先还原、再打包：

```sh
sh ext/icons/restore-icons.sh   # 还原 4 个图标 PNG
sh build.sh                     # 产出 阅读密度-<version>.zip
```

`build.sh` 需要 `zip` 命令：macOS / Linux 自带；Windows 用 Git Bash，或 `winget install GnuWin32.Zip`。

## 📄 许可

[MIT](LICENSE) —— 随便用、随便改，保留版权声明即可。
