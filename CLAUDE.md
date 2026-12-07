# Pathan Tayar Dhamma E-Library: notes for Claude

Read this first. It explains how the site works, the owner's rules, and what was done in the last session.

## What the site is

A static website (plain HTML, CSS and JavaScript, no framework, no npm) for an orthodox Theravāda Buddhist library with a Burmese focus. It is a missionary site: most visitors are newcomers to Buddhism, so everything must be easy to understand and welcoming. It is hosted on GitHub (`lazaruscyber/pathan-tayar-elibrary`, branch `main`).

## How it is put together

- **Content is markdown.** `articles/` (library items), `pages/` (charity pages), `authors/` (author profiles). Each has language folders: `es`, `pt`, `hi`, `ur`, `ar`, `fr`, `tr`.
- **Build step.** The markdown is bundled into `js/content.js` (`CONTENT`, `PAGES`, `AUTHORS`). After any markdown change run `python3 tools/build.py` (Linux/Windows). The owner's Mac uses `Update library.command`, which runs `tools/build.js`; keep both builders in step.
- **Cache busting.** The HTML files load scripts and CSS with `?v=N`. Bump the number for every file you change (in all 5 HTML files: index, library, article, page, author).
- **Key files.** `js/articles.js` holds `TYPES` (library categories, each with a header `image`), icons, the markdown renderer `MD`, `ARTICLES` and `getAuthor`. `js/main.js` renders every page. `js/i18n.js` holds the English UI strings; `js/lang/<code>.js` hold the translated ones.
- **Library types.** `article` (called **blog articles**), `book` (PDF download), `media` (audio/video player plus download; files in `media/`).
- **Owner's guide.** `HOW TO ADD ARTICLES.md` documents every front-matter field and markdown block. Update it when you add a feature.
- **Preview.** `.claude/launch.json` has a `site` server (`python3 -m http.server 8765`).

## Hosting

- **Cloudflare Pages**, connected to the GitHub repository, branch `main`. Build command `sh tools/publish.sh`, output directory `dist`. Every push to `main` deploys.
- **Link previews and SEO (tools/publish.js).** The build writes a real HTML page for every article, page and author in all 8 languages at clean addresses: `/`, `/library/`, `/article/<id>/`, `/page/<id>/`, `/author/<id>/`, and the same under `/es/`, `/pt/`, `/hi/`, `/ur/`, `/ar/`, `/fr/`, `/tr/`. Each has its own title, description, Open Graph and Twitter tags (Discord and chat previews), canonical and hreflang links, JSON-LD (WebSite, Organization, BlogPosting, Book, AudioObject, BreadcrumbList) and the full text, so crawlers and chat apps need no JavaScript. It also writes `sitemap.xml`, `robots.txt`, `llms.txt` and `404.html`, and copies only `*.html`, `css/`, `js/`, `fonts/`, `img/`. All of it comes from the markdown, so new articles, pages and authors are covered automatically. A new page template (a new `*.html` file) must be added to `publish.js`.
- **Clean addresses in the browser.** Generated pages carry `data-lang`, `data-route` and `data-id` on `<html>` and `<base href="/">`. `js/i18n.js` (`cleanUrl`, `logical`, `withOpts`) rewrites every `article.html?id=x` style link to the clean address online and forwards old addresses; `I18N.pageId()` and `I18N.route()` give the current page. Opened from `file://`, the old `?id=` and `?lang=` addresses are used. Never match `[data-lang]` etc. without a tag name: `<html>` carries those attributes too.
- **Preview picture.** `img/og-default.png` (1200x630) is used when a page has no `image:`; favicons are in `img/`. `meta.description` in the UI strings is the site description.
- **Large files** (`books/`, `media/`) are not published by Pages (25 MiB limit). They live in Cloudflare R2, bucket `pathan-tayar-files`, served at `https://files.pathantayar.com/` with the same paths. `FILE_HOST` and `fileUrl()` at the top of `js/articles.js` always rewrite `books/...` and `media/...` paths to that address. These files are not in the repository (`books/` and `media/` are in `.gitignore`); the owner uploads them to R2 himself.
- Domain `pathantayar.com`, registered at Namecheap, DNS on Cloudflare.

## The owner's rules (also add these to Claude memory)

1. **Blog articles are only `type: article`.** Not books or media.
2. **Every blog article must be translated into all 7 site languages** (es, pt, hi in Latin script, ur, ar, fr, tr), in `articles/<code>/<id>.md`. A translation file holds only `title`, `english`, `excerpt` and the text. Translate the title too.
3. **Every blog article has a `date:`** (`2026-11-29`, optionally with a time). On the search page, the Articles filter shows blog articles as photo cards, newest first, without the A to Z bar.
4. **Every blog article has an author** (`author:` line, a file name in `authors/`). Current author for all of them: `pathan-tayar-editors`.
5. **How to write blog articles.** Write as a professional human author and orthodox Theravāda Buddhist: warm, flowing prose, real stories, accurate sutta references. No AI-sounding short sections with headings, no bullet lists of tips. Titles must be short and plain for newcomers ("Depression", "Good Friends", "The Purpose of Life").
6. **Photos.** Use photos that fit the topic. Never Mahayana or Tibetan monks. Use monks only if truly needed, and then only the orthodox Burmese Sangha. Wikimedia Commons works for finding free photos (Unsplash blocks automated access). For CC BY / CC BY-SA photos fill in `imagecredit` and `imagesource`.
7. **Media pages get nothing invented.** No type/duration labels or made-up details; only what the owner gives.
8. **Large files** go only to R2, never to GitHub. Long audio is stored as 64 kbps mono MP3.
9. **Always commit and push after every change**, without waiting to be asked (the owner asked for this on 2026-12-02).

## What was done in the last session (2026-11-29)

- **Media.** Added the `media` type (Video and Audio) in place of Encyclopedia in the Library menu, built-in audio/video players (also usable in markdown: `![caption](file.mp3)`, `.mp4` or a YouTube link), and two audio articles: Sirasmin Gatha and Patthana Pali.
- **Search page.** Section filters became checkboxes (no duplicate "All"); the header photo and icon change with the chosen category.
- **Books.** Added the Dhammapada, Treasury of Truth (`books/dhammapada.pdf`).
- **Home page.** The hero label is now "Spotlight article" (`spotlight: true`). The Featured section shows blog articles marked `featured: 1`, `2`, `3`.
- **Blog articles.** Removed all old blog articles. There are now three, all fully translated: The Purpose of Life (`purpose-of-life`), Good Friends (`good-friendship`) and Depression (`depression`). They have charity-style photo headers with photo credits; `imageposition:` chooses which part of a photo stays visible when cropped.
- **Authors.** Added the `authors/` folder, a byline with an author icon on blog articles, and `author.html` profile pages that list the author's articles.

## Session of 2026-11-30

- **Encyclopedia removed.** At the owner's request the encyclopedia was removed completely: its 13 entries and their translations, the `encyclopedia` type, the dictionary layout, the ```defs block and its UI strings. "View more" in the Buddha’s Teachings menu now opens the blog articles.
- **Buddha’s Teachings menu.** Now Noble Truths, Eightfold Path, Theravāda Creed (new) and View more. Each opens a blog article: `four-noble-truths`, `eightfold-path`, `theravada-creed` (refuges, the three recollections, the five precepts), all translated.
- **Wording.** Don't keep repeating "orthodox" on the site; it was removed from the description, footer, author bio, llms.txt and the share image.

## Session of 2026-12-02

- **Books.** Added The Teachings of the Buddha, Higher Level, volumes 1 and 2.

- **No "Everything" filter.** Each type has its own layout, so the search page always shows one type. Without `?t=` (e.g. a search from the top bar) it opens the type of the best match, otherwise Articles. The "Browse" dropdown item and the footer "Browse everything" link were removed.
- **Section filters.** Blog articles and books have no section filters (only Media has Video and Audio).
- **Smart search (experiment).** `search.html`, at `/search/` (and `/es/search/` etc.): one search box, no filters; it searches everything (library items, charity pages, authors) and lists the results under the box as options that open the item's own page (mouse, or arrow keys and Enter). Results show a picture (photo, cover or icon), the kind, the title, and a passage with the words found marked. It understands common other spellings (karma, dharma, nirvana, sutra, monk, nun, meditation, reincarnation) and simple word endings (giving, precepts). `search` is a route in `i18n.js` and `publish.js`. It is the first item of the Library dropdown, and the search box in the top bar (both forms, `hdr-search`) sends its words there.
- **New blog article: The World Is Burning** (`the-world-is-burning`), all 7 translations, now the Spotlight article. Header photo: a forest fire at night (National Park Service, public domain).
- **Charity.** Only one charity page is left, Give the Gift of Dhamma (`gift-of-dhamma`); Support Monasteries and Support The Team and their translations were removed. "Charity" in the top bar is a plain link to it (class `nav-charity`, no dropdown). The page has its own design (`layout: give`, `givePage()` in `main.js`): title and the Dhammapada 354 quote (no icon, no decorations) beside a framed photo (a Burmese-Pāli manuscript, Wellcome Collection, CC BY 4.0), then "Ways to give" as tabs, one per form, with "Where your gift goes" beside them.
- **Page height.** `fitMain()` in `main.js` gives `<main>` a minimum height of one window below the header (measured in script because of the 80% zoom on computer screens), so the footer always starts below the window on short pages.

## Session of 2026-12-04

- **Q&A removed.** At the owner's request the Q&A section was removed completely: the `question` type, the six questions and their translations, the Q&A link in the top bar, the forum layout and its styles and UI strings, and the QAPage data in `publish.js`.
- **Themes.** Site Options has a third choice, Theme: Light (the default, with its own designed palette and its own light header, menus and footer, see the "Light theme" blocks at the end of `style.css`) or Dark (the site's original colours). `I18N.theme()` / `I18N.setTheme()` in `i18n.js` keep the choice (`pt-theme` in localStorage, `pt-th` in window.name) and put `class="dark"` on `<html>` before the page is drawn; switching needs no reload. In `css/style.css` every page colour is a `--t-*` variable: light values in `:root`, the original dark values under `html.dark`. The light values are a small designed palette (the `--lt-*` variables at the top of the light `:root`: warm sand page, cream surfaces with a fine outline, darker sand for placeholders and the footer, four warm text tones, robe-red links; never plain white), not a flip of the dark ones. New colours must use these variables (or add a new pair) so both themes keep working.

- **Book pages redesigned.** The owner did not like the old layout and wanted less information. A book page (`bk-page`) now has the cover large in a band of its own, then the title, the `english:` line, only the first sentence of the text, a Download button (no file type or size), and a "More books" shelf (`shelfBook()`, shared with the home page).

## Session of 2026-12-05

- **Books.** Added the Bhāra Sutta, the Venerable Mahāsi Sayādaw’s discourse on the burden (`bhara-sutta`, file `books/bhara_sutta.pdf` in R2, cover `img/covers/bhara-sutta.jpg` from the scan’s first page), translated into all 7 languages.
- **Book pages.** The Read online button was removed (with its `book.read` strings and `bk-read` styles); book pages have only the Download button.

## Session of 2026-12-06

- **Books.** Added the Mālukyaputta Sutta, the Venerable Mahāsi Sayādaw’s discourse on that sutta (`malukyaputta-sutta`, file `books/malukyaputta_sutta.pdf` in R2, cover `img/covers/malukyaputta-sutta.jpg`), translated into all 7 languages. Also the Dhammadāyāda Sutta, his discourse on MN 3, translated by U Aye Maung (`dhammadayada-sutta`, file `books/dhammadayada_sutta.pdf`, cover `img/covers/dhammadayada-sutta.jpg`), all 7 languages.
- **Latest Books.** The home shelf (`.book-shelf`) now shows the five newest books in five equal columns across the full row (it showed four in a five-wide row, leaving an empty space on the right). On phones (2 columns) the fifth is hidden.
- **No hover effects on books.** Book covers on shelves (home Latest Books, More books, the Books search page) no longer lift, change shadow or underline the title on hover. The owner does not want hover animations on books.
- **No shadows on books.** Book covers (`.shelf-cover` on shelves and the Books search page, `.bk-cover` on book pages) have no box shadow.
- **Builders.** `tools/build.js` is a Mac JXA script (`ObjC`) and does not run under Node; on Linux use only `tools/build.py`.

## Open points

- The Articles section still has a "Charity" section with no articles in it.
- The Media category's header photo on the search page is a stand-in (pagodas); the owner may supply a better one.
