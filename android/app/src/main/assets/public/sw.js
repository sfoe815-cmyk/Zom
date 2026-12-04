/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "pwa-maskable-512x512.png",
    "revision": "1f4fe1f1451d72ed8e6cb2f2119688d6"
  }, {
    "url": "pwa-512x512.png",
    "revision": "1f4fe1f1451d72ed8e6cb2f2119688d6"
  }, {
    "url": "pwa-192x192.png",
    "revision": "63b1f200474f0c7af0983e2fd3fdc275"
  }, {
    "url": "index.html",
    "revision": "af9c8036eec8e135896eb4acfaafd7ca"
  }, {
    "url": "icon.svg",
    "revision": "360eed2541940e7b3f622760a33909f7"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "dd7ae586bf52eaf8c45b5d4170da2b0b"
  }, {
    "url": "assets/workbox-window.prod.es5-BBnX5xw4.js",
    "revision": null
  }, {
    "url": "assets/warehouse_barricade_bg_1794769010468-EpimaaN9.jpg",
    "revision": null
  }, {
    "url": "assets/supermarket_game_cover_1793184846233-Bb9-tv1u.jpg",
    "revision": null
  }, {
    "url": "assets/slide8_s5_take_book_pale_far_v8_1796215516451-CryV1PK3.jpg",
    "revision": null
  }, {
    "url": "assets/slide8_s4_cages_v6_1796214414506-CJZAyj1q.jpg",
    "revision": null
  }, {
    "url": "assets/slide8_s3_aim_v6_1796214412927-BRhygZ6e.jpg",
    "revision": null
  }, {
    "url": "assets/slide8_s2_raid_kill_v4_1796212043594-BYYbf7Jv.jpg",
    "revision": null
  }, {
    "url": "assets/slide8_s1_shoot_door_v5_1796212885703-73-8hKvm.jpg",
    "revision": null
  }, {
    "url": "assets/slide13_border_highway_v4_1796211262498-dhVK36Sf.jpg",
    "revision": null
  }, {
    "url": "assets/lab_caged_bosses_dr_zero_1796070592222-Dm8eOq9F.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_sitting_in_car_window_1796069412906-C_3rzrF3.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_emp_chip_v2_1795805334097-DK7wCsy2.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_drop_pistol_gaze_door_1796069411773-CdrC8g9m.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_city_car_horror_v2_1796069378224-BqpMhAaX.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_chips_doctors_betray_v4_1796069374226-DHzdMwml.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_cellar_stairs_peek_v2_1796069378607-cb_Ro1Ep.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_car_supermarket_letters_v2_1795705072379-C4H-fm3R.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_car_nightmare_screams_1796070591326-B8G4YXfe.jpg",
    "revision": null
  }, {
    "url": "assets/isaac_board_black_suv_1796052404045-Dtkjlx6d.jpg",
    "revision": null
  }, {
    "url": "assets/index-Dg1IkrZ5.css",
    "revision": null
  }, {
    "url": "assets/index-Dc5u4In1.js",
    "revision": null
  }, {
    "url": "assets/hospital_rats_friendly_fire_v2_1796044248789-iRjuXkok.jpg",
    "revision": null
  }, {
    "url": "assets/hospital_fat_bait_rats_v4_1796044231935-1Tun0geX.jpg",
    "revision": null
  }, {
    "url": "assets/hospital_armored_turned_v3_1796044229870-D56dOFop.jpg",
    "revision": null
  }, {
    "url": "assets/hospital_armored_horde_v4_1796044231328-BLzhxKah.jpg",
    "revision": null
  }, {
    "url": "assets/dr_zero_warning_v3_1795803366216-DHqLPawM.jpg",
    "revision": null
  }, {
    "url": "assets/dr_zero_death_monsters_v4_1796047632598-CPIpMbAC.jpg",
    "revision": null
  }, {
    "url": "assets/dr_zero_arrest_caged_v3_1795803366429-BhoahxYQ.jpg",
    "revision": null
  }, {
    "url": "assets/doctor_fall_recoil_1_1796289092489-DAoyVItz.jpg",
    "revision": null
  }, {
    "url": "assets/doctor_fall_impact_2_1796289092892-CzpxGFkj.jpg",
    "revision": null
  }, {
    "url": "assets/doctor_dead_nails_sprite_1796225855170-BN1CZzy-.jpg",
    "revision": null
  }, {
    "url": "assets/doctor_dead_guilt_scene_1796225854097-RFBhGsxA.jpg",
    "revision": null
  }, {
    "url": "assets/apocalypse_three_bosses_pale_v6_1796126312654-Ch5iamde.jpg",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_tracksuit_f3.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_tracksuit_f2.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_tracksuit_f1.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_tracksuit_f0.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_tracksuit.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_suit_f3.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_suit_f2.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_suit_f1.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_suit_f0.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_suit.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_hoodie_f3.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_hoodie_f2.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_hoodie_f1.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_hoodie_f0.png",
    "revision": null
  }, {
    "url": "assets/sprites/zombie_hoodie.png",
    "revision": null
  }, {
    "url": "assets/sprites/window_street_vista.png",
    "revision": null
  }, {
    "url": "assets/sprites/spitter_zombie.png",
    "revision": null
  }, {
    "url": "assets/sprites/spawn_door_wing.png",
    "revision": null
  }, {
    "url": "assets/sprites/spawn_door_threshold.png",
    "revision": null
  }, {
    "url": "assets/sprites/spawn_door_header.png",
    "revision": null
  }, {
    "url": "assets/sprites/shotgun_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/shotgun.png",
    "revision": null
  }, {
    "url": "assets/sprites/shahd_pharmacist.png",
    "revision": null
  }, {
    "url": "assets/sprites/pkc_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/pkc.png",
    "revision": null
  }, {
    "url": "assets/sprites/nail_gun_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/nail_gun.png",
    "revision": null
  }, {
    "url": "assets/sprites/mysterious_watcher_right_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/mysterious_watcher_right.png",
    "revision": null
  }, {
    "url": "assets/sprites/mysterious_watcher_left_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/mysterious_watcher_left.png",
    "revision": null
  }, {
    "url": "assets/sprites/mysterious_watcher_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/mysterious_watcher.png",
    "revision": null
  }, {
    "url": "assets/sprites/mp40_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/mp40.png",
    "revision": null
  }, {
    "url": "assets/sprites/magnum_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/magnum.png",
    "revision": null
  }, {
    "url": "assets/sprites/hero_worker.png",
    "revision": null
  }, {
    "url": "assets/sprites/hero_survivor_v2.png",
    "revision": null
  }, {
    "url": "assets/sprites/flamethrower_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/flamethrower.png",
    "revision": null
  }, {
    "url": "assets/sprites/final_boss_zero.png",
    "revision": null
  }, {
    "url": "assets/sprites/final_boss_rip_arm.png",
    "revision": null
  }, {
    "url": "assets/sprites/final_boss_overhead_arm.png",
    "revision": null
  }, {
    "url": "assets/sprites/final_boss_grip_fist.png",
    "revision": null
  }, {
    "url": "assets/sprites/final_boss_grab_arm.png",
    "revision": null
  }, {
    "url": "assets/sprites/fat_suit.png",
    "revision": null
  }, {
    "url": "assets/sprites/fat_butcher.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_doberman_f3.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_doberman_f2.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_doberman_f1.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_doberman_f0.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_doberman.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_bulldog_f3.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_bulldog_f2.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_bulldog_f1.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_bulldog_f0.png",
    "revision": null
  }, {
    "url": "assets/sprites/dog_bulldog.png",
    "revision": null
  }, {
    "url": "assets/sprites/boss_woman.png",
    "revision": null
  }, {
    "url": "assets/sprites/boss_glutton.png",
    "revision": null
  }, {
    "url": "assets/sprites/boss_dog_cerberus.png",
    "revision": null
  }, {
    "url": "assets/sprites/boss_dog.png",
    "revision": null
  }, {
    "url": "assets/sprites/baraq_security.png",
    "revision": null
  }, {
    "url": "assets/sprites/awm_combat.png",
    "revision": null
  }, {
    "url": "assets/sprites/awm.png",
    "revision": null
  }, {
    "url": "assets/sprites/acid_neutralizer_sprayer.png",
    "revision": null
  }, {
    "url": "assets/images/user_latest_crop.png",
    "revision": null
  }, {
    "url": "assets/images/supermarket_test_clean.png",
    "revision": null
  }, {
    "url": "assets/images/supermarket_replica_bg.png",
    "revision": null
  }, {
    "url": "assets/images/supermarket_perfect_bg.png",
    "revision": null
  }, {
    "url": "assets/images/supermarket_exact_bg.png",
    "revision": null
  }, {
    "url": "assets/images/reference_raw.png",
    "revision": null
  }, {
    "url": "assets/images/reference_canvas.png",
    "revision": null
  }, {
    "url": "assets/audio/zombie_horde_ambient.mp3",
    "revision": null
  }, {
    "url": "assets/audio/zombie_eating.mp3",
    "revision": null
  }, {
    "url": "assets/audio/workshop_hammer.mp3",
    "revision": null
  }, {
    "url": "assets/audio/woman_boss_crying.mp3",
    "revision": null
  }, {
    "url": "assets/audio/shotgun_shell.mp3",
    "revision": null
  }, {
    "url": "assets/audio/shotgun_reload.mp3",
    "revision": null
  }, {
    "url": "assets/audio/shotgun_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/pkc_reload.mp3",
    "revision": null
  }, {
    "url": "assets/audio/pkc_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/pkc_casings.mp3",
    "revision": null
  }, {
    "url": "assets/audio/nail_gun_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/muscular_boss_laugh.mp3",
    "revision": null
  }, {
    "url": "assets/audio/mp40_reload.mp3",
    "revision": null
  }, {
    "url": "assets/audio/mp40_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/magnum_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/magnum_casings.mp3",
    "revision": null
  }, {
    "url": "assets/audio/headshot.mp3",
    "revision": null
  }, {
    "url": "assets/audio/frenzy_dogs_4s.mp3",
    "revision": null
  }, {
    "url": "assets/audio/flesh_tear.mp3",
    "revision": null
  }, {
    "url": "assets/audio/flamethrower_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/final_boss_laugh.mp3",
    "revision": null
  }, {
    "url": "assets/audio/dog_boss_growl.mp3",
    "revision": null
  }, {
    "url": "assets/audio/blood_start.mp3",
    "revision": null
  }, {
    "url": "assets/audio/blood_loop.mp3",
    "revision": null
  }, {
    "url": "assets/audio/awm_fire.mp3",
    "revision": null
  }, {
    "url": "assets/audio/awm_bolt.mp3",
    "revision": null
  }, {
    "url": "assets/audio/armored_struggle.mp3",
    "revision": null
  }, {
    "url": "assets/audio/armored_squeeze_scream.mp3",
    "revision": null
  }, {
    "url": "assets/audio/armored_blood_pour.mp3",
    "revision": null
  }, {
    "url": "assets/aistudio/image_a99231eb-1f63-4cd5-a022-5c59b7c94013_c2abb4c1.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1796290219385_39fc747c.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1796225484980_4223ed30.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1796220095599_1d8c94af.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795970449442_2f9044fa.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795801589240_d5dcf8cf.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795619854344_ccf3fdc5.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795614404346_63b69587.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795605627122_7fca2493.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795605476583_10490f42.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795509271503_2d1952bf.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795461105306_af247bbb.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795460962568_687974ab.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795459825384_f690c055.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795459513424_2a0ee424.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795458283470_dea3ec60.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795458235776_d209447a.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795417817706_ac9b36ed.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795284737536_3c8604ba.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795284621178_7e90189d.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795284579741_ac8a191a.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795190219885_de988142.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795110356101_0d55f64d.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795076043872_cae1a713.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795030045634_f9c80710.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1795028676213_47a87421.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1794829360249_b316f380.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1794770932209_da72136a.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1794496745120_8345c985.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1794496377311_fc12295e.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1794413268219_2340dce6.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1793909261971_6ad5ffaa.jpg",
    "revision": null
  }, {
    "url": "assets/aistudio/1793712492361_89d9f34a.jpg",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "dd7ae586bf52eaf8c45b5d4170da2b0b"
  }, {
    "url": "icon.svg",
    "revision": "360eed2541940e7b3f622760a33909f7"
  }, {
    "url": "pwa-192x192.png",
    "revision": "63b1f200474f0c7af0983e2fd3fdc275"
  }, {
    "url": "pwa-512x512.png",
    "revision": "1f4fe1f1451d72ed8e6cb2f2119688d6"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "1f4fe1f1451d72ed8e6cb2f2119688d6"
  }, {
    "url": "manifest.json",
    "revision": "9594c93c4f89bc7014fadd2124dbcc0f"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
