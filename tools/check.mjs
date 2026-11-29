#!/usr/bin/env node
// reading-density 仓库自检。零依赖，只读，不联网，不改文件。
//
// 用法： node tools/check.mjs [--verbose]
// 退出码：0 = 全部通过；1 = 有检查失败。
//
// 为什么需要它：这个仓库的目录叫 ext/ 而脚本里曾经写 extension/，
// 版本号同时存在于 manifest.json、CHANGELOG 和「参赛状态」三处，
// 图标是「*.b64 还原出来的，不入库」的特殊资产。
// 这几种漂移都不会报错，只会让人克隆下来照着 README 做时失败。

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const VERBOSE = process.argv.includes('--verbose');

let failed = 0;
const ok = (label, detail = '') => console.log(`✅ ${label}${detail ? ` —— ${detail}` : ''}`);
const bad = (label, detail = '') => { failed++; console.log(`❌ ${label}${detail ? ` —— ${detail}` : ''}`); };
const note = (msg) => { if (VERBOSE) console.log(`   · ${msg}`); };

const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const exists = (p) => existsSync(join(ROOT, p));

// ---------------------------------------------------------------- 1. manifest
const manifestPath = 'ext/manifest.json';
if (!exists(manifestPath)) {
  bad('ext/manifest.json 存在');
  console.log('\n❌ 无法继续');
  process.exit(1);
}
let manifest;
try {
  manifest = JSON.parse(read(manifestPath));
  ok('manifest.json 可解析');
} catch (e) {
  bad('manifest.json 可解析', e.message);
  process.exit(1);
}

if (manifest.manifest_version === 3) ok('manifest_version', '3');
else bad('manifest_version', `是 ${manifest.manifest_version}，小米浏览器要求 3`);

// ---------------------------------------------------------------- 2. 版本号三处一致
const ver = manifest.version;
const changelog = read('CHANGELOG.md');
const latestInChangelog = changelog.match(/^##\s+(\d+\.\d+\.\d+)/m)?.[1];
const submitted = changelog.match(/提交版本[：:]\s*\*{0,2}(\d+\.\d+\.\d+)/)?.[1];

if (latestInChangelog === ver) ok('版本号：manifest ↔ CHANGELOG', ver);
else bad('版本号：manifest ↔ CHANGELOG', `manifest 是 ${ver}，CHANGELOG 最新是 ${latestInChangelog ?? '（没找到）'}`);

if (submitted === undefined) note('CHANGELOG 里没有「提交版本」行，跳过');
else if (submitted === ver) ok('版本号：manifest ↔ 参赛提交版本', ver);
else bad('版本号：manifest ↔ 参赛提交版本', `manifest 是 ${ver}，参赛提交的是 ${submitted}（提交后不可修改，改版本号需在 CHANGELOG 说明）`);

// ---------------------------------------------------------------- 3. manifest 引用到的文件都得在
const refs = new Set();
for (const cs of manifest.content_scripts ?? []) {
  for (const f of [...(cs.js ?? []), ...(cs.css ?? [])]) refs.add(f);
}
if (manifest.action?.default_popup) refs.add(manifest.action.default_popup);
// 图标单独在下一节按「还原链路」检查（它们不入库，干净 clone 上本来就不在）

const missing = [...refs].filter((f) => !exists(join('ext', f)));
if (missing.length === 0) ok('manifest 引用的文件齐全', `${refs.size} 个（图标另查）`);
else bad('manifest 引用的文件齐全', `缺 ${missing.join('、')}`);

// ---------------------------------------------------------------- 4. 图标还原链路完整
// 图标本体不入库（.gitignore 排除），只入 *.b64 源文件，由 restore-icons.sh 还原。
// 所以「PNG 不在」在干净 clone 上是正常的：只要 .b64 在，就算这条链路成立；
// 只有在 .b64 也缺的时候才是真问题。
const iconFiles = Object.values(manifest.icons ?? {});
const pngMissing = iconFiles.filter((f) => !exists(join('ext', f)));
const b64Missing = iconFiles.filter((f) => !exists(join('ext', f + '.b64')));
if (!exists('ext/icons/restore-icons.sh')) bad('ext/icons/restore-icons.sh 存在');
else if (b64Missing.length) bad('图标 .b64 源文件齐全', `缺 ${b64Missing.join('、')} 的 .b64（没有源文件就还原不出来）`);
else if (pngMissing.length) ok('图标还原链路', `4 个 .b64 都在；PNG 待还原（干净 clone 上正常）`);
else ok('图标还原链路', `restore-icons.sh + ${iconFiles.length} 个 .b64，PNG 已还原`);
note(`b64 目录实际文件：${readdirSync(join(ROOT, 'ext/icons')).join(', ')}`);

// ---------------------------------------------------------------- 5. 脚本里的目录名不能说谎
// 曾经的 bug：build.sh 写 EXT=extension，而目录是 ext/。
for (const f of ['build.sh', 'ext/icons/restore-icons.sh']) {
  if (!exists(f)) { bad(`${f} 存在`); continue; }
  const body = read(f).replace(/^#[^\n]*$/gm, ''); // 去掉注释行，只看真正会执行的代码
  const legacy = [...body.matchAll(/\bextension\//g)];
  if (legacy.length === 0) ok(`${f} 没有引用不存在的 extension/`, '');
  else bad(`${f} 引用不存在的 extension/`, `${legacy.length} 处；仓库里的目录叫 ext/`);
}
const extDecl = read('build.sh').match(/^\s*EXT=(\S+)/m)?.[1];
if (extDecl === 'ext') ok('build.sh 的 EXT', 'ext');
else bad('build.sh 的 EXT', `是 ${extDecl ?? '（没找到）'}，应为 ext`);

// ---------------------------------------------------------------- 6. .gitignore 的路径要指向真目录
// 只校验带 / 的规则（它们是仓库内的真实路径）；*.zip、.DS_Store、Thumbs.db
// 这类本来就不存在的产物/系统垃圾，不参与存在性检查。
for (const line of read('.gitignore').split('\n')) {
  const p = line.trim();
  if (!p || p.startsWith('#')) continue;
  if (!p.includes('/')) continue;                // 通配/系统垃圾规则跳过
  if (/[*?[\]]/.test(p)) continue;               // 通配规则不校验
  if (exists(p)) note(`.gitignore 的 ${p} 存在`);
  else bad('.gitignore 指向的路径不存在', p);
}
// 反向：忽略规则必须真的匹配到「还原出来的 PNG」这一层
if (/^ext\/icons\/\*\.png$/m.test(read('.gitignore'))) ok('.gitignore 忽略还原出的 PNG', 'ext/icons/*.png');
else bad('.gitignore 忽略还原出的 PNG', '缺少 ext/icons/*.png 这条，还原出的图标会变成未跟踪文件');

// ---------------------------------------------------------------- 7. 双语互链
for (const [self, other] of [['README.md', 'README.en.md'], ['README.en.md', 'README.md']]) {
  if (!exists(other)) { bad(`双语：${other} 存在`); continue; }
  const body = read(self);
  if (body.includes(`(${other})`) || body.includes(`href="${other}"`)) ok(`双语：${self} → ${other}`);
  else bad(`双语：${self} → ${other}`, '切换链接缺失');
}

// ---------------------------------------------------------------- 8. 必需文件
for (const f of ['build.sh', 'LICENSE', 'CHANGELOG.md', 'docs/social-preview.png',
                 'ext/content.js', 'ext/popup.html', 'ext/popup.js']) {
  if (exists(f)) note(`存在 ${f}`);
  else bad(`必需文件 ${f}`);
}
ok('必需文件检查完毕');

// ---------------------------------------------------------------- 汇总
console.log(failed === 0 ? '\n✅ 全部通过' : `\n❌ ${failed} 项失败`);
process.exit(failed === 0 ? 0 : 1);
