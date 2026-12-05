"""Original British-style colour-light heads and modular installation hardware.

References for proportions and construction vocabulary (not copied artwork):
https://www.railsigns.uk/ and Unipart Dorman's public technical-document index.
The JSONs are ordinary Java block models editable in Blockbench.  Every authored
coordinate is on the 1/64-block grid; rotation belongs to the runtime renderer.
Only this module's new colour_light resources are generated.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "src/main/resources/assets/mtr_brsignal_addon"
BLOCKS = ASSETS / "models/block/colour_light"
TEXTURES = ASSETS / "textures/block/colour_light"
NS = "mtr_brsignal_addon:"
SIDES = ("north", "south", "west", "east", "up", "down")
MATERIALS = {
    "backboard": (27, 29, 31), "housing": (65, 70, 73),
    "housing_led": (56, 61, 65), "edge": (14, 17, 19),
    "visor": (21, 24, 26), "steel": (130, 139, 143),
    "steel_dark": (87, 98, 103), "bolt": (170, 178, 181),
    "rubber": (19, 22, 23), "label": (212, 214, 202),
}
COLOURS = {"red": (255, 57, 36), "yellow": (255, 187, 45), "green": (53, 255, 132)}
SUPPORT_IDS = (
    "signal_mast", "signal_mast_base", "signal_mast_cap", "signal_mast_short",
    "signal_arm_left", "signal_arm_right", "signal_wall_bracket",
    "signal_gantry_beam", "signal_hanger", "signal_mast_auto",
)
MOUNT_IDS = ("floor", "post", "wall", "left", "right", "hanging", "gantry",
             "legacy_post", "legacy_hanging", "speed_sign_bottom", "speed_sign_center", "speed_sign_top", "device_rod", "display_rod", "repeater_rod", "led_rod", "rear_offset_joint", "front_offset_joint", "side_joint_left", "side_joint_right", "rod_top", "rod_bottom", "post_top", "post_bottom_top", "post_bottom", "led_rod_bottom", "display_rod_bottom", "repeater_rod_bottom")


def write_json(path: Path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def box(name, a, b, material, faces=None):
    return {"name": name, "from": list(a), "to": list(b), "faces": {
        side: {"uv": [0, 0, 16, 16], "texture": "#" + material}
        for side in (SIDES if faces is None else faces)}}


def bounds(elements):
    return [min(e["from"][i] for e in elements) for i in range(3)] + [
        max(e["to"][i] for e in elements) for i in range(3)]


def model(elements, extra_textures=None):
    elements=exterior_faces(elements)
    return raw_model(elements,extra_textures)


def exterior_faces(elements):
    import copy
    result=[]
    for index,e in enumerate(elements):
        if "dark_glass" in e["name"]:
            result.append(copy.deepcopy(e));continue
        for side,face in e["faces"].items():
            axis={"west":0,"east":0,"down":1,"up":1,"north":2,"south":2}[side]
            positive=side in ("east","up","south")
            plane=e["to" if positive else "from"][axis]
            u,v=[a for a in range(3) if a!=axis]
            rects=[(e["from"][u],e["from"][v],e["to"][u],e["to"][v])]
            for j,b in enumerate(elements):
                if j==index or 'glass' in b['name']:continue
                a0,a1=b['from'][axis],b['to'][axis]
                inside=a0<=plane<a1 if positive else a0<plane<=a1
                coplanar=plane==(a1 if positive else a0) and j>index
                if not (inside or coplanar):continue
                cut=(b['from'][u],b['from'][v],b['to'][u],b['to'][v]);new=[]
                for x,y,X,Y in rects:
                    l,t,r,d=max(x,cut[0]),max(y,cut[1]),min(X,cut[2]),min(Y,cut[3])
                    if l>=r or t>=d:new.append((x,y,X,Y));continue
                    for rr in ((x,y,l,Y),(r,y,X,Y),(l,y,r,t),(l,d,r,Y)):
                        if rr[0]<rr[2] and rr[1]<rr[3]:new.append(rr)
                rects=new
                if not rects:break
            for x,y,X,Y in rects:
                item=copy.deepcopy(e);item['from'][u]=x;item['from'][v]=y;item['to'][u]=X;item['to'][v]=Y
                item['faces']={side:copy.deepcopy(face)};result.append(item)
    return result


def raw_model(elements, extra_textures=None):
    materials = {face["texture"][1:] for e in elements for face in e["faces"].values()}
    textures = {key: NS + "block/colour_light/" + key for key in sorted(materials)}
    textures["particle"] = NS + "block/colour_light/steel"
    if extra_textures:
        textures.update(extra_textures)
    return {"credit": "Original BR Signal Addon artwork; strict 1/64-block grid",
            "parent": "minecraft:block/block", "ambientocclusion": True,
            "texture_size": [128, 128], "textures": textures, "elements": elements,
            "display": {"gui": {"rotation": [25, 225, 0], "translation": [0, -2, 0], "scale": [.55, .55, .55]},
                        "fixed": {"rotation": [0, 180, 0], "scale": [.5, .5, .5]},
                        "ground": {"translation": [0, 3, 0], "scale": [.25, .25, .25]}}}


def stepped_panel(name, x0, y0, x1, y1, z0, z1, bevel, material):
    """A chamfered rectangle, authored as nonrotated quarter-unit cuboids."""
    elements = [box(name, (x0, y0+bevel, z0), (x1, y1-bevel, z1), material)]
    steps = int(bevel * 4)
    for i in range(steps):
        inset = bevel - i*.25
        elements.append(box(name + "_lower", (x0+inset, y0+i*.25, z0), (x1-inset, y0+(i+1)*.25, z1), material))
        elements.append(box(name + "_upper", (x0+inset, y1-(i+1)*.25, z0), (x1-inset, y1-i*.25, z1), material))
    return elements


def ring(name, cx, cy, z0, z1, radius, material):
    # The glass covers the filled centre; overlapping internal cuboids are hidden.
    return stepped_panel(name, cx-radius, cy-radius, cx+radius, cy+radius,
                         z0, z1, 1.0, material)


def bolts(elements, xs, ys, z, rear=False):
    for x in xs:
        for y in ys:
            elements.append(box("rear_fixing" if rear else "frame_fixing",
                                (x-.25, y-.25, z), (x+.25, y+.25, z+.25), "bolt"))
            # A dark groove is actual quarter-unit geometry, not a floating decal.
            elements.append(box("fixing_slot", (x-.25, y, z-.25 if not rear else z+.25),
                                (x+.25, y+.25, z if not rear else z+.5), "steel_dark"))


def head(style, count):
    height = {1: 11.5, 2: 16, 3: 19, 4: 24}[count]
    centres = {1: [6.5], 2: [5.5, 10.5], 3: [4.5, 9.5, 14.5], 4: [4.5, 9.5, 14.5, 19.5]}[count]
    elements = []
    # Identical width and glass scale across the whole range. Short heads retain
    # a useful lower mounting/identification area instead of enlarged lenses.
    elements += stepped_panel("backboard_edge", 4, 1.5, 12, height, 7.25, 7.75,
                              1.5 if style == "classic" else .75, "edge")
    elements += stepped_panel("backboard_face", 4.25, 1.75, 11.75, height-.25, 7, 7.25,
                              1.25 if style == "classic" else .5, "backboard")
    elements += stepped_panel("rear_weatherproof_case", 5, 2.5, 11, height-1, 7.75, 10.75,
                              .75, "housing" if style == "classic" else "housing_led")
    elements += stepped_panel("rear_gasket", 5.25, 3, 10.75, height-1.5, 10.75, 11,
                              .5, "rubber")
    elements += stepped_panel("rear_service_cover", 5.5, 3.25, 10.5, height-1.75, 11, 11.25,
                              .25, "housing" if style == "classic" else "housing_led")
    elements += [box("upper_mounting_socket", (6.5, height-3, 9.5), (9.5, height-2, 11.5), "steel_dark"),
                 box("lower_mounting_socket", (6.5, 2, 9.5), (9.5, 3, 11.5), "steel_dark"),
                 box("service_hinge_lower", (4.75, 4, 10.25), (5.5, 5, 11.5), "steel"),
                 box("service_hinge_upper", (4.75, height-4, 10.25), (5.5, height-3, 11.5), "steel")]
    bolts(elements, [5.5, 10.5], [3, height-1.5], 7)
    bolts(elements, [6, 10], [4, height-2.5], 11.25, rear=True)
    lamps = []
    for index, y in enumerate(centres):
        prefix = f"lens_{index}"
        elements += ring(prefix+"_rubber_seal", 8, y, 6.75, 7, 2.5, "rubber")
        elements += ring(prefix+"_machined_rim", 8, y, 6.5, 6.75, 2.25, "edge")
        elements += ring(prefix+"_inner_bezel", 8, y, 6.25, 6.5, 2, "edge")
        # Textured glass is opaque only within its circular lens. Its rectangle
        # is the exact same one used by the runtime fullbright layer.
        elements.append(box(prefix+"_dark_glass", (6.25, y-1.75, 5.75), (9.75, y+1.75, 6),
                            "glass_"+style, faces=("north",)))
        # Thin stepped visor top and cheeks approximate a curved hood while
        # keeping every corner exactly on the required modelling grid.
        elements += [box(prefix+"_visor_crown", (6.5, y+2, 3), (9.5, y+2.25, 6.75), "visor"),
                     box(prefix+"_visor_step_left", (6, y+1.5, 3.25), (6.5, y+2, 6.75), "visor"),
                     box(prefix+"_visor_step_right", (9.5, y+1.5, 3.25), (10, y+2, 6.75), "visor"),
                     box(prefix+"_visor_cheek_left", (5.75, y+.25, 3.75), (6, y+1.5, 6.75), "visor"),
                     box(prefix+"_visor_cheek_right", (10, y+.25, 3.75), (10.25, y+1.5, 6.75), "visor"),
                     box(prefix+"_visor_tip_left", (5.75, y-.5, 4.5), (6, y+.25, 6.75), "visor"),
                     box(prefix+"_visor_tip_right", (10, y-.5, 4.5), (10.25, y+.25, 6.75), "visor")]
        if style == "led":
            elements += [box(prefix+"_hood_seam", (6.75, y+2.25, 3.25), (9.25, y+2.5, 6.5), "visor")]
        lamps.append({"index": index, "x": 8, "y": y, "z": 5.75, "size": 3.5})
    return model(elements), lamps


def mast_cap():
    return [box("water_shedding_cap",(5.75,14.5,5.75),(10.25,15.5,10.25),"steel_dark"),
            box("cap_crown",(6.25,15.5,6.25),(9.75,16,9.75),"steel")]


SUPPORT_SOLIDS = {}

def support(name):
    if name.startswith("signal_mast_auto"):
        part=name.removeprefix("signal_mast_auto").lstrip("_") or "single"
        e=[box("auto_mast",(6,0,6),(10,16,10),"steel")]
        if part in ("bottom","single"):
            e += [box("auto_base",(3,0,3),(13,1,13),"steel_dark")]
        if part in ("top","single"):
            e += [box("auto_cap",(5.75,15,5.75),(10.25,16,10.25),"steel_dark")]
        return model(e)
    e = []
    if name == "signal_mast":
        e = [box("square_mast", (6, 0, 6), (10, 16, 10), "steel"),
             box("mast_seam", (9.75, 0, 9.75), (10, 16, 10), "steel_dark")]
    elif name == "signal_mast_base":
        e = [box("foundation_shoe", (3, 0, 3), (13, 1, 13), "steel_dark"),
             box("mast", (6, 1, 6), (10, 16, 10), "steel"),
             box("base_collar", (5.5, 1, 5.5), (10.5, 3, 10.5), "steel_dark")]
        for x in (4, 12):
            for z in (4, 12):
                e += [box("foundation_bolt", (x-.5, 1, z-.5), (x+.5, 1.5, z+.5), "bolt")]
    elif name == "signal_mast_cap":
        e = [box("mast", (6, 0, 6), (10, 14.5, 10), "steel"),
             *mast_cap()]
    elif name == "signal_mast_short":
        e = [box("short_mast", (6, 0, 6), (10, 8, 10), "steel"),
             box("short_base", (4.5, 0, 4.5), (11.5, 1, 11.5), "steel_dark")]
    elif name in ("signal_arm_left", "signal_arm_right"):
        left = name.endswith("left")
        x0, x1 = (0, 10) if left else (6, 16)
        e = [box("mast", (6, 0, 6), (10, 16, 10), "steel"),
             box("cross_arm", (x0, 11, 6), (x1, 14, 10), "steel"),
             box("arm_front_flange", (x0, 10.75, 5.75), (x1, 11.25, 10.25), "steel_dark"),
             box("arm_top_flange", (x0, 13.75, 5.75), (x1, 14.25, 10.25), "steel_dark")]
        end = x0 if left else x1-1
        e += [box("end_plate", (end, 10.5, 5.5), (end+1, 14.5, 10.5), "steel_dark")]
    elif name == "signal_wall_bracket":
        e = [box("wall_plate", (4.5, 2, 14.5), (11.5, 14, 16), "steel_dark"),
             box("wall_standoff_lower", (6, 4, 6), (10, 6, 14.5), "steel"),
             box("wall_standoff_upper", (6, 10, 6), (10, 12, 14.5), "steel"),
             box("front_upright", (6, 2, 6), (10, 14, 10), "steel")]
        for x in (5.5, 10.5):
            for y in (3, 13):
                e.append(box("wall_anchor", (x-.5, y-.5, 14), (x+.5, y+.5, 14.5), "bolt"))
    elif name == "signal_gantry_beam":
        e = [box("beam_web", (0, 6.5, 7.5), (16, 9.5, 8.5), "steel"),
             box("beam_bottom_flange", (0, 6, 6), (16, 6.5, 10), "steel_dark"),
             box("beam_top_flange", (0, 9.5, 6), (16, 10, 10), "steel_dark")]
    elif name == "signal_hanger":
        e = [box("hanger", (6, 0, 6), (10, 16, 10), "steel"),
             box("ceiling_flange", (4, 15, 4), (12, 16, 12), "steel_dark"),
             box("lower_collar", (5.5, 0, 5.5), (10.5, 1.5, 10.5), "steel_dark")]
    else:
        raise ValueError(name)
    SUPPORT_SOLIDS[name]=e
    return model(e)


def mount(name):
    capped = name in ("post_top","post_bottom_top")
    if capped: name=name.removesuffix("_top")
    raised = name in ("post_bottom","led_rod_bottom","display_rod_bottom","repeater_rod_bottom")
    if raised: name=name.removesuffix("_bottom")
    e = []
    if name in ("rear_offset_joint","front_offset_joint"):
        z0,z1=(6,15.5) if name=="rear_offset_joint" else (.5,10)
        e=[box("ordinary_rod_offset",(6,0,z0),(10,4,z1),"steel")]
    elif name in ("side_joint_left","side_joint_right"):
        left=name.endswith("left")
        x0,x1=(0,6) if left else (10,16)
        end=0 if left else 15.5
        # Extend the beam itself to the rod; no separate clamp or link between rods.
        a,b=(0,6) if left else (10,16)
        e=[box("beam_extension_web",(a,6.5,7.5),(b,9.5,8.5),"steel"),
           box("beam_extension_lower_flange",(a,6,6),(b,6.5,10),"steel_dark"),
           box("beam_extension_upper_flange",(a,9.5,6),(b,10,10),"steel_dark")]
    elif name in ("led_rod","display_rod","repeater_rod"):
        rear = name=="led_rod"
        z0,z1=(11.5,15.5) if rear else (.5,4.5)
        e=[box("rear_mast",(6,0,z0),(10,16,z1),"steel")]
        # Small plates meet the casing's rear, rather than a bar returning through its face.
        plate0,plate1=(11,11.5) if rear else (4.5,5 if name=="repeater_rod" else 6)
        for y in (2,7):
            e += [box("backplate",(5.5,y,plate0),(10.5,y+1,plate1),"steel_dark"),
                  box("collar_left",(5.5,y,z0),(6,y+1,z1+.5),"steel_dark"),
                  box("collar_right",(10,y,z0),(10.5,y+1,z1+.5),"steel_dark"),
                  box("collar_back",(6,y,z1),(10,y+1,z1+.5),"steel_dark")]
            if not rear:
                # For front-offset rods the casing is toward +Z; close the outer (-Z) face.
                e[-3:]=[box("collar_left",(5.5,y,z0-.5),(6,y+1,z1),"steel_dark"),
                        box("collar_right",(10,y,z0-.5),(10.5,y+1,z1),"steel_dark"),
                        box("collar_back",(6,y,z0-.5),(10,y+1,z0),"steel_dark")]
    elif name == "device_rod":
        e=[box("lower_mast",(6,0,6),(10,2,10),"steel"),
           box("rear_mast",(6,2,8.25),(10,11,12.25),"steel"),
           box("upper_mast",(6,11,6),(10,16,10),"steel")]
        for y in (3,8):
            e += [box("rear_fixing_plate",(5.5,y,8),(10.5,y+1,8.25),"steel_dark"),
                  box("rear_standoff",(7,y,7),(9,y+1,8),"steel")]
        e += [box("lower_knee",(6,1,6),(10,2,12.25),"steel"),
              box("upper_knee",(6,11,6),(10,12,12.25),"steel")]
    elif name == "rod_top":
        e=[box("top_cap",(5.75,15.75,6.25),(10.25,16,10.25),"steel_dark")]
    elif name == "rod_bottom":
        e=[box("bottom_shoe",(5.5,0,6.25),(10.5,.75,10.5),"steel_dark")]
    elif name == "floor":
        e = [box("low_foot", (4, 0, 5), (12, .75, 12), "steel_dark"),
             box("neck", (6.5, .75, 8.5), (9.5, 3.5, 10.5), "steel")]
    elif name in ("post", "legacy_post", "legacy_hanging"):
        # These adapter collars share the exact native MTR 4/16 square section.
        e = [box("mast", (6, 0, 6), (10, 16, 10), "steel")] if name == "post" else []
        for y in (3, 9):
            e += [box("collar", (5.5, y, 5.5), (10.5, y+.75, 10.5), "steel_dark")]
        if name == "post":
            for y in (3,9):
                e.append(box("front_head_bridge",(6.5,y+.25,5.25),(9.5,y+.75,6),"steel"))
    elif name == "wall":
        e = [box("wall_plate", (5, 2, 15), (11, 14, 16), "steel_dark"),
             box("upper_standoff", (6.5, 11, 11.25), (9.5, 12, 15), "steel"),
             box("lower_standoff", (6.5, 3, 11.25), (9.5, 4, 15), "steel")]
    elif name in ("left", "right"):
        left = name == "left"
        x0, x1 = (0, 9.5) if left else (6.5, 16)
        e=[box("middle_head_socket",(6.5,8.5,11.25),(9.5,11,14),"steel_dark"),
           box("head_socket",(6.5,0,11.25),(9.5,3.5,14),"steel_dark"),
           box("vertical_reinforcing_rib",(6.5,2.5,11.5),(9.5,9,14),"steel_dark")]
        for y in (1,9):
            e += [box("arm_web",(x0,y+.5,12),(x1,y+1.5,13),"steel"),
                  box("arm_lower_flange",(x0,y,11.5),(x1,y+.5,13.5),"steel_dark"),
                  box("arm_upper_flange",(x0,y+1.5,11.5),(x1,y+2,13.5),"steel_dark")]
        x=0 if left else 15.5
        for y in (1,9):
            e.append(box("arm_end_connector",(x,y,6),(x+.5,y+2,13.5),"steel_dark"))
    elif name == "hanging":
        e = [box("suspension_rod", (6.5, 7, 11.5), (9.5, 16, 13.5), "steel"),
             box("ceiling_plate", (4, 15.25, 11.5), (12, 16, 15), "steel_dark"),
             box("upper_head_clamp", (6, 7, 11.25), (10, 8, 14), "steel_dark")]
    elif name == "gantry":
        e = [box("beam_saddle", (5, 0, 6), (11, 1, 12), "steel_dark"),
             box("head_riser", (6.5, 1, 8.5), (9.5, 4, 10.5), "steel"),
             box("saddle_bolt_left", (5.25, 1, 7), (6, 1.5, 8), "bolt"),
             box("saddle_bolt_right", (10, 1, 10), (10.75, 1.5, 11), "bolt")]
    elif name.startswith("speed_sign_"):
        y = {"speed_sign_bottom": 3, "speed_sign_center": 7, "speed_sign_top": 11}[name]
        e = [box("sign_collar", (5.75, y, 6.25), (10.25, y+.75, 10.25), "steel_dark"),
             box("sign_plate_lug", (6.5, y+.25, 6), (9.5, y+1, 6.25), "steel")]
        for x in (5.25,10.25):
            e.append(box("rear_fixing_bolt",(x,y,6.25),(x+.5,y+.75,7),"bolt"))
        e += [box("rear_fixing_plate",(5.25,y,6.25),(10.75,y+.75,6.5),"steel_dark")]
    else:
        raise ValueError(name)
    if capped:
        e += [box("auto_cap",(5.75,15,5.75),(10.25,16,10.25),"steel_dark")]
    if raised:
        e=[element for element in e if element['to'][1]>1]
        for element in e: element['from'][1]=max(1,element['from'][1])
    if name == "post":
        # The head's back cover owns this contact plane; avoid drawing it twice.
        for element in e:
            if element['name']=='front_head_bridge': element['faces'].pop('north',None)
    if name in ("rod_top","rod_bottom","side_joint_left","side_joint_right"):
        # Clip hardware against the existing rod without drawing that rod a second time.
        clipped=exterior_faces(e+[box("existing_rod",(6,0,6),(10,16,10),"steel")])
        return raw_model([face for face in clipped if face['name']!='existing_rod'])
    return model(e)



def textures():
    TEXTURES.mkdir(parents=True, exist_ok=True)
    size = 128
    for key, base in MATERIALS.items():
        image = Image.new("RGBA", (size, size))
        pix = image.load()
        for y in range(size):
            for x in range(size):
                noise = ((x*19 + y*37 + (x*y)%29) % 9 - 4) * .45
                grain = 1.5*math.sin(y*.7) + .8*math.sin(x*.11)
                highlight = 3*math.cos((x/size-.5)*math.pi)
                pix[x, y] = tuple(max(0, min(255, round(v+noise+grain+highlight))) for v in base)+(255,)
        image.save(TEXTURES / (key+".png"))
    for style in ("classic", "led"):
        image = Image.new("RGBA", (size, size))
        for y in range(size):
            for x in range(size):
                dx, dy = (x+.5-size/2)/(size/2), (y+.5-size/2)/(size/2)
                r = math.hypot(dx, dy)
                if r > .985:
                    continue
                glint = 13*math.exp(-((dx+.28)**2+(dy+.35)**2)/.10)
                if style == "classic":
                    groove = 5 if x%8 < 2 else 0
                    v = 22 + glint + 7*(1-r) + groove
                else:
                    dot = ((x-3)%12-6)**2 + ((y-3)%12-6)**2 < 9
                    v = 23+glint+(11 if dot else 0)+5*(1-r)
                image.putpixel((x, y), (round(v*.70), round(v*.86), round(v), 255))
        image.save(TEXTURES / ("glass_"+style+".png"))
    for key, base in COLOURS.items():
        lens = Image.new("RGBA", (size, size))
        glow = Image.new("RGBA", (size, size))
        for y in range(size):
            for x in range(size):
                dx, dy = (x+.5-size/2)/(size/2), (y+.5-size/2)/(size/2)
                r = math.hypot(dx, dy)
                if r < .97:
                    bright = .66+.34*(1-r*r)
                    dot = 1.0 if ((x%10)-5)**2+((y%10)-5)**2 < 8 else .88
                    colour = tuple(round(v*bright*dot) for v in base)
                    lens.putpixel((x, y), colour+(255,))
                alpha = round(105*max(0, 1-r)**2)
                glow.putpixel((x, y), base+(alpha,))
        lens.save(TEXTURES / ("lamp_"+key+".png"))
        glow.save(TEXTURES / ("glow_"+key+".png"))


def registered_resources(name, authored_model):
    write_json(BLOCKS / (name+".json"), authored_model)
    # The renderer owns the complete body and its arbitrary 22.5-degree turn.
    write_json(ASSETS / "blockstates" / (name+".json"),
               {"variants": {"": {"model": NS+"block/colour_light/empty"}}})
    write_json(ASSETS / "models/item" / (name+".json"), {"parent": NS+"block/colour_light/"+name})
    write_json(ROOT / "src/main/resources/data/mtr_brsignal_addon/loot_tables/blocks" / (name+".json"),
               {"type": "minecraft:block", "pools": [{"rolls": 1, "entries": [{"type": "minecraft:item", "name": NS+name}],
                "conditions": [{"condition": "minecraft:survives_explosion"}]}]})


def main():
    textures()
    manifest = {"grid": 64, "heads": [], "supports": [], "mounts": []}
    write_json(BLOCKS / "empty.json", {"parent": "minecraft:block/block", "textures": {"particle": NS+"block/colour_light/steel"}, "elements": []})
    for style in ("classic", "led"):
        for count in range(1, 5):
            name = f"colour_light_{style}_{count}"
            authored, lamps = head("led", count)
            registered_resources(name, authored)
            manifest["heads"].append({"id": name, "style": style, "aspects": count,
                                      "bounds": bounds(authored["elements"]),
                                      "model": NS+"block/colour_light/"+name, "lamps": lamps})
    for name in SUPPORT_IDS:
        authored = support(name)
        registered_resources(name, authored)
        manifest["supports"].append({"id": name, "model": NS+"block/colour_light/"+name, "bounds": bounds(authored["elements"])})
    for base in ("signal_arm_left","signal_arm_right","signal_wall_bracket","signal_gantry_beam"):
        for mask in range(64):
            authored=support(base)
            # Start from the uncut source solid boxes, not clipped surface fragments.
            e=SUPPORT_SOLIDS[base].copy()
            # Continue the ordinary 4/16 square mast directly to the beam flanges.
            if base=="signal_gantry_beam":
                if mask&1:e.append(box("ordinary_lower_mast",(6,0,6),(10,6,10),"steel"))
                if mask&2:e.append(box("ordinary_upper_mast",(6,10,6),(10,16,10),"steel"))
            elif base=="signal_wall_bracket":
                if mask&1:e.append(box("lower_extension",(6,0,6),(10,2,10),"steel"))
                if mask&2:e.append(box("upper_extension",(6,14,6),(10,16,10),"steel"))
            # Horizontal connections extend the beam section to the adjoining rod.
            for direction in range(2,6):
                if not mask & (1<<direction):continue
                if direction in (4,5):
                    a,b=(0,8) if direction==4 else (8,16)
                    e += [box("extension_web",(a,6.5,7.5),(b,9.5,8.5),"steel"),
                          box("extension_lower_flange",(a,6,6),(b,6.5,10),"steel_dark"),
                          box("extension_upper_flange",(a,9.5,6),(b,10,10),"steel_dark")]
                else:
                    a,b=(0,8) if direction==2 else (8,16)
                    e += [box("extension_web",(7.5,6.5,a),(8.5,9.5,b),"steel"),
                          box("extension_lower_flange",(6,6,a),(10,6.5,b),"steel_dark"),
                          box("extension_upper_flange",(6,9.5,a),(10,10,b),"steel_dark")]
            authored=model(e); name=base+"_connections_"+str(mask)
            write_json(BLOCKS/(name+".json"),authored)
            manifest["supports"].append({"id":name,"variant":True,"model":NS+"block/colour_light/"+name,"bounds":bounds(authored["elements"])})
    for part in ("single","bottom","middle","top"):
        name="signal_mast_auto_"+part
        authored=support(name)
        write_json(BLOCKS/(name+".json"),authored)
        manifest["supports"].append({"id":name,"variant":True,"model":NS+"block/colour_light/"+name,"bounds":bounds(authored["elements"])})
    for name in MOUNT_IDS:
        authored = mount(name)
        write_json(BLOCKS / ("mount_"+name+".json"), authored)
        manifest["mounts"].append({"id": name, "model": NS+"block/colour_light/mount_"+name, "bounds": bounds(authored["elements"])})
    write_json(ASSETS / "models/colour_light_signals.json", manifest)
    print(f"Colour-light resources: {len(manifest['heads'])} heads, {len(manifest['supports'])} supports, {len(manifest['mounts'])} mounts")


if __name__ == "__main__":
    main()
