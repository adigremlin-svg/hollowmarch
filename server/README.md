# Hollowmarch dedicated server

Runs the published game (GitHub Pages) in a headless browser, without drawing:

- **world page** (`game.html?srv=world`): the always-on online relay. Players who were the relay hand it over to the server.
- **map keepers** (`game.html?srv=keep&z=<map>&dk=<difficulty>.<torment>`): one per map that has players. The keeper owns the
  monsters, every player on that map is its guest (like a Diablo III game server). A map with no players closes after 90 s.

Players still connect through PeerJS (WebRTC), so the machine needs **no open ports and no domain**. If the server is down,
the game falls back to the old player-hosted mode by itself.

## Install (Ubuntu: Google Cloud e2-micro, Oracle Cloud Ampere A1, any VPS)

```
curl -fsSL https://raw.githubusercontent.com/adigremlin-svg/hollowmarch/main/server/setup.sh | bash
```

## Updates

- New game version published on GitHub Pages: the server notices within 2 minutes and reloads every page.
- Change in `server/`: pulled within 10 minutes, then the program restarts itself (systemd).

## Watching it

- `journalctl -u hollowmarch -f` (log), `cat ~/hollowmarch/server/status.json` (players and maps right now)
- Settings (environment in the service file): `HM_MAX_MAPS` (8), `HM_IDLE_S` (90), `HM_UPDATE_S` (120), `HM_GAME_URL`.
- About 300 MB of memory and a tenth of a core per open map. On machines under 2 GB (Google Cloud e2-micro) setup turns on `HM_LITE=1`: one map at a time, 20 ticks a second, one renderer process, 4 GB swap.
