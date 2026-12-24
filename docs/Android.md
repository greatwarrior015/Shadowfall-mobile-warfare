# Android and browser deployment

## Install the signed candidate

1. Keep Shadowfall 6.0 or Frostline 5.1 installed if you want to keep its campaign data. Copy the supplied Shadowfall APK to the device and open it from the system file manager. Allow that installer if Android requests it. Select **Update** when the existing signed app is present.
2. Open **Shadowfall** in landscape. Choose **Open world → Explore Vesper Coast**. Turn around and connect the first green terminal. Use **Training** to check simultaneous look, movement, firing, reload, slide and aim. Test the lowest preset first on entry-level devices. Enable the frame counter in Settings.
3. Check **Frostline / Legacy** from the footer to verify the existing checkpoint. Return to the legacy home screen and press Android Back to return to Shadowfall.
4. If Android reports a signing conflict, keep the existing app installed. Recheck the package name and certificate before changing the installation. Removing the app can erase local progress.

The signed package is lab.aistudio.frostline with version code 8, version name 7.0, minimum API 26, target API 35, and an OpenGL ES 3 hardware requirement. The primary mode needs a current Android System WebView with WebGL, Web Audio, Web Storage and modern JavaScript. Android 8 is the manifest floor. Compatibility on an individual handset depends on its WebView and GPU. The retained activity still uses native OpenGL ES. The optional multiplayer client uses internet access. The vibration permission enables haptics where the runtime permits them.

The existing build certificate has SHA-256 fingerprint a0df671b8c7da7cd51cfd27a8efd314437f9255c493919a700204120cad923fa. It matches the Shadowfall 6.0 and Frostline certificate records. Installation and save migration have not been tested on a phone.

## Build from source

The archive contains the authoring project, ready-to-run web assets and a Gradle configuration. The delivered APK was built with the available direct Android resource packager, Java compiler, dex tool, alignment pass and signing tools. Gradle is an alternate build path.

Use Android Studio with JDK 17, SDK platform 35, Gradle 8.9 and Android Gradle Plugin 8.7.3. Use the project root as your Gradle directory. The build copies the web tree into the web subdirectory of generated Android assets, alongside the legacy assets. The two manifest copies differ in the explicit package attribute required by the direct packager. Keep their permissions and activities aligned. Ogg and MP4 files need to stay uncompressed for legacy media playback.

```sh
python tools/webbuild.py
gradle assembleDebug
gradle assembleRelease
gradle bundleRelease
```

The release targets are unsigned until configured with a release certificate. A debug build cannot update the signed APK. Use a separate device or application ID for debug work. Keep signing keys and passwords out of source control. The original signing key is excluded from the archive. The APK is the only Android binary supplied. No Play publication or AAB verification was performed.

For an authorised connected test phone with Android platform tools, install the supplied build from the directory containing the APK.

```sh
adb install -r Shadowfall-7.0.apk
adb shell am start -n lab.aistudio.frostline/.Operations
```

## Browser

Open the companion HTML directly in a capable desktop browser for offline play. It embeds the art, fonts, model data, script and audio bank. Regenerate it after changes with the following command.

```sh
python tools/webbuild.py Shadowfall-7.0.html
```

For regular development and PWA installation, serve the complete web folder. A local instance also runs the optional duel service.

```sh
node tools/start.cjs
```

Open [the local game](http://127.0.0.1:8120/). Refresh once after the service worker has completed the initial cache. On a phone use a correctly configured HTTPS origin that serves the web folder at its root. Use the browser's install option where offered. Keep the application ID and origin stable to preserve the web profile. The direct HTML, PWA, packaged WebView and older game have separate save locations.

## Handset release gate

Check both fresh install and in-place update, original campaign resume, airplane-mode cold launch, landscape rotation, status bar insets, headset switching, focus loss, background and restore, gyro orientation, vibration and five simultaneous touches. Profile each preset with real GPU frame time, peak memory and a 20-minute thermal run. Check a weak device, a mid-tier device and a high-refresh device. Measure online latency and reconnect handling over Wi-Fi and cellular before public release.
