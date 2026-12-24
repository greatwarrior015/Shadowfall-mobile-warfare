# SHADOWFALL: MOBILE WARFARE

### Android-first tactical FPS | Vesper Coast 7.0

![Main Menu](screenshots/main-menu.jpg)

![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20Web-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Status](https://img.shields.io/badge/Status-Prototype-orange)
![Version](https://img.shields.io/badge/Source-7.0-blue)

## About the Project

Shadowfall: Mobile Warfare is an independent,
open-source tactical first-person shooter
project designed for Android and web browsers.

The project explores mobile FPS gameplay,
interactive 3D environments, combat simulation,
AI opponents, campaign missions and networking.

## Downloads

[Download Android APK from GitHub Releases](https://github.com/greatwarrior015/Shadowfall-mobile-warfare/releases)

## Features

- Six story campaign missions
- Five combat arenas
- Vesper Coast open-world exploration
- Offline bot matches
- Four bot match rules
- Weapon training and practice range
- Optional server-based multiplayer
- Customizable mobile touch controls
- Keyboard and mouse support
- Adjustable graphics and audio settings
- Legacy Frostline campaign
- Local player profiles

## Gameplay Screenshots

### Campaign Introduction

![Campaign](screenshots/campaign-intro.jpg)

### Training and Gameplay

![Training](screenshots/training.jpg)

### Combat System

![Combat](screenshots/combat.jpg)

### Damage Feedback

![Damage Feedback](screenshots/combat-damage.jpg)

## Technical Architecture

- Java and Android WebView
- JavaScript and Three.js
- WebGL rendering
- Node.js server
- WebSocket networking
- Gradle build configuration

## Documentation

- [Android Build Guide](docs/Android.md)
- [Architecture](docs/Architecture.md)
- [Game Design](docs/Design.md)
- [Networking](docs/Network.md)
- [Testing](docs/Testing.md)
- [Known Limitations](docs/Limitations.md)
- [Art Sources](docs/Art-sources.md)
- [Vesper Coast Guide](docs/Vesper-Coast.md)

## Contributing

Bug reports, performance feedback, documentation
improvements and code contributions are welcome.

[Report an Issue](https://github.com/greatwarrior015/Shadowfall-mobile-warfare/issues)

## Development Status

This project is an early playable prototype
and release candidate, not a finished AAA game.
Features may contain bugs or limitations.

## Developer

**Rudra Dutta**

GitHub: [@greatwarrior015](https://github.com/greatwarrior015)

## License

See the [LICENSE](LICENSE) file.
Third-party assets may have separate licenses.

---

# Detailed Game Documentation

# Shadowfall • Mobile Warfare 7.0  /  Vesper Coast

An Android-first tactical FPS and a retained native Frostline campaign. This is an independent release candidate for playtesting. Vesper Coast, all six Shadowfall missions, five arenas, the practice range, four bot match rules and the original Frostline mode work without an online account. The separate web edition runs Shadowfall. The Android package also contains the older Java game and its movie library.

## Start playing

Install the supplied APK as an update to the signed Shadowfall 6.0 or Frostline 5.1. Keep the old installation in place to retain its saves. The displayed launcher name changes to Shadowfall. Use the **Frostline / Legacy** button in the Android home footer to reopen that campaign. Use Android Back at its home menu to return.

On desktop, open the standalone HTML in a modern browser with WebGL enabled, or run the included local server. If browser policies restrict storage on local files, use the served version. The PWA needs a secure origin or localhost for offline caching.

**Open world → Explore Vesper Coast** starts at Gullwatch. From the lookout, turn around and approach the green relay terminal about 24 m behind you. Stay on foot beside it until it connects. Restoring a relay clears the local patrol and replenishes your kit. Discover a site to unlock fast travel. Your last base, discoveries, linked relays, weather choice and patrol setting stay with the local profile.

Try riding downhill to Old Landing and along the west shore to Crown Bridge. Cross the fjord, then go north to Abbey Point for the climb towards White Pass. The field map supports named destinations and custom pins. A line to a marker shows its bearing, so follow the roads around cliffs. Open **Pause** to change patrols or weather, hide the HUD in **Photo view**, or return to base. For a quiet first visit turn off patrols before leaving Gullwatch. [The field guide](docs/Vesper-Coast.md) includes a circuit of the island.

Choose **Training → Deploy to range** for practice. Hit the three plates, try the roaming opponents and cycle the full weapon set. Select **Multiplayer → Match setup → Start bot match** for offline opponents. The **Network lobby** option connects to your own server. **Campaign → Select mission** opens the six story operations. The first introduces the plates before live combat. Follow the amber marker and reach extraction.

## Inputs

| Action | Touch | Keyboard or mouse |
|---|---|---|
| Move and look | Left stick, drag right side | WASD, click once to capture the mouse |
| Fire | Hold and drag the flame | Left button or F |
| Aim | Tap reticle | Hold right button or E |
| Tactical sprint | Double chevron with forward movement | Shift |
| Slide or crouch | Crouch while running or walking | C |
| Prone | Prone icon | Z |
| Jump or mantle | Up arrow while moving into low cover | Space |
| Reload | Circular arrow | R |
| Switch to sidearm | Two horizontal arrows | Q |
| Inventory action | Grenade or kit | G |
| Fire selector | Cartridge pair | V on automatic weapons |
| Inspect | Eye | I |
| Ride or dismount on the coast | Bike icon on clear, dry ground | T |
| Drive | Push the movement stick, drag to look | W and S for throttle and braking, A and D to steer |
| Field map and travel | Folded map in the upper right | M or Tab |
| Cycle primaries at range | Weapon outline | T |
| Scoreboard and pause | List and pause buttons | Tab and P or Escape |

Aim down sights for less spread. A hit on a plate gives 25 range points. Red drums detonate when hit and can injure the shooter. Arena grenades follow a projected arc. On the coast they bounce against terrain and solids. Sights and shot traces originate at the camera. A large obstacle near the muzzle lowers the model.

Settings includes a draggable touch layout editor, separate button sizes, left-handed mirroring, look sensitivity, acceleration, optional gyro, haptics, audio, graphics and target frame rate. The touch buttons are enabled automatically on touch-capable devices.

## Source tree

| Folder | Purpose |
|---|---|
| web/src | Match simulation, maps, locomotion, combat, AI, renderer, sound, input, UI, player profile and WebSocket client |
| web/assets | Game art, Blender mesh buffers, type, Three.js, track and audio banks |
| native | Java launcher and packaged WebView client, legacy OpenGL ES activity, legacy assets and collision field |
| src/main | Android Studio manifest |
| server | Optional Node match and account service |
| tools | Authoring scripts, mesh export, sound synthesis, icon vector, offline bundler, legacy authoring scripts |
| tests | Browser, simulation, networking and APK checks |
| checks | Original campaign simulations and new legacy collision probes |
| docs | Design, implementation, deployment, verification, limitations and roadmap |

Read **docs/Android.md** for building, **docs/Network.md** for online play and **docs/Testing.md** for the evidence and remaining release checks. The original Frostline reference manual is retained in docs and describes version 5.1 only.

