#!/bin/sh
# Cloudflare Pages build step. Copies only the files visitors need into "dist".
# Left out on purpose: notes and tools, the markdown sources (already bundled
# into js/content.js), and books/ and media/ (served from Cloudflare R2, see
# FILE_HOST in js/articles.js; Pages refuses files over 25 MiB).
set -e
rm -rf dist
mkdir dist
cp ./*.html dist/
cp -R css js fonts dist/
echo "Published $(find dist -type f | wc -l) files to dist/"
