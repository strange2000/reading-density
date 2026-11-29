/*
 * 阅读密度 · content script
 *
 * 原则：只改「文字元素」的字号、行高、外部间距，不碰任何容器的
 * display / position / width / padding —— 这样即使网站在我们后面
 * 又改了自己的布局，也只会是「密度没生效」，不会把页面搞塌。
 */
(function () {
  var KEY = "rc_config";
  var DEFAULT = { enabled: true, font: 18, d: 1 };

  // 每个字号允许的最紧行高 / 段距：字越大越敢收
  var LIMIT = {
    14: { lh: 1.56, gap: 0.56 },
    16: { lh: 1.50, gap: 0.50 },
    18: { lh: 1.44, gap: 0.42 },
    20: { lh: 1.40, gap: 0.37 },
    21: { lh: 1.36, gap: 0.32 }
  };
  var LOOSE = { lh: 1.75, gap: 1.00 };

  function calc(cfg) {
    var lim = LIMIT[cfg.font] || LIMIT[18];
    var t = (cfg.d || 0) / 2;           // 0 / 0.5 / 1
    return {
      font: cfg.font,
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
    if (!cfg || cfg.enabled === false) { el.textContent = ""; return; }
    el.textContent = buildCSS(calc(cfg));
  }

  function loadAndApply() {
    try {
      chrome.storage.local.get(KEY, function (o) {
        var cfg = Object.assign({}, DEFAULT, (o && o[KEY]) || {});
        apply(cfg);
      });
    } catch (e) {
      apply(DEFAULT);
    }
  }

  try {
    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area === "local" && changes[KEY]) {
        apply(Object.assign({}, DEFAULT, changes[KEY].newValue || {}));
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
