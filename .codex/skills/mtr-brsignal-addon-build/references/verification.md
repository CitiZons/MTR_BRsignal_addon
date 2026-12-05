# MTR_BRsignal_addon Verification

Run the commands from the addon root after a successful build. Resolve the current archive name from `gradle.properties`; retain `$jarName` for the deployment check below.

## Archive Checks

```powershell
$props = @{}
Get-Content gradle.properties | ForEach-Object {
    if ($_ -match '^\s*([A-Za-z0-9_]+)\s*=\s*(.+?)\s*$') {
        $props[$matches[1]] = $matches[2]
    }
}
$jarName = "$($props['mod_id'])-$($props['mod_version']).jar"
$jar = Join-Path $PWD "build\libs\$jarName"
Get-Item -LiteralPath $jar | Select-Object FullName, Length, LastWriteTime
jar tf $jar | Select-String -Pattern 'META-INF/mods.toml|mtrbr.mixins.json|pack.mcmeta|org/mtrbr/MTRBR.class|mtrbr.refmap.json'
```

Extract in a new temporary directory when metadata inspection is needed. Do not confuse an archive check with successful Mixin application: an in-game startup log is required for that.

For texture or model work, list exact packaged paths:

```powershell
jar tf $jar | Select-String -SimpleMatch 'assets/mtr_brsignal_addon/'
```

## Deployment Hash Check

```powershell
$source = Join-Path $PWD "build\libs\$jarName"
$target = Join-Path 'D:\Minecraft\CitiZons\10.alpha\C10.alpha.4.client\.minecraft\mods' $jarName
Get-FileHash -LiteralPath $source -Algorithm SHA256
Get-FileHash -LiteralPath $target -Algorithm SHA256
```

Hashes must match. If they differ, do not launch the client; repeat deployment only after checking that the game is closed and the target is correct.

## Practical Regression Matrix

| Changed area | Minimum check |
|---|---|
| Java logic | `build` plus startup; exercise the affected action |
| Mixin or MTR API | startup with installed MTR 4.0.3; inspect log for injection failure |
| Packet/data sync | connected client and server with identical addon JAR; exercise send and receive paths |
| Block/entity renderer | place each changed block and view required facings, states, and distance |
| Resource/JSON/model | archive-path check plus in-game missing-texture and geometry check |
| Mod metadata/version | inspect packaged `mods.toml`; confirm Forge lists the addon |

## Known Integration Constraints

- `mods.toml` requires MTR in `[4.0.3,4.0.4)` and Forge 47+ on Minecraft 1.20.1.
- The channel protocol version is defined in `org.mtrbr.network.Network`. The current protocol is `11`; appended installation/arrow messages still require identical addon builds on client and server. A mismatch prevents a compatible client-server connection.
- `mtrbr.mixins.json` has `defaultRequire: 1`; a missing injection should fail visibly rather than silently disabling a signal-control hook.
- The release JAR contains compiled code and resources. Do not manually update it with loose `.class` files or resource directories; rebuild it so metadata, refmap, and contents remain consistent.

## Colour-Light Resource Checks

Run `tools/check_colour_light_signals.py` and
`tools/check_colour_light_installation.py` without regenerating resources.
Check the packaged `models/colour_light_signals.json`, head/support JSON and
textures against the authored resources. `colourLightRegression` runs the
production display and collision checks as part of `check`/`build`.

Post visual displacement must not move collision bounds. Embedded post top
variants must match the original flat automatic mast cap; the separate manual
cap is preserved. Sign adaptation changes only rod texture. Geometry checks do
not establish in-game clearance or shader behavior.
