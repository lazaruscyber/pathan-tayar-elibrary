#!/bin/sh
# Cloudflare Pages build step (build command: sh tools/publish.sh, output: dist).
# tools/publish.js writes the "dist" folder: the site files, a real page for every
# article, page and author in every language (with link previews and search data),
# sitemap.xml, robots.txt, llms.txt and 404.html. books/ and media/ are left out:
# they are served from Cloudflare R2 (FILE_HOST in js/articles.js).
set -e
node tools/publish.js
