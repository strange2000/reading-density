/*
 * 阅读密度 · popup
 *
 * 数据模型（chrome.storage.local 的 rc_config）：
 * {
 *   enabled: bool,          // 总开关
 *   font: 12–24, dens: 0–100,   // 全局默认
 *   peek: bool,             // 临时看原样
 *   sites: { "zhihu.com": { font, dens } }   // 站点独立设置
 * }
 */
(function () {
  var KEY = "rc_config";
  var DEFAULT = { enabled: true, font: 18, dens: 50, peek: false, sites: {} };
  var FONT_MIN = 12, FONT_MAX = 24;

  var PTS = [
    [12, 1.62, 0.64],
    [14, 1.56, 0.56],
    [16, 1.50, 0.50],
    [18, 1.44, 0.42],
    [21, 1.36, 0.32],
    [24, 1.31, 0.27]
  ];
  var LOOSE = { lh: 1.75, gap: 1.00 };

  var state = Object.assign({}, DEFAULT, { sites: {} });
  var site = "";          // 当前域名
  var useSite = false;    // 当前站点是否用独立设置
  var saveTimer = null;
  var confirmTimer = null;

  var $ = function (s) { return document.querySelector(s); };

  function clamp(n, a, b) { return n < a ? a : (n > b ? b : n); }
  function num(v, d) { var n = Number(v); return isNaN(n) ? d : n; }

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

  function calc(font, dens) {
    var f = clamp(num(font, 18), FONT_MIN, FONT_MAX);
    var t = clamp(num(dens, 50), 0, 100) / 100;
    var lim = limitFor(f);
    return {
      font: Math.round(f * 10) / 10,
      lh: +(LOOSE.lh + (lim.lh - LOOSE.lh) * t).toFixed(3),
      gap: +(LOOSE.gap + (lim.gap - LOOSE.gap) * t).toFixed(3)
    };
  }

  // 当前生效的一套数值（站点独立优先）
  function active() {
    if (useSite && site && state.sites[site]) {
      return { font: num(state.sites[site].font, state.font), dens: num(state.sites[site].dens, state.dens) };
    }
    return { font: num(state.font, 18), dens: num(state.dens, 50) };
  }

  function setActive(font, dens) {
    if (useSite && site && state.sites[site]) {
      state.sites[site].font = font;
      state.sites[site].dens = dens;
    } else {
      state.font = font;
      state.dens = dens;
    }
  }

  function paint() {
    var a = active();
    var c = calc(a.font, a.dens);
    var peeking = state.peek === true;

    $("#enabled").checked = state.enabled !== false;
    $("#fontRange").value = c.font;
    $("#densRange").value = Math.round(a.dens);
    $("#fontVal").textContent = c.font + "px";
    $("#densVal").textContent = Math.round(a.dens) + "%";

    $("#peek").classList.toggle("on", peeking);
    $("#peek").textContent = peeking ? "正在显示原样 · 点这里恢复" : "对比原样";

    $("#meta").innerHTML = peeking
      ? "当前是网页原本的排版（设置没变）"
      : "行高 <b>" + c.lh + "</b> · 段距 <b>" + c.gap + "em</b>";

    $("#presets").querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("on", Math.abs(a.dens - (+b.dataset.preset)) < 1);
    });

    // 站点行
    if (site) {
      $("#siteRow").style.display = "";
      $("#siteName").textContent = site;
      $("#siteOn").classList.toggle("on", useSite);
      $("#siteOff").classList.toggle("on", !useSite);
    } else {
      $("#siteRow").style.display = "none";
    }
  }

  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      var o = {};
      o[KEY] = state;
      try { chrome.storage.local.set(o); } catch (e) {}
    }, 120);
  }

  function getSite(cb) {
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        var u = tabs && tabs[0] && (tabs[0].url || "");
        if (u) {
          try { site = new URL(u).hostname.replace(/^www\./, ""); } catch (e) { site = ""; }
        }
        cb();
      });
    } catch (e) { cb(); }
  }

  function load() {
    try {
      chrome.storage.local.get(KEY, function (r) {
        var cfg = Object.assign({}, DEFAULT, (r && r[KEY]) || {});
        cfg.sites = cfg.sites || {};
        if (typeof cfg.dens !== "number") cfg.dens = (typeof cfg.d === "number") ? cfg.d * 50 : 50;
        state = cfg;
        getSite(function () {
          useSite = !!(site && state.sites[site]);
          paint();
        });
      });
    } catch (e) {
      getSite(function () { paint(); });
    }
  }

  $("#fontRange").addEventListener("input", function () {
    var a = active();
    a.font = +this.value;
    setActive(a.font, a.dens);
    paint(); save();
  });

  $("#densRange").addEventListener("input", function () {
    var a = active();
    a.dens = +this.value;
    setActive(a.font, a.dens);
    paint(); save();
  });

  $("#presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var a = active();
    a.dens = +b.dataset.preset;
    setActive(a.font, a.dens);
    paint(); save();
  });

  $("#enabled").addEventListener("change", function () {
    state.enabled = this.checked;
    save();
  });

  $("#peek").addEventListener("click", function () {
    state.peek = state.peek !== true;
    paint(); save();
  });

  // 本站独立 / 跟随全局
  $("#siteOn").addEventListener("click", function () {
    if (!site || useSite) return;
    var a = active();
    state.sites[site] = { font: a.font, dens: a.dens };
    useSite = true;
    paint(); save();
  });

  $("#siteOff").addEventListener("click", function () {
    if (!site || !useSite) return;
    delete state.sites[site];
    useSite = false;
    paint(); save();
  });

  // 恢复默认（两步确认 + 3 秒超时）
  $("#reset").addEventListener("click", function () {
    var btn = this;
    if (btn.dataset.armed === "1") {
      clearTimeout(confirmTimer);
      btn.dataset.armed = "0";
      btn.textContent = "恢复默认设置";
      btn.classList.remove("armed");
      state = Object.assign({}, DEFAULT, { sites: {} });
      useSite = false;
      paint(); save();
      return;
    }
    btn.dataset.armed = "1";
    btn.textContent = "再点一次确认恢复";
    btn.classList.add("armed");
    confirmTimer = setTimeout(function () {
      btn.dataset.armed = "0";
      btn.textContent = "恢复默认设置";
      btn.classList.remove("armed");
    }, 3000);
  });

  load();
})();
