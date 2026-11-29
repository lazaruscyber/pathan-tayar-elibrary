#!/bin/bash
# Double-click this file after adding or editing an article in the "articles" folder.
cd "$(dirname "$0")" || exit 1
osascript -l JavaScript tools/build.js "$(pwd)"
echo
read -n 1 -s -r -p "Press any key to close this window."
