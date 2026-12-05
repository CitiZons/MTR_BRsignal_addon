"""Render the actual authored cuboid faces, textures and lamp layers offline.

This geometry preview does not substitute for a Minecraft shader/render test.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

from generate_colour_light_signals import ASSETS, ROOT, COLOURS


def load_model(identifier):
    return json.loads((ASSETS / "models" / (identifier.split(":", 1)[1]+".json")).read_text(encoding="utf-8"))


class Renderer:
    def __init__(self, width, height, background=(232, 235, 233)):
        self.pixels = np.full((height, width, 3), background, dtype=np.uint8)
        self.depths = np.full((height, width), np.inf)
        self.textures = {}

    def draw(self, model, centre, scale=10, yaw=25, pitch=13, move=(0, 0, 0), lamps=()):
        angle, tilt = math.radians(yaw), math.radians(pitch)
        cs, sn, ct, st = math.cos(angle), math.sin(angle), math.cos(tilt), math.sin(tilt)
        ox, oy = centre

        def project(p):
            x, y, z = p
            x, y, z = x-8+move[0], y+move[1], z-8+move[2]
            rx, rz = x*cs+z*sn, -x*sn+z*cs
            return (ox+rx*scale, oy-(y*ct+rz*st)*scale, rz*ct-y*st)

        def quad(vertices, uv, texture, light=1, emissive=False):
            poly = [project(p) for p in vertices]
            sprite = self.textures.get(texture)
            if sprite is None:
                sprite = np.asarray(Image.open(ASSETS / "textures" / (texture.split(":", 1)[1]+".png")).convert("RGBA"))
                self.textures[texture] = sprite
            for indices in ((0, 1, 2), (0, 2, 3)):
                a, b, c = [poly[i] for i in indices]
                x0, x1 = max(0, math.floor(min(a[0], b[0], c[0]))), min(self.pixels.shape[1]-1, math.ceil(max(a[0], b[0], c[0])))
                y0, y1 = max(0, math.floor(min(a[1], b[1], c[1]))), min(self.pixels.shape[0]-1, math.ceil(max(a[1], b[1], c[1])))
                if x1 < x0 or y1 < y0:
                    continue
                denominator = (b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
                if abs(denominator) < 1e-8:
                    continue
                yy, xx = np.mgrid[y0:y1+1, x0:x1+1]
                u = ((b[1]-c[1])*(xx+.5-c[0])+(c[0]-b[0])*(yy+.5-c[1]))/denominator
                v = ((c[1]-a[1])*(xx+.5-c[0])+(a[0]-c[0])*(yy+.5-c[1]))/denominator
                w = 1-u-v
                depth = u*a[2]+v*b[2]+w*c[2]
                current = self.depths[y0:y1+1, x0:x1+1]
                U, V, X, Y = uv
                coords = [(U, Y), (X, Y), (X, V), (U, V)]
                tx = np.clip(((u*coords[indices[0]][0]+v*coords[indices[1]][0]+w*coords[indices[2]][0])/16*sprite.shape[1]).astype(int), 0, sprite.shape[1]-1)
                ty = np.clip(((u*coords[indices[0]][1]+v*coords[indices[1]][1]+w*coords[indices[2]][1])/16*sprite.shape[0]).astype(int), 0, sprite.shape[0]-1)
                sampled = sprite[ty, tx]
                mask = (u >= -1e-6) & (v >= -1e-6) & (w >= -1e-6) & (depth < current+.0001) & (sampled[:, :, 3] > 0)
                target = self.pixels[y0:y1+1, x0:x1+1]
                rgb = np.clip(sampled[:, :, :3].astype(float)*light, 0, 255)
                alpha = sampled[:, :, 3:4].astype(float)/255
                if emissive:
                    result = np.minimum(255, target.astype(float)+rgb*alpha)
                else:
                    result = target*(1-alpha)+rgb*alpha
                    current[mask] = depth[mask]
                target[mask] = result[mask].astype(np.uint8)

        for element in model["elements"]:
            x, y, z = element["from"]
            X, Y, Z = element["to"]
            faces = {
                "north": [(x,y,z),(X,y,z),(X,Y,z),(x,Y,z)],
                "south": [(X,y,Z),(x,y,Z),(x,Y,Z),(X,Y,Z)],
                "west": [(x,y,Z),(x,y,z),(x,Y,z),(x,Y,Z)],
                "east": [(X,y,z),(X,y,Z),(X,Y,Z),(X,Y,z)],
                "up": [(x,Y,z),(X,Y,z),(X,Y,Z),(x,Y,Z)],
                "down": [(x,y,Z),(X,y,Z),(X,y,z),(x,y,z)],
            }
            for side, face in element["faces"].items():
                texture = face["texture"]
                while texture.startswith("#"):
                    texture = model["textures"][texture[1:]]
                shade = {"north": 1.05, "south": .95, "west": .74, "east": .82, "up": 1.14, "down": .55}[side]
                quad(faces[side], face["uv"], texture, shade)
        for lamp, colour in lamps:
            if not colour:
                continue
            x, y, z, size = lamp["x"], lamp["y"], lamp["z"]-.25, lamp["size"]
            half = size/2
            quad([(x-half,y-half,z),(x+half,y-half,z),(x+half,y+half,z),(x-half,y+half,z)],
                 [0,0,16,16], "mtr_brsignal_addon:block/colour_light/lamp_"+colour)
            # The second pass corresponds to the runtime translucent glow.
            half = size*.85
            quad([(x-half,y-half,z-.25),(x+half,y-half,z-.25),(x+half,y+half,z-.25),(x-half,y+half,z-.25)],
                 [0,0,16,16], "mtr_brsignal_addon:block/colour_light/glow_"+colour, emissive=True)

    def image(self):
        return Image.fromarray(self.pixels)


def label(draw, xy, text, size=20, fill=(40, 48, 52)):
    draw.text(xy, text, font_size=size, fill=fill)


def main():
    manifest = json.loads((ASSETS / "models/colour_light_signals.json").read_text(encoding="utf-8"))
    renderer = Renderer(2048, 556)
    labels = []
    for i, head in enumerate([h for h in manifest["heads"] if h["style"]=="led"]):
        col, row = i%4, i//4
        left, top = col*512, row*500+56
        authored = load_model(head["model"])
        count = head["aspects"]
        lights = {1: ["red"], 2: [None, "green"], 3: [None, "yellow", None], 4: [None, "yellow", None, "yellow"]}[count]
        renderer.draw(authored, (left+165, top+340), scale=10, yaw=24, lamps=list(zip(head["lamps"], lights)))
        renderer.draw(authored, (left+365, top+340), scale=10, yaw=204)
        labels += [((left+24,top+5), f"{head['style'].upper()}  /  {count} aperture", 23),
                   ((left+78,top+370), "FRONT / LIT", 16), ((left+300,top+370), "REAR", 16),
                   ((left+24,top+410), f"8w x {head['bounds'][4]:g}h model units   |   1/64 grid", 17)]
    image = renderer.image()
    draw = ImageDraw.Draw(image)
    label(draw, (24, 15), "BR COLOUR LIGHTS  /  FIXED LENS SCALE  /  AUTHORED GEOMETRY PREVIEW", 26)
    for xy, text, size in labels:
        label(draw, xy, text, size)
    for x in (512,1024,1536):
        draw.line((x,56,x,540),fill=(207,214,211),width=2)

    output = ROOT / "build/previews/colour-light-signals.png"
    output.parent.mkdir(parents=True, exist_ok=True)
    image.save(output)

    renderer = Renderer(1800, 1350)
    labels = []
    for i, support in enumerate([s for s in manifest["supports"] if not s.get("variant")]):
        col, row = i%5, i//5
        left, top = col*360, row*360+55
        renderer.draw(load_model(support["model"]), (left+180,top+260), scale=12, yaw=35)
        labels.append(((left+15,top+290), support["id"].removeprefix("signal_"),18))
    # Four concrete head/mount combinations share exactly the runtime model origin.
    head = manifest["heads"][3]
    head_model = load_model(head["model"])
    for i, mount in enumerate([m for m in manifest["mounts"] if m["id"] in ("floor","post","wall","hanging","gantry")]):
        left, top = i*360, 795
        renderer.draw(load_model(mount["model"]), (left+180,top+350), scale=11,yaw=35)
        renderer.draw(head_model, (left+180,top+350),scale=11,yaw=35,move=(0,0,-6 if mount["id"]=="post" else 0),
                      lamps=[(head["lamps"][0],"red")])
        labels.append(((left+25,top+390), "HEAD + "+mount["id"].upper(),18))
    image = renderer.image()
    draw = ImageDraw.Draw(image)
    label(draw,(24,15),"MODULAR MASTS / SUPPORTS / MODEL ORIGIN AND CONNECTION EXAMPLES",25)
    for xy,text,size in labels:
        label(draw,xy,text,size)
    mounts_path=ROOT/"build/previews/colour-light-mounts.png"
    image.save(mounts_path)
    renderer = Renderer(1800, 1110)
    labels = []
    for i, mount in enumerate(manifest["mounts"]):
        col, row = i%4, i//4
        left, top = col*450, row*350+55
        renderer.draw(load_model(mount["model"]), (left+225,top+250), scale=11,yaw=30)
        labels.append(((left+25,top+280), mount["id"].upper(),19))
    image=renderer.image()
    draw=ImageDraw.Draw(image)
    label(draw,(24,15),"CONNECTION MODELS  /  EXACT SHARED ORIGIN  /  LEGACY AND SIGN ADAPTERS",25)
    for xy,text,size in labels:
        label(draw,xy,text,size)
    connections_path=ROOT/"build/previews/colour-light-connections.png"
    image.save(connections_path)
    print(output)
    print(mounts_path)
    print(connections_path)


if __name__ == "__main__":
    main()
