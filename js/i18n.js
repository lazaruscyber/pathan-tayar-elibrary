/*
  Pathan Tayar Dhamma E-Library: languages.

  English is written into the pages and here. Each other language lives in
  js/lang/<code>.js and fills LANG_DATA[<code>] with:
    ui:       translations of the keys in EN below
    articles: { <article id>: { title?, english, body: [...], excerpt? } }
              title is only given for articles whose title is not Pāli.
  The brand name and Pāli words are never translated.
  The chosen language is remembered in this browser.
*/
var LANGS = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "pt", name: "Português" },
  { code: "hi", name: "Hindī" },
  { code: "ur", name: "اردو", dir: "rtl" },
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "fr", name: "Français" },
  { code: "tr", name: "Türkçe" }
];

var LANG_DATA = {};

var EN = {
  "site.title": "Dhamma E-Library",
  "skip": "Skip to content",
  "menu": "Menu",
  "search": "Search",
  "search.label": "Search the library",
  "nav.home": "Home",
  "nav.library": "Library",
  "nav.teachings": "Buddha’s Teachings",
  "nav.charity": "Charity",
  "menu.library": "Every article in the library, by kind.",
  "menu.teachings": "The core teachings, each in a short article.",
  "menu.charity": "Ways to give.",
  "menu.truths": "Noble Truths",
  "menu.path": "Eightfold Path",
  "menu.more": "View more",
  "form.sending": "Sending…",
  "form.sent": "Thank you. Your message has been sent.",
  "form.error": "Sorry, it could not be sent. Please try again.",
  "form.mail": "Your email app will open with the message ready to send.",
  "opt.button": "Options",
  "opt.title": "Site Options",
  "opt.language": "Language",
  "opt.textsize": "Text size",
  "opt.theme": "Theme",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "opt.back": "Back",
  "lang.search": "Search for a language",
  "lang.none": "No language found.",
  "ts.small": "Small",
  "ts.default": "Default",
  "ts.large": "Large",
  "meta.description": "A free library of Theravāda Dhamma: articles, books and recordings from the Pāli Tipiṭaka and its commentaries, in eight languages.",
  "menu.creed": "Theravāda Creed",
  "menu.browse": "Browse",
  "menu.browse.text": "Search everything",
  "nav.browse": "Browse / Search Everything",
  "lang.title": "Choose a language",
  "lang.close": "Close",

  "home.kicker": "Spotlight article",
  "home.read": "Read the Article",
  "home.featured": "Featured",
  "home.more": "See More",
  "home.books": "Books",
  "home.books.text": "The canonical books, their commentaries and manuals for study.",
  "home.new": "New: Milindapañha",
  "home.new.text": "The Questions of King Milinda, in English, to read and download.",
  "home.latest": "Latest Books",
  "home.allbooks": "All Books",
  "home.gift": "The Gift of Dhamma",
  "home.gift.quote": "The gift of the Dhamma surpasses all gifts.",
  "home.gift.text": "Among all the things that can be given, the Blessed One placed the Dhamma above every other gift. This library is offered in that spirit, to everyone who seeks it.",

  "lib.title": "Search / Browse the Library",
  "lib.intro": "Search articles, books and recordings by title or subject, or jump to a letter. Diacritics are optional: <em>patthana</em> finds <em>Paṭṭhāna</em>.",
  "lib.placeholder": "Search the library…",
  "lib.everything": "Everything",
  "lib.all": "All",
  "lib.one": "1 result",
  "lib.many": "{n} results",
  "lib.empty": "No articles match your search.",

  "art.notfound": "Article not found",
  "art.notfound.text": "This article is not in the library.",
  "art.download": "Download",
  "author.kicker": "Author",
  "author.articles": "Articles",
  "author.none": "No articles yet.",
  "author.notfound": "Author not found",

  "foot.text": "A library of Theravāda Dhamma, written from the Pāli Tipiṭaka and its commentaries.",
  "foot.library": "The Library",
  "foot.browse": "Browse everything",
  "foot.about": "About",
  "foot.rights": "All rights reserved.",
  "foot.top": "Back to top",

  "type.article": "Articles", "type.article.one": "Article",
  "type.article.blurb": "Articles on the Dhamma, written from the Theravāda sources.",
  "type.book": "Books", "type.book.one": "Book",
  "type.book.blurb": "The canonical books, their commentaries and the manuals used to study them.",
  "group.general": "General",
  "group.suttanta": "Suttanta Piṭaka",
  "group.abhidhamma": "Abhidhamma Piṭaka",
  "group.charity": "Charity",
  "group.commentary": "Commentaries",
  "group.manual": "Manuals",
  "type.media": "Media", "type.media.one": "Media",
  "type.media.blurb": "Audio and video recordings of the Dhamma, to play and download.",
  "group.video": "Video",
  "group.audio": "Audio",
  "type.question": "Questions", "type.question.one": "Question",
  "type.question.blurb": "Clear answers to the questions newcomers ask most about the Buddha’s teaching.",
  "group.basics": "The Basics",
  "group.practice": "Practice",
  "group.kamma": "Kamma and Rebirth",
  "nav.qa": "Q&A",
  "qa.title": "Questions & Answers",
  "qa.intro": "Answers to the questions people most often ask about the Buddha’s teaching. Choose a question to read the full answer.",
  "qa.more": "More questions",
  "ss.title": "Search",
  "ss.placeholder": "Search everything…",
  "ss.none": "Nothing found. Try other words.",
  "ss.page": "Page",
  "ss.author": "Author",
  "give.ways": "Ways to give",
  "ss.menu": "Smart Search",
  "ss.menu.text": "Search everything at once",
  "qa.section": "Section",
  "qa.answeredby": "Answered by",
  "qa.date": "Date",
  "qa.sections": "Sections",
  "qa.all": "All questions",
  "qa.related": "Related questions",
  "qa.answer": "Answer",
  "qa.search": "Search the questions…",


};

var I18N = (function () {
  // Site options (language, text size). Pages opened straight from disk (file://)
  // may not share localStorage between pages, so the choices are also carried in
  // the address (?lang=xx&ts=l) and in window.name.
  var SIZES = ["s", "m", "l"];
  function valid(c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === c) return c; return null; }
  function fromUrl(k) { var r = new RegExp("[?&]" + k + "=([a-z]{1,2})").exec(location.search); return r && r[1]; }
  function fromName(k) { var r = new RegExp("(?:^|;)pt-" + k + "=([a-z]{1,2})").exec(window.name || ""); return r && r[1]; }
  function fromStore(k) { try { return localStorage.getItem("pt-" + k); } catch (e) { return null; } }
  // Online, every page has a clean address made by tools/publish.js, such as
  // /article/depression/ or /es/article/depression/. The page's own language and
  // id are written on the <html> element (data-lang, data-route, data-id).
  var R = document.documentElement.dataset || {};
  var clean = location.protocol !== "file:";
  var urlLang = R.lang || fromUrl("lang");
  var code = valid(urlLang) || valid(fromName("lang")) || valid(fromStore("lang")) || "en";
  var tsUrl = fromUrl("ts");
  var size = [tsUrl, urlLang ? null : fromName("ts"), urlLang ? null : fromStore("ts")].filter(function (x) { return SIZES.indexOf(x) >= 0; })[0] || "m";
  // Site theme: light (the default) or dark. Set on <html> here, before the page is drawn.
  var theme = (fromStore("theme") || fromName("th") || "") === "d" ? "d" : "l";
  function remember() {
    try { localStorage.setItem("pt-lang", code); localStorage.setItem("pt-ts", size); localStorage.setItem("pt-theme", theme); } catch (e) {}
    try { window.name = "pt-lang=" + code + ";pt-ts=" + size + ";pt-th=" + theme; } catch (e) {}
  }
  remember();
  if (size !== "m") document.documentElement.classList.add("ts-" + size);
  if (theme === "d") document.documentElement.classList.add("dark");

  var ROUTES = { index: 1, library: 1, search: 1, article: 1, page: 1, author: 1 };
  function cleanUrl(href) {
    var hash = "", i = href.indexOf("#");
    if (i >= 0) { hash = href.slice(i); href = href.slice(0, i); }
    var m = /^\/?([a-z]+)\.html(?:\?(.*))?$/.exec(href);
    if (!m || !ROUTES[m[1]]) return null;
    var q = new URLSearchParams(m[2] || ""), id = q.get("id");
    q.delete("id"); q.delete("lang"); q.delete("ts");
    if (size !== "m") q.set("ts", size);
    var path = (code === "en" ? "" : "/" + code) + "/";
    if (m[1] === "library" || m[1] === "search") path += m[1] + "/";
    else if (m[1] !== "index") { if (!id) return null; path += m[1] + "/" + encodeURIComponent(id) + "/"; }
    var qs = q.toString();
    return path + (qs ? "?" + qs : "") + hash;
  }
  // The page file name. Cloudflare drops ".html" from addresses (/article?id=x),
  // so add it back when it is missing.
  function fileName() {
    var f = location.pathname.split("/").pop() || "index.html";
    return /\./.test(f) ? f : f + ".html";
  }
  // The current page as a plain address such as "article.html?id=depression".
  function logical() {
    if (R.route) {
      var q = new URLSearchParams(location.search);
      if (R.id) q.set("id", R.id);
      var qs = q.toString();
      return (R.route === "home" ? "index" : R.route) + ".html" + (qs ? "?" + qs : "");
    }
    return fileName() + location.search;
  }
  function withOpts(href) {
    if (!href || /^(?:[a-z]+:|\/\/|#)/i.test(href) || !/\.html(?:[?#]|$)/.test(href)) return href;
    if (clean) { var c = cleanUrl(href); if (c) return c; }
    var hash = "", i = href.indexOf("#");
    if (i >= 0) { hash = href.slice(i); href = href.slice(0, i); }
    href = href.replace(/([?&])(lang|ts)=[a-z]{1,2}(&|$)/g, "$1").replace(/([?&])(lang|ts)=[a-z]{1,2}(&|$)/g, "$1").replace(/[?&]+$/, "");
    href += (href.indexOf("?") >= 0 ? "&" : "?") + "lang=" + code + (size !== "m" ? "&ts=" + size : "");
    return href + hash;
  }
  var withLang = withOpts;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (a) a.setAttribute("href", withLang(a.getAttribute("href")));
  }, true);
  ["mousedown", "auxclick", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var l = e.target.closest && e.target.closest("a[href]");
      if (l) l.setAttribute("href", withLang(l.getAttribute("href")));
    }, true);
  });
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("a[href]").forEach(function (l) { l.setAttribute("href", withLang(l.getAttribute("href"))); });
    if (clean && !R.route) {
      // An old address such as article.html?id=x: go to its clean address.
      var to = cleanUrl(logical());
      if (to) { location.replace(to + location.hash); return; }
    }
    if (history.replaceState) {
      try { history.replaceState(null, "", withOpts(logical()) + location.hash); } catch (e) {}
    }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!/\.html/.test(f.getAttribute("action") || "")) return;
    [["lang", code], ["ts", size]].forEach(function (kv) {
      if (kv[0] === "ts" && size === "m") return;
      if (!f.querySelector('input[name="' + kv[0] + '"]')) {
        var h = document.createElement("input");
        h.type = "hidden"; h.name = kv[0]; h.value = kv[1]; f.appendChild(h);
      }
    });
  }, true);
  function reload() { remember(); location.href = withOpts(logical()) + location.hash; }
  var lang = LANGS[0];
  for (var j = 0; j < LANGS.length; j++) if (LANGS[j].code === code) lang = LANGS[j];
  document.documentElement.lang = lang.code === "hi" ? "hi-Latn" : lang.code;
  if (lang.dir) document.documentElement.classList.add("rtl");
  // Load the chosen language's file before the page scripts run.
  if (lang.code !== "en") document.write('<script src="js/lang/' + lang.code + '.js?v=31"><\/script>');

  function data() { return LANG_DATA[lang.code] || {}; }
  return {
    lang: lang,
    t: function (key, vars) {
      var ui = data().ui || {};
      var s = ui[key] != null ? ui[key] : EN[key];
      if (s == null) return key;
      if (vars) for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
      return s;
    },
    art: function (a) {
      var src = (typeof CONTENT !== "undefined" && CONTENT[lang.code] || {})[a.id];
      if (!src || lang.code === "en") return { title: a.title, english: a.english, body: a.body, excerpt: a.excerpt, md: a.md };
      var p = MD.parse(src), m = p.meta;
      return {
        title: m.title || a.title,
        english: m.english || a.english,
        body: p.body.length ? p.body : a.body,
        excerpt: m.excerpt || (p.body.length ? "" : a.excerpt),
        md: p.md || a.md
      };
    },
    size: function () { return size; },
    theme: function () { return theme === "d" ? "dark" : "light"; },
    setTheme: function (t) { theme = t === "dark" ? "d" : "l"; document.documentElement.classList.toggle("dark", theme === "d"); remember(); },
    pageId: function () { return R.id || new URLSearchParams(location.search).get("id"); },
    route: function () { return R.route || fileName().replace(/\.html$/, ""); },
    set: function (c) { code = c; reload(); },
    setSize: function (z) { if (SIZES.indexOf(z) >= 0) { size = z; reload(); } }
  };
})();
