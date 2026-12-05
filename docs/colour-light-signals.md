# Single-sided colour-light signals

One colour-light family with four heads: `colour_light_led_1..4`. Former `colour_light_classic_1..4` IDs remain as hidden aliases for placed blocks in existing worlds. They render the same retained model. These share the existing server-owned signal faces, node and route bindings, naming, indicators and authorization. No movement-authority calculation depends on the visual model.

Use the signal debug tool, open **Signal installation**, choose ground, mast, wall, left/right offset, suspended or gantry, and save. Single-aperture heads can select red/green or red/yellow/green. Existing binding and route-tool workflows are unchanged. A missing/invalid client display is red. Three-colour single-aperture and three-aperture heads show yellow for the server's double-yellow state; two-colour heads follow two-aspect red/green display semantics. Four-aperture heads use red, lower yellow, green, upper yellow from bottom to top.

The independent support blocks include continuous mast, base, cap, short mast, automatic-end mast, left/right arms, wall bracket, gantry beam and hanger. The automatic mast (`signal_mast_auto`, 信号杆(自动)) updates bottom/middle/top/single geometry from compatible upper and lower ports, including poles inside signals and displays. A suspended lower end has no foundation shoe. Its original flat `auto_cap` is also used by embedded post top variants; the separate manual cap remains unchanged. Left/right arms, wall brackets and beams use four cardinal headings. Stack mast segments and place beams end-to-end for larger assemblies. Beams recognize all six directions: ordinary mast sections join upper/lower devices, while horizontal I-section extensions meet the rod surface. Adjacent parallel rods do not connect sideways. Left/right head mounts expose only their arm-facing horizontal port. Mast section is 4/16 square, matching existing device/sign poles.

Existing signs/displays retain the original appearance by default. Select the adapted rod manually in their configuration screens. Arrow signs use ordinary right-click with the debug tool to cycle bottom/original rod, top/original rod, bottom/signal rod and top/signal rod. Adjacency does not select the adapted material. For every sign, the adapted option changes only the rod texture: plate art, dimensions, text, rod height and existing fittings remain unchanged. No collar is added to a sign that originally had none. Adapted indicators and repeaters use their own rear attachment geometry; position-light shunts preserve their authored housing and mounting geometry.

Post installation moves the head and both lamp layers forward 6/16 block in local front direction. The mast remains in its original position and the collision bounds are intentionally unchanged. Left/right head mounts use two open I-section arms with the gantry-beam materials, joined by a rear vertical rib with a 3 × 2.5 model-unit section. There is no full-height end plate. Post collars reach the rear cover without an additional grey rear block. An unconnected embedded post bottom ends one model unit above the block bottom; it adds no foot. Coplanar overlapping housing surfaces are removed on the source 1/64 grid instead of relying on unstable draw order.

The editable source models are ordinary Java block JSON under `assets/mtr_brsignal_addon/models/block/colour_light/`. `models/colour_light_signals.json` supplies common-side bounds and light anchors. A 0.25 model-unit step equals 1/64 block. Unshifted head bounds are X=4..12 and Z=3..11.75 model units (width 8/16, depth 8.75/16 block). All heads start at Y=1.5; their top Y values are 11.5, 16, 19 and 24. The single head is 10 model units tall with its lamp centred at Y=6.5. Lens diameter is 3.5/16 and pitch is 5/16 throughout. No source element rotation or arbitrary subgrid coordinates are used. Runtime rigid rotation gives sixteen headings. Collision uses the rotated assembly footprint and caps height at one block.

Housing uses MTR's normally-lit EXTERIOR layer. Lamp faces use the same LIGHT layer and default full light as the existing colour-light route indicators. A front-facing LIGHT_TRANSLUCENT textured halo, confined to the lamp-sized quad, adds visible glow without a shader pack. Hoods use the existing dark visor material on all faces, and lens surrounds use the black edge material. It is a visual glow, not dynamic illumination of adjacent world blocks. Only the front lamp surfaces emit. Addon device/support renderers and native MTR signal renderers use the effective client render distance through the normal block-entity dispatcher, with a minimum of 64 blocks; this does not force unloaded chunks to render.

Original geometry and textures use British signalling references (https://www.railsigns.uk/ and Unipart Dorman's public technical-document catalogue) for general appearance. The supplied Chinese PNG collection is supplementary reference only; none of its artwork is packaged.

Resource authoring:

```powershell
python -B tools/generate_colour_light_signals.py
python -B tools/check_colour_light_signals.py
python -B tools/check_colour_light_installation.py
python -B tools/preview_colour_light_signals.py
.\gradlew.bat build --offline --no-daemon
```

The generator owns only this new resource family. Preserve existing hand-authored resources. Previews are written to `build/previews/colour-light-signals.png`, `colour-light-mounts.png` and `colour-light-connections.png`. Model/lamp caches clear on resource reload. The full build runs both resource validation and the production display/geometry regression.
