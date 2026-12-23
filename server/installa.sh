#!/usr/bin/env bash
# Mette il portale Navigate su un server che ha gia' Caddy, accanto agli altri siti.
# Si puo' rilanciare: aggiorna le pagine e lascia stare il resto.
#   sudo bash installa.sh
set -euo pipefail

IP=${IP:-80.211.90.24}
CADDYFILE=${CADDYFILE:-/etc/caddy/Caddyfile}
SITO=${SITO:-/etc/caddy/navigatecore.caddy}
WEB=${WEB:-/var/www/navigatecore}
ADMIN=${ADMIN:-http://localhost:2019}
ALTRO_SITO=${ALTRO_SITO:-https://www.secondwavee.com}
ARCHIVIO=${ARCHIVIO:-https://codeload.github.com/digitalimpresys/Navigate-Flasher/tar.gz/refs/heads/main}
RICARICA=${RICARICA:-systemctl reload caddy}

stop() { echo "FERMO: $*" >&2; exit 1; }
stato() { curl -s -o /dev/null -m 20 -w '%{http_code}' "$ALTRO_SITO" || true; }

[ "$(id -u)" = 0 ] || stop "serve root: sudo bash $0"
for c in caddy curl tar python3 getent; do command -v "$c" >/dev/null || stop "manca il comando $c"; done
[ -f "$CADDYFILE" ] || stop "non trovo $CADDYFILE"

echo "1/5 Controllo il dominio"
for h in navigatecore.net www.navigatecore.net demo.navigatecore.net; do
  a=$(getent ahosts "$h" | awk '{print $1}' | sort -u | xargs || true)
  [ "$a" = "$IP" ] || stop "$h deve puntare solo a $IP, ora risponde: ${a:-niente}. Nulla e' stato cambiato."
done

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT

echo "2/5 Controllo la configurazione attuale di Caddy"
caddy adapt --config "$CADDYFILE" --adapter caddyfile >"$tmp/file.json" 2>"$tmp/err" || { cat "$tmp/err" >&2; stop "il Caddyfile attuale ha un errore. Nulla e' stato cambiato."; }
curl -sf "$ADMIN/config/" >"$tmp/attivo.json" || stop "Caddy non risponde su $ADMIN. Nulla e' stato cambiato."
python3 - "$tmp/file.json" "$tmp/attivo.json" <<'P' || stop "Caddy sta usando una configurazione diversa da $CADDYFILE: ricaricarla potrebbe cambiare gli altri siti. Nulla e' stato cambiato."
import json, sys
a, b = (json.load(open(f)) for f in sys.argv[1:])
sys.exit(a != b)
P
prima=$(stato)
echo "    $ALTRO_SITO risponde $prima"

echo "3/5 Scarico il portale"
curl -fsSL "$ARCHIVIO" | tar xz -C "$tmp" --no-same-owner
src=$(find "$tmp" -mindepth 1 -maxdepth 1 -type d | head -1)
mkdir "$tmp/web"
for d in index.html assets navigate-core junior flasher privacy firmware; do cp -r "$src/$d" "$tmp/web/"; done
chmod -R u=rwX,go=rX "$tmp/web"
mkdir -p "$(dirname "$WEB")"
rm -rf "$WEB.nuovo"; cp -r "$tmp/web" "$WEB.nuovo"; chmod 755 "$WEB.nuovo"
rm -rf "$WEB.vecchio"; if [ -d "$WEB" ]; then mv "$WEB" "$WEB.vecchio"; fi
mv "$WEB.nuovo" "$WEB"; rm -rf "$WEB.vecchio"

echo "4/5 Aggiungo il dominio a Caddy"
copia="$CADDYFILE.prima-di-navigatecore.$(date +%Y%m%d-%H%M%S)"
cp -p "$CADDYFILE" "$copia"
if [ -f "$SITO" ]; then cp -p "$SITO" "$tmp/sito"; fi
annulla() {
  cp -p "$copia" "$CADDYFILE"
  if [ -f "$tmp/sito" ]; then cp -p "$tmp/sito" "$SITO"; else rm -f "$SITO"; fi
}
install -m 644 "$src/server/navigatecore.caddy" "$SITO"
grep -qxF "import $SITO" "$CADDYFILE" || printf '\nimport %s\n' "$SITO" >>"$CADDYFILE"
if ! caddy adapt --config "$CADDYFILE" --adapter caddyfile >"$tmp/nuovo.json" 2>"$tmp/err" || ! grep -q '"demo.navigatecore.net"' "$tmp/nuovo.json"; then
  cat "$tmp/err" >&2; annulla; stop "configurazione non valida: rimessa quella di prima, Caddy non e' stato toccato."
fi
if ! $RICARICA; then annulla; $RICARICA || true; stop "Caddy ha rifiutato la configurazione: rimessa quella di prima."; fi

echo "5/5 Controllo gli altri siti"
sleep 2
dopo=$(stato)
if [ "$dopo" != "$prima" ]; then annulla; $RICARICA || true; stop "$ALTRO_SITO rispondeva $prima e ora $dopo: rimessa la configurazione di prima."; fi
echo "    $ALTRO_SITO risponde $dopo, come prima"
echo
echo "FATTO. Tra circa un minuto, il tempo del certificato:"
echo "  https://navigatecore.net"
echo "  https://demo.navigatecore.net"
echo "Copia del Caddyfile di prima: $copia"
