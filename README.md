# Navigate portal and installer

The Navigate web site: home, Navigate Core, Navigate Core Junior, privacy and contacts, plus the installer. Plain static files with relative links, no build step: the same folder works on GitHub Pages and on any web server.

The installer (`flasher/`) is a web page that installs the Navigate firmware on a board straight from the browser, for people who do not want to deal with repositories and compilers. It uses [ESP Web Tools](https://esphome.github.io/esp-web-tools/): Chrome or Edge on a computer, a USB cable, one button per board.

On line at **https://digitalimpresys.github.io/Navigate-Flasher/** (GitHub Pages, repository [Navigate-Flasher](https://github.com/digitalimpresys/Navigate-Flasher); it used to be called Navplotter-Flasher).

The gyro compass ("Giroscopio Esp-Now": ESP32 + BNO08x sending over ESP-NOW) is built from `giroscopio-bno08x/` in the [Esp-Now](https://github.com/digitalimpresys/Esp-Now) repository, whose workflow also leaves `giroscopio-espnow.bin` in its `firmware` branch.

The NMEA 2000 bridge ("Ponte NMEA 2000": ESP32 + SN65HVD230 CAN transceiver, listen only, sending instruments, AIS ships and the heading over ESP-NOW) is built from `ponte-nmea2000/` in the same repository; its workflow leaves `ponte-n2k-espnow.bin` in the `firmware` branch.

The Heltec node (V4, V3 and V2) is built from its own repository, [Navigate-heltec-node](https://github.com/digitalimpresys/Navigate-heltec-node) (it used to be the `navplotter-heltec/` folder of the T-Deck repository, now [Navigate-lilygo-tdeck-plus](https://github.com/digitalimpresys/Navigate-lilygo-tdeck-plus)): `tools/build.py` expects it cloned as `navigate-heltec-node/` next to the other projects, and its workflow leaves `heltec-v4-node.bin`, `heltec-v3-node.bin` and `heltec-v2-node.bin` in its `firmware` branch.

The T-Deck Plus firmware comes from [Navigate-lilygo-tdeck-plus](https://github.com/digitalimpresys/Navigate-lilygo-tdeck-plus) (once Navplotter-tdeck-plus): `tools/build.py` expects it cloned as `navigate-lilygo-tdeck-plus/` next to this folder, and still accepts the old folder name `plotter-tdeck/`.

The Raspberry Pi Pico W is not an ESP board: the page offers its `.uf2` file, to be dragged onto the `RPI-RP2` drive.

## Files

- `index.html`: the home page. All pages are in Italian and English.
- `navigate-core/index.html`: Navigate Core, with the link to the demo.
- `privacy/index.html`: contacts and privacy of the site. `privacy/navigate-core-junior.html` is the app's privacy policy: its address is given to Google Play, so do not move it. The App Store listing points to `privacy/`.
- `flasher/index.html`: the installer for every board (it used to be the home page).
- `assets/portale.js`: address of the demo, Google Play and App Store links (`online: false` hides them) and public contacts, at the top of the file. `assets/portale.css`: shared style. `assets/img/`: screenshots and the official store badges, unmodified (`app-store-*.svg` from tools.applemediaservices.com, `google-play-*.png` from play.google.com).
- `assets/esp-web-tools/`: ESP Web Tools 10.5.2 (Apache-2.0), copied from `dist/web` of the npm package.
- `junior/index.html`: the page for Navigate Core Junior (T-Deck Plus, Heltec V3, V4 and V2, compass, NMEA 2000 bridge), with parts and wiring drawings, in Italian and English. It installs the same images from `firmware/`. The drawings come from the `wires` table in the page: when a pin changes in a firmware, change it there too.
- `junior/demo/`: the Junior demo, shown inside a tablet the visitor can turn. `app/` is a copy of `www/` from [App-Navigate-Core-Basic](https://github.com/digitalimpresys/App-Navigate-Core-Basic) made by `python3 tools/junior_demo.py`: do not edit it by hand, run the script again when the app changes. `web-demo.js` turns on the app's demo mode in the browser. It loads charts from OpenStreetMap and OpenSeaMap and weather from Open-Meteo.
- Visit counter: at the bottom of `index.html`, with the free Abacus service, one visit per browser. If it does not answer, nothing is shown.
- `firmware/<board>.bin`: one image per board, with boot loader, partition table and application merged, written at address 0.
- `firmware/<board>.json`: the manifest ESP Web Tools reads.
- `firmware/versions.json`: the versions shown on the page.
- `tools/build.py`: builds every firmware with PlatformIO from the projects next to this folder and fills `firmware/`.

## Updating

```
python3 tools/build.py
```

## Trying it

Web Serial only works on `https` or on `localhost`:

```
python3 -m http.server 8010 --bind 127.0.0.1
```

then open `http://localhost:8010` in Chrome.

## On navigatecore.net

The same files run on GitHub Pages and on the domain: `assets/portale.js` recognises the domain and there uses the `https` demo and the matching privacy text.

The server already has Caddy serving another site, so nothing is installed: `server/installa.sh` adds `server/navigatecore.caddy` to its configuration. It needs three A records (`navigatecore.net`, `www`, `demo`) pointing to the server, and no AAAA record:

```
curl -fsSLO https://raw.githubusercontent.com/digitalimpresys/Navigate-Flasher/main/server/installa.sh
sudo bash installa.sh
```

It stops without changing anything if the domain does not point there yet or if Caddy is running a configuration other than its file, keeps a copy of the Caddyfile, and puts it back if Caddy does not take the new one or another site changes its answer. Run it again to update the pages: Caddy is not reloaded when its configuration has not changed. It does not wait for the reload to end, because Caddy serves the new configuration at once but completes the reload only when the open connections close.

The privacy policy address given to Google Play is the GitHub Pages one: keep that copy on line until it has been changed there.

## Checked so far

The merged image for the Heltec V2 was written at address 0 with esptool, which is what the page does, and the board started. The installer page has been seen loading, with its buttons; an installation started from the page has not been tried yet.
