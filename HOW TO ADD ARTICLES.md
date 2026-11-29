# How to add or edit an article

Every article is one markdown file in the `articles` folder. You never need to touch the HTML or the scripts.

## 1. Make the file

Create a new file in `articles`, for example `articles/metta.md`.
The file name (without `.md`) becomes the page address: `article.html?id=metta`.
Use lowercase letters, numbers and hyphens only.

## 2. Write the details at the top, then the text

```
---
type: encyclopedia
group: teachings
title: Mettā
english: Loving-kindness
---
First paragraph of the article.

Second paragraph. Leave an empty line between paragraphs.
```

Details you can use at the top:

| Detail | What it does |
|---|---|
| `type` | `article`, `book` or `encyclopedia` |
| `group` | the section inside the type. Articles: `general`, `charity`. Books: `suttanta`, `abhidhamma`, `commentary`, `manual`. Encyclopedia: `realities`, `analysis`, `teachings` |
| `title` | the Pāli title |
| `english` | the English rendering shown under the title |
| `image` | optional photo address shown at the top |
| `excerpt` | optional short text, used when the article is featured on the home page |
| `featured` | `true` on the one article shown in the home page hero |
| `file` | for books: the file to download, for example `books/milindapanha.pdf` |
| `filetype` | optional, for example `PDF` (taken from the file name if left out) |
| `filesize` | for example `88 MB` |

## 3. Formatting in the text

- `## Heading` and `### Smaller heading`
- `**bold**` and `*italic*`
- `[link text](article.html?id=kamma)`
- `![description](img/photo.jpg)` for a picture
- Lines starting with `- ` make a list, `1. ` a numbered list
- A line starting with `> ` is a quotation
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

Double-click **Update library.command** in the site folder. A window shows how many articles were found. Then reload the page in your browser.

The first time, macOS may say it cannot open the file. If so, right-click it, choose Open, then Open again. After that, a double-click works.

Files whose names start with `_` are skipped, so you can keep drafts as `_draft.md`.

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

The address of a page is `page.html?id=<file name>`, for example `page.html?id=support-monasteries`.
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

gift, book, books, send, video, hands, monastery, repair, build, bowl, globe, heart, team, laptop, mail, search, article, encyclopedia, wheel, path, more
