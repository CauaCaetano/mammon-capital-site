/* Mammon site languages. The pages are written in English (en-US); locales/<code>.js holds English -> translation
   (the same shape as the app's dictionaries). Every text, button, caption, alt text and tooltip is translated as the
   page loads and whenever the page writes new text, so the whole page changes, not only the menu.
   Media: an element with data-src-pt (data-src-es, ...) gets the localized file; when there is none, a visible note
   says the footage or screen is in English, so nobody thinks they are seeing their language when they are not. */
(function () {
  "use strict";
  var LOCALES = window.MAMMON_LOCALES || [];
  var READY = LOCALES.filter(function (l) { return l.status === "ready"; });
  var KEY = "mammon-site-lang";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var known = READY.map(function (l) { return l.short; });
  var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
  var lang = known.indexOf(stored()) >= 0 ? stored() : known.indexOf(nav) >= 0 ? nav : "en";
  var loc = READY.filter(function (l) { return l.short === lang; })[0] || { code: "en-US", short: "en" };
  window.MAMMON_LANG = lang;
  window.MAMMON_LOCALE = loc.code;
  document.documentElement.lang = loc.code;

  var DICT = lang === "en" ? null : (window.MAMMON_SITE_DICT || {})[loc.code] || null;
  var exact = {}, patterns = [];
  var norm = function (s) { return s.replace(/\s+/g, " ").trim(); };
  if (DICT) {
    Object.keys(DICT).forEach(function (src) {
      if (!/\{\d+\}/.test(src)) { exact[norm(src)] = DICT[src]; return; }
      var names = [];
      var body = src.split(/(\{\d+\})/).map(function (part) {
        if (/^\{\d+\}$/.test(part)) { names.push(part); return "(.*?)"; }
        return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }).join("");
      patterns.push({ re: new RegExp("^" + body + "$"), names: names, dst: DICT[src], len: src.length });
    });
    patterns.sort(function (a, b) { return b.len - a.len; });
  }
  var cache = {};
  function t(text) {
    if (!DICT || text == null) return text;
    var raw = String(text), key = norm(raw);
    if (!key || !/[A-Za-z]/.test(key)) return raw;
    if (key in cache) return cache[key] === null ? raw : cache[key];
    var out = exact[key];
    if (out === undefined) {
      for (var i = 0; i < patterns.length; i++) {
        var m = key.match(patterns[i].re);
        if (!m) continue;
        out = patterns[i].dst;
        patterns[i].names.forEach(function (n, j) { out = out.split(n).join(m[j + 1]); });
        break;
      }
    }
    cache[key] = out === undefined ? null : out;
    return out === undefined ? raw : out;
  }
  window.MAMMON_T = t;

  var ATTRS = ["alt", "title", "aria-label", "placeholder", "data-cap", "data-url", "data-name", "data-desc"];
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, NOSCRIPT: 1 };
  function skipped(el) {
    for (var n = el; n && n !== document.body; n = n.parentElement) {
      if (SKIP[n.tagName] || (n.hasAttribute && n.hasAttribute("data-no-i18n"))) return true;
    }
    return false;
  }
  function textNode(node) {
    var v = node.nodeValue;
    if (!v || !v.trim() || !node.parentElement || skipped(node.parentElement)) return;
    var out = t(v);
    if (norm(out) !== norm(v)) node.nodeValue = v.match(/^\s*/)[0] + out + v.match(/\s*$/)[0];
  }
  function element(el) {
    if (skipped(el)) return;
    ATTRS.forEach(function (a) {
      var v = el.getAttribute && el.getAttribute(a);
      if (v) { var out = t(v); if (out !== v) el.setAttribute(a, out); }
    });
  }
  function walk(root) {
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1 || SKIP[root.tagName]) return;
    element(root);
    var it = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (var n = it.nextNode(); n; n = it.nextNode()) n.nodeType === 3 ? textNode(n) : element(n);
  }

  function media() {
    document.querySelectorAll("[data-src-" + lang + "]").forEach(function (el) {
      el.setAttribute("src", el.getAttribute("data-src-" + lang));
    });
    document.querySelectorAll("[data-poster-" + lang + "]").forEach(function (el) {
      el.setAttribute("poster", el.getAttribute("data-poster-" + lang));
    });
    if (lang === "en") return;
    // app footage recorded only in English: the note shows while such a video is on screen (the page asks again on each switch)
    window.MAMMON_MEDIA_NOTE = function () {
      var on = document.querySelector(".screen video.is-on");
      var en = !!on && !on.hasAttribute("data-src-" + lang);
      document.querySelectorAll("[data-media-note]").forEach(function (n) { n.hidden = !en; });
    };
    window.MAMMON_MEDIA_NOTE();
    document.querySelectorAll(".shot img").forEach(function (img) {
      if (img.hasAttribute("data-src-" + lang)) return;
      var fig = img.closest("figure");
      if (fig && !fig.querySelector(".lang-note")) {
        var s = document.createElement("span");
        s.className = "lang-note";
        s.textContent = t("Screen of the app in English. The app also works in Portuguese.");
        (fig.querySelector("figcaption") || fig).appendChild(s);
      }
    });
  }

  function pickers() {
    document.querySelectorAll("[data-lang-pick] select").forEach(function (sel) {
      sel.innerHTML = "";
      READY.forEach(function (l) {
        var o = document.createElement("option");
        o.value = l.short; o.textContent = l.flag + " " + l.name; o.selected = l.short === lang;
        sel.appendChild(o);
      });
      sel.setAttribute("aria-label", lang === "pt" ? "Idioma" : "Language");
      sel.onchange = function () { save(sel.value); location.reload(); };
    });
  }

  function start() {
    pickers();
    // whole blocks written in each language (the full terms): only the chosen one shows
    document.querySelectorAll("[data-only-lang]").forEach(function (el) { el.hidden = el.getAttribute("data-only-lang") !== lang; });
    if (DICT) {
      walk(document.body);
      var title = document.querySelector("title");
      if (title) title.textContent = t(title.textContent);
      var desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute("content", t(desc.getAttribute("content")));
      new MutationObserver(function (rs) {
        rs.forEach(function (r) {
          if (r.type === "characterData") textNode(r.target);
          else if (r.type === "attributes") element(r.target);
          else r.addedNodes.forEach(walk);
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    media();
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
