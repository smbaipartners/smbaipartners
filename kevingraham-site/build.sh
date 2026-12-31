#!/bin/sh
# Builds kevingraham.info: the site at /, the Lab at /lab, the game at /california-trail
set -e
rm -rf out && mkdir -p out
cp -r kevingraham-site/. out/ && rm out/build.sh
cp -r lab out/lab
cp -r california-trail out/ && rm -f out/california-trail/README.md
# so the game finds its files with or without a trailing slash
sed -i 's|<head>|<head><base href="/california-trail/">|' out/california-trail/index.html
