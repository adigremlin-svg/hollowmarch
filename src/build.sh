#!/bin/bash
cd "$(dirname "$0")"
python3 -I gen_assets.py
{ cat p0.html
  echo '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>'
  echo '<script type="module">'
  cat j1_core.js j2_tex.js j3_models.js j4_icons.js j5_data.js j6_items.js j7_world.js j8_fx.js j9_entities.js j10_update.js j11_ui.js j14_content.js j15_perf.js j16_extras.js j17_d3.js j18_data.js j18_assets.js j19_icons.js j19_ui.js j20_bonebinder.js j21_skicons_data.js j21_skicons.js j23_classes.js j22_tidy.js j24_cloud.js j25_google.js j26_lobby.js j27_kk_data.js j27_kk2_data.js j27_heroes.js j28_loot.js j29_world.js j30_kfx_data.js j30_vfx.js j31_gameplay.js j32_visuals.js j33_endgame.js j34_monsters.js j35_mobile.js j36_board.js j37_items.js j38_music.js j39_minibosses.js j40_errors.js j41_lang.js j42_itemart_data.js j42_itemart.js j43_act4.js j44_inventory.js j45_itemphoto_data.js j45_itemphoto.js j46_sfx_data.js j46_sfx.js j47_qol.js j48_peer_data.js j48_coop.js j49_online.js j50_shared.js j51_online2.js j52_shrines.js j53_kenney_sfx_data.js j53_sfx2.js j54_dprops_data.js j54_dprops.js j55_vfx_data.js j55_vfx.js j56_nature_data.js j56_nature.js j57_balance.js j58_classitems.js j59_petloot.js j60_rsell.js j61_story.js j62_bossmech.js j63_act4gen.js j64_qmodels_data.js j64_qmodels.js j65_dwalls_data.js j65_dwalls.js j66_ground_data.js j66_ground.js j67_houses_data.js j67_houses.js j68_fmusic.js j69_resume.js j70_wayshrines.js j71_looks.js j72_warbands.js j73_allybars.js j13_touch.js j74_monbars.js j75_ladder.js j76_balance2.js j77_classbal.js j78_diffloot.js j79_netstale.js j81_safety.js j82_skillbar.js j83_readable.js j84_guard.js j85_cooldowns.js j86_more.js j87_ro_skills.js j88_ro_more.js j89_ro_dialog.js j90_act5.js j91_smooth.js j91_accounts.js j92_d3feel.js j93_tales.js j80_server.js j12_main.js
  echo '</script>'
} > index.html
wc -c index.html
