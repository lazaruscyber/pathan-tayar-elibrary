#!/usr/bin/env python3
"""Same as tools/build.js, for Linux or Windows: bundles the articles, pages and authors folders into js/content.js.

Run from the site folder:  python3 tools/build.py
"""
import json
import os
import re
import sys

root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def is_article(name):
    return name.lower().endswith(".md") and not name.startswith("_")


def collect(d):
    content = {"en": {}}
    for name in sorted(os.listdir(d)):
        p = os.path.join(d, name)
        if is_article(name) and os.path.isfile(p):
            content["en"][name[:-3]] = open(p, encoding="utf-8").read()
        elif re.fullmatch(r"[a-z]{2}", name) and os.path.isdir(p):
            content[name] = {}
            for f in sorted(os.listdir(p)):
                if is_article(f):
                    content[name][f[:-3]] = open(os.path.join(p, f), encoding="utf-8").read()
    return content


content = collect(os.path.join(root, "articles"))
pages = collect(os.path.join(root, "pages"))
authors = collect(os.path.join(root, "authors"))
out = ('/* Made by "Update library.command" from the articles folder. Do not edit by hand. */\n'
       "var CONTENT = " + json.dumps(content, indent=1, ensure_ascii=False) + ";\n"
       "var PAGES = " + json.dumps(pages, indent=1, ensure_ascii=False) + ";\n"
       "var AUTHORS = " + json.dumps(authors, indent=1, ensure_ascii=False) + ";\n")
with open(os.path.join(root, "js", "content.js"), "w", encoding="utf-8") as fh:
    fh.write(out)
print(f"Library updated: {len(content['en'])} articles, {len(pages['en'])} pages and {len(authors['en'])} authors.")
