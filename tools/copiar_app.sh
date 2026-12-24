#!/bin/sh
# Copia a versão web do aplicativo para app/ e evita que o navegador use a antiga.
# Uso: tools/copiar_app.sh /caminho/do/procurou_achou/build/web/
set -eu
cd "$(dirname "$0")/.."
v=$(date +%Y%m%d%H%M%S)
rsync -a --delete --exclude canvaskit --exclude .last_build_id "$1" app/
sed -i '' "s#src=\"flutter_bootstrap.js\"#src=\"flutter_bootstrap.js?v=$v\"#" app/index.html
sed -i '' "s#\"main.dart.js\"#\"main.dart.js?v=$v\"#g" app/flutter_bootstrap.js
grep -q "?v=$v" app/index.html
grep -q "main.dart.js?v=$v" app/flutter_bootstrap.js
echo "versao $v"
