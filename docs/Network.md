# Multiplayer service

## Local setup

Use Node 24 with the built-in SQLite API. The runtime packages are included with their licence notices under server/vendor. Run from the project directory.

```sh
node tools/start.cjs
```

Open [the game in a browser](http://127.0.0.1:8120/). Open **Multiplayer → Match setup → Network lobby**. Select **Create account** on first use, choose a callsign and a unique test password, and connect. Use another browser profile with a different account for the second player. On the same computer the default address is ws://127.0.0.1:8120/match. For a phone or another computer use a WSS endpoint under your control. No public match service is running as part of this delivery.

Enter the same 3–9 letter or number code to create or join a private duel. The player who arrives first sets the map. Leave both codes empty to pair automatically by map. Select any of the five maps in the previous screen. The network mode always runs one human against one human in Team Deathmatch. The larger team sizes, other rules and bots in the prior menu apply only to local play.

## Hosting

Use a persistent Node process with a writable SQLite volume. The default listener is loopback on port 8120. PORT and HOST override the listener. SF_DB selects the SQLite path. The default is players.db in the working directory. Do not put the database under web. The server also serves the PWA. A reverse proxy should terminate TLS and pass requests to the loopback server, including WebSocket upgrades on /match. Android disallows cleartext transport. Configure SF_ORIGINS as a comma-separated allowlist for a deployed environment. Include the actual browser origin and https://shadowfall.invalid for the Android version. The standalone local browser file may present an opaque origin. Prefer the served web client for multiplayer.

## Protocol and boundaries

* The first message authenticates or registers a callsign. The server stores salted scrypt password hashes, XP, wins and kills. Session reconnect uses fresh authentication. Passwords are held only during the active client connection and reconnect attempt.
* Lobby and start packets identify the players, sides, selected map and server profile. No simulated participants are added.
* Input carries movement axes, view angles, trigger, aim, sprint and a monotonic sequence. The action whitelist covers stance, jump, equipment, swapping, reloading, inspection and fire selection. The server limits message length and rate, checks the numeric ranges and ignores supplied positions, health, hit reports, ammo and scores.
* The server advances a shared 60 Hz simulation and transmits state and effects at 20 Hz. Hits use server geometry and target bounds, with firing cadence, magazine and reload checks. A duel ends at 15 points or after 180 seconds. Online match XP uses server results. Shadowfall's local equipment choices and unlock screen remain client-managed.
* Input expires after 440 milliseconds without refresh. On disconnect, the opponent waits for up to 20 seconds. Re-authentication restores the same slot. A longer absence forfeits the duel. The network menu leaves the match clock running when both clients are connected.

## Before public matchmaking

The service is for small private tests. It uses a single process, in-memory lobbies, SQLite account records and direct state snapshots. Public operation needs production identity management, credential recovery, infrastructure rate limits, abuse handling, server monitoring, input prediction, lag compensation, ranked progression enforcement, geographically distributed capacity, access review and load tests. The current server has no fleet deployment or production service-level guarantees. It does not send chat, payment, ad or analytics traffic.
