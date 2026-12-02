/*
  Cloudflare Pages build step (run by tools/publish.sh). Writes the "dist" folder:

  - copies the files visitors need (HTML, css/, js/, fonts/, img/);
  - writes a real HTML page for every article, page and author, in every
    language, at a clean address (/article/<id>/, /es/article/<id>/, ...). Each
    page carries its own title, description, picture, link previews (Open Graph,
    Twitter/X, Discord), search data (JSON-LD), language alternates and the full
    text, so search engines, AI crawlers and chat apps can read it without
    running JavaScript;
  - writes sitemap.xml, robots.txt, llms.txt and 404.html.

  Everything comes from the markdown, so new articles, pages and authors get all
  of this automatically on the next deploy.
*/
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SITE = "https://pathantayar.com";
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "dist");
const DEFAULT_IMAGE = SITE + "/img/og-default.png";
const LOCALE = { en: "en_GB", es: "es_ES", pt: "pt_PT", fr: "fr_FR", tr: "tr_TR", hi: "hi_IN", ur: "ur_PK", ar: "ar_AR" };
const HTMLLANG = { hi: "hi-Latn" };

/* ---------- load the site's own data and markdown renderer ---------- */
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const ctx = {
  location: { search: "", protocol: "https:", pathname: "/" },
  localStorage: { getItem() { return null; }, setItem() {} },
  history: {}, window: {}, URLSearchParams,
  document: {
    addEventListener() {}, write() {},
    documentElement: { dataset: {}, classList: { add() {} }, setAttribute() {} }
  },
  console
};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(read("js/i18n.js") + ";this.EN=EN;this.LANGS=LANGS;this.LANG_DATA=LANG_DATA;", ctx);
fs.readdirSync(path.join(ROOT, "js/lang")).forEach((f) => vm.runInContext(read("js/lang/" + f), ctx));
vm.runInContext(read("js/content.js") + ";this.CONTENT=CONTENT;this.PAGES=PAGES;this.AUTHORS=typeof AUTHORS!=='undefined'?AUTHORS:{};", ctx);
ctx.I18N = { lang: { code: "en" } };
vm.runInContext(read("js/articles.js") + ";this.TYPES=TYPES;this.ARTICLES=ARTICLES;this.MD=MD;this.getPage=getPage;this.getAuthor=getAuthor;", ctx);
const { EN, LANGS, LANG_DATA, CONTENT, PAGES, AUTHORS, TYPES, ARTICLES, MD } = ctx;
const CODES = LANGS.map((l) => l.code);
const DIR = Object.fromEntries(LANGS.map((l) => [l.code, l.dir || "ltr"]));

function t(code, key, vars) {
  let s = (code !== "en" && LANG_DATA[code] && LANG_DATA[code].ui && LANG_DATA[code].ui[key]) || EN[key] || key;
  if (vars) Object.keys(vars).forEach((k) => { s = s.split("{" + k + "}").join(vars[k]); });
  return s;
}
function art(a, code) {
  const src = code !== "en" && CONTENT[code] && CONTENT[code][a.id];
  if (!src) return { title: a.title, english: a.english, excerpt: a.excerpt, md: a.md, body: a.body };
  const p = MD.parse(src), m = p.meta;
  return { title: m.title || a.title, english: m.english || a.english, excerpt: m.excerpt || "", md: p.md || a.md, body: p.body.length ? p.body : a.body };
}
function withLang(code, fn) { ctx.I18N.lang.code = code; try { return fn(); } finally { ctx.I18N.lang.code = "en"; } }
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function summary(text, max) {
  text = MD.plain(String(text || "")).replace(/\s+/g, " ").trim();
  max = max || 160;
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 30)).replace(/[,;:.\s]+$/, "") + "…";
}
const abs = (u) => (!u ? "" : /^https?:/i.test(u) ? u : SITE + "/" + u.replace(/^\//, ""));

/* ---------- addresses ---------- */
function urlFor(code, route, id, query) {
  let p = (code === "en" ? "" : "/" + code) + "/";
  if (route === "library" || route === "search") p += route + "/";
  else if (route !== "home") p += route + "/" + encodeURIComponent(id) + "/";
  return p + (query ? "?" + query : "");
}
// Turn site links (article.html?id=x, library.html?t=book, index.html) into clean addresses.
function cleanLinks(html, code) {
  return html.replace(/(href|action)="([a-z]+)\.html(?:\?([^"#]*))?(#[^"]*)?"/g, (m, attr, name, qs, hash) => {
    const q = new URLSearchParams((qs || "").replace(/&amp;/g, "&"));
    const id = q.get("id"); q.delete("id"); q.delete("lang");
    const route = name === "index" ? "home" : name;
    if (!["home", "library", "search", "article", "page", "author"].includes(route)) return m;
    if (route !== "home" && route !== "library" && route !== "search" && !id) return m;
    const rest = q.toString();
    return attr + '="' + esc(urlFor(code, route, id, rest)) + (hash || "") + '"';
  });
}

/* ---------- page assembly ---------- */
const TEMPLATES = {};
["index", "library", "search", "article", "page", "author"].forEach((n) => { TEMPLATES[n] = read(n + ".html"); });

function translateStatic(html, code) {
  if (code === "en") return html;
  html = html.replace(/(<[^>]*\sdata-i18n="([\w.-]+)"[^>]*>)([^<]*)(<)/g, (m, open, key, txt, lt) => open + esc(t(code, key)) + lt);
  html = html.replace(/(<[^>]*\sdata-i18n-html="([\w.-]+)"[^>]*>)([\s\S]*?)(<\/(?:p|div|span|li)>)/g, (m, open, key, inner, close) => open + t(code, key) + close);
  html = html.replace(/(\sdata-i18n-ph="([\w.-]+)"[^>]*?\splaceholder=")([^"]*)"/g, (m, pre, key) => pre + esc(t(code, key)) + '"');
  html = html.replace(/(\sdata-i18n-aria="([\w.-]+)"[^>]*?\saria-label=")([^"]*)"/g, (m, pre, key) => pre + esc(t(code, key)) + '"');
  html = html.replace(/<span id="lang-current">[^<]*<\/span>/, '<span id="lang-current">' + esc(LANGS.find((l) => l.code === code).name) + "</span>");
  return html;
}

function build(o) {
  // o: { tpl, code, route, id, title, description, image, type, jsonld, body, bodyTarget, noindex, alternates }
  let html = TEMPLATES[o.tpl];
  const canonical = SITE + urlFor(o.code, o.route, o.id);
  const alts = (o.alternates || CODES).map((c) => '<link rel="alternate" hreflang="' + (HTMLLANG[c] || c) + '" href="' + SITE + urlFor(c, o.route, o.id) + '">').join("\n") +
    '\n<link rel="alternate" hreflang="x-default" href="' + SITE + urlFor("en", o.route, o.id) + '">';
  const image = o.image || DEFAULT_IMAGE;
  const head = [
    '<base href="/">',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>" + esc(o.title) + "</title>",
    '<meta name="description" content="' + esc(o.description) + '">',
    o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">',
    o.noindex ? "" : '<link rel="canonical" href="' + canonical + '">',
    o.noindex ? "" : alts,
    '<meta name="theme-color" content="#2e2826">',
    '<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">',
    '<link rel="icon" href="/img/favicon-32.png" sizes="32x32" type="image/png">',
    '<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">',
    '<meta property="og:site_name" content="Pathan Tayar">',
    '<meta property="og:type" content="' + (o.type || "website") + '">',
    '<meta property="og:title" content="' + esc(o.ogTitle || o.title) + '">',
    '<meta property="og:description" content="' + esc(o.description) + '">',
    '<meta property="og:url" content="' + canonical + '">',
    '<meta property="og:image" content="' + esc(image) + '">',
    '<meta property="og:image:alt" content="' + esc(o.ogTitle || o.title) + '">',
    image === DEFAULT_IMAGE ? '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">' : "",
    '<meta property="og:locale" content="' + LOCALE[o.code] + '">',
    CODES.filter((c) => c !== o.code).map((c) => '<meta property="og:locale:alternate" content="' + LOCALE[c] + '">').join("\n"),
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(o.ogTitle || o.title) + '">',
    '<meta name="twitter:description" content="' + esc(o.description) + '">',
    '<meta name="twitter:image" content="' + esc(image) + '">',
    o.jsonld ? '<script type="application/ld+json">' + JSON.stringify(o.jsonld).replace(/</g, "\\u003c") + "</script>" : ""
  ].filter(Boolean).join("\n");

  // Replace the template's own <meta charset>, viewport, <title> and description.
  html = html.replace(/<meta charset="utf-8">\s*/i, "").replace(/<meta name="viewport"[^>]*>\s*/i, "")
    .replace(/<title>[\s\S]*?<\/title>\s*/i, "").replace(/<meta name="description"[^>]*>\s*/i, "");
  html = html.replace(/<head>/i, "<head>\n" + head);
  const attrs = ' lang="' + (HTMLLANG[o.code] || o.code) + '"' + (DIR[o.code] === "rtl" ? ' dir="ltr" class="rtl"' : "") +
    ' data-lang="' + o.code + '" data-route="' + o.route + '"' + (o.id ? ' data-id="' + esc(o.id) + '"' : "");
  html = html.replace(/<html[^>]*>/i, "<html" + attrs + ">");
  html = translateStatic(html, o.code);
  if (o.body && o.bodyTarget) html = html.replace(o.bodyTarget, (m) => m.replace(/><\/(article|div|section)>$/, ">" + o.body + "</$1>"));
  html = cleanLinks(html, o.code);
  return html;
}

function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

/* ---------- structured data ---------- */
const ORG = { "@type": "Organization", "@id": SITE + "/#org", name: "Pathan Tayar", url: SITE + "/", logo: SITE + "/img/apple-touch-icon.png" };
function crumbs(code, items) {
  return { "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it[0], item: SITE + it[1] })) };
}

/* ---------- copy static files ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (const f of ["library.html", "search.html", "article.html", "page.html", "author.html"]) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
// "research" is a separate test site at /research (not linked, not in the sitemap, marked noindex).
for (const d of ["css", "js", "fonts", "img", "research"]) if (fs.existsSync(path.join(ROOT, d))) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true });

const sitemap = []; // { route, id }
const siteName = (code) => t(code, "site.title") + " | Pathan Tayar";

for (const code of CODES) {
  const homeUrl = urlFor(code, "home");
  const libUrl = urlFor(code, "library");
  const typeName = (k) => t(code, "type." + k);

  /* home */
  {
    const spot = ARTICLES.find((a) => a.spotlight);
    const featured = ARTICLES.filter((a) => a.featured).sort((x, y) => x.featured - y.featured);
    const list = [spot].concat(featured).filter(Boolean).filter((a, i, all) => all.indexOf(a) === i);
    const body = '<ul class="seo-list">' + list.map((a) => { const r = art(a, code); return '<li><a href="article.html?id=' + esc(a.id) + '">' + esc(r.title) + "</a> " + esc(summary(r.excerpt || r.body[0], 140)) + "</li>"; }).join("") + "</ul>";
    write(code === "en" ? "index.html" : code + "/index.html", build({
      tpl: "index", code, route: "home", title: siteName(code), ogTitle: t(code, "site.title"),
      description: t(code, "meta.description"),
      jsonld: { "@context": "https://schema.org", "@graph": [ORG, {
        "@type": "WebSite", "@id": SITE + "/#site", name: "Pathan Tayar " + t("en", "site.title"), url: SITE + "/", inLanguage: CODES.map((c) => HTMLLANG[c] || c), publisher: { "@id": SITE + "/#org" },
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: SITE + "/library/?q={search_term_string}" }, "query-input": "required name=search_term_string" }
      }] },
      body, bodyTarget: /<div class="feature-grid" id="home-featured"><\/div>/
    }));
  }

  /* search page (the smart search: one box, results from everything) */
  write((code === "en" ? "" : code + "/") + "search/index.html", build({
    tpl: "search", code, route: "search", title: t(code, "ss.title") + " | " + siteName(code),
    description: t(code, "meta.description"),
    jsonld: { "@context": "https://schema.org", "@type": "SearchResultsPage", name: t(code, "ss.title"), url: SITE + urlFor(code, "search"), inLanguage: HTMLLANG[code] || code, isPartOf: { "@id": SITE + "/#site" } }
  }));

  /* library */
  {
    const body = Object.keys(TYPES).map((k) => {
      const items = ARTICLES.filter((a) => a.type === k);
      if (!items.length) return "";
      return "<h2>" + esc(typeName(k)) + '</h2><ul class="seo-list">' + items.map((a) => '<li><a href="article.html?id=' + esc(a.id) + '">' + esc(art(a, code).title) + "</a></li>").join("") + "</ul>";
    }).join("");
    write((code === "en" ? "" : code + "/") + "library/index.html", build({
      tpl: "library", code, route: "library", title: t(code, "lib.title") + " | " + siteName(code),
      description: summary(t(code, "lib.intro"), 160) || t(code, "meta.description"),
      jsonld: { "@context": "https://schema.org", "@type": "CollectionPage", name: t(code, "lib.title"), url: SITE + libUrl, inLanguage: HTMLLANG[code] || code, isPartOf: { "@id": SITE + "/#site" } },
      body, bodyTarget: /<div id="library-list"><\/div>/
    }));
  }

  /* articles */
  for (const a of ARTICLES) {
    const r = art(a, code);
    const url = urlFor(code, "article", a.id);
    const description = summary(r.excerpt || r.body.join(" "), 160) || t(code, "meta.description");
    const author = a.author ? withLang(code, () => ctx.getAuthor(a.author)) : null;
    const image = abs(a.image || a.poster || a.cover);
    const fileUrl = a.file ? abs(vm.runInContext("FILE_HOST", ctx) && /^(books|media)\//.test(a.file) ? vm.runInContext("FILE_HOST", ctx) + a.file : a.file) : "";
    let main;
    if (a.type === "book") main = { "@type": "Book", name: r.title, alternateName: r.english || undefined, url: SITE + url, inLanguage: "en", image: image || undefined, description };
    else if (a.type === "media") main = { "@type": /\.(mp4|m4v|webm|mov)$/i.test(a.file) ? "VideoObject" : "AudioObject", name: r.title, description, contentUrl: fileUrl || undefined, url: SITE + url, thumbnailUrl: image || undefined, uploadDate: undefined };
    else if (a.type === "question") main = { "@type": "QAPage", url: SITE + url, inLanguage: HTMLLANG[code] || code, isPartOf: { "@id": SITE + "/#site" },
      mainEntity: { "@type": "Question", name: r.title, text: r.title, answerCount: 1, datePublished: a.date ? a.date.slice(0, 10) : undefined,
        acceptedAnswer: { "@type": "Answer", text: [r.excerpt].concat(r.body).filter(Boolean).join("\n\n"), url: SITE + url, author: { "@id": SITE + "/#org" } } } };
    else main = { "@type": a.type === "article" ? "BlogPosting" : "Article", headline: r.title, description, image: image || undefined, inLanguage: HTMLLANG[code] || code, mainEntityOfPage: SITE + url,
      author: author ? { "@type": "Organization", name: author.name, url: SITE + urlFor(code, "author", a.author) } : undefined, publisher: { "@id": SITE + "/#org" },
      datePublished: a.date ? a.date.slice(0, 10) : undefined };
    const body = "<h1>" + esc(r.title) + "</h1>" + (r.english ? '<p class="page-sub">' + esc(r.english) + "</p>" : "") +
      (a.type === "question" && r.excerpt ? '<p class="qa-short">' + esc(r.excerpt) + "</p>" : "") +
      '<div class="page-body">' + MD.html(r.md) + "</div>";
    write((code === "en" ? "" : code + "/") + "article/" + a.id + "/index.html", build({
      tpl: "article", code, route: "article", id: a.id, title: r.title + (r.english ? " (" + r.english + ")" : "") + " | Pathan Tayar",
      ogTitle: r.title + (r.english ? ": " + r.english : ""), description, image, type: "article",
      jsonld: { "@context": "https://schema.org", "@graph": [ORG, main, crumbs(code, [[t(code, "nav.home"), homeUrl], [t(code, "nav.library"), libUrl], [typeName(a.type), urlFor(code, "library", null, "t=" + a.type)], [r.title, url]])] },
      body, bodyTarget: /<article class="page" id="article"><\/article>/
    }));
  }

  /* pages */
  for (const id of Object.keys(PAGES.en || {})) {
    const pg = withLang(code, () => ctx.getPage(id));
    const url = urlFor(code, "page", id);
    const description = summary(pg.md, 160) || t(code, "meta.description");
    write((code === "en" ? "" : code + "/") + "page/" + id + "/index.html", build({
      tpl: "page", code, route: "page", id, title: pg.title + " | Pathan Tayar", ogTitle: pg.title, description, image: abs(pg.image),
      jsonld: { "@context": "https://schema.org", "@graph": [ORG, { "@type": "WebPage", name: pg.title, description, url: SITE + url, inLanguage: HTMLLANG[code] || code, isPartOf: { "@id": SITE + "/#site" } },
        crumbs(code, [[t(code, "nav.home"), homeUrl], [pg.title, url]])] },
      body: "<h1>" + esc(pg.title) + '</h1><div class="page-body">' + MD.html(pg.md) + "</div>", bodyTarget: /<article class="page" id="custom-page"><\/article>/
    }));
  }

  /* authors */
  for (const id of Object.keys((AUTHORS && AUTHORS.en) || {})) {
    const au = withLang(code, () => ctx.getAuthor(id));
    const url = urlFor(code, "author", id);
    const description = summary(au.md, 160) || au.role || t(code, "meta.description");
    const theirs = ARTICLES.filter((a) => a.author === id);
    write((code === "en" ? "" : code + "/") + "author/" + id + "/index.html", build({
      tpl: "author", code, route: "author", id, title: au.name + " | Pathan Tayar", ogTitle: au.name, description, image: abs(au.image), type: "profile",
      jsonld: { "@context": "https://schema.org", "@graph": [ORG, { "@type": "ProfilePage", url: SITE + url, mainEntity: { "@type": "Organization", name: au.name, description } }] },
      body: "<h1>" + esc(au.name) + "</h1>" + (au.role ? '<p class="page-sub">' + esc(au.role) + "</p>" : "") + '<div class="page-body">' + MD.html(au.md) + "</div>" +
        '<ul class="seo-list">' + theirs.map((a) => '<li><a href="article.html?id=' + esc(a.id) + '">' + esc(art(a, code).title) + "</a></li>").join("") + "</ul>",
      bodyTarget: /<article class="page author-page" id="author-page"><\/article>/
    }));
  }
}

/* ---------- 404 ---------- */
write("404.html", build({
  tpl: "page", code: "en", route: "page", id: "", title: t("en", "art.notfound") + " | Pathan Tayar", description: t("en", "art.notfound.text"), noindex: true,
  body: "<h1>" + esc(t("en", "art.notfound")) + "</h1><p>" + esc(t("en", "art.notfound.text")) + '</p><p><a href="index.html">' + esc(t("en", "nav.home")) + "</a></p>",
  bodyTarget: /<article class="page" id="custom-page"><\/article>/
}).replace(' data-route="page"', ' data-route="notfound"'));

/* ---------- sitemap, robots, llms ---------- */
const entries = [["home"], ["library"], ["search"]].concat(ARTICLES.map((a) => ["article", a.id]), Object.keys(PAGES.en || {}).map((id) => ["page", id]), Object.keys((AUTHORS && AUTHORS.en) || {}).map((id) => ["author", id]));
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
for (const [route, id] of entries) for (const code of CODES) {
  xml.push("<url><loc>" + SITE + urlFor(code, route, id) + "</loc>" +
    CODES.map((c) => '<xhtml:link rel="alternate" hreflang="' + (HTMLLANG[c] || c) + '" href="' + SITE + urlFor(c, route, id) + '"/>').join("") +
    '<xhtml:link rel="alternate" hreflang="x-default" href="' + SITE + urlFor("en", route, id) + '"/></url>');
}
xml.push("</urlset>");
write("sitemap.xml", xml.join("\n"));
write("robots.txt", "User-agent: *\nAllow: /\n\nSitemap: " + SITE + "/sitemap.xml\n");
const llms = ["# Pathan Tayar Dhamma E-Library", "", "> " + t("en", "meta.description"), "",
  "The library is written from the Pāli Tipiṭaka, its commentaries and the works of Theravāda teachers. Every page is available in English, Spanish, Portuguese, Hindi (Latin script), Urdu, Arabic, French and Turkish.", ""];
for (const k of Object.keys(TYPES)) {
  const items = ARTICLES.filter((a) => a.type === k);
  if (!items.length) continue;
  llms.push("## " + t("en", "type." + k), "");
  for (const a of items) llms.push("- [" + a.title + (a.english ? " (" + a.english + ")" : "") + "](" + SITE + urlFor("en", "article", a.id) + "): " + summary(a.excerpt || a.body.join(" "), 140));
  llms.push("");
}
llms.push("## Giving", "");
for (const id of Object.keys(PAGES.en || {})) { const pg = ctx.getPage(id); llms.push("- [" + pg.title + "](" + SITE + urlFor("en", "page", id) + ")"); }
write("llms.txt", llms.join("\n") + "\n");

const count = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(path.join(d, e.name)) : 1), 0);
console.log("Published " + count(OUT) + " files to dist/ (" + entries.length + " pages in " + CODES.length + " languages)");
