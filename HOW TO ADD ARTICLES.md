# How to add or edit an article

Every article is one markdown file in the `articles` folder. You never need to touch the HTML or the scripts.

## 1. Make the file

Create a new file in `articles`, for example `articles/metta.md`.
The file name (without `.md`) becomes the page address: `article.html?id=metta`.
Use lowercase letters, numbers and hyphens only.

## 2. Write the details at the top, then the text

```
---
type: article
group: general
date: 2026-11-30
author: pathan-tayar-editors
title: Mettā
english: Loving-kindness
---
First paragraph of the article.

Second paragraph. Leave an empty line between paragraphs.
```

Details you can use at the top:

| Detail | What it does |
|---|---|
| `type` | `article`, `book` or `media` |
| `group` | the section inside the type. Articles: `general`, `charity`. Books: `suttanta`, `abhidhamma`, `commentary`, `manual`. Media: `video`, `audio` |
| `title` | the Pāli title |
| `english` | the English rendering shown under the title |
| `date` | for blog articles (type `article`): the day it was added, as `2026-11-29`, or with a time as `2026-11-29 20:30`. In the library, blog articles are listed newest first |
| `author` | for blog articles (type `article`): the author’s file name from the `authors` folder, for example `pathan-tayar-editors`. If left out, Pathan Tayar Editors is used |
| `image` | optional photo address shown at the top |
| `imagecredit` | optional photo credit shown on the photo, for example `Photo: Ermell, CC BY-SA 4.0`. Needed for CC BY and CC BY-SA photos |
| `imageposition` | optional: which part of the photo to keep when it is cropped into the wide header, for example `center 15%` to keep the top |
| `imagesource` | optional link for the credit, usually the photo’s Wikimedia Commons page |
| `excerpt` | optional short text, used when the article is shown on the home page (Spotlight or Featured) |
| `spotlight` | `true` on the one blog article shown at the top of the home page (Spotlight article) |
| `featured` | `1`, `2` or `3` on the blog articles shown in the home page Featured section, in that order |
| `file` | for books: the file to download, for example `books/milindapanha.pdf`. For media: the audio or video file, for example `media/sirasmin-gatha.mp3`. It plays at the top of the page and gets a download button. A YouTube link also works (it plays, but has no download button) |
| `poster` | for videos: optional picture shown before the video plays |
| `filetype` | optional, for example `PDF` (taken from the file name if left out) |
| `filesize` | for example `88 MB` |
| `cover` | for books: a picture of the cover, for example `img/covers/dhammapada.jpg`. Shown on the book page and in Latest Books on the home page |

## 3. Formatting in the text

- `## Heading` and `### Smaller heading`
- `**bold**` and `*italic*`
- `[link text](article.html?id=kamma)`
- `![description](img/photo.jpg)` for a picture
- `![caption](media/talk.mp3)` on its own line for an audio player, `![caption](media/talk.mp4)` for a video player, or `![caption](https://www.youtube.com/watch?v=...)` for a YouTube video. Audio: mp3, m4a, ogg, wav. Video: mp4, webm
- Lines starting with `- ` make a list, `1. ` a numbered list
- A line starting with `> ` is a quotation. Several `> ` lines in a row make one quotation, each on its own line (for example the Pāli, then the English)
- `---` on its own line draws a divider

## 4. Translations (optional)

Put a file with the same name in the language folder, for example `articles/es/metta.md`:

```
---
english: Amor benevolente
---
Texto del artículo en español.
```

Only `title`, `english`, `excerpt` and the text are read from a translation. Anything missing falls back to the English file.
Language folders: `es` Español, `pt` Português, `hi` Hindī, `ur` اردو, `ar` العربية, `fr` Français, `tr` Türkçe.

## 5. Update the library

Double-click **Update library.command** in the site folder (on Linux or Windows, run `python3 tools/build.py` in the site folder instead). A window shows how many articles were found. Then reload the page in your browser.

The first time, macOS may say it cannot open the file. If so, right-click it, choose Open, then Open again. After that, a double-click works.

Files whose names start with `_` are skipped, so you can keep drafts as `_draft.md`.

# Media (audio and video)

Put the audio or video file in the `media` folder and write a media article for it:

```
---
type: media
group: audio
title: Sirasmin Gatha
english: A Pāli protection gāthā
file: media/sirasmin-gatha.mp3
filesize: 76 MB
---
Text about the recording.
```

Keep each file under 100 MB so GitHub accepts it. Long recordings can be made smaller, for example as a 64 kbps mono MP3.
On the search page each section (Video, Audio, ...) is a checkbox. All are ticked at first; untick the ones you don't want.

# Questions (Q&A)

"Q&A" in the top bar opens the questions. Each question is its own file in the `articles` folder, and has its own page:

```
---
type: question
group: basics
order: 1
title: Who was the Buddha?
excerpt: The short answer, in two or three sentences. It is shown under the question in the list, in search results and at the top of the question's page.
date: 2026-12-02
---
The full answer, as ordinary paragraphs.
```

- `group` is the section: `basics` (The Basics), `practice` (Practice) or `kamma` (Kamma and Rebirth).
- `order` sets the order inside the section (1 comes first). Without it, questions are sorted A to Z.
- The title is the question itself, with its question mark.
- Translations go in `articles/<code>/<same name>.md` with `title`, `excerpt` and the text, the same as blog articles.
- The question's page shows up to four more questions under the answer, from the same section first.

# Authors

Every blog article (type `article`) shows its author under the title, with an author icon. Clicking the name opens the author’s page, which lists every article they wrote.

Each author is one file in the `authors` folder. The file name is what articles use in their `author:` line, and the page address is `author.html?id=<file name>`.

```
---
name: Pathan Tayar Editors
role: Editorial team
image: optional photo address (the author icon is used if left out)
---
A short introduction to the author.
```

Translations go in `authors/es/`, `authors/fr/` and so on, like pages (`role` and the text are read from them). After adding an author, update the library as usual.

# Pages (not articles)

Pages such as **Give the Gift of Dhamma** live in the `pages` folder. They work exactly like articles (same markdown, same translations in `pages/es/`, `pages/fr/` and so on) but they never appear in the library.

```
---
title: Support Monasteries
subtitle: optional line under the title
image: optional photo address
---
Text of the page.
```

The address of a page is `page.html?id=<file name>`, for example `page.html?id=gift-of-dhamma`.

The Gift of Dhamma page has `layout: give` at the top. Its markdown keeps the usual blocks, and the page arranges them: the first line (the Dhammapada verse, with its reference in brackets) is shown as a quote beside the `image:` photo (with `imagecredit:` and `imagesource:` under it), each ```form becomes one of the "Ways to give" tabs, and the ```cards block is shown beside them under its heading.
After adding or editing a page, double-click **Update library.command** as usual.

A page can also have `icon:` (shown in the Charity menu and on the photo at the top). See the icon names below.

# Extra blocks for articles and pages

## Icon cards

````
```cards
book | Buying Dhamma books
send | Distributing Dhamma books | optional small text
```
````

Each line is one card: an icon name, a title, and optional small text, separated by `|`.

## Forms (sent by email to lyan.lha23@gmail.com)

````
```form
title: Send a printed Dhamma book
text: optional line under the title
subject: Gift of Dhamma: printed book
button: Send
---
Your name *
Your email * | email
Recipient's postal address * | long
Message | long
```
````

One field per line. A `*` at the end makes it required. After `|` you can choose the kind of field: `email`, `long` (several lines), `number`, `tel` or `date`. Plain text is used if nothing is given.

When the site is opened from your computer, pressing Send opens your email app with the message filled in. Once the site is online, the form sends the email by itself through FormSubmit. The very first message sent that way asks you (by email to lyan.lha23@gmail.com) to confirm the form once.

## Icon names

gift, book, books, send, video, hands, monastery, repair, build, bowl, globe, heart, team, laptop, mail, search, article, wheel, path, gem, more, question

# Large files (books and audio) on the live website

The live website is hosted on Cloudflare Pages, which refuses any file over 25 MB. So books and media are stored in Cloudflare R2 (bucket `pathan-tayar-files`, address `https://files.pathantayar.com`).

When you add a book or recording:

1. Upload the file to the R2 bucket, into the `books` or `media` folder.
2. In the article write the same folder and file name, for example `file: books/theravada_basics.pdf`.

Do not put these files in the site folder: they are not kept on GitHub (the `books/` and `media/` folders are ignored), and the site always fetches them from R2, also when opened from your computer.

The address is set once, as `FILE_HOST` at the top of `js/articles.js`.

# Link previews and search engines

Every article, page and author automatically gets its own preview (for Discord, WhatsApp, X and others) and search engine data when Cloudflare builds the site. Nothing extra is needed.

- The preview title and text come from `title`, `english` and `excerpt` (or the first lines of the text).
- The preview picture is the `image:` of the article or page. Without one, the Pathan Tayar card is used.
- Online, pages have clean addresses such as `pathantayar.com/article/depression/` or `pathantayar.com/es/article/depression/`. Links written as `article.html?id=...` in markdown keep working.

# Fonts

Blog article text uses Literata, a typeface made for long reading (files in `fonts/`, licence `fonts/Literata-OFL.txt`). Arabic and Urdu pages keep their own fonts.

# Latest Books on the home page

The home page shows the four newest books that have a `file:`, newest `date:` first. Give every new book a `date:` (the day it is added) and a `cover:`.

# Smart search

The page `/search/` has one search box and looks through everything on the site at once: articles, books, media, questions, charity pages and authors. Nothing needs to be added for it: new markdown files are found automatically after you update the library.
