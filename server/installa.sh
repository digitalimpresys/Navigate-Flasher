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
ARCHIVIO=${ARCHIVIO:-https://codeload.github.com/digitalimpresys/Navigate-Flasher/tar.gz/refs/heads/main}
# Senza attendere: Caddy usa subito la configurazione nuova, ma finisce la ricarica solo quando si
# chiudono le connessioni gia' aperte, e puo' metterci minuti.
RICARICA=${RICARICA:-systemctl reload --no-block caddy}

stop() { echo "FERMO: $*" >&2; exit 1; }
# Risposta di ogni sito gia' presente, chiesta a questo server: "nome codice"
stati() {
  while read -r h; do
    echo "$h $(curl -s -o /dev/null -m 15 --resolve "$h:443:127.0.0.1" -w '%{http_code}' "https://$h/" || true)"
  done <"$tmp/siti"
}
# Caddy usa la configurazione nuova? si', no, oppure attesa: finche' la ricarica non finisce non risponde.
caricata() {
  if [ "$(curl -s -o /dev/null -m 5 --resolve navigatecore.net:443:127.0.0.1 -w '%{http_code}' https://navigatecore.net/ || true)" != 000 ]; then echo si; return; fi
  local r=0
  curl -sf -m 3 "$ADMIN/config/" -o "$tmp/ora.json" || r=$?
  if [ $r = 28 ]; then echo attesa
  elif [ $r = 0 ] && grep -q '"demo.navigatecore.net"' "$tmp/ora.json"; then echo si
  else echo no; fi
}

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
curl -sf -m 20 "$ADMIN/config/" >"$tmp/attivo.json" || stop "Caddy non risponde su $ADMIN, forse sta finendo una ricarica: riprovare tra 5 minuti. Nulla e' stato cambiato."
python3 - "$tmp/file.json" "$tmp/attivo.json" <<'P' || stop "Caddy sta usando una configurazione diversa da $CADDYFILE: ricaricarla potrebbe cambiare gli altri siti. Nulla e' stato cambiato."
import json, sys
a, b = (json.load(open(f)) for f in sys.argv[1:])
sys.exit(a != b)
P
python3 - "$tmp/file.json" >"$tmp/siti" <<'P'
import json, sys
def nomi(x):
    if isinstance(x, dict):
        for k, v in x.items():
            if k == 'host' and isinstance(v, list): yield from v
            else: yield from nomi(v)
    elif isinstance(x, list):
        for v in x: yield from nomi(v)
print(*sorted({h for h in nomi(json.load(open(sys.argv[1]))) if '*' not in h and not h.endswith('navigatecore.net')}), sep='\n')
P
sed -i '/^$/d' "$tmp/siti"
stati >"$tmp/prima"
sed 's/^/    /' "$tmp/prima"

echo "3/5 Scarico il portale"
curl -fsSL "$ARCHIVIO" | tar xz -C "$tmp" --no-same-owner
src=$(find "$tmp" -mindepth 1 -maxdepth 1 -type d | head -1)
mkdir "$tmp/web"
for d in index.html assets navigate-core junior basic accessori flasher privacy firmware; do cp -r "$src/$d" "$tmp/web/"; done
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
if cmp -s "$tmp/nuovo.json" "$tmp/file.json"; then
  echo "    c'era gia': Caddy non va ricaricato"
else
  $RICARICA || true
  for _ in $(seq 20); do
    esito=$(caricata)
    if [ "$esito" = si ]; then break; fi
    sleep 1
  done
  if [ "$esito" = no ]; then annulla; $RICARICA || true; stop "Caddy non ha preso la configurazione nuova: rimessa quella di prima."; fi
fi

echo "5/5 Controllo gli altri siti"
for _ in $(seq 6); do
  stati >"$tmp/dopo"
  if cmp -s "$tmp/prima" "$tmp/dopo"; then break; fi
  sleep 5
done
if ! cmp -s "$tmp/prima" "$tmp/dopo"; then
  diff "$tmp/prima" "$tmp/dopo" >&2 || true
  annulla; $RICARICA || true
  stop "un altro sito risponde in modo diverso (sopra: < prima, > dopo): rimessa la configurazione di prima."
fi
echo "    rispondono come prima"

echo "Aspetto i certificati del dominio nuovo"
mancano=
for h in navigatecore.net www.navigatecore.net demo.navigatecore.net; do
  c=000
  for _ in $(seq 20); do
    c=$(curl -s -o /dev/null -m 5 --resolve "$h:443:127.0.0.1" -w '%{http_code}' "https://$h/" || true)
    if [ "$c" != 000 ]; then break; fi
    sleep 3
  done
  echo "    $h $c"
  if [ "$c" = 000 ]; then mancano=1; fi
done
echo
if [ -n "$mancano" ]; then
  echo "FATTO, ma manca ancora un certificato (codice 000). Caddy riprova da solo: non rilanciare lo script."
else
  echo "FATTO: https://navigatecore.net e https://demo.navigatecore.net"
fi
echo "Copia del Caddyfile di prima: $copia"
