#!/bin/sh
# Copia a versão web do aplicativo para app/ e evita que o navegador use a antiga.
# Uso: tools/copiar_app.sh /caminho/do/procurou_achou/build/web/
set -eu
cd "$(dirname "$0")/.."
v=$(date +%Y%m%d%H%M%S)
rsync -a --delete --exclude /v --exclude canvaskit --exclude .last_build_id "$1" app/
sed -i '' "s#src=\"flutter_bootstrap.js\"#src=\"flutter_bootstrap.js?v=$v\"#" app/index.html
sed -i '' "s#\"main.dart.js\"#\"main.dart.js?v=$v\"#g" app/flutter_bootstrap.js

# Imagens grandes do celular ficam menores só no navegador.
menor() { [ -f "app/assets/assets/$1" ] && sips -Z "$2" "app/assets/assets/$1" >/dev/null; }
menor icons/app_icon_ios.png 256
menor branding/achou_beauty_icon.png 256
menor branding/achou_health_logo.png 512
menor branding/achou_beauty_logo.png 512

# Ícones e imagens de cada versão ficam em pasta própria: o navegador não usa
# os antigos com o aplicativo novo. A versão anterior fica para quem está com
# a página aberta.
mkdir -p "app/v/$v"
cp -R app/assets "app/v/$v/assets"
ls -1 app/v | sort -r | tail -n +3 | while read -r antiga; do rm -r "app/v/$antiga"; done
sed -i '' "s#_flutter.loader.load({#_flutter.loader.load({ config: { assetBase: \"/app/v/$v/\" },#" app/flutter_bootstrap.js
grep -q "assetBase: \"/app/v/$v/\"" app/flutter_bootstrap.js

# Baixa em paralelo o que antes esperava o aplicativo abrir.
pre="<link rel=\"preconnect\" href=\"https://www.gstatic.com\" crossorigin><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin><link rel=\"preconnect\" href=\"https://firestore.googleapis.com\" crossorigin><link rel=\"preload\" as=\"script\" href=\"main.dart.js?v=$v\">"
sed -i '' "s#</head>#$pre</head>#" app/index.html
grep -q "?v=$v" app/index.html
grep -q "main.dart.js?v=$v" app/flutter_bootstrap.js
echo "versao $v"
