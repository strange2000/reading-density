/*
 * 阅读密度 · content script
 *
 * 原则：只改「文字元素」的字号、行高、外部间距，不碰任何容器的
 * display / position / width / padding —— 这样即使网站在我们后面
 * 又改了自己的布局，也只会是「密度没生效」，不会把页面搞塌。
 *
 * 参数：字号 12–24 连续可调；密度 0–100 连续可调（0=网页原样，100=该字号允许的最紧）。
 */
(function () {
  var KEY = "rc_config";
  var DEFAULT = { enabled: true, font: 18, dens: 50 };

  // 每个字号「最紧」时允许的行高/段距：字越大越敢收
  var PTS = [
    [12, 1.62, 0.64],
    [14, 1.56, 0.56],
    [16, 1.50, 0.50],
    [18, 1.44, 0.42],
    [21, 1.36, 0.32],
    [24, 1.31, 0.27]
  ];
  var LOOSE = { lh: 1.75, gap: 1.00 };

  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }

  function limitFor(f) {
    if (f <= PTS[0][0]) return { lh: PTS[0][1], gap: PTS[0][2] };
    for (var i = 1; i < PTS.length; i++) {
      if (f <= PTS[i][0]) {
        var a = PTS[i - 1], b = PTS[i];
        var k = (f - a[0]) / (b[0] - a[0]);
        return { lh: a[1] + (b[1] - a[1]) * k, gap: a[2] + (b[2] - a[2]) * k };
      }
    }
    var L = PTS[PTS.length - 1];
    return { lh: L[1], gap: L[2] };
  }

  function calc(cfg) {
    var f = clamp(Number(cfg.font) || 18, 12, 24);
    var t;
    if (typeof cfg.dens === "number") t = clamp(cfg.dens, 0, 100) / 100;
    else t = (clamp(Number(cfg.d) || 0, 0, 2)) / 2;   // 兼容旧配置
    var lim = limitFor(f);
    return {
      font: Math.round(f * 10) / 10,
      lh: +(LOOSE.lh + (lim.lh - LOOSE.lh) * t).toFixed(3),
      gap: +(LOOSE.gap + (lim.gap - LOOSE.gap) * t).toFixed(3)
    };
  }

  function buildCSS(c) {
    var g = (c.gap * c.font).toFixed(1);
    var li = (c.gap * c.font * 0.28).toFixed(1);
    var hTop = (c.gap * c.font * 1.25).toFixed(1);
    var hBot = (c.gap * c.font * 0.55).toFixed(1);
    return [
      "html{--rc-font:" + c.font + "px;--rc-lh:" + c.lh + ";--rc-gap:" + g + "px}",
      "p,li,dd,dt,figcaption,blockquote,td,th{",
      "  font-size:var(--rc-font)!important;",
      "  line-height:var(--rc-lh)!important;",
      "}",
      // 兜底：不少站（百度百科这类）用 div 当段落。只挑「不含块级子元素」的
      // div，这样卡片/栅格/导航这些容器不会被误伤。
      "div:not(:has(>div,>p,>ul,>ol,>table,>section,>article,>header,>footer,>nav,>form,>figure,>pre,>img,>h1,>h2,>h3)){",
      "  font-size:var(--rc-font)!important;",
      "  line-height:var(--rc-lh)!important;",
      "}",
      "p{margin:" + g + "px 0!important}",
      "li{margin:" + li + "px 0!important}",
      "h1,h2,h3,h4,h5,h6{line-height:1.32!important}",
      "h2,h3{margin:" + hTop + "px 0 " + hBot + "px!important}",
      "blockquote{margin:" + g + "px 0!important;padding:" + (g * 0.5).toFixed(1) + "px .9em!important}",
      "pre,pre *{font-size:13px!important;line-height:1.5!important}",
      "code{font-size:.95em!important}"
    ].join("\n");
  }

  var styleEl = null;

  function ensureStyle() {
    if (styleEl && styleEl.isConnected) return styleEl;
    var old = document.getElementById("rc-density-style");
    if (old) { styleEl = old; return styleEl; }
    styleEl = document.createElement("style");
    styleEl.id = "rc-density-style";
    (document.head || document.documentElement).appendChild(styleEl);
    return styleEl;
  }

  function apply(cfg) {
    if (!document.documentElement) return;
    var el = ensureStyle();
    // peek = 临时看原样：清空样式但不改任何设置
    if (!cfg || cfg.enabled === false || cfg.peek === true) { el.textContent = ""; return; }
    el.textContent = buildCSS(calc(cfg));
  }

  function loadAndApply() {
    var host = (location.hostname || "").replace(/^www\./, "");
    try {
      chrome.storage.local.get(KEY, function (o) {
        var cfg = Object.assign({}, DEFAULT, (o && o[KEY]) || {});
        if (cfg.sites && cfg.sites[host]) cfg = Object.assign(cfg, cfg.sites[host]);
        apply(cfg);
      });
    } catch (e) {
      apply(DEFAULT);
    }
  }

  try {
    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area === "local" && changes[KEY]) {
        var host = (location.hostname || "").replace(/^www\./, "");
        var cfg = Object.assign({}, DEFAULT, changes[KEY].newValue || {});
        if (cfg.sites && cfg.sites[host]) cfg = Object.assign(cfg, cfg.sites[host]);
        apply(cfg);
      }
    });
  } catch (e) { /* 老内核没有 onChanged，忽略 */ }

  loadAndApply();

  // 有些站会把 <head> 整个替换掉，样式表跟着丢；轻量巡检几秒即可
  var ticks = 0;
  var timer = setInterval(function () {
    ticks++;
    if (!document.getElementById("rc-density-style")) loadAndApply();
    if (ticks >= 8) clearInterval(timer);
  }, 1200);
})();
