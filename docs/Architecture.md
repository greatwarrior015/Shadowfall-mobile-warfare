# Implementation

## Runtime

The Android app retains the signed package identity and launches Operations.java. Android's hardware-accelerated WebView intercepts a local HTTPS origin and serves bundled files from the APK. The client uses JavaScript, Three.js r128 and WebGL. The legacy launch route opens Flight.java, which continues to use OpenGL ES 3, Java HUD drawing and SharedPreferences. Legacy progress and Shadowfall profiles are independent. The app includes no advertising or billing integrations.

The desktop and Android editions share the same Shadowfall web code. Space, combat and match modules also execute in Node for online authority. Browser code uses a single SF namespace to work from the generated standalone HTML without a module server. IndexedDB stores settings and progression. A localStorage mirror allows a fast restore if an IndexedDB transaction is interrupted. The latest timestamp wins. Browser storage is per origin and local-file persistence depends on the browser.

## Arena simulation and collision

Local play advances in fixed 1/90 second steps with a capped catch-up interval to limit long stalls. The server uses 1/60 second ticks. A player has a width, standing height, current posture, vertical velocity and support state. Each horizontal displacement is split into increments of at most 9.5 cm per axis. Sweeps use a conservative square footprint, solid bounds and separate wall and lintel volumes. Vertical support, headroom, explicit jump, mantle lift and short stair steps are resolved separately. The system is designed for these axis-aligned arenas. This is a custom controller without rigid-body simulation.

The same obstacle definitions drive the mesh assembler, cover ray queries, spawn checks and the AI navigation grid. Shots check the nearest wall or ground intersection before the target hit regions. Reactive barrels remove their solid after detonation. A training plate deactivates its body while dropped and waits for nearby players before resetting. Architectural trim, grass, grit, wires and distant scenery are decorative. Hit regions approximate the solid outlines of soldiers and props.

The native Frostline branch indexes Orion's engine housings, the fallen spars, beacon bodies and deck rails. A separate generator reads the actual aircraft triangle buffers, applies the same three rotations used for landing and rasterizes conservative upper and lower bounds at half-metre intervals. The runtime checks the landed field for both movement and weapon traces. This replaces the narrow central exclusion circle. Run python tools/wrecks.py if hull shape or landing rotation changes.

AI uses a grid with cached breadth-first distance fields, sight cones, obstacle checks, hearing, squad alerts, a last known target, reload and cover decisions, short bursts and a return to patrol. Difficulty varies error, reaction, burst spacing and damage. Its tactics are intentionally local. It does not plan coordinated breaches.

## Open-world simulation and rendering

Vesper Coast runs locally. The browser loads the world material bank on entry. The same combat module serves the coast and the arenas. Expedition mode replaces the match clock and final results with discovery, patrol proximity, respawn, relay state and re-entry. The separate server continues to run arena duels. It receives no Vesper progress.

| Module in web/src | Responsibility |
|---|---|
| island.js | Builds a repeatable 513 × 513 sample grid spanning 2,048 m per side. Roads and settlement pads modify the base heights before decoration. Registers structures, props, tree trunks and boulders in 16 m cells |
| traversal.js | Uses the local terrain triangles for footing, divides horizontal movement into steps of at most 9.8 cm per axis, checks step height, slope, overhead clearance, fall speed and sea level. Cover rays cross spatial cells and refine terrain hits. Thrown equipment uses gravity and damped bounces |
| expedition.js | Activates patrols near a site and retires them on link. Maintains two separate bit fields for discovery and completion, the latest base and the active waypoint |
| chart.js | Derives a relief map from terrain height and slope. Converts between world, minimap and touch map coordinates. Displays markers, bearings and progress |
| landscape.js | Draws terrain with shared full-detail tile edges, variable interior mesh density, ground shading, slope and elevation blending, water and vegetation. Groups distant scenery into repeated instances |
| boughs.js, settlements.js | Builds close foliage, walls, roofs, interiors, signs, bridge cables, working stairs and structures from the island plan |
| coast-view.js | Updates sunlight, shadow coverage, fog, rain and birds. Changes density with conditions and quality setting |
| render.js, combat.js, audio.js | Blends motor, swimming and infantry poses, changes travel and gear rules, and mixes environmental sound with combat |

Regenerate web/assets/topo.js after editing terrain or roads. Its samples store elevation in units of 5 mm and road weight in a single byte. The authored sample spacing is 4 m. Steps, bridge decks, piers and floors are additional collision volumes. The terrain sampler uses the same split as the highest-detail land mesh. Distant land may simplify before a player approaches. Run the navigation, support, wall and hit tests after every layout change.

## Rendering and sound

The arena batches transformed vertices by material, using PBR materials, generated surface tiles, bump detail on higher settings, vertex shading, a ground occlusion mask, contact shadows, atmospheric haze, directional shadows, local lighting, drifting particles, sky panoramas and reactive lighting. The scope, damage vignette, hit signals, minimap and touch controls composite separately. The weapon is rendered in a second pass for a stable field of view. Arms, optic, suppressor and magazine use exported Blender parts with time-based procedural transforms. The soldier has a eleven-bone rig, per-vertex skin indices and separate distance geometry. Damage, gait, aim, collapse and reload states drive poses.

Preset ceilings are 480, 720, 1080 and 1440 vertical pixels, capped by viewport and device support. Low uses reduced textures and contact shading. Medium and High use 1024 and 2048 shadow maps. Ultra enables continuous shadow updates with a 3072 map. The adaptive controller samples presentation intervals over 1.8 seconds and adjusts resolution between 62% and 100%. This responds to sustained load, including thermal slowdown indirectly. It does not read phone temperatures. Effects have fixed reusable pools. Scene disposal releases geometry, textures, shadows and rig resources when a match closes.

The 44 Ogg clips include gun-specific transient and tail layers, impact and mechanical sounds, surface-specific footsteps, a motor, rainfall, surf, thunder, birds, a score, ambience and filtered flite speech. Web Audio mixes by listener distance, left-right bearing and indoor reflections. Audio is decoded after interaction. Dialogue is synthetic.

## Art pipeline

Run these optional commands from the project root to rebuild exported assets.

```sh
blender -b -t 4 -P tools/armory.py
python tools/sound.py
python tools/fjord-audio.py
node tools/bake.cjs
python tools/wrecks.py
python tools/webbuild.py Shadowfall-7.0.html
```

Mesh generation used Blender 4.3. Sound authoring uses NumPy, SciPy and FFmpeg with flite and Vorbis. All required baked assets are already in the archive. The Android app and normal web build require no authoring tools. See tools/insignia.svg for the editable launcher mark.

## Attribution

The supplied Three.js code uses the MIT licence in web/assets/LICENSE.txt. Barlow Condensed and DM Mono have their respective OFL notices alongside the fonts. The menu art, panorama and material sheets were generated for this build. Models, procedural animation and audio generation scripts are included. Frostline artwork, music, movies, effects and code come from the original project. For commercial distribution, review the original game asset rights, synthesised voice terms, service privacy obligations and platform release requirements.
