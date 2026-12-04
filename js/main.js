/* Pathan Tayar Dhamma E-Library: page behaviour (no libraries). */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // Strip diacritics so "patthana" finds "Paṭṭhāna".
  function plain(s) {
    return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  }
  function byId(id) {
    for (var i = 0; i < ARTICLES.length; i++) if (ARTICLES[i].id === id) return ARTICLES[i];
    return null;
  }
  var T = I18N.t;
  function typeName(k) { return T("type." + k); }
  function typeOne(k) { return T("type." + k + ".one"); }
  function groupName(g) { return T("group." + g); }
  function url(a) { return "article.html?id=" + encodeURIComponent(a.id); }
  function libUrl(t, g) { return "library.html?t=" + t + (g ? "&g=" + g : ""); }
  function groupOf(a) { return TYPES[a.type].groups[a.group]; }
  function firstLetter(a) { return plain(a.title).charAt(0).toUpperCase(); }
  function byTitle(a, b) { return plain(a.title).localeCompare(plain(b.title)); }
  function summary(text, max) {
    if (text.length <= max) return text;
    var cut = text.slice(0, max);
    return cut.slice(0, cut.lastIndexOf(" ")) + "…";
  }
  function card(a, max, showType) {
    if (a.type === "question") return qaCard(a, showType);
    var tr = I18N.art(a);
    var tag = showType ? '<div class="tag">' + esc(typeOne(a.type)) + "</div>" : "";
    return '<article class="card ruled">' + tag + '<h3><a href="' + url(a) + '">' + esc(tr.title) + "</a></h3>" +
      '<div class="meta">' + esc(tr.english) + "</div><p>" + esc(summary(tr.body[0], max || 200)) + "</p></article>";
  }
  /* Questions look different from other library items: the question itself, with the short
     answer under it, and the whole block opens the question's own page. */
  function qaShort(a) { var tr = I18N.art(a); return tr.excerpt || summary(tr.body[0] || "", 180); }
  function qaCard(a, showType) {
    var tr = I18N.art(a);
    return '<a class="card qa-card" href="' + url(a) + '">' + (showType ? '<span class="tag">' + esc(typeOne(a.type)) + "</span>" : "") +
      '<span class="qa-card-q"><span class="qa-mark">' + icon("question") + "</span><h3>" + esc(tr.title) + "</h3></span>" +
      "<p>" + esc(qaShort(a)) + "</p></a>";
  }
  /* Forum layout for questions: a thread list with a sections sidebar, and each question as a thread. */
  function qaDate(d) {
    if (!d) return "";
    var loc = { en: "en-GB", hi: "en-IN" }[I18N.lang.code] || I18N.lang.code;
    try { return new Date(d.slice(0, 10) + "T12:00:00").toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" }); }
    catch (e) { return d.slice(0, 10); }
  }
  function qaBy(a, cls) {
    var au = getAuthor(a.author);
    return au ? '<span class="' + cls + '">' + avatar(au, "forum-ava") + '<span class="forum-by-name">' + esc(au.name) + "</span></span>" : "<span></span>";
  }
  function threadRow(a) {
    var tr = I18N.art(a);
    return '<li class="thread"><span class="thread-ico">' + icon("question") + "</span>" +
      '<div class="thread-main"><a class="thread-title" href="' + url(a) + '">' + esc(tr.title) + "</a>" +
      '<p class="thread-preview">' + esc(qaShort(a)) + "</p></div>" +
      '<a class="thread-sec" href="' + libUrl("question", a.group) + '">' + esc(groupName(a.group)) + "</a>" +
      qaBy(a, "thread-by") + '<span class="thread-date">' + esc(qaDate(a.date)) + "</span></li>";
  }
  function threadTable(items) {
    return '<div class="threads-wrap"><div class="thread-headrow" aria-hidden="true"><span>' + esc(T("type.question.one")) + "</span><span>" +
      esc(T("qa.section")) + "</span><span>" + esc(T("qa.answeredby")) + "</span><span>" + esc(T("qa.date")) + "</span></div>" +
      '<ul class="threads">' + items.map(threadRow).join("") + "</ul></div>";
  }
  // Sections column. On the Q&A page the entries are buttons (filters); on a question page they are links.
  function forumSections(current, asLinks) {
    var keys = [""].concat(Object.keys(TYPES.question.groups));
    return '<div class="forum-box"><h2>' + esc(T("qa.sections")) + '</h2><ul class="forum-secs">' + keys.map(function (g) {
      var label = g ? groupName(g) : T("qa.all"), on = g === current;
      return "<li>" + (asLinks ? '<a href="' + libUrl("question", g) + '"' + (on ? ' aria-current="page"' : "") + ">" :
        '<button type="button" data-qsec="' + g + '"' + (on ? ' aria-current="true"' : "") + ">") +
        esc(label) + (asLinks ? "</a>" : "</button>") + "</li>";
    }).join("") + "</ul></div>";
  }
  function qaOrder(x, y) {
    var g = Object.keys(TYPES.question.groups);
    return g.indexOf(x.group) - g.indexOf(y.group) || (x.order || 999) - (y.order || 999) || byTitle(x, y);
  }
  function searchText(a) {
    var tr = I18N.art(a);
    var parts = [a.title, a.english, tr.title, tr.english, a.excerpt, tr.excerpt].concat(a.body, tr.body);
    return plain(parts.join(" "));
  }

  // Search score: 0 means no match. Every word typed must be found somewhere; words found in the
  // title (or its start) count far more than words found only in the text, so the item you are
  // looking for comes first even after a few letters. Small typos in title words are forgiven.
  function words(s) { return plain(s).split(/[^a-z0-9\u0080-\uffff]+/).filter(Boolean); }
  function oneTypo(a, b) {
    if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false;
    var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  }
  function searchScore(a, q) {
    var tr = I18N.art(a);
    return scoreFields([tr.title, a.title], [tr.english, a.english], searchText(a), q);
  }
  function scoreFields(titles, subs, text, q) {
    var full = plain(q.trim()), score = 0;
    titles.forEach(function (t) {
      var p = plain(t || "");
      if (!p) return;
      if (p === full) score = Math.max(score, 1000);
      else if (p.indexOf(full) === 0) score = Math.max(score, 800);
      else if (p.indexOf(full) > 0) score = Math.max(score, 500);
    });
    var titleWords = words(titles.join(" ")), subWords = words(subs.join(" "));
    var tokens = words(q);
    for (var k = 0; k < tokens.length; k++) {
      var w = tokens[k], best = 0;
      titleWords.forEach(function (t) {
        if (t === w) best = Math.max(best, 120);
        else if (t.indexOf(w) === 0) best = Math.max(best, 90);
        else if (t.indexOf(w) > 0) best = Math.max(best, 40);
        else if (oneTypo(w, t.slice(0, w.length + 1)) || oneTypo(w, t)) best = Math.max(best, 30);
      });
      subWords.forEach(function (t) {
        if (t.indexOf(w) === 0) best = Math.max(best, 60);
        else if (t.indexOf(w) > 0) best = Math.max(best, 25);
      });
      // Found only in the text: the more often it comes up, the more the item is about it.
      if (!best && text.indexOf(w) !== -1) best = 5 + Math.min(text.split(w).length - 1, 10) * 2;
      // One or two letters only match the start of a word in the title or subtitle.
      if (!best || (w.length < 3 && best < 60)) return 0;
      score += best;
    }
    return score;
  }

  /* ---------- language: fixed text on the page ---------- */
  document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = T(el.getAttribute("data-i18n")); });
  document.querySelectorAll("[data-i18n-html]").forEach(function (el) { el.innerHTML = T(el.getAttribute("data-i18n-html")); });
  document.querySelectorAll("[data-i18n-ph]").forEach(function (el) { el.placeholder = T(el.getAttribute("data-i18n-ph")); });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", T(el.getAttribute("data-i18n-aria"))); });
  if (I18N.lang.dir) {
    document.querySelectorAll("main, .site-footer").forEach(function (el) { el.setAttribute("dir", "rtl"); });
  }

  /* ---------- Site Options: language, text size ---------- */
  var cur = document.getElementById("lang-current");
  if (cur) cur.textContent = I18N.lang.name;
  var SVG = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
  var IC = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    text: '<path d="M4 18 9 6l5 12M5.8 14h6.4M15 18l3-7 3 7M15.9 16h4.2"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="m15 6-6 6 6 6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    theme: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor" stroke="none"/>'
  };
  var rtl = !!I18N.lang.dir;
  var nameIn = function (loc, c) { try { return new Intl.DisplayNames([loc], { type: "language" }).of(c); } catch (e) { return ""; } };
  var uiLoc = I18N.lang.code === "hi" ? "hi-Latn" : I18N.lang.code;
  var sizeName = { s: T("ts.small"), m: T("ts.default"), l: T("ts.large") };
  var themeName = { light: T("theme.light"), dark: T("theme.dark") };
  function themeRow(t) {
    var on = t === I18N.theme();
    return '<li><button type="button" data-theme="' + t + '"' + (on ? ' class="active" aria-current="true"' : "") + '><span class="os-sample ot-' + t + '">Aa</span><span class="opt-label">' +
      esc(themeName[t]) + "</span>" + (on ? '<span class="ol-check">' + SVG(IC.check) + "</span>" : "") + "</button></li>";
  }
  var opts = document.createElement("div");
  opts.className = "opt-modal";
  opts.hidden = true;
  function tab(go, ic, label, value) {
    return '<button type="button" class="opt-tab" data-go="' + go + '"><span class="opt-ico">' + SVG(ic) + '</span><span class="opt-tab-text"><span class="opt-label">' +
      esc(label) + '</span><span class="opt-value">' + esc(value) + "</span></span></button>";
  }
  opts.innerHTML = '<div class="opt-box" role="dialog" aria-modal="true" aria-labelledby="opt-title"' + (rtl ? ' dir="rtl"' : "") + ">" +
    '<aside class="opt-side"><h2 id="opt-title">' + esc(T("opt.title")) + "</h2>" +
      tab("language", IC.globe, T("opt.language"), I18N.lang.name) + tab("textsize", IC.text, T("opt.textsize"), sizeName[I18N.size()]) +
      tab("theme", IC.theme, T("opt.theme"), themeName[I18N.theme()]) +
    "</aside>" +
    '<div class="opt-main"><button type="button" class="opt-close" aria-label="' + esc(T("lang.close")) + '">' + SVG(IC.close) + "</button>" +
      '<section class="opt-view" data-view="language"><h3>' + esc(T("opt.language")) + "</h3>" +
        '<div class="opt-search">' + SVG(IC.search) + '<input type="search" placeholder="' + esc(T("lang.search")) + '" aria-label="' + esc(T("lang.search")) + '" autocomplete="off"></div>' +
        '<ul class="opt-langs">' + LANGS.map(function (l) {
          var local = nameIn(uiLoc, l.code), en = nameIn("en", l.code);
          var key = [l.name, local, en, l.code].join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
          var on = l.code === I18N.lang.code;
          return '<li data-key="' + esc(key) + '"><button type="button" data-lang="' + l.code + '"' + (on ? ' class="active" aria-current="true"' : "") + ">" +
            '<span class="ol-native" lang="' + l.code + '"' + (l.dir ? ' dir="rtl"' : "") + ">" + esc(l.name) + "</span>" +
            '<span class="ol-local">' + esc(local && local.toLowerCase() !== l.name.toLowerCase() ? local : " ") + "</span>" +
            (on ? '<span class="ol-check">' + SVG(IC.check) + "</span>" : "") + "</button></li>";
        }).join("") + '</ul><p class="opt-empty" hidden>' + esc(T("lang.none")) + "</p></section>" +
      '<section class="opt-view" data-view="textsize"><h3>' + esc(T("opt.textsize")) + '</h3><ul class="opt-sizes">' +
        ["s", "m", "l"].map(function (z) {
          var on = z === I18N.size();
          return '<li><button type="button" data-size="' + z + '"' + (on ? ' class="active" aria-current="true"' : "") + '><span class="os-sample os-' + z + '">Aa</span><span class="opt-label">' +
            esc(sizeName[z]) + "</span>" + (on ? '<span class="ol-check">' + SVG(IC.check) + "</span>" : "") + "</button></li>";
        }).join("") + "</ul></section>" +
      '<section class="opt-view" data-view="theme"><h3>' + esc(T("opt.theme")) + '</h3><ul class="opt-sizes opt-themes">' +
        ["light", "dark"].map(themeRow).join("") + "</ul></section>" +
    "</div></div>";
  document.body.appendChild(opts);
  var langSearch = opts.querySelector(".opt-search input");
  function show(view) {
    opts.querySelectorAll(".opt-view").forEach(function (v) { v.classList.toggle("on", v.dataset.view === view); });
    opts.querySelectorAll(".opt-tab").forEach(function (t) { var on = t.dataset.go === view; t.classList.toggle("on", on); t.setAttribute("aria-pressed", on ? "true" : "false"); });
    if (view === "language") { langSearch.value = ""; filterLangs(""); setTimeout(function () { langSearch.focus(); }, 60); }
    else { var f = opts.querySelector('.opt-view[data-view="' + view + '"] .active'); if (f) setTimeout(function () { f.focus(); }, 60); }
  }
  function openOpts(view) { opts.hidden = false; requestAnimationFrame(function () { opts.classList.add("open"); }); show(view || "language"); document.documentElement.classList.add("opt-lock"); }
  function closeOpts() { opts.classList.remove("open"); document.documentElement.classList.remove("opt-lock"); setTimeout(function () { opts.hidden = true; }, 220); }
  function filterLangs(q) {
    q = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
    var n = 0;
    opts.querySelectorAll(".opt-langs li").forEach(function (li) { var m = !q || li.dataset.key.indexOf(q) >= 0; li.hidden = !m; if (m) n++; });
    opts.querySelector(".opt-empty").hidden = n > 0;
  }
  langSearch.addEventListener("input", function () { filterLangs(langSearch.value); });
  langSearch.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { var b = opts.querySelector(".opt-langs li:not([hidden]) button"); if (b) b.click(); }
  });
  document.querySelectorAll(".lang-link").forEach(function (b) { b.addEventListener("click", function () { openOpts("language"); }); });
  opts.addEventListener("click", function (e) {
    var g = e.target.closest("button[data-go]"); if (g) { show(g.dataset.go); return; }
    var l = e.target.closest("button[data-lang]"); if (l) { if (l.dataset.lang === I18N.lang.code) closeOpts(); else I18N.set(l.dataset.lang); return; }
    var z = e.target.closest("button[data-size]"); if (z) { if (z.dataset.size === I18N.size()) closeOpts(); else I18N.setSize(z.dataset.size); return; }
    // The theme changes at once, without reloading the page.
    var th = e.target.closest("button[data-theme]");
    if (th) {
      if (th.dataset.theme === I18N.theme()) { closeOpts(); return; }
      I18N.setTheme(th.dataset.theme);
      opts.querySelector(".opt-themes").innerHTML = ["light", "dark"].map(themeRow).join("");
      opts.querySelector('.opt-tab[data-go="theme"] .opt-value').textContent = themeName[I18N.theme()];
      opts.querySelector(".opt-themes .active").focus();
      return;
    }
    if (e.target === opts || e.target.closest(".opt-close")) closeOpts();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !opts.hidden) closeOpts(); });


  /* ---------- navigation: dropdown panels ---------- */
  var onPage = I18N.route() === "page";
  var here = onPage ? null : I18N.pageId();
  var herePage = onPage ? I18N.pageId() : null;
  // One row of a dropdown: a small picture (photo or icon), the title and a short line under it.
  function megaItem(href, title, sub, current, ic, img) {
    var pic = img ? '<span class="mi-pic" style="background-image:url(\'' + esc(img) + '\')"></span>' :
      '<span class="mi-pic mi-pic-ico">' + icon(ic || "article") + "</span>";
    return '<li><a class="mega-item" href="' + href + '"' + (current ? ' aria-current="page"' : "") + ">" + pic +
      '<span class="mi-text"><span class="mi-title">' + esc(title) + "</span>" +
      (sub ? '<span class="mi-sub">' + esc(sub) + "</span>" : "") + "</span></a></li>";
  }
  function moreLink(href, label) {
    return '<a class="mega-more" href="' + href + '">' + esc(label) + "</a>";
  }
  var menuItems = {
    library: function () {
      // Smart Search first: one box that searches everything.
      var rows = megaItem("search.html", T("ss.menu"), T("ss.menu.text"), I18N.route() === "search", "search");
      Object.keys(TYPES).filter(function (k) { return TYPES[k].menu !== false; }).forEach(function (k) {
        rows += megaItem(libUrl(k), typeName(k), T("type." + k + ".blurb"), false, TYPES[k].icon);
      });
      return { rows: rows };
    },
    teachings: function () {
      var rows = "", more = "";
      MENUS.teachings.forEach(function (m) {
        if (m.href) { more = moreLink(m.href, T(m.label)); return; }
        var a = ARTICLES.find(function (x) { return x.id === m.id; });
        if (!a) return;
        var tr = I18N.art(a);
        rows += megaItem("article.html?id=" + encodeURIComponent(a.id), T(m.label), tr.english, here === a.id, m.icon, a.image);
      });
      return { rows: rows, more: more };
    },
    charity: function () {
      return { rows: MENUS.charity.map(function (m) {
        var pg = getPage(m.page);
        return pg ? megaItem("page.html?id=" + encodeURIComponent(pg.id), pg.title, pg.subtitle, herePage === pg.id, pg.icon, pg.image) : "";
      }).join("") };
    }
  };
  document.querySelectorAll(".main-nav li.mega").forEach(function (li) {
    var key = li.dataset.menu, panel = li.querySelector(".mega-panel"), m = menuItems[key]();
    if (I18N.lang.dir) panel.setAttribute("dir", "rtl");
    panel.innerHTML = '<ul class="mega-list">' + m.rows + "</ul>" + (m.more || "");
    if (panel.querySelector('[aria-current="page"]')) li.classList.add("current");
  });

  // "Q&A" in the top bar is marked while the questions are shown or a question is open.
  function markQa(on) {
    document.querySelectorAll('.main-nav a.nav-qa').forEach(function (a) {
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  if (I18N.route() === "article") { var hereArt = byId(I18N.pageId()); markQa(!!hereArt && hereArt.type === "question"); }
  // "Charity" in the top bar is a plain link to the Gift of Dhamma page.
  if (herePage === "gift-of-dhamma") document.querySelectorAll(".main-nav a.nav-charity").forEach(function (a) { a.setAttribute("aria-current", "page"); });

  /* ---------- navigation behaviour ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  function closeMenus(except) {
    document.querySelectorAll(".main-nav li.mega.open").forEach(function (o) {
      if (o === except) return;
      o.classList.remove("open");
      o.querySelector("button.drop").setAttribute("aria-expanded", "false");
    });
    if (!except && nav) nav.classList.remove("has-open");
  }
  document.querySelectorAll(".main-nav li.mega > button.drop").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = btn.parentElement, open = !li.classList.contains("open");
      closeMenus(li);
      li.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("has-open", open);
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".mega-panel")) closeMenus(); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    var o = document.querySelector(".main-nav li.mega.open");
    if (o) { closeMenus(); o.querySelector("button.drop").focus(); }
  });

  /* ---------- footer: one column per article type ---------- */
  var footLib = document.getElementById("footer-library");
  var footAnchor = document.getElementById("footer-types-anchor");
  if (footLib && footAnchor) {
    Object.keys(TYPES).forEach(function (k) {
      var t = TYPES[k];
      // Questions are not part of the library; their column is headed Q&A.
      if (k !== "question") footLib.insertAdjacentHTML("beforeend", '<li><a href="' + libUrl(k) + '">' + esc(typeName(k)) + "</a></li>");
      if (k === "book" || k === "article") return; // shown together, without sections
      var col = document.createElement("div");
      col.className = "ft-col";
      col.innerHTML = "<h3>" + esc(k === "question" ? T("nav.qa") : typeName(k)) + "</h3><ul>" + Object.keys(t.groups).map(function (g) {
        return '<li><a href="' + libUrl(k, g) + '">' + esc(groupName(g)) + "</a></li>";
      }).join("") + "</ul>";
      footAnchor.parentNode.insertBefore(col, footAnchor);
    });
    footAnchor.parentNode.removeChild(footAnchor);
  }
  var footMenus = document.getElementById("footer-menus-anchor");
  if (footMenus) {
    ["teachings", "charity"].forEach(function (key) {
      var col = document.createElement("div");
      col.className = "ft-col";
      col.innerHTML = "<h3>" + esc(T("nav." + key)) + "</h3><ul>" + MENUS[key].map(function (m) {
        if (m.page) { var pg = getPage(m.page); return pg ? '<li><a href="page.html?id=' + encodeURIComponent(pg.id) + '">' + esc(pg.title) + "</a></li>" : ""; }
        if (typeof m === "object") return '<li><a href="' + (m.href || "article.html?id=" + encodeURIComponent(m.id)) + '">' + esc(T(m.label)) + "</a></li>";
        var a = ARTICLES.find(function (x) { return x.id === m; });
        return a ? '<li><a href="article.html?id=' + encodeURIComponent(m) + '">' + esc(I18N.art(a).title) + "</a></li>" : "";
      }).join("") + "</ul>";
      footMenus.parentNode.insertBefore(col, footMenus);
    });
    footMenus.parentNode.removeChild(footMenus);
  }
  /* Every page is at least one window tall (below the header), so the footer always starts below
     the bottom of the window on short pages instead of moving up and down from page to page.
     Measured in script because the site is zoomed to 80% on computer screens, which browsers
     treat differently in CSS. Longer pages grow past this as normal. */
  var mainEl = document.querySelector("main"), headEl = document.querySelector(".site-header");
  function fitMain() {
    if (!mainEl || !headEl) return;
    var hh = headEl.getBoundingClientRect().height, z = headEl.offsetHeight ? hh / headEl.offsetHeight : 1;
    mainEl.style.minHeight = Math.ceil(Math.max(0, window.innerHeight - hh) / (z || 1)) + "px";
  }
  fitMain();
  window.addEventListener("resize", fitMain);
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var t = el.dataset.count;
    el.textContent = t === "all" ? ARTICLES.length : ARTICLES.filter(function (a) { return a.type === t; }).length;
  });

  /* ---------- home page: one rectangle per article ---------- */
  var homeGrid = document.getElementById("home-articles");
  if (homeGrid) {
    homeGrid.innerHTML = ARTICLES.slice().sort(byTitle).map(function (a) {
      return '<a href="' + url(a) + '">' + esc(a.title) + "</a>";
    }).join("");
  }

  /* ---------- home page: Featured section shows the blog articles marked featured: 1, 2, 3 ---------- */
  var featGrid = document.getElementById("home-featured");
  if (featGrid) {
    featGrid.innerHTML = ARTICLES.filter(function (a) { return a.type === "article" && a.featured; })
      .sort(function (x, y) { return x.featured - y.featured; }).slice(0, 3).map(function (a) {
        var tr = I18N.art(a);
        // Without a photo the card shows the article icon on a plain tile.
        var img = a.image ? '<div class="feature-img" style="background-image:url(\'' + esc(a.image) + '\')' + (a.imagePos ? ";background-position:" + esc(a.imagePos) : "") + '"></div>' :
          '<div class="feature-img feature-img-plain">' + icon(TYPES.article.icon) + "</div>";
        return '<a class="feature" href="' + url(a) + '">' + img + "<h3>" + esc(tr.title) + "</h3><p>" +
          esc(tr.excerpt || tr.english || summary(tr.body[0], 140)) + "</p></a>";
      }).join("");
  }

  /* ---------- home page: latest books (books with a file, newest date first) ---------- */
  var shelf = document.getElementById("home-books");
  if (shelf) {
    var books = ARTICLES.filter(function (a) { return a.type === "book" && a.file; })
      .sort(function (x, y) { return (y.date || "").localeCompare(x.date || ""); }).slice(0, 4);
    if (!books.length) shelf.parentNode.hidden = true;
    shelf.innerHTML = books.map(function (a) {
      var tr = I18N.art(a);
      var cover = a.cover ? '<img class="shelf-cover" src="' + esc(a.cover) + '" alt="" loading="lazy">' :
        '<span class="shelf-cover shelf-cover-plain"><span>' + esc(tr.title) + "</span></span>";
      return '<a class="shelf-book" href="' + url(a) + '">' + cover +
        '<span class="shelf-title">' + esc(tr.title) + "</span>" +
        (tr.english ? '<span class="shelf-sub">' + esc(tr.english) + "</span>" : "") + "</a>";
    }).join("");
  }

  /* ---------- home page: hero shows the spotlight article ---------- */
  var hero = document.getElementById("home-hero");
  if (hero) {
    var f = ARTICLES.filter(function (a) { return a.type === "article" && a.spotlight; })[0];
    if (f) {
      var ft = I18N.art(f);
      hero.innerHTML = '<div class="hero-media" style="background-image:url(\'' + esc(f.image || "") + '\')' + (f.imagePos ? ";background-position:" + esc(f.imagePos) : "") + '">' + credit(f) + "</div>" +
        '<div class="hero-caption"><p class="hero-kicker">' + esc(T("home.kicker")) + '</p><h1><a class="hero-title" href="' + url(f) + '">' + esc(ft.title) + "</a></h1>" +
        "<p>" + esc(ft.excerpt || ft.body[0]) + "</p>" +
        '<a class="btn btn-primary" href="' + url(f) + '">' + esc(T("home.read")) + "</a></div>";
    }
  }

  /* ---------- library page ---------- */
  var list = document.getElementById("library-list");
  if (list) {
    var input = document.getElementById("library-search");
    var countEl = document.getElementById("library-count");
    var lettersEl = document.getElementById("library-letters");
    var typeRow = document.getElementById("type-filters");
    var groupRow = document.getElementById("group-filters");
    var params = new URLSearchParams(location.search);
    // g is a list of selected groups; an empty list means every group.
    // Sections work like checkboxes. state.g lists the ticked sections; an empty list means
    // all of them are ticked, so "every section" has only one form (and no ?g= in the address).
    var state = { q: params.get("q") || "", t: params.get("t") || "", g: (params.get("g") || "").split(",").filter(Boolean) };
    // There is no "Everything" view: each type has its own layout. Without a type (for example a search
    // from the top bar) the type of the best match is opened; with nothing to go on, Articles.
    if (!TYPES[state.t]) {
      var best = null, bestScore = 0;
      if (state.q.trim()) ARTICLES.forEach(function (a) { var sc = searchScore(a, state.q); if (sc > bestScore) { bestScore = sc; best = a; } });
      state.t = best ? best.type : "article";
    }
    // Books are shown all together as covers, without section filters.
    // Books and blog articles are shown all together, without section filters.
    function allGroups() { return state.t === "book" || state.t === "article" || state.t === "question" ? [] : Object.keys(TYPES[state.t].groups); }
    function setGroups(list) {
      var all = allGroups();
      list = all.filter(function (g) { return list.indexOf(g) >= 0; });
      state.g = list.length && list.length < all.length ? list : [];
    }
    function ticked(g) { return !state.g.length || state.g.indexOf(g) >= 0; }
    setGroups(state.g);
    input.value = state.q;

    var TICK = '<svg class="chip-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
    function chip(kind, key, label, active) {
      var check = kind === "group";
      return '<button type="button" class="chip' + (check ? " chip-check" : "") + (active ? " active" : "") + '" data-' + kind + '="' + key + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        (check ? TICK : "") + esc(label) + "</button>";
    }
    function drawFilters() {
      // Questions are not part of the library: they have their own page (Q&A in the top bar).
      typeRow.innerHTML = Object.keys(TYPES).filter(function (k) { return k !== "question"; }).map(function (k) { return chip("type", k, typeName(k), state.t === k); }).join("");
      var groups = allGroups();
      // A type with a single section has nothing to choose between.
      if (groups.length < 2) { groupRow.innerHTML = ""; groupRow.hidden = true; return; }
      groupRow.hidden = false;
      groupRow.innerHTML = groups.map(function (k) { return chip("group", k, groupName(k), ticked(k)); }).join("");
    }

    // Header photo and icon follow the chosen type; the new photo fades in over the old one.
    var hero = document.querySelector(".lib-hero"), heroIco = document.getElementById("lib-hero-ico");
    var libSection = document.querySelector(".lib-section");
    var forumHead = document.createElement("header");
    forumHead.className = "forum-head";
    forumHead.innerHTML = '<span class="forum-head-ico">' + icon("question") + "</span><div><h1>" + esc(T("qa.title")) + "</h1><p>" + esc(T("qa.intro")) + "</p></div>";
    hero.parentNode.insertBefore(forumHead, hero);
    function drawHero() {
      if (!hero) return;
      // The questions get their own heading and introduction.
      // Questions use the forum layout: its own heading instead of the photo header and filters.
      var qa = state.t === "question";
      libSection.classList.toggle("qa-mode", qa);
      input.placeholder = qa ? T("qa.search") : T("lib.placeholder");
      markQa(qa);
      if (qa) return;
      // Photo credit for a type photo that needs one (CC BY / CC BY-SA).
      var t = state.t !== "all" && TYPES[state.t], cr = hero.querySelector(".hero-credit");
      if (cr) cr.remove();
      if (t && t.imageCredit) hero.insertAdjacentHTML("beforeend", credit({ imageCredit: t.imageCredit, imageSource: t.imageSource }));
      var first = !drawHero.done;
      drawHero.done = true;
      var src = (state.t !== "all" && TYPES[state.t].image) || (typeof LIB_IMAGE !== "undefined" && LIB_IMAGE);
      var imgs = hero.querySelectorAll(".lib-hero-img"), top = imgs[imgs.length - 1];
      if (heroIco) heroIco.innerHTML = icon(state.t === "all" ? "search" : TYPES[state.t].icon);
      if (!src || top.getAttribute("src") === src) return;
      if (first) { top.src = src; return; }
      var next = document.createElement("img");
      next.className = "lib-hero-img fading";
      next.alt = "";
      next.onload = next.onerror = function () {
        requestAnimationFrame(function () { next.classList.remove("fading"); });
        setTimeout(function () {
          hero.querySelectorAll(".lib-hero-img").forEach(function (i) { if (i !== next && i.compareDocumentPosition(next) & 4) i.remove(); });
        }, 500);
      };
      next.src = src;
      top.after(next);
    }

    function render() {
      drawHero();
      var q = state.q.trim(), scores = {};
      var items = ARTICLES.filter(function (a) {
        if (state.t !== "all" && a.type !== state.t) return false;
        if (!ticked(a.group)) return false;
        if (!q) return true;
        return (scores[a.id] = searchScore(a, q)) > 0;
      });
      // Blog articles: newest first, shown as photo cards without the A to Z bar.
      var blog = state.t === "article", shelf = state.t === "book", qa = state.t === "question";
      // While searching, the best matches come first and the A to Z grouping is not used.
      items.sort(q ? function (x, y) { return scores[y.id] - scores[x.id] || byTitle(x, y); } :
        blog ? function (x, y) { return (y.date || "").localeCompare(x.date || "") || byTitle(x, y); } : qa ? qaOrder : byTitle);

      countEl.textContent = items.length === 1 ? T("lib.one") : T("lib.many", { n: items.length });
      drawFilters();

      var groups = {};
      items.forEach(function (a) { (groups[firstLetter(a)] = groups[firstLetter(a)] || []).push(a); });
      lettersEl.hidden = blog || shelf || qa || !!q;
      lettersEl.innerHTML = blog || shelf || qa || q ? "" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(function (L) {
        return groups[L] ? '<a href="#letter-' + L + '">' + L + "</a>" : "<span>" + L + "</span>";
      }).join("");

      if (!items.length && qa) {
        list.innerHTML = '<div class="forum"><aside class="forum-side">' + forumSections(state.g.length === 1 ? state.g[0] : "") + "</aside>" +
          '<div class="forum-main"><p class="empty">' + esc(T("lib.empty")) + "</p></div></div>";
        return;
      }
      if (!items.length) {
        list.innerHTML = '<p class="empty">' + esc(T("lib.empty")) + "</p>";
        return;
      }
      if (blog) {
        list.innerHTML = '<div class="feature-grid blog-grid">' + items.map(function (a) {
          var tr = I18N.art(a);
          var img = a.image ? '<div class="feature-img" style="background-image:url(\'' + esc(a.image) + '\')' + (a.imagePos ? ";background-position:" + esc(a.imagePos) : "") + '"></div>' :
            '<div class="feature-img feature-img-plain">' + icon(TYPES.article.icon) + "</div>";
          return '<a class="feature" href="' + url(a) + '">' + img + "<h3>" + esc(tr.title) + "</h3></a>";
        }).join("") + "</div>";
        return;
      }
      // Questions: one list per section (or one ranked list while searching).
      if (qa) {
        list.innerHTML = '<div class="forum"><aside class="forum-side">' + forumSections(state.g.length === 1 ? state.g[0] : "") + "</aside>" +
          '<div class="forum-main">' + threadTable(items) + "</div></div>";
        return;
      }
      if (shelf) {
        list.innerHTML = '<div class="book-shelf lib-shelf">' + items.map(function (a) {
          var tr = I18N.art(a);
          var cover = a.cover ? '<img class="shelf-cover" src="' + esc(a.cover) + '" alt="" loading="lazy">' :
            '<span class="shelf-cover shelf-cover-plain"><span>' + esc(tr.title) + "</span></span>";
          return '<a class="shelf-book" href="' + url(a) + '">' + cover + '<span class="shelf-title">' + esc(tr.title) + "</span>" +
            (tr.english ? '<span class="shelf-sub">' + esc(tr.english) + "</span>" : "") + "</a>";
        }).join("") + "</div>";
        return;
      }
      if (q) {
        list.innerHTML = '<div class="grid-3 search-results">' + items.map(function (a) { return card(a, 220); }).join("") + "</div>";
        return;
      }
      list.innerHTML = Object.keys(groups).sort().map(function (L) {
        return '<h2 class="letter-head" id="letter-' + L + '">' + L + '</h2><div class="grid-3">' +
          groups[L].map(function (a) { return card(a, 220, state.t === "all"); }).join("") + "</div>";
      }).join("");
    }

    function syncUrl() {
      var p = new URLSearchParams();
      if (state.q) p.set("q", state.q);
      p.set("t", state.t);
      if (state.g.length) p.set("g", state.g.join(","));
      var s = p.toString();
      history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
    }

    input.addEventListener("input", function () { state.q = input.value; render(); syncUrl(); });
    document.addEventListener("click", function (e) {
      var sec = e.target.closest("button[data-qsec]");
      if (sec) { state.g = sec.dataset.qsec ? [sec.dataset.qsec] : []; render(); syncUrl(); return; }
      var b = e.target.closest(".chip");
      if (!b) return;
      if (b.dataset.type) { state.t = b.dataset.type; state.g = []; }
      else if (b.dataset.group) {
        // Untick or tick one section. Unticking the last one ticks them all again.
        var g = b.dataset.group;
        var on = allGroups().filter(ticked);
        setGroups(ticked(g) ? on.filter(function (x) { return x !== g; }) : on.concat(g));
      }
      render(); syncUrl();
    });
    render();
  }

  /* ---------- smart search page (search.html): one box, results from everything ---------- */
  var ssInput = document.getElementById("ss-input");
  if (ssInput) {
    var ssList = document.getElementById("ss-results"), ssNone = document.getElementById("ss-none"), ssWrap = document.getElementById("smart-search");
    // Words people often type in their Sanskrit or English form, searched as the Pāli the library uses.
    var SAME = { karma: "kamma", dharma: "dhamma", nirvana: "nibbana", sutra: "sutta", sutras: "suttas", monk: "bhikkhu", monks: "bhikkhu",
      nun: "bhikkhuni", nuns: "bhikkhuni", meditation: "bhavana", reincarnation: "rebirth", gods: "deva" };
    // Also look for the plain stem of a word: "giving" finds "give", "precepts" finds "precept".
    function stem(w) { return w.length > 5 ? w.replace(/(ings|ing|ed|es|s)$/, "") : w.length > 4 ? w.replace(/s$/, "") : w; }
    function alt(q) { return words(q).map(function (w) { return stem(SAME[w] || w); }).join(" "); }
    var esc2 = esc;
    // Everything that can be found: library items, questions, charity pages and authors.
    function docs() {
      var list = ARTICLES.map(function (a) {
        var tr = I18N.art(a), kind = a.type === "media" ? groupName(a.group) : typeOne(a.type);
        var thumb = a.type === "book" && a.cover ? { img: a.cover, cover: true } : a.image && a.type !== "media" ? { img: a.image } : { ic: TYPES[a.type].icon };
        return { href: url(a), title: tr.title, sub: tr.english || "", kind: kind, thumb: thumb,
          paras: (tr.excerpt ? [tr.excerpt] : []).concat(tr.body), score: function (q) { return searchScore(a, q); } };
      });
      Object.keys((typeof PAGES !== "undefined" && PAGES.en) || {}).forEach(function (id) {
        var pg = getPage(id), body = MD.parse(pg.md).body;
        list.push({ href: "page.html?id=" + encodeURIComponent(id), title: pg.title, sub: pg.subtitle, kind: T("ss.page"),
          thumb: pg.image ? { img: pg.image } : { ic: pg.icon || "article" }, paras: body,
          score: function (q) { return scoreFields([pg.title], [pg.subtitle], plain([pg.title, pg.subtitle].concat(body).join(" ")), q); } });
      });
      Object.keys((typeof AUTHORS !== "undefined" && AUTHORS.en) || {}).forEach(function (id) {
        var au = getAuthor(id), body = MD.parse(au.md).body;
        list.push({ href: authorUrl(id), title: au.name, sub: au.role, kind: T("ss.author"), thumb: au.image ? { img: au.image } : { ic: "author" }, paras: body,
          score: function (q) { return scoreFields([au.name], [au.role], plain([au.name, au.role].concat(body).join(" ")), q); } });
      });
      return list;
    }
    var DOCS = docs();

    // A short passage around the first word found, with the words found marked.
    function snippet(d, q) {
      var toks = words(q).concat(words(alt(q))).filter(function (w) { return w.length > 1; });
      var para = "", at = -1;
      for (var i = 0; i < d.paras.length && at < 0; i++) {
        var pp = plain(d.paras[i]);
        for (var k = 0; k < toks.length; k++) { var j = pp.indexOf(toks[k]); if (j >= 0) { para = d.paras[i]; at = j; break; } }
      }
      if (at < 0) { para = d.paras[0] || ""; at = 0; }
      var start = Math.max(0, at - 70), end = Math.min(para.length, start + 220);
      if (start > 0) start = para.indexOf(" ", start) + 1 || start;
      var text = para.slice(start, end);
      if (end < para.length) text = text.slice(0, text.lastIndexOf(" ")) + "…";
      if (start > 0) text = "…" + text;
      return mark(text, toks);
    }
    // Mark the words found, ignoring diacritics (so "patthana" marks "Paṭṭhāna").
    function mark(text, toks) {
      var flat = "", map = [];
      for (var i = 0; i < text.length; i++) { var c = plain(text[i]); for (var k = 0; k < c.length; k++) { flat += c[k]; map.push(i); } }
      var hit = new Array(text.length + 1).join("0").split("");
      toks.forEach(function (w) {
        var from = 0, j;
        while ((j = flat.indexOf(w, from)) >= 0) { for (var k = j; k < j + w.length; k++) hit[map[k]] = "1"; from = j + w.length; }
      });
      var out = "", on = false;
      for (var i2 = 0; i2 < text.length; i2++) {
        var h = hit[i2] === "1";
        if (h && !on) { out += "<mark>"; on = true; } else if (!h && on) { out += "</mark>"; on = false; }
        out += esc2(text[i2]);
      }
      return out + (on ? "</mark>" : "");
    }
    function thumbHtml(t) {
      if (t.img) return '<span class="ss-thumb' + (t.cover ? " ss-thumb-cover" : "") + '"><img src="' + esc(t.img) + '" alt="" loading="lazy"></span>';
      return '<span class="ss-thumb ss-thumb-ico">' + icon(t.ic) + "</span>";
    }
    var active = -1;
    function ssRender() {
      var q = ssInput.value.trim(), q2 = alt(q);
      active = -1;
      if (!q) { ssList.innerHTML = ""; ssNone.hidden = true; ssWrap.classList.remove("has-q"); ssInput.setAttribute("aria-expanded", "false"); return; }
      ssWrap.classList.add("has-q");
      var found = DOCS.map(function (d) { return { d: d, s: Math.max(d.score(q), q2 !== plain(q) ? d.score(q2) : 0) }; })
        .filter(function (x) { return x.s > 0; }).sort(function (x, y) { return y.s - x.s; }).slice(0, 25);
      ssNone.hidden = found.length > 0;
      ssInput.setAttribute("aria-expanded", found.length ? "true" : "false");
      ssList.innerHTML = found.map(function (x, i) {
        var d = x.d;
        return '<li role="option" id="ss-opt-' + i + '"><a class="ss-opt" href="' + d.href + '">' + thumbHtml(d.thumb) +
          '<span class="ss-txt"><span class="ss-kind">' + esc(d.kind) + '</span><span class="ss-name">' + mark(d.title, words(q).concat(words(q2))) + "</span>" +
          (d.sub ? '<span class="ss-sub">' + esc(d.sub) + "</span>" : "") +
          '<span class="ss-snip">' + snippet(d, q) + "</span></span></a></li>";
      }).join("");
    }
    function setActive(i) {
      var opts = ssList.querySelectorAll(".ss-opt");
      if (!opts.length) return;
      active = (i + opts.length) % opts.length;
      opts.forEach(function (o, k) { o.classList.toggle("active", k === active); });
      ssInput.setAttribute("aria-activedescendant", "ss-opt-" + active);
      opts[active].scrollIntoView({ block: "nearest" });
    }
    ssInput.addEventListener("input", function () {
      ssRender();
      var p = new URLSearchParams(location.search);
      if (ssInput.value.trim()) p.set("q", ssInput.value); else p.delete("q");
      var qs = p.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
    });
    ssInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") {
        var opts = ssList.querySelectorAll(".ss-opt");
        if (opts.length) { e.preventDefault(); opts[active >= 0 ? active : 0].click(); }
      }
    });
    ssInput.value = new URLSearchParams(location.search).get("q") || "";
    ssRender();
    if (!ssInput.value) ssInput.focus();
  }

  /* ---------- custom page (from the pages folder) ---------- */
  var cpage = document.getElementById("custom-page");
  if (cpage) {
    var pg = getPage(I18N.pageId());
    if (!pg) {
      cpage.innerHTML = "<h1>" + esc(T("art.notfound")) + "</h1><p>" + esc(T("art.notfound.text")) + "</p>";
    } else {
      document.title = pg.title + " | Pathan Tayar";
      if (pg.layout === "give") { givePage(pg); return; }
      cpage.classList.add("cpage");
      cpage.innerHTML = (pg.image ?
          '<header class="cpage-hero"><img src="' + esc(pg.image) + '" alt=""><div class="cpage-hero-text">' +
          (pg.icon ? '<span class="cpage-ico">' + icon(pg.icon) + "</span>" : "") + "<h1>" + esc(pg.title) + "</h1>" +
          (pg.subtitle ? '<p class="page-sub">' + esc(pg.subtitle) + "</p>" : "") + "</div></header>" :
          "<h1>" + esc(pg.title) + "</h1>" + (pg.subtitle ? '<p class="page-sub">' + esc(pg.subtitle) + "</p>" : "")) +
        '<div class="page-body">' + MD.html(pg.md) + "</div>";
    }
  }

  /* ---------- the Gift of Dhamma page ("layout: give") ----------
     The markdown keeps its usual blocks; they are arranged here: the title and the opening quote
     beside a photo, then the ways to give as tabs (one per form, so only one form shows at a time),
     and beside them where the gifts go (the ```cards block). */
  function givePage(pg) {
    var md = pg.md.replace(/\r\n?/g, "\n");
    var parts = md.split(/^## +/m), intro = parts.shift().trim(), uses = null, ways = [];
    parts.forEach(function (sec) {
      var nl = sec.indexOf("\n"), head = sec.slice(0, nl).trim(), body = sec.slice(nl + 1);
      // Pieces of the section: plain text, ```cards and ```form blocks, in order.
      var bits = [], re = /^```(cards|form)[^\n]*\n[\s\S]*?\n```[ \t]*$/gm, m, last = 0;
      while ((m = re.exec(body))) { bits.push({ kind: "text", md: body.slice(last, m.index) }); bits.push({ kind: m[1], md: m[0] }); last = re.lastIndex; }
      bits.push({ kind: "text", md: body.slice(last) });
      var hasCards = bits.some(function (b) { return b.kind === "cards"; });
      bits.forEach(function (b, i) {
        if (b.kind === "cards") uses = { head: head, text: (bits[i - 1] || {}).md || "", cards: b.md };
        if (b.kind !== "form") return;
        var meta = {};
        b.md.split("\n").forEach(function (l) { var k = l.indexOf(":"); if (k > 0) meta[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
        var before = !hasCards && bits[i - 1] && bits[i - 1].kind === "text" ? bits[i - 1].md : "";
        var after = bits[i + 1] && bits[i + 1].kind === "text" && !bits[i + 2] ? bits[i + 1].md : "";
        var sub = (meta.subject || "").toLowerCase();
        ways.push({ label: meta.title || head, md: [before, b.md.replace(/^title:.*\n/m, ""), after].join("\n\n"),
          ic: /book/.test(sub) && !/ebook/.test(sub) ? "book" : /ebook/.test(sub) ? "mail" : "heart" });
      });
    });
    // The opening line is the Dhammapada verse; its reference in brackets becomes the citation.
    var cite = "", quote = MD.plain(intro), cm = /\s*\(([^)]+)\)\s*([.\u06d4])?\s*$/.exec(quote);
    if (cm) { cite = cm[1]; quote = quote.slice(0, cm.index) + (cm[2] || "."); }
    cpage.classList.add("give");
    cpage.innerHTML = '<header class="give-top"><div class="give-intro">' +
        "<h1>" + esc(pg.title) + "</h1>" +
        (quote ? '<blockquote class="give-quote"><p>' + esc(quote) + "</p>" + (cite ? "<cite>" + esc(cite) + "</cite>" : "") + "</blockquote>" : "") +
        "</div>" + (pg.image ? '<figure class="give-photo"><img src="' + esc(pg.image) + '" alt="">' +
          (pg.imageCredit ? "<figcaption>" + (/^https:\/\//.test(pg.imageSource) ? '<a href="' + esc(pg.imageSource) + '" target="_blank" rel="noopener">' + esc(pg.imageCredit) + "</a>" : esc(pg.imageCredit)) + "</figcaption>" : "") +
          "</figure>" : "") + "</header>" +
      '<div class="give-main"><section class="give-ways"><h2>' + esc(T("give.ways")) + '</h2><div class="give-tabs" role="tablist">' +
        ways.map(function (w, i) {
          return '<button type="button" role="tab" id="give-tab-' + i + '" aria-controls="give-panel-' + i + '" aria-selected="' + (i ? "false" : "true") + '"' + (i ? ' tabindex="-1"' : "") + ">" +
            icon(w.ic) + "<span>" + esc(w.label) + "</span></button>";
        }).join("") + "</div>" +
        ways.map(function (w, i) {
          return '<div class="give-panel" role="tabpanel" id="give-panel-' + i + '" aria-labelledby="give-tab-' + i + '"' + (i ? " hidden" : "") + ">" + MD.html(w.md) + "</div>";
        }).join("") + "</section>" +
      (uses ? '<aside class="give-uses"><h2>' + esc(uses.head) + "</h2>" + MD.html(uses.text) + MD.html(uses.cards) + "</aside>" : "") + "</div>";
    var tabs = cpage.querySelectorAll('[role="tab"]');
    function pick(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute("aria-selected", on ? "true" : "false");
        if (on) t.removeAttribute("tabindex"); else t.setAttribute("tabindex", "-1");
        cpage.querySelector("#give-panel-" + k).hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(i); });
      t.addEventListener("keydown", function (e) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); if (I18N.lang.dir && (e.key === "ArrowRight" || e.key === "ArrowLeft")) d = -d; pick((i + d + tabs.length) % tabs.length, true); }
      });
    });
  }

  /* ---------- forms written in markdown: sent by email ---------- */
  var MAIL_TO = "lyan.lha23@gmail.com";
  document.querySelectorAll("form.md-form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = f.querySelector(".md-form-status"), btn = f.querySelector("button[type=submit]");
      if (!f.checkValidity()) { f.reportValidity(); return; }
      if (f.elements._honey && f.elements._honey.value) return;
      var data = {}, lines = [];
      Array.prototype.forEach.call(f.elements, function (el) {
        if (!el.name || el.name === "_honey") return;
        data[el.name] = el.value.trim();
        lines.push(el.name + ": " + el.value.trim());
      });
      var subject = f.dataset.subject + " (" + (location.pathname.split("/").filter(Boolean).join("/") || "home") + ")";
      if (location.protocol === "file:") {
        location.href = "mailto:" + MAIL_TO + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
        status.textContent = T("form.mail");
        return;
      }
      data._subject = subject; data._template = "table"; data._captcha = "false";
      btn.disabled = true; status.className = "md-form-status"; status.textContent = T("form.sending");
      fetch("https://formsubmit.co/ajax/" + MAIL_TO, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (j) {
        if (String(j.success) !== "true") throw new Error(j.message || "failed");
        f.reset(); status.classList.add("ok"); status.textContent = T("form.sent");
      }).catch(function () {
        status.classList.add("err"); status.textContent = T("form.error");
      }).then(function () { btn.disabled = false; });
    });
  });

  /* ---------- author: byline on blog articles, and the profile page ---------- */
  function avatar(au, cls) {
    return '<span class="' + cls + '">' + (au.image ? '<img src="' + esc(au.image) + '" alt="">' : icon("author")) + "</span>";
  }
  // Photo credit shown on the header photo (needed for CC BY / CC BY-SA photos).
  function credit(a) {
    if (!a.imageCredit) return "";
    return /^https:\/\//.test(a.imageSource) ?
      '<a class="hero-credit" href="' + esc(a.imageSource) + '" target="_blank" rel="noopener">' + esc(a.imageCredit) + "</a>" :
      '<span class="hero-credit">' + esc(a.imageCredit) + "</span>";
  }
  function byline(a) {
    var au = a.type === "article" && getAuthor(a.author);
    if (!au) return "";
    return '<p class="byline">' + avatar(au, "byline-ico") +
      '<a class="byline-name" href="' + authorUrl(au.id) + '">' + esc(au.name) + "</a></p>";
  }
  var prof = document.getElementById("author-page");
  if (prof) {
    var au = getAuthor(I18N.pageId());
    if (!au) {
      prof.innerHTML = "<h1>" + esc(T("author.notfound")) + "</h1>";
    } else {
      document.title = au.name + " | Pathan Tayar";
      var written = ARTICLES.filter(function (x) { return x.type === "article" && x.author === au.id; }).sort(byTitle);
      prof.innerHTML = '<header class="profile">' + avatar(au, "profile-ico") + '<div class="profile-text">' +
          '<p class="profile-kicker">' + esc(T("author.kicker")) + "</p><h1>" + esc(au.name) + "</h1>" +
          (au.role ? '<p class="page-sub">' + esc(au.role) + "</p>" : "") + "</div></header>" +
        (au.md ? '<div class="page-body profile-bio">' + MD.html(au.md) + "</div>" : "") +
        '<h2 class="profile-head">' + esc(T("author.articles")) + ' <span class="profile-count">' + written.length + "</span></h2>" +
        (written.length ? '<div class="grid-3">' + written.map(function (x) { return card(x, 160); }).join("") + "</div>" :
          '<p class="empty">' + esc(T("author.none")) + "</p>");
    }
  }

  /* ---------- article page: a plain single-column page ---------- */
  var page = document.getElementById("article");
  if (page) {
    var a = byId(I18N.pageId());
    if (!a) {
      page.innerHTML = "<h1>" + esc(T("art.notfound")) + "</h1><p>" + esc(T("art.notfound.text")) + "</p>";
      return;
    }
    var tr = I18N.art(a);
    document.title = tr.title + " | Pathan Tayar";
    var playable = a.type === "media" && a.file && MD.kind(a.file);
    var local = a.file && !/^https?:/i.test(a.file);
    // Blog articles (type "article") with a photo get the same photo header as the charity and search pages.
    var blogHero = a.type === "article" && a.image;
    if (blogHero) page.classList.add("blog");
    var dlBlock = a.file && local ? '<div class="dl"><a class="dl-btn" href="' + esc(fileUrl(a.file)) + '" download' + (fileUrl(a.file) !== a.file ? ' target="_blank" rel="noopener"' : "") + ">" +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>' +
        "<span>" + esc(T("art.download")) + "</span></a>" +
        '<span class="dl-info" dir="ltr"><span class="dl-type">' + esc(a.filetype) + "</span>" +
        (a.filesize ? '<span class="dl-size">' + esc(a.filesize) + "</span>" : "") + "</span></div>" : "";
    // A question is shown as a forum thread: the question, then the answer as a post by its author,
    // with the sections and related questions in a column beside it.
    if (a.type === "question") {
      page.classList.add("thread-page");
      var au = getAuthor(a.author);
      var related = ARTICLES.filter(function (x) { return x.type === "question" && x.id !== a.id; })
        .sort(function (x, y) { return (x.group === a.group ? 0 : 1) - (y.group === a.group ? 0 : 1) || qaOrder(x, y); }).slice(0, 5);
      page.innerHTML = '<nav class="forum-crumbs"><a href="' + libUrl("question") + '">' + esc(T("qa.title")) + "</a>" +
          '<span aria-hidden="true">/</span><a href="' + libUrl("question", a.group) + '">' + esc(groupName(a.group)) + "</a></nav>" +
        '<div class="forum"><div class="forum-main">' +
          '<header class="thread-head"><span class="thread-ico thread-ico-lg">' + icon("question") + "</span><div><h1>" + esc(tr.title) + "</h1>" +
            '<p class="thread-meta"><a class="thread-sec" href="' + libUrl("question", a.group) + '">' + esc(groupName(a.group)) + "</a>" +
            (a.date ? "<span>" + esc(qaDate(a.date)) + "</span>" : "") + "</p></div></header>" +
          '<h2 class="answers-head">' + esc(T("qa.answer")) + "</h2>" +
          '<article class="post">' +
            (au ? '<div class="post-author">' + avatar(au, "post-ava") + '<a class="post-name" href="' + authorUrl(au.id) + '">' + esc(au.name) + "</a>" +
              (au.role ? '<span class="post-role">' + esc(au.role) + "</span>" : "") + "</div>" : "") +
            // The answer post restates the question at its top, in its own box, before the answer text.
            '<div class="post-content">' + (a.date ? '<p class="post-date">' + esc(qaDate(a.date)) + "</p>" : "") +
              '<div class="post-quote"><span class="post-quote-ico">' + icon("question") + '</span><p class="post-question">' + esc(tr.title) + "</p></div>" +
              '<div class="post-body">' + (tr.excerpt ? '<p class="post-lead">' + esc(tr.excerpt) + "</p>" : "") + MD.html(tr.md) + "</div></div>" +
          "</article></div>" +
        '<aside class="forum-side">' +
          (related.length ? '<div class="forum-box"><h2>' + esc(T("qa.related")) + '</h2><ul class="forum-related">' + related.map(function (x) {
            return '<li><a href="' + url(x) + '">' + esc(I18N.art(x).title) + "</a></li>";
          }).join("") + "</ul></div>" : "") +
          forumSections(a.group, true) +
        "</aside></div>";
      return;
    }
    // Books with a cover show it beside the title, with the download button right under the title.
    if (a.type === "book" && a.cover) {
      page.classList.add("book-page");
      page.innerHTML = '<header class="book-top"><img class="book-cover" src="' + esc(a.cover) + '" alt=""><div class="book-top-text">' +
        "<h1>" + esc(tr.title) + "</h1>" + (tr.english ? '<p class="page-sub">' + esc(tr.english) + "</p>" : "") + dlBlock + "</div></header>" +
        '<div class="page-body">' + MD.html(tr.md) + "</div>";
      return;
    }
    page.innerHTML = (blogHero ?
        '<header class="cpage-hero"><img src="' + esc(a.image) + '" alt=""' + (a.imagePos ? ' style="object-position:' + esc(a.imagePos) + '"' : "") + '><div class="cpage-hero-text">' +
        '<span class="cpage-ico">' + icon(TYPES.article.icon) + "</span><h1>" + esc(tr.title) + "</h1>" +
        (tr.english ? '<p class="page-sub">' + esc(tr.english) + "</p>" : "") + "</div>" + credit(a) + "</header>" :
      (a.image && !playable ? '<img class="page-img" src="' + esc(a.image) + '" alt="">' : "") +
      "<h1>" + esc(tr.title) + "</h1>" +
      '<p class="page-sub">' + esc(tr.english) + "</p>") +
      byline(a) +
      (playable ? MD.player(a.file, "", a.poster || a.image) : "") +
      '<div class="page-body">' + MD.html(tr.md) + "</div>" +
      dlBlock;
  }
})();
