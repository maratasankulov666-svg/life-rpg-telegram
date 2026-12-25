#!/usr/bin/env bash
# Собирает и рендерит сцену «Комната героя». Запуск: tools/blender/build.sh <рабочая папка> [доп. параметры room.py]
# Материалы не хранятся в репозитории (около 250 МБ), скрипт скачивает их сам.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; w="${1:?укажи рабочую папку}"; shift || true
mkdir -p "$w"/{tex,out,snow,ph}; w="$(cd "$w" && pwd)"; cp "$here"/{room,hero,tex,ph}.py "$w"; cd "$w"
[ -d v ] || { python3 -m venv v; v/bin/pip install -q bpy==5.3.1 pillow; }
# Герой: Snow, автор Blender Studio, CC-BY 4.0
[ -f snow.zip ] || curl -fsSL https://studio.blender.org/download-source/files/f0/18/f018ab9b9af1b33ce5ce1ae13fa7582b-6.zip -o snow.zip
[ -d "snow/Snow v4.3" ] || unzip -q snow.zip -d snow
# Мебель и покрытия: Poly Haven, CC0
python3 ph.py Camera_01 Ukulele_01 alarm_clock_01 binder_notebook boombox desk_lamp_arm_01:2k pachira_aquatica_01 potted_plant_01 potted_plant_02 potted_plant_04 stationery_supplies throw_pillows_01 wooden_table_02:2k herringbone_parquet:2k wood_floor_deck:2k
[ -f tex/city.png ] || v/bin/python tex.py "$w/tex"
v/bin/python room.py out="$w/out/room.png" s=1.5 spp=160 head=-30 tilt=3 "lip=ACT-Lips_Corner.L,-.012,.016,0;ACT-Lips_Corner.R,.012,.016,0;MSTR-Eyebrow.L,0,.004,0;MSTR-Eyebrow.R,0,.004,0" "$@"
