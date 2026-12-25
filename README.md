# Hollowmarch: Ashes of the Sunken Crown

An original dark-fantasy isometric action RPG that runs in the browser (Three.js). Play: open `index.html` (served by GitHub Pages).

- `index.html` is the built game (one file). `src/` holds the parts it is built from (`src/build.sh`, `src/build_web.sh`).
- Hero and boss models (v114) and the ground textures (v118), Edrin the Scout, the Act I-III dungeon floors the loading-screen art (v119), the chest and the shrine altar (v120), the monster health bar frames (v121) were made for Hollowmarch with Meshy (meshy.ai, paid plan, owned by the project).
- v126: each act's town has its own plan, buildings, props, ground, light, particles and music (Cinderwatch camp, Saltreach harbour, Stillhold monastery, Emberfall lava war camp, Lastlight lighthouse on a frozen sea); town models in `src/j103_towns_data.js` come from the KayKit Medieval Hexagon Pack (CC0), packed by `src/assets_embed/towns/pack.mjs`.
- v131: every ordinary monster has a new dark-gothic animated model (`src/j107_beasts.js`, models in `src/assets_embed/beasts/`). Sources: Flare (flare-game, CC BY 3.0), OpenDungeons (CC BY-SA 3.0 / CC0) and Summoning Wars (CC BY-SA 3.0); authors and licence of every file, and the changes made to it, are in `src/assets_embed/beasts/LICENSE.txt` and in the in-game Help panel. The adapted CC BY-SA models stay under CC BY-SA 3.0.
- Credits (CC0): sound effects by Kenney, wolf model by Quaternius, "Battle Theme A" by cynicmusic, town buildings and props by Kay Lousberg (KayKit Medieval Hexagon Pack), UI chime from uisfx, hero, skeleton and dungeon models (chests, pillars, torches, walls) by Kay Lousberg (KayKit). Icons from game-icons.net by Lorc, Delapouite and contributors (CC BY 3.0).
