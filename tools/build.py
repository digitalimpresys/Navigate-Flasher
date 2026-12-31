#!/usr/bin/env python3
"""Builds every Navigate firmware and prepares the files the web flasher page serves.

For each board: runs PlatformIO in its project, merges boot loader, partition table and application into
one image (firmware/<id>.bin) and writes the manifest ESP Web Tools reads (firmware/<id>.json).
The Pico W is not an ESP board: its .uf2 file is copied as it is, to be dragged onto the RPI-RP2 drive.

Run from anywhere: python3 tools/build.py [--no-build] [--only board-id ...]
With --only just those boards are built; the others keep their files and their entry.
"""
import json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "firmware")
PROJECTS = os.path.abspath(os.path.join(HERE, "..", ".."))
PIO = os.path.expanduser("~/.platformio/penv/bin/pio")
PY = os.path.expanduser("~/.platformio/penv/bin/python")
ESPTOOL = os.path.expanduser("~/.platformio/packages/tool-esptoolpy/esptool.py")
BOOT_APP0 = os.path.expanduser("~/.platformio/packages/framework-arduinoespressif32/tools/partitions/boot_app0.bin")

# id, name shown on the page, project folder, PlatformIO environment, chip family, chip name for esptool
BOARDS = [
    ("tdeck-plus", "Navigate T-Deck Plus", "navigate-lilygo-tdeck-plus", "T-Deck", "ESP32-S3", "esp32s3"),
    ("heltec-v4-node", "Navigate node, Heltec V4", "navigate-heltec-node", "heltec_wifi_lora_32_V4", "ESP32-S3", "esp32s3"),
    ("heltec-v3-node", "Navigate node, Heltec V3", "navigate-heltec-node", "heltec_wifi_lora_32_V3", "ESP32-S3", "esp32s3"),
    ("heltec-v2-node", "Navigate node, Heltec V2", "navigate-heltec-node", "heltec_wifi_lora_32_V2", "ESP32", "esp32"),
    ("heltec-v3-segnalatore", "Segnalatore, Heltec V3", "navplotter-segnalatore", "heltec_wifi_lora_32_V3", "ESP32-S3", "esp32s3"),
    ("heltec-v2-segnalatore", "Segnalatore, Heltec V2", "navplotter-segnalatore", "heltec_wifi_lora_32_V2", "ESP32", "esp32"),
    ("heltec-v4-modem", "Navigate Linux modem, Heltec V4", "navplotter-linux/firmware/heltec-modem", "heltec_wifi_lora_32_V4", "ESP32-S3", "esp32s3"),
    ("heltec-v2-modem", "Navigate Linux modem, Heltec V2", "navplotter-linux/firmware/heltec-modem", "heltec_wifi_lora_32_V2", "ESP32", "esp32"),
    ("cyd-basic", "Navigate Core Basic, ESP32-32E 2.8\" 240x320 (CYD)", "navplotter-esp32-32e", "cyd-28", "ESP32", "esp32"),
    ("waveshare-lcd4", "Navigate Core Basic, Waveshare ESP32-S3-Touch-LCD-4 480x480", "navplotter-esp32-s3-touch-lcd-4", "waveshare-lcd4", "ESP32-S3", "esp32s3"),
    ("heltec-v4-radio", "Navigate radio for the Waveshare 480x480, Heltec V4", "navplotter-esp32-s3-touch-lcd-4/radio-v4", "heltec_wifi_lora_32_V4", "ESP32-S3", "esp32s3"),
    ("giroscopio-espnow", "Navigate Giroscopio Esp-Now", "esp-now/giroscopio-bno08x", "esp32dev", "ESP32", "esp32"),
    ("ponte-n2k-espnow", "Navigate Ponte NMEA 2000", "esp-now/ponte-nmea2000", "esp32dev", "ESP32", "esp32"),
]
# Folder names used before a repository was renamed: taken when the new folder is not there
OLD_FOLDERS = {"navigate-lilygo-tdeck-plus": "plotter-tdeck", "navplotter-esp32-s3-touch-lcd-4": "navplotter-waveshare-lcd4"}


def folder(project):
    top, _, rest = project.partition("/")
    if not os.path.isdir(os.path.join(PROJECTS, top)) and top in OLD_FOLDERS:
        top = OLD_FOLDERS[top]
    return os.path.join(top, rest) if rest else top


# Text shown after the version on the flasher page, for the boards whose entry has one
NOTES = {
    "waveshare-lcd4": "Navigate Core Basic con Waveshare ESP32-S3-Touch-LCD-4 480x480 (4\"): GPS, barche LoRa, chat, allarme di abbordo, carta dalla microSD, waypoint; WiFi proprio (Navigate-nome) con la pagina web e gli accessori; con la radio Heltec V4 (firmware qui sotto)",
    "heltec-v4-radio": "Radio per il Waveshare 480x480: GPS e LoRa (barche, chat) verso lo schermo in ESP-NOW. Dopo l'installazione premi RST sulla Heltec",
}
NOTES["cyd-basic"] = "Navigate Core Basic con la scheda ESP32-32E da 2,8\" 240x320 (CYD): GPS a filo sull'ingresso UART, carta dalla microSD, waypoint e rotte; WiFi proprio (Navigate-nome) con la pagina web e gli accessori; con la radio Heltec V4 (firmware qui sotto) anche barche LoRa e chat"
PICO = ("pico-w", "navplotter-pico-w", "pico-w")


def version_of(project):
    src = os.path.join(PROJECTS, project, "src", "main.cpp")
    if not os.path.exists(src):  # Arduino sketch (the ESP-NOW devices): the .ino in the project's subfolder
        import glob
        found = glob.glob(os.path.join(PROJECTS, project, "*", "*.ino"))
        src = found[0] if found else os.path.join(PROJECTS, project, "trasmettitore_imu", "trasmettitore_imu.ino")
    text = open(src, encoding="utf-8", errors="replace").read()
    m = re.search(r'#define\s+(?:FW_VERSION|FIRMWARE_VERSION)\s+"([^"]+)"', text)
    if m:
        return m.group(1)
    # No version in the source: the date of the last commit that touched it
    top = project.split("/")[0]
    date = subprocess.run(["git", "-C", os.path.join(PROJECTS, top), "log", "-1", "--format=%cs"], capture_output=True, text=True).stdout.strip()
    return date or "unknown"


def run(cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError("FAILED: %s\n%s\n%s" % (" ".join(cmd), r.stdout[-1500:], r.stderr[-1500:]))


def main():
    build = "--no-build" not in sys.argv
    only = sys.argv[sys.argv.index("--only") + 1:] if "--only" in sys.argv else []
    only = [a for a in only if not a.startswith("--")]
    os.makedirs(OUT, exist_ok=True)
    summary = []
    skipped = []
    try:  # entries of the previous run, kept for a board that fails to build
        old = {e["id"]: e for e in json.load(open(os.path.join(OUT, "versions.json")))}
    except Exception:
        old = {}
    for bid, name, project, env, family, chip in BOARDS:
      if only and bid not in only:
        if bid in old: summary.append(old[bid])
        continue
      try:
        project = folder(project)
        pdir = os.path.join(PROJECTS, project)
        if build:
            print("building", project, env, flush=True)
            run([PIO, "run", "-e", env], cwd=pdir)
        bdir = os.path.join(pdir, ".pio", "build", env)
        image = os.path.join(OUT, bid + ".bin")
        # The boot loader sits at 0x1000 on the ESP32 and at 0 on the ESP32-S3
        run([PY, ESPTOOL, "--chip", chip, "merge_bin", "-o", image,
             "0x1000" if chip == "esp32" else "0x0", os.path.join(bdir, "bootloader.bin"),
             "0x8000", os.path.join(bdir, "partitions.bin"),
             "0xe000", BOOT_APP0,
             "0x10000", os.path.join(bdir, "firmware.bin")])
        version = version_of(project)
        if bid in NOTES:
            version += " " + NOTES[bid]
        elif bid in old and " " in old[bid]["version"] and old[bid]["version"].split(" ")[0] == version:
            version = old[bid]["version"]      # same version as the last run: keep the note written by hand
        manifest = {"name": name, "version": version, "new_install_prompt_erase": True,
                    "builds": [{"chipFamily": family, "parts": [{"path": bid + ".bin", "offset": 0}]}]}
        json.dump(manifest, open(os.path.join(OUT, bid + ".json"), "w"), indent=1)
        summary.append({"id": bid, "name": name, "version": version, "size": os.path.getsize(image)})
        print("  %-24s %-8s %7d bytes" % (bid, version, os.path.getsize(image)), flush=True)
      except Exception as e:  # one board must not stop the others: its old files stay on the site
        print("  SKIPPED %s: %s" % (bid, str(e)[:600]), flush=True)
        skipped.append(bid)
        if bid in old:
            summary.append(old[bid])

    bid, project, env = PICO
    if only and bid not in only:
        if bid in old: summary.append(old[bid])
        json.dump(summary, open(os.path.join(OUT, "versions.json"), "w"), indent=1)
        print("\nDONE. Built: %s" % ", ".join(only))
        return
    pdir = os.path.join(PROJECTS, project)
    try:
        if build:
            print("building", project, env, flush=True)
            run([PIO, "run", "-e", env], cwd=pdir)
        uf2 = os.path.join(pdir, ".pio", "build", env, "firmware.uf2")
        shutil.copy(uf2, os.path.join(OUT, bid + ".uf2"))
        summary.append({"id": bid, "name": "Navigate node, Raspberry Pi Pico W", "version": version_of(project), "size": os.path.getsize(uf2)})
        print("  %-24s %-8s %7d bytes" % (bid, summary[-1]["version"], os.path.getsize(uf2)), flush=True)
    except Exception as e:
        print("  SKIPPED %s: %s" % (bid, str(e)[:600]), flush=True)
        skipped.append(bid)
        if bid in old:
            summary.append(old[bid])
    json.dump(summary, open(os.path.join(OUT, "versions.json"), "w"), indent=1)
    print("\nDONE. Boards left as they were (not built): %s" % (", ".join(skipped) or "none"))


if __name__ == "__main__":
    main()
