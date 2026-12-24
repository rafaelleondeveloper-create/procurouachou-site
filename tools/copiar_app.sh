#!/bin/sh
# Copia a versão web do aplicativo para app/ e evita que o navegador use a antiga.
# Uso: tools/copiar_app.sh /caminho/do/procurou_achou/build/web/
set -eu
cd "$(dirname "$0")/.."
v=$(date +%Y%m%d%H%M%S)
rsync -a --delete --exclude canvaskit --exclude .last_build_id "$1" app/
sed -i '' "s#src=\"flutter_bootstrap.js\"#src=\"flutter_bootstrap.js?v=$v\"#" app/index.html
sed -i '' "s#\"main.dart.js\"#\"main.dart.js?v=$v\"#g" app/flutter_bootstrap.js

# Imagens grandes do celular ficam menores só no navegador.
menor() { [ -f "app/assets/assets/$1" ] && sips -Z "$2" "app/assets/assets/$1" >/dev/null; }
menor icons/app_icon_ios.png 256
menor branding/achou_beauty_icon.png 256
menor branding/achou_health_logo.png 512
menor branding/achou_beauty_logo.png 512

# Baixa em paralelo o que antes esperava o aplicativo abrir.
pre="<link rel=\"preconnect\" href=\"https://www.gstatic.com\" crossorigin><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin><link rel=\"preconnect\" href=\"https://firestore.googleapis.com\" crossorigin><link rel=\"preload\" as=\"script\" href=\"main.dart.js?v=$v\">"
sed -i '' "s#</head>#$pre</head>#" app/index.html
grep -q "?v=$v" app/index.html
grep -q "main.dart.js?v=$v" app/flutter_bootstrap.js
echo "versao $v"
