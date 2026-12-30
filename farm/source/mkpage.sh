set -e
mkdir -p out; { cat ui.html; echo '<script>'; cat app.js; echo '</script>'; } > out/page.html
{ echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="robots" content="noindex"><style>[hidden]{display:none!important}</style></head><body>'; cat out/page.html; echo '</body></html>'; } > out/index.html
cp clay.bin anime.bin out/
