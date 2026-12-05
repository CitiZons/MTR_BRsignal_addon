"""Non-generating checks for the shipped fine-grid colour-light assets."""
from __future__ import annotations

import json
from pathlib import Path
from PIL import Image
from generate_colour_light_signals import ASSETS, ROOT, BLOCKS, TEXTURES, SUPPORT_IDS, MOUNT_IDS, bounds


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def quarter(value):
    return abs(value*4-round(value*4)) < 1e-8


def run():
    manifest = load(ASSETS / "models/colour_light_signals.json")
    assert manifest["grid"] == 64
    assert {h["id"] for h in manifest["heads"]} == {f"colour_light_{s}_{n}" for s in ("classic", "led") for n in range(1, 5)}
    assert {s["id"] for s in manifest["supports"]} == set(SUPPORT_IDS) | {"signal_mast_auto_"+part for part in ("single","bottom","middle","top")} | {base+"_connections_"+str(mask) for base in ("signal_arm_left","signal_arm_right","signal_wall_bracket","signal_gantry_beam") for mask in range(64)}
    assert {m["id"] for m in manifest["mounts"]} == set(MOUNT_IDS)
    checked, element_count = 0, 0
    for family in ("heads", "supports", "mounts"):
        for entry in manifest[family]:
            name = entry["model"].split(":", 1)[1]
            path = ASSETS / "models" / (name+".json")
            model = load(path)
            assert bounds(model["elements"]) == entry["bounds"], entry["id"]
            for e in model["elements"]:
                assert "rotation" not in e, (path, e["name"])
                for key in ("from", "to"):
                    assert all(quarter(v) for v in e[key]), (path, e)
                assert all(a < b for a, b in zip(e["from"], e["to"])), (path, e)
                for side, f in e["faces"].items():
                    assert all(quarter(v) and 0 <= v <= 16 for v in f["uv"]), (path, f)
                    assert f["texture"].startswith("#")
                    texture = model["textures"][f["texture"][1:]]
                    assert (ASSETS / "textures" / (texture.split(":", 1)[1]+".png")).is_file(), texture
                element_count += 1
            a, b, c, x, y, z = entry["bounds"]
            assert 0 <= a < x <= 16 and 0 <= c < z <= 16, entry
            assert b >= 0, entry
            assert 0 <= b < y <= (24 if family == "heads" else 16), entry
            assert x-a <= 16 and z-c <= 16
            if family == "heads":
                assert x-a == 8 and y == {1: 11.5, 2: 16, 3: 19, 4: 24}[entry["aspects"]]
                lamps = entry["lamps"]
                assert len(lamps) == entry["aspects"]
                assert [l["index"] for l in lamps] == list(range(len(lamps)))
                assert all(l["size"] == 3.5 and l["x"] == 8 for l in lamps)
                for lamp in lamps:
                    assert all(quarter(lamp[k]) for k in ("x", "y", "z", "size"))
                    glass = next(e for e in model["elements"] if e["name"] == f"lens_{lamp['index']}_dark_glass")
                    assert set(glass["faces"]) == {"north"}
                    assert glass["from"] == [lamp["x"]-lamp["size"]/2, lamp["y"]-lamp["size"]/2, lamp["z"]]
                assert all(abs(lamps[i+1]["y"]-lamps[i]["y"]-5)<1e-8 for i in range(len(lamps)-1))
                # All 16 model turns remain within the one-block X/Z envelope.
                import math
                for turn in range(16):
                    cs, sn = math.cos(turn*math.pi/8), math.sin(turn*math.pi/8)
                    corners = [(8+(u-8)*cs-(v-8)*sn, 8+(u-8)*sn+(v-8)*cs) for u in (a, x) for v in (c, z)]
                    assert max(p[0] for p in corners)-min(p[0] for p in corners) <= 16
                    assert max(p[1] for p in corners)-min(p[1] for p in corners) <= 16
            if family != "mounts" and not entry.get("variant"):
                blockstate = load(ASSETS / "blockstates" / (entry["id"]+".json"))
                assert blockstate == {"variants": {"": {"model": "mtr_brsignal_addon:block/colour_light/empty"}}}
                item = load(ASSETS / "models/item" / (entry["id"]+".json"))
                assert item["parent"] == entry["model"]
                loot = load(ROOT / "src/main/resources/data/mtr_brsignal_addon/loot_tables/blocks" / (entry["id"]+".json"))
                assert loot["pools"][0]["entries"][0]["name"] == "mtr_brsignal_addon:"+entry["id"]
            # A visible plane has one owner; opaque grey/black overlaps cannot flicker.
            planes={}
            for element in model['elements']:
                if 'glass' in element['name']:continue
                for side,face in element['faces'].items():
                    axis={'west':0,'east':0,'down':1,'up':1,'north':2,'south':2}[side]
                    plane=element['to' if side in ('east','up','south') else 'from'][axis]
                    axes=[i for i in range(3) if i!=axis]
                    rect=[element['from'][i] for i in axes]+[element['to'][i] for i in axes]
                    key=(side,plane)
                    for prior in planes.get(key,[]):
                        assert min(rect[2],prior[2])<=max(rect[0],prior[0]) or min(rect[3],prior[3])<=max(rect[1],prior[1]), (entry['id'],side,'coplanar overlap')
                    planes.setdefault(key,[]).append(rect)
            checked += 1
    for colour in ("red", "yellow", "green"):
        lens = Image.open(TEXTURES / ("lamp_"+colour+".png")).convert("RGBA")
        glow = Image.open(TEXTURES / ("glow_"+colour+".png")).convert("RGBA")
        assert lens.size == glow.size == (128, 128)
        assert lens.getpixel((0, 0))[3] == glow.getpixel((0, 0))[3] == 0
        assert lens.getpixel((64, 64))[3] == 255
        assert 0 < glow.getpixel((64, 64))[3] < 255
        assert glow.getpixel((64, 64))[3] > glow.getpixel((64, 96))[3]
    print(f"Colour-light checks passed: {checked} models, {element_count} cuboids; exact 1/64 geometry, common scale, all turns, lamp alpha, resource paths and drops")


if __name__ == "__main__":
    run()
