# Frostline • Afterlight 5.1

An offline Android first-person shooter built with Java, OpenGL ES 3 and a Canvas overlay. The game has no network requests, ads, native CPU dependencies or WebView. The APK is the installable artifact. This archive is the editable project.

## Project files

* `native` contains the game, launcher, manifest, icon and every packaged asset. Coordinates in the world use metres.
* `tools` includes the Blender scripts for the five weapons, four aircraft and four articulated enemy variants. Run a script from the project root with Blender 4.3 and a background Python invocation. Existing asset files are already built. Check the glove triangle cutoff in GL.java when modifying the arm and sleeve.
* `tools/Atlas.java` produces the terrain shadow mask and a base map. Run Relief.java after Atlas.java to replace the base map with the shaded tactical map.
* The 18 finished cinematic clips in `native/assets` include their soundtracks and titles. Clips 0 to 7 introduce the main missions, 8 covers the train, 9 opens the game and 10 to 17 introduce contracts. The contracts use regional footage from the story with their own captions.
* `previews` contains desktop captures of the game renderer and a Java desktop adaptation of the HUD. They do not show performance on Android.
* `tools/shaders` has the readable effects and material shader sources. Run `python tools/embed.py` after editing those files. Terrain and sky programs are embedded in World.java.
* `checks` contains the headless simulation tests. The Java campaign driver guides a player through the route with perfect aim. Separate checks exercise control points and waves, including forced eliminations to check transitions. These are functional tests. They cannot measure a phone's frame rate or combat difficulty for a person.

## Build

The original release was compiled directly with Android command-line tools. The included Android Studio configuration is an untested alternative to the command-line build used for this release. It uses Gradle 8.9, JDK 17, Android Gradle Plugin 8.7.3 and SDK platform 35. With these installed, open the root directory in Android Studio or run `gradle assembleRelease`. The release is unsigned until signed with an Android release certificate. The private release signing key and credentials are excluded from this archive. Android requires the original signing identity to update an installed copy in place.

Run `bash checks/run.sh` from the project root with JDK 17 for the logic checks. The manifest targets API 35 with a minimum of API 26. All Ogg and MP4 files must stay uncompressed so Android's media APIs can open their file descriptors.

## Play

Move with the left thumb. Drag the right side to look. Hold and drag the trigger to fire while tracking. Tap the double arrow to dash. The crosshair toggles zoom and the circular arrow reloads. The plus uses one trauma kit. The aircraft calls Kite for a six-second strafing pass, with 42 seconds between activations.

Destroy a ship by concentrating fire on its central reactor. Energy shields reduce damage temporarily. Move out of incoming strike circles. Approach the beacon at the wreck to salvage its weapon. Tap the ammunition panel to cycle weapons, or open the arsenal to choose and rotate one.

Rift is available from the start. Its gravity pulse draws nearby enemies in and stuns them. Each charge holds three shots.

A white and cyan arrow indicates your position. Red markers show hostile contacts and gold markers indicate your destination. A red arc around your arrow warns you of an enemy in close quarters. Use + for 3x zoom, drag to pan and tap the crosshair above the minus button to return to your position. On the train, grey boxes show the cargo and the amber line points to the engine. Tap the map or the current objective. Choose a marker to track it. Travel is available to discovered numbered sites outside combat. Recover all three signal shards before extraction to unlock the third ending. The train raid is also playable on its own. After an ending, enter Free Roam and choose a numbered map location to start a Last Watch contract.

Campaign progress is saved at section checkpoints. Selecting New Run resets the current story, arsenal, unlocks and contracts after confirmation.
