<div align="center">

<img src="docs/banner.svg" alt="reading-density — bigger text, tighter lines, the same screen holds more" width="100%">

<h1>📖 Reading Density</h1>

<p>
<b>🌐 Language / 语言</b><br>
<a href="README.md"><img src="https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-%E5%88%87%E6%8D%A2%E8%AF%AD%E8%A8%80-2f6feb?style=for-the-badge" alt="switch language" height="28"></a>
<a href="README.en.md"><img src="https://img.shields.io/badge/English-current-brightgreen?style=for-the-badge" alt="current" height="28"></a><br>
<sub>Current: English　·　切换到简体中文 →</sub>
</p>

<p>
<a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3da639?style=for-the-badge" alt="MIT"></a>
<a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-0.3.1-ff8f2e?style=for-the-badge" alt="0.3.1"></a>
<a href="#-install-mi-browser"><img src="https://img.shields.io/badge/platform-Mi%20Browser%20%C2%B7%20Extension-2f6feb?style=for-the-badge" alt="platform"></a>
<br>
<a href="#-privacy"><img src="https://img.shields.io/badge/offline-no%20network-8b96a8?style=for-the-badge" alt="offline"></a>
<a href="#"><img src="https://img.shields.io/badge/size-15%20KB-c85cff?style=for-the-badge" alt="size"></a>
<a href="https://github.com/strange2000/reading-density/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/strange2000/reading-density/check.yml?style=for-the-badge&amp;label=check" alt="check"></a>
</p>

<p><b>Strip the blank space that carries no information, so one screen holds more words.</b><br>
It only touches font size, line height and paragraph spacing — never layout, so it cannot break a site.</p>

</div>

> ### 🎯 The problem
> The browser's built-in "Text size" only **scales everything up**: bigger glyphs, bigger leading, and *fewer* words per screen.
> "Page zoom" is even blunter — it scales images and buttons too, and you end up scrolling sideways.
>
> This extension splits **font size** and **spacing** into two independent dials. Enlarge text by 31% and a browser costs you 40% of the content; this costs you 25%.

## 📊 How it differs from the built-in controls

<p align="center">
  <img src="docs/screenshot-before-3x4.jpg" width="45%" alt="Before">
  <img src="docs/screenshot-after-3x4.jpg" width="45%" alt="After">
</p>
<p align="center"><sub>Left: page as-is　·　Right: font 21px + density 100%</sub></p>

Same article, same screen (1080×2400):

| Approach | Lines/screen | Chars/line | Chars/screen | vs. original |
| --- | --- | --- | --- | --- |
| Page as-is (16px / leading 1.75) | 26.9 | ~22 | **~590** | baseline |
| Browser "Text size" at 21px | 20.5 | ~17 | **~350** | **−41%** |
| **This extension, 21px + density 100%** | **26.4** | **~17** | **~450** | **−24%** |

Enlarge the text by the same 31% and the browser costs you four tenths of your screen; this extension costs you a quarter — **half the loss**.

To be honest: with bigger glyphs, one screen can't hold exactly as many characters (each line holds fewer). What this does is **pull the leading down with it and cut the loss in half**. A browser can't, because its leading is derived from the font size.

## 🚀 Install (Mi Browser)

1. Get `reading-density-x.y.z.zip` from [Releases](https://github.com/strange2000/reading-density/releases), or build it yourself
2. Mi Browser → **⋯ menu** (bottom right) → **Extensions**
3. Top-right **⋯** → **Import local extension file** → pick the zip
4. If it says "already exists", delete the old copy in the extension list first
5. **Reload any open tab** — content scripts only inject on page load

> Built for Mi Browser on Android (verified on 20.x). Also loads in desktop Chrome/Edge.

## 🎛️ Usage

Tap the toolbar icon. Two dials:

- **Font size**: 12–24px, in 0.5 steps
- **Density**: 0–100%; `0` is exactly the page as-is, `100` is the tightest leading that font size allows

Three presets — `As-is` / `Compact` / `Tight` — snap the dials to the corresponding values.

**Compare with original**: temporarily reveals the untouched page without changing a single setting. Tap again to restore.

**Per-site memory**: every site is built differently, so settings can be stored per domain.
- `This site` — save the current values as this domain's own profile
- `Follow global` — delete that profile and fall back to the global values

**Reset defaults**: clears everything, including per-site profiles. Two-step confirmation with a 3-second timeout to prevent accidents.

## 🔒 Privacy

- **No network access**: not a single `fetch` or `XMLHttpRequest` in the code
- **No analytics, no accounts, no tracking**
- **No uploads**: settings live only in `chrome.storage.local`, on your device
- **No content reading**: it injects a stylesheet and nothing else
- **`tabs` is used for the hostname only**: to remember a setting per site; it never reads page content, history or other tabs

## 🧩 How it works

Add one stylesheet with `!important`, touching only four properties: `font-size`, `line-height`, `margin`, and (for blockquotes) `padding`.

- Covers `p / li / dd / dt / figcaption / blockquote / td / th`
- Fallback rule `div:not(:has(> block-level child))` for sites that use `div` as paragraphs
- **Never touches** `display / position / width / flex`, so layout stays intact
- `pre` is pinned to 13px so code blocks never overflow horizontally

## ⚠️ Known limits

- Only `http/https`; local `file://` pages are not injected
- Sites whose body text sits inside `div`s that contain block-level children may be missed
- A few sites may see non-body text (labels, buttons) enlarged too — flip the switch off to undo
- `:has()` requires a reasonably recent Chromium (Mi Browser 20.x is fine)

## 🛠️ Build from source

Icons are archived as `ext/icons/*.png.b64` (binaries can't be committed directly) — restore them first, then package:

```sh
sh ext/icons/restore-icons.sh   # restores the 4 icon PNGs
sh build.sh                     # produces reading-density-<version>.zip
```

`build.sh` needs the `zip` command: bundled with macOS / Linux; on Windows use Git Bash, or `winget install GnuWin32.Zip`.

## 📄 License

[MIT](LICENSE) — use it, change it, just keep the copyright notice.
