/*
 * 阅读密度 · popup
 * 只负责读写 chrome.storage.local 里的 rc_config，
 * 页面上的效果由 content.js 监听 storage 变化自行套用。
 */
(function () {
  var KEY = "rc_config";
  var DEFAULT = { enabled: true, font: 18, d: 1 };
  var LIMIT = {
    14: { lh: 1.56, gap: 0.56 },
    16: { lh: 1.50, gap: 0.50 },
    18: { lh: 1.44, gap: 0.42 },
    21: { lh: 1.36, gap: 0.32 }
  };
  var LOOSE = { lh: 1.75, gap: 1.00 };

  var state = Object.assign({}, DEFAULT);
  var $ = function (s) { return document.querySelector(s); };

  function calc() {
    var lim = LIMIT[state.font] || LIMIT[18];
    var t = state.d / 2;
    return {
      lh: +(LOOSE.lh + (lim.lh - LOOSE.lh) * t).toFixed(2),
      gap: +(LOOSE.gap + (lim.gap - LOOSE.gap) * t).toFixed(2)
    };
  }

  function paint() {
    $("#enabled").checked = state.enabled !== false;
    $("#segFont").querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.font == String(state.font);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $("#segDensity").querySelectorAll("button").forEach(function (b) {
      var on = b.dataset.d == String(state.d);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var c = calc();
    $("#meta").innerHTML =
      "<b>" + state.font + "px</b> · 行高 <b>" + c.lh + "</b> · 段距 <b>" + c.gap + "em</b>";
  }

  function save() {
    var o = {};
    o[KEY] = state;
    try { chrome.storage.local.set(o); } catch (e) {}
  }

  function load() {
    try {
      chrome.storage.local.get(KEY, function (r) {
        state = Object.assign({}, DEFAULT, (r && r[KEY]) || {});
        paint();
      });
    } catch (e) { paint(); }
  }

  $("#enabled").addEventListener("change", function () {
    state.enabled = this.checked;
    save();
  });

  $("#segFont").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    state.font = +b.dataset.font;
    if (state.font <= 14 && state.d === 2) state.d = 1;
    paint(); save();
  });

  $("#segDensity").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    state.d = +b.dataset.d;
    paint(); save();
  });

  load();
})();
