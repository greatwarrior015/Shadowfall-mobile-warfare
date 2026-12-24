# Shadowfall 7.0 verification

23 December 2026 IST • Android build 8 • Independent playtest

The Android package was inspected and its web content was tested in desktop Chromium. No Android phone or Android emulator was available. Phone installation, update behaviour, thermals, frame pacing, memory pressure, physical touch, gyro and vibration still need hardware testing. See Android.md for the device checklist. Browser results below come from Playwright using Chromium software WebGL. They do not predict phone FPS.

## Vesper Coast

The repeatable layout has 5,770 trees, 1,544 boulders, 29 house plans and five stair towers. It uses a 2,048 by 2,048 m heightfield including water. The movement boundary is at ±1,014 m on each axis.

| Check | Observations |
|---|---|
| Dry routes | Grading the mountain road and adding a summit spur resolved a failed overland approach. The final test joined a point near the lookout to within 4.5 m of all 12 site centres and reached the highest terrain sample at 259.58 m. The 13 fixed paths total 16,224 m including shared segments |
| Route method | Search a conservative 4 m grid above water. Replay selected edges in 10 cm movements through the normal horizontal and vertical collision queries. This checks geometry separately from live enemies and camera control |
| Relays | Deploy near each site, walk forward and hold position. All twelve bits were set. A fresh simulation read back all twelve. The browser test separately saved and reloaded the first link |
| Solid geometry | 10,538 high-speed approach and shot-ray pairs passed against accessible faces of selected trunks, buildings, equipment and props. 26,400 seeded movement steps around the twelve sites retained clearance |
| Interiors | Travelling through each of 29 houses on the doorway axis passed. Each of the five stair sequences reached its landings. This leaves some corners and side approaches untested |
| Travel | A simulation mounted a bike and crossed the span from x = −167 to x greater than 167 m before dismounting. A separate test entered the fjord and checked buoyancy and swimming |
| Encounters | Detonation followed a thrown grenade. An idle player at Wick Ferry experienced 119 patrol shots and five deaths over 45 simulated seconds. Difficulty and fairness still need player evaluation |

The approach checks sample reachable wall faces at a fixed height. They deliberately skip door openings, low steps, foliage, wires and visual trim. The route search found one solution to each target and does not establish that all terrain is walkable. Supply the location, direction, posture and movement mode with any future collision report.

## Arena and story regression

| Map | Tested wall approaches | Random moves | Low preset draw calls | Triangles |
|---|---:|---:|---:|---:|
| Desert Outpost | 248 | 8,000 | 50 | 80,748 |
| Urban Crisis | 278 | 8,000 | 52 | 79,666 |
| Black Harbor | 219 | 8,000 | 53 | 87,730 |
| Frozen Frontier | 190 | 8,000 | 47 | 62,458 |
| Operation Nightfall | 252 | 8,000 | 57 | 80,280 |

The five arenas passed 1,187 solid-face approaches and 40,000 moves. The renderer counts come from controlled poses with the regular animation loop paused at 732 × 348. All five sampled frames reported zero WebGL errors. The scene harness also switched to the sidearm and reached a campaign finale and result.

* All seven weapons fired and reloaded. Sprint, slide, crouch, prone and mantle passed. Four offline match rules exercised scoring and respawn, point capture, planting, defusing, detonation, side change and elimination. A 3v3 simulation ran on each of the five maps with a 40-second clock.
* Story tests exercised six checkpoint, resume and extraction paths with controlled positions and scripted damage. First Contact targets and Dust Storm fuel drums responded to shots. Full manual playthroughs and balance checks are outstanding.
* A local server and two WebSocket clients exercised authentication, a rejected password, server-managed scoring, ammo and hit replication, respawn, disconnect and re-entry. These are controlled local tests. The open world runs offline.
* The retained Frostline Java checks passed 475 solid approaches, 14 beacon checks, seven cargo checks and 21,600 movement steps. Three wreck tests covered 1,158 external probes. The scenario, checkpoint, contract and map tests are included in the raw results.

## Play and persistence

* A same-origin upgrade test ran the previous 6.0 web client with a controlled profile and replaced its web content with the staged 7.0 assets. XP, kills, campaign resume, mission flags, weapon XP, primary, handedness and sensitivity carried over. A new coast link record survived reload. This simulates the application data transition inside the browser only.
* Four simultaneous emulated contacts moved, turned, fired and jumped. All four released, the gun stopped firing and reload began. A shortened arena result awarded persistent XP. A separate pose test switched between 11,364 and 1,716 triangles per soldier by distance and rendered an aimed shot.
* The final visual pass added a separate Blender glove mesh for swimming and softened the sea and sky horizon. No arena simulation, weapons, soldier meshes, save rules or touch controls changed in that pass. The arena scene, weapon pose and four-contact runs above preceded the visual pass.
* The rebuilt standalone HTML ran the coast with 44 decoded clips and 15 control nodes in an 854 × 393 touch viewport. The harness waited for a live simulation frame, then supplied controlled simulation steps between touch inputs. It tested mounting, dismounting, firing, reloading, waypoint selection, weather and patrol choices, travel, restoring the first terminal, photo mode, return and persistence.
* The staged Android web assets rendered the fjord at water level, the mountain crest, the lighthouse, the high sky, the opening viewpoint, a rainy settlement and the field map. All six 3D samples reported zero WebGL errors. Draw calls ranged from 43 to 131 and triangle counts ranged from 155,798 to 249,812. These are controlled Medium frames at a 960 × 448 viewport. They exclude native Android behaviour.
* The menu test reached the HUD editor, match setup, loadout, training, pause and scoreboard. A 10-second test tap timeout at the range launch expired during concurrent software rendering. The rerun allowed 90 seconds per tap and completed with no page errors. Real handset load time remains unknown.
* On a served loopback origin, Chromium cached 88 entries, went offline, reloaded the home page, loaded the main surface texture and decoded all 44 clips.

## Android binary and single file

The program checked 68 retained native assets and 88 web files byte for byte inside the APK. ZIP checksums, expected DEX class markers, storage method for media, four-byte alignment and both APK v2 and v3 signatures passed. The package name and SHA-256 signing certificate match the retained 6.0 packaging report. The Android build code increased from 7 to 8. The HTML contains the game scripts, models, new coast textures, sound bank and heightfield inline.

| File | Bytes | SHA-256 |
|---|---:|---|
| Shadowfall-7.0.apk | 126,119,550 | 27da59adadbb4bb3420a24f9f1114ba5bd7eb38168c2afed15325f292123a765 |
| Shadowfall-7.0.html | 50,091,044 | 794950b4da8493e752087b179aaa09ab67b42bf3043155f250f4981911e36a9d |

## Reproducing the tests

Use Node 24, Python 3, Bash and JDK 17. Run commands from the project root. The server dependencies are vendored. For browser tests install Playwright from package.json and set BROWSER to the full path of a Chromium executable. APK should hold the full path to the downloaded Android package. The browser harness disables the browser sandbox for the local runner. Use it in an isolated test environment with trusted local content.

```sh
mkdir -p build
npm test
bash checks/run.sh
python tests/apk.py "$APK"
python tools/webbuild.py build/play.html
unzip -qo "$APK" 'assets/web/*' -d build
ASSETS=build/assets/web node tests/scenes.cjs
PACKED=build/assets/web Q=1 MAP=1 W=960 H=448 VIEWS='[["swim2",0,252,0,0,-1.2],["peak2",92,-644,2.92,-0.21,259.6],["light2",-161,503,0.5,0.35],["sky",-157,273,0,1.15],["final2",-142.7,463.3,0.333,-0.076],["rain",-157,273,0,-0.1,3,1]]' node tests/fieldview.cjs
node tests/offline.cjs
PACKED=build/assets/web node tests/upgrade.cjs
export TARGET="file://$PWD/build/play.html"
node tests/expedition.cjs
node tests/browser.cjs
node tests/touch.cjs
node tests/detail.cjs
```

Set PREVIOUS_WEB to a local copy of the 6.0 web directory for the two-client upgrade test. Without it the test uses a synthetic old record. The original 6.0 report and logs are archived separately. Current run outputs are in docs/results.
