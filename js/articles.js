/*
  Pathan Tayar Dhamma E-Library: the catalogue of every article.

  ARTICLE TYPES
  Each type is a category of the library (Books, Encyclopedia, ...).
  To add a new category, add one entry to TYPES with its groups,
  then add articles with that type. The menus, footer and library filters pick it up.
    - name / singular:  shown on the site
    - download:         true if articles of this type have a PDF to download
    - groups:           sections inside the type

  ARTICLES
  Each article is a markdown file in the "articles" folder (see HOW TO ADD ARTICLES.md).
  The fields below are written at the top of that file. Every article uses the same page (article.html?id=...).
    - id:          short unique name used in the address
    - type, group: keys from TYPES
    - title:       Pāli title
    - english:     English rendering, shown under the title
    - body:        the article text, a list of short paragraphs (the first is also used on cards)
    - file:        PDF path, if there is a file to download; "" until ready
    - fileNote:    optional note shown after the download link
    - image:       optional photo shown at the top of the article
    - excerpt:     optional short text used when the article is featured
    - spotlight:   true on the one article shown in the home page hero (Spotlight article)
    - featured:    1, 2 or 3 on the blog articles shown in the Featured section, in that order
  Newest additions go at the END of the list.
*/
const TYPES = {
  article: {
    image: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1800&q=72&auto=format&fit=crop",
    icon: "article",
    name: "Articles",
    singular: "Article",
    download: false,
    blurb: "Articles on the Dhamma, written from the Theravāda sources.",
    groups: {
      general: { name: "General", short: "Articles on the Dhamma" },
      charity: { name: "Charity", short: "Giving, as taught in the Pāli canon" }
    }
  },
  book: {
    image: "https://images.unsplash.com/photo-1647288020413-dc15f04ce1a2?w=1800&q=72&auto=format&fit=crop",
    icon: "books",
    name: "Books",
    singular: "Book",
    download: true,
    blurb: "The canonical books, their commentaries and the manuals used to study them.",
    groups: {
      suttanta: { name: "Suttanta Piṭaka", short: "Books of the Suttanta Piṭaka" },
      abhidhamma: { name: "Abhidhamma Piṭaka", short: "The seven books of the Abhidhamma" },
      commentary: { name: "Commentaries", short: "The Aṭṭhakathā on the canonical books" },
      manual: { name: "Manuals", short: "Compendiums for study" }
    }
  },
  encyclopedia: {
    image: "https://images.unsplash.com/photo-1795451339531-5525c8f8ac67?w=1800&q=72&auto=format&fit=crop",
    icon: "encyclopedia",
    name: "Encyclopedia",
    singular: "Encyclopedia article",
    download: false,
    menu: false,
    blurb: "Theravāda teachings explained according to the Pāli canon and its commentaries.",
    groups: {
      realities: { name: "Ultimate Realities", short: "The paramattha dhammas and concepts" },
      analysis: { name: "Abhidhamma Analysis", short: "How the realities are analysed and related" },
      teachings: { name: "Core Teachings", short: "The foundations of the Dhamma" }
    }
  },
  media: {
    image: "https://images.unsplash.com/photo-1545925445-951b44952541?w=1800&q=72&auto=format&fit=crop",
    icon: "media",
    name: "Media",
    singular: "Media",
    download: true,
    blurb: "Audio and video recordings of the Dhamma, to play and download.",
    groups: {
      video: { name: "Video", short: "Dhamma talks and chanting on video" },
      audio: { name: "Audio", short: "Dhamma talks and chanting to listen to" }
    }
  }
};
/* Header photo on the search page when "Everything" is chosen (each type above has its own "image"). */
var LIB_IMAGE = "https://images.unsplash.com/photo-1700145872464-4beb41df93a3?w=1800&q=72&auto=format&fit=crop";
/*
    - image:           header photo on the search page when this type is chosen
    - menu: false      keeps a type out of the Library dropdown (it still appears in search and the footer)
  A media article plays its "file" (audio or video) at the top of the page and offers it to download.
*/

/*
  ARTICLES are read from the markdown files in the "articles" folder
  (bundled into js/content.js by "Update library.command").
*/
/*
  ICONS: names you can use in menus, in a page's "icon:" line and in ```cards blocks.
*/
var ICONS = {
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.6-3.2-5.5-3.4-5.5-1.2C6.5 8.3 9.8 8 12 8zM12 8c1.6-3.2 5.5-3.4 5.5-1.2C17.5 8.3 14.2 8 12 8z"/>',
  book: '<path d="M3 5.5c3-1 6-.7 9 1.2 3-1.9 6-2.2 9-1.2V19c-3-1-6-.7-9 1.2-3-1.9-6-2.2-9-1.2zM12 6.7v13.5"/>',
  books: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m15.5 5.2 3.8-1 3.2 15.4-3.8 1z"/>',
  send: '<path d="M21 3 3 10.5l7 2.6 2.6 7.4zM10 13.1 21 3"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="1.5"/><path d="m16 10.5 5-3v9l-5-3"/>',
  hands: '<path d="M3 14.5h3.5l3.2 1.2h3.6a1.5 1.5 0 0 1 0 3H9.8"/><path d="M13.6 18.7 19 16.4a1.6 1.6 0 0 1 1.6 2.7L14 22H6.5L3 20.5"/><path d="M14.5 4.3c.9-1 2.6-.9 3.2.4.5 1-.1 2.2-1 3L14 10l-2.7-2.3c-.9-.8-1.5-2-1-3 .6-1.3 2.3-1.4 3.2-.4l.5.5z"/>',
  monastery: '<path d="M12 2v3M7.5 9 12 5l4.5 4zM4.5 13 12 9l7.5 4zM6 13v8h12v-8M10 21v-4h4v4"/>',
  repair: '<path d="m14.5 3.5 6 6-2.8 2.8-6-6zM11.7 6.3 3 15l3 3 8.7-8.7"/>',
  build: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 9.3v5.4M9 14.7V20"/>',
  bowl: '<path d="M3 11h18c0 4.4-4 8-9 8s-9-3.6-9-8zM8 8c1.4-1.6 6.6-1.6 8 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18-3.2-3-3.2-15 0-18z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.6 14.3c3-.5 5.4 1.6 5.4 5"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="1"/><path d="M3 19h18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  article: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
  encyclopedia: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M10 4v6l2-1.5 2 1.5V4"/>',
  wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5V10M12 14v6.5M3.5 12H10M14 12h6.5M6 6l4.6 4.6M13.4 13.4 18 18M18 6l-4.6 4.6M10.6 13.4 6 18"/>',
  path: '<path d="M12 3v18M12 6h7l2 2-2 2h-7M12 12H5l-2 2 2 2h7"/>',
  more: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  gem: '<path d="M6.5 4h11L21 9l-9 11L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
  author: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/>',
  audio: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.2"/><rect x="17" y="14" width="4" height="6" rx="1.2"/>',
  media: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m10 9 5 3-5 3z"/>'
};
function icon(name) {
  var d = ICONS[name];
  return d ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>" : "";
}

/*
  FILE_HOST: large files (books/ and media/) are kept in Cloudflare R2, not in
  the website itself, because Cloudflare Pages refuses files over 25 MiB.
  Articles keep plain paths such as "books/milindapanha.pdf". Online, those
  paths are fetched from FILE_HOST; opened from the computer, the copies in
  the site folder are used.
*/
var FILE_HOST = "https://files.pathantayar.com/";
function fileUrl(path) {
  if (!path || /^[a-z]+:/i.test(path) || location.protocol === "file:" || !FILE_HOST) return path;
  return /^(books|media)\//.test(path) ? FILE_HOST + path : path;
}

var MD = (function () {
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function safeUrl(u) { return /^(https?:|mailto:|#|[\w./?=&%-]+$)/i.test(u) && !/^javascript:/i.test(u) ? u : "#"; }
  function inline(t) {
    t = esc(t);
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (m, alt, src) { return '<img src="' + safeUrl(src) + '" alt="' + alt + '" loading="lazy">'; });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, txt, href) { return '<a href="' + safeUrl(href) + '">' + txt + "</a>"; });
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    return t;
  }
  function plain(t) {
    return t.replace(/```[\s\S]*?```/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`]/g, "").replace(/^#+\s*|^>\s*|^[-*+]\s+|^\d+\.\s+/gm, "").replace(/\s+/g, " ").trim();
  }
  function blocks(src) {
    return src.replace(/\r\n?/g, "\n").split(/\n\s*\n/).map(function (b) { return b.replace(/^\n+|\s+$/g, ""); }).filter(Boolean);
  }
  var formCount = 0;
  function cards(body) {
    return '<ul class="md-cards">' + body.split("\n").filter(function (l) { return l.trim(); }).map(function (l) {
      var p = l.replace(/^[-*]\s*/, "").split("|").map(function (x) { return x.trim(); });
      var ic = ICONS[p[0]] ? p.shift() : "";
      return '<li class="md-card">' + (ic ? '<span class="md-card-ico">' + icon(ic) + "</span>" : "") +
        '<span class="md-card-title">' + inline(p[0] || "") + "</span>" + (p[1] ? '<span class="md-card-text">' + inline(p[1]) + "</span>" : "") + "</li>";
    }).join("") + "</ul>";
  }
  function form(body) {
    var parts = body.split(/\n-{3,}\n/), meta = {}, fields = parts[1] !== undefined ? parts[1] : "";
    parts[0].split("\n").forEach(function (l) { var i = l.indexOf(":"); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
    var n = ++formCount;
    var html = '<form class="md-form" data-subject="' + esc(meta.subject || meta.title || "Message from the website") + '" novalidate>' +
      (meta.title ? '<h3 class="md-form-title">' + inline(meta.title) + "</h3>" : "") +
      (meta.text ? '<p class="md-form-text">' + inline(meta.text) + "</p>" : "") + '<div class="md-form-grid">';
    fields.split("\n").filter(function (l) { return l.trim(); }).forEach(function (l, i) {
      var p = l.replace(/^[-*]\s*/, "").split("|").map(function (x) { return x.trim(); });
      var label = p[0], type = (p[1] || "text").toLowerCase(), req = /\*$/.test(label);
      label = label.replace(/\s*\*$/, "");
      var id = "f" + n + "-" + i, attrs = ' id="' + id + '" name="' + esc(label) + '"' + (req ? " required" : "");
      var input = type === "long" ? "<textarea" + attrs + ' rows="4"></textarea>' :
        '<input type="' + (/^(email|number|tel|date)$/.test(type) ? type : "text") + '"' + attrs + (type === "number" ? ' min="0" step="any"' : "") + ">";
      html += '<div class="md-field' + (type === "long" ? " wide" : "") + '"><label for="' + id + '">' + esc(label) + (req ? ' <span class="req" aria-hidden="true">*</span>' : "") + "</label>" + input + "</div>";
    });
    html += '</div><input type="text" name="_honey" class="md-honey" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="md-form-foot"><button type="submit" class="dl-btn">' + icon("send") + "<span>" + esc(meta.button || "Send") + '</span></button><p class="md-form-status" role="status"></p></div></form>';
    return html;
  }
  // Audio and video players. kind() tells which player a file address needs.
  function kind(src) {
    if (/^https?:\/\/(www\.)?(youtube\.com\/watch\?|youtu\.be\/|youtube\.com\/embed\/)/i.test(src)) return "youtube";
    if (/\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)(\?|#|$)/i.test(src)) return "audio";
    if (/\.(mp4|m4v|webm|ogv|mov)(\?|#|$)/i.test(src)) return "video";
    return "";
  }
  function player(src, caption, poster) {
    var k = kind(src), el;
    if (k === "youtube") {
      var id = (/(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/.exec(src) || [])[1];
      if (!id) return "";
      el = '<div class="md-video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + esc(caption || "Video") +
        '" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    } else if (k === "video") {
      el = '<video controls preload="metadata" playsinline src="' + safeUrl(fileUrl(src)) + '"' + (poster ? ' poster="' + safeUrl(poster) + '"' : "") + "></video>";
    } else if (k === "audio") {
      el = '<audio controls preload="metadata" src="' + safeUrl(fileUrl(src)) + '"></audio>';
    } else return "";
    return '<figure class="md-media md-' + (k === "audio" ? "audio" : "video") + '">' + (k === "audio" ? '<span class="md-media-ico">' + icon("audio") + "</span>" : "") +
      el + (caption ? "<figcaption>" + inline(caption) + "</figcaption>" : "") + "</figure>";
  }
  // ```defs block: one "Label | text" pair per line, shown as a definition list.
  function defs(body) {
    return '<dl class="md-defs">' + body.split("\n").filter(function (l) { return l.trim(); }).map(function (l) {
      var i = l.indexOf("|");
      return "<div><dt>" + inline(i < 0 ? l.trim() : l.slice(0, i).trim()) + "</dt><dd>" + inline(i < 0 ? "" : l.slice(i + 1).trim()) + "</dd></div>";
    }).join("") + "</dl>";
  }
  function html(src) {
    var fenced = [];
    src = src.replace(/\r\n?/g, "\n").replace(/^```(cards|form|defs)[^\n]*\n([\s\S]*?)\n```[ \t]*$/gm, function (m, kind, body) {
      fenced.push(kind === "cards" ? cards(body) : kind === "defs" ? defs(body) : form(body));
      return "\n\n\u0000" + (fenced.length - 1) + "\u0000\n\n";
    });
    return blocks(src).map(function (b) {
      var f = /^\u0000(\d+)\u0000$/.exec(b);
      if (f) return fenced[+f[1]];
      var h = /^(#{1,4})\s+(.*)$/.exec(b);
      if (h && b.indexOf("\n") < 0) { var n = Math.min(h[1].length + 1, 4); return "<h" + n + ">" + inline(h[2]) + "</h" + n + ">"; }
      if (/^(-{3,}|\*{3,})$/.test(b)) return "<hr>";
      var pm = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(b);
      if (pm && kind(pm[2])) return player(pm[2], pm[1]);
      var lines = b.split("\n");
      if (lines.every(function (l) { return /^[-*+]\s+/.test(l); })) return "<ul>" + lines.map(function (l) { return "<li>" + inline(l.replace(/^[-*+]\s+/, "")) + "</li>"; }).join("") + "</ul>";
      if (lines.every(function (l) { return /^\d+\.\s+/.test(l); })) return "<ol>" + lines.map(function (l) { return "<li>" + inline(l.replace(/^\d+\.\s+/, "")) + "</li>"; }).join("") + "</ol>";
      if (lines.every(function (l) { return /^>/.test(l); })) return "<blockquote><p>" + lines.map(function (l) { return inline(l.replace(/^>\s?/, "")); }).join("<br>") + "</p></blockquote>";
      return "<p>" + inline(lines.join(" ")) + "</p>";
    }).join("\n");
  }
  function parse(text) {
    var meta = {}, body = text.replace(/^﻿/, "");
    var m = /^---\s*\n([\s\S]*?)\n---\s*(\n|$)/.exec(body.replace(/\r\n?/g, "\n"));
    if (m) {
      m[1].split("\n").forEach(function (line) {
        var i = line.indexOf(":");
        if (i > 0) { var k = line.slice(0, i).trim(), v = line.slice(i + 1).trim(); meta[k] = v === "true" ? true : v === "false" ? false : v; }
      });
      body = body.replace(/\r\n?/g, "\n").slice(m[0].length);
    }
    return { meta: meta, md: body.trim(), body: blocks(body.replace(/```[\s\S]*?```/g, "")).map(plain).filter(Boolean) };
  }
  return { parse: parse, html: html, inline: inline, plain: plain, player: player, kind: kind };
})();

/*
  AUTHORS are read from the markdown files in the "authors" folder.
  A blog article names its author with "author: <file name>". Profile page: author.html?id=<file name>.
*/
var DEFAULT_AUTHOR = "pathan-tayar-editors";
function getAuthor(id) {
  var all = (typeof AUTHORS !== "undefined" && AUTHORS) || {};
  if (!id || !all.en || !all.en[id]) return null;
  var base = MD.parse(all.en[id]);
  var code = (typeof I18N !== "undefined" && I18N.lang.code) || "en";
  var tr = code !== "en" && all[code] && all[code][id] ? MD.parse(all[code][id]) : null;
  return {
    id: id,
    name: base.meta.name || id,
    role: (tr && tr.meta.role) || base.meta.role || "",
    image: base.meta.image || "",
    md: (tr && tr.md) || base.md
  };
}
function authorUrl(id) { return "author.html?id=" + encodeURIComponent(id); }

var ARTICLES = Object.keys((typeof CONTENT !== "undefined" && CONTENT.en) || {}).map(function (id) {
  var p = MD.parse(CONTENT.en[id]), m = p.meta;
  return {
    id: id, type: m.type || "article", group: m.group || "general",
    title: m.title || id, english: m.english || "",
    excerpt: m.excerpt || "", image: m.image || "", spotlight: m.spotlight === true, featured: Number(m.featured) || 0,
    file: m.file || "", filetype: m.filetype || (m.file ? String(m.file).split(".").pop().toUpperCase() : ""), filesize: m.filesize || "",
    // Date added, for blog articles: "2026-11-29" or "2026-11-29 20:30". Newest are shown first.
    date: /^\d{4}-\d{2}-\d{2}( \d{1,2}:\d{2})?$/.test(String(m.date || "").trim()) ? String(m.date).trim() : "",
    // Encyclopedia entries: grammar line, literal meaning, related entries (file names, comma separated).
    grammar: m.grammar || "", literal: m.literal || "",
    related: String(m.related || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean),
    poster: m.poster || "", imageCredit: m.imagecredit || "", imageSource: m.imagesource || "",
    // Which part of the photo to keep when it is cropped, e.g. "center 15%" (only letters, digits, % and spaces).
    imagePos: /^[\w% .-]{1,30}$/.test(m.imageposition || "") ? m.imageposition : "",
    // Every blog article has an author; it falls back to the editors when none is given.
    author: m.author || (m.type === "article" || !m.type ? DEFAULT_AUTHOR : ""),
    md: p.md, body: p.body.length ? p.body : [""]
  };
});

/*
  PAGES are read from the markdown files in the "pages" folder. They are not
  articles and do not appear in the library. Address: page.html?id=<file name>.
*/
function getPage(id) {
  var all = (typeof PAGES !== "undefined" && PAGES) || {};
  if (!all.en || !all.en[id]) return null;
  var base = MD.parse(all.en[id]);
  var code = (typeof I18N !== "undefined" && I18N.lang.code) || "en";
  var tr = code !== "en" && all[code] && all[code][id] ? MD.parse(all[code][id]) : null;
  return {
    id: id,
    title: (tr && tr.meta.title) || base.meta.title || id,
    subtitle: (tr && tr.meta.subtitle) || base.meta.subtitle || "",
    image: base.meta.image || "",
    icon: base.meta.icon || "",
    md: (tr && tr.md) || base.md
  };
}

/* Articles and pages shown in the menus of the top bar, in order. */
const MENUS = {
  teachings: [
    { label: "menu.truths", id: "four-noble-truths", icon: "wheel" },
    { label: "menu.path", id: "eightfold-path", icon: "path" },
    { label: "menu.creed", id: "theravada-creed", icon: "gem" },
    { label: "menu.more", href: "library.html?t=encyclopedia", icon: "more" }
  ],
  charity: [
    { page: "gift-of-dhamma" },
    { page: "support-monasteries" },
    { page: "support-the-team" }
  ]
};
