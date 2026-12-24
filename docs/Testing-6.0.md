# Shadowfall 6.0 testing report

22 December 2026 • Android version code 7 • Playtest candidate

The desktop and simulation checks passed. The APK passed packaging, signature and asset checks. An Android device or emulator was unavailable. Android installation, frame rate, sustained performance and update behaviour remain open release checks.

## Collision regression

The reported issue was passing through scenery. The legacy campaign now checks the relevant wreckage, rails, cargo, beacons and related obstructions. The new arenas share solid definitions across movement, cover, projectiles and navigation. Walkable steps, low vaults and retractable plates have separate rules.

On the new maps the test started a standing player at reachable, unobstructed approaches to ground-level wall faces, then attempted a single 38 m move through each obstacle. The controller subdivided that move. A separate sequence exercised random moves and occasional jumps with a clearance assertion after each step. The test also checked spawn and objective clearance and their connection to the navigation grid.

| Map | Wall approaches passed | Random steps passed | Draw calls | Triangles |
|---|---:|---:|---:|---:|
| Desert Outpost | 248 | 8,000 | 50 | 73,900 |
| Urban Crisis | 278 | 8,000 | 52 | 72,818 |
| Black Harbor | 219 | 8,000 | 53 | 80,882 |
| Frozen Frontier | 190 | 8,000 | 47 | 57,906 |
| Operation Nightfall | 252 | 8,000 | 57 | 75,728 |
| **Total movement coverage** | **1,187** | **40,000** | | |

Legacy tests passed 475 solid approach cases, 14 beacon checks, seven train cargo checks and 21,600 movement steps. The three aircraft hull tests recorded 627, 363 and 168 exterior probes and found usable pickup positions around each wreck. Campaign, ending, support, retry, contract and map UI regressions also passed in the headless Java harness.

These checks cover the modelled solid volumes. They cannot rule out every visual intersection, corner snag, exploit or device-specific fault. The original report gave no particular coordinates. Grass, cables, trim and background scenery deliberately remain decorative.

## Gameplay and delivery evidence

| Area | Observed result | Scope |
|---|---|---|
| Weapons and movement | All seven guns loaded, fired and reloaded. Tactical sprint, slide, crouch, prone and mantle checks passed | Scripted simulation |
| Offline rules | Kills, respawn, scoring, capture, planting, defusing, detonation, side swap and elimination passed | Shortened clocks and controlled positions |
| Bots | 3v3 matches completed on all five layouts with valid player positions and combat events | 40 simulated seconds each with an idle human slot |
| Story | All six checkpoint, resume and extraction paths passed. Plates and fuel drums responded to shots | Scripted objectives, positions and damage. Full manual walkthroughs remain outstanding |
| Standalone edition | Menu, settings, HUD editor, loadout selection and persistence, match setup, range launch, pause and scoreboard passed | Final local HTML in Chromium |
| Touch | Four distinct contacts moved, aimed, fired and jumped. Releasing stopped input. Reload then started. A shortened match awarded XP that survived reload | Browser touch emulation at 900 × 420 |
| Rendering | All five playable scenes, a sidearm change, the last cinematic and a result screen rendered. Each sampled map frame returned zero WebGL errors | Chromium rendering the staged APK web assets |
| Level of detail | The skinned soldier changed from 6,600 to 1,716 triangles with distance. A shot and aimed pose rendered | Controlled camera placement |
| Offline web app | With network access switched off after the initial cache, the home screen reloaded, the surface texture loaded and 36 audio samples decoded. The cache contained 65 entries | Local service worker in Chromium |
| Network | Two WebSocket clients authenticated. A bad password failed, supplied game state was ignored, a server hit changed the score, a victim respawned and a disconnected user rejoined | Two local sockets and a temporary account database |
| APK | Android v2 and v3 signatures verified. Package and signer match the prior signed build. DEX classes and alignment passed. All 68 legacy assets and 65 web files matched the working tree byte for byte | Binary inspection only |

The draw values above are single-frame Three.js counters at 732 × 348 on Low, captured with controlled camera poses and the normal animation loop paused. Software WebGL via SwiftShader was slow. The counters describe geometry submission only. Neither 30 nor 60 frames per second has been verified on Android. The tests do not establish audio quality on phone speakers, thermal behaviour, network latency tolerance or matchmaking capacity.

## Reproduce the automated checks

Use Node 24, JDK 17, Bash and Python 3 from the project root. The WebSocket runtime is included. Set APK to the absolute path of the signed file.

```sh
npm test
bash checks/run.sh
python tests/apk.py "$APK"
```

For the browser checks use the Playwright package in package.json and set BROWSER to an installed Chromium executable. Use a trusted, isolated development environment for these local tests. The harness launches Chromium with its sandbox disabled for the headless runner. The offline and network tests start temporary loopback servers. The scene harness serves intercepted requests from the web folder by default.

```sh
mkdir -p build
python tools/webbuild.py build/play.html
export TARGET="file://$PWD/build/play.html"
node tests/browser.cjs
node tests/touch.cjs
node tests/detail.cjs
node tests/scenes.cjs
node tests/offline.cjs
```

To inspect the actual APK web files, extract its assets/web directory to build/apk, then run the scene test with ASSETS pointing to the extracted web folder. The results folder includes the console captures from the final builds and relevant development milestones. The four-contact and soldier tests were recorded during development before the last map dressing pass. The staged scene, standalone browser and package checks used the final content.

## Binary identification

| Edition | SHA-256 |
|---|---|
| Android | `71f69be826252d2d1c8b1aa29fd4e9e512db360c84f9bfb9bac30be8a0d9f852` |
| Standalone browser | `3e78fea0201ee0905775db4bb3c740727ddf42fc574c839b7bd6f36e2448c728` |

See Android.md for the handset checklist, Network.md for the private server and Limitations.md for remaining work before public release.
