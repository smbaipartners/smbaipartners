#!/bin/sh
# Builds lab.kevingraham.info: the lab page at /, the game at /california-trail
set -e
rm -rf out && mkdir -p out
cp -r lab/index.html lab/favicon.svg lab/og.jpg lab/img out/
cp -r california-trail out/
# so the game finds its files with or without a trailing slash
sed -i 's|<head>|<head><base href="/california-trail/">|' out/california-trail/index.html
