// Shared by the lab and island. Add one row to videos, nest versions in editions.
export const videoLibrary = {
  "series": {
    "astronomy": {
      "name": "天文",
      "tone": "深藍",
      "color": "#183568"
    },
    "military": {
      "name": "軍事",
      "tone": "墨綠",
      "color": "#15483B"
    },
    "chemistry": {
      "name": "化學",
      "tone": "紫",
      "color": "#683D8D"
    },
    "physics": {
      "name": "物理",
      "tone": "橘",
      "color": "#B3420A"
    },
    "biology": {
      "name": "生物",
      "tone": "綠",
      "color": "#36731A"
    },
    "earth": {
      "name": "地科",
      "tone": "青",
      "color": "#006B79"
    }
  },
  "formats": {
    "zh-Hant-wide": "橫中",
    "en-wide": "橫英",
    "en-tall": "直英"
  },
  "videos": [
    {
      "id": "star-twinkle",
      "title": "為什麼星星看起來會眨眼？",
      "subject": "星星眨眼",
      "series": "astronomy",
      "place": "observatory",
      "zone": "星光測量板",
      "exhibit": "sky-twinkle",
      "stamp": "sky-twinkle",
      "cover": "./assets/shorts/twinkle.svg",
      "status": "live",
      "editions": {
        "zh-Hant-wide": {
          "status": "島上播放 v4，YouTube 已換深藍版",
          "cloud": null,
          "youtube": "https://youtu.be/sws-fP47ewk",
          "transcript": "./assets/space/star_twinkle_hybrid_v4.zh-Hant.vtt",
          "seconds": 28,
          "local": "./assets/space/star_twinkle_hybrid_v4.mp4"
        }
      }
    },
    {
      "id": "firework-colors",
      "title": "煙火的顏色是怎麼來的？",
      "subject": "煙火顏色",
      "series": "chemistry",
      "place": null,
      "zone": null,
      "exhibit": null,
      "stamp": null,
      "cover": "./assets/shorts/fireworks.svg",
      "status": "listed",
      "editions": {
        "zh-Hant-wide": {
          "status": "已上傳 YouTube，島上地點待定",
          "cloud": null,
          "youtube": "https://youtu.be/KRs9ITts_fM",
          "transcript": null
        }
      }
    },
    {
      "id": "stinger",
      "title": "刺針飛彈怎麼自己追飛機？",
      "subject": "刺針",
      "series": "military",
      "place": "camp-visitor",
      "zone": "防空陣地",
      "exhibit": "camp-compare",
      "stamp": "camp-command",
      "post": "post-watch",
      "by": "起司",
      "cover": "./assets/shorts/stinger.svg",
      "status": "live",
      "editions": {
        "zh-Hant-wide": {
          "status": "已接上雲端影片",
          "cloud": "https://pub-ca2f1d27bb994481a034d4cfdd850468.r2.dev/stinger.mp4",
          "youtube": null,
          "transcript": [
            [0, "刺針飛彈怎麼自己追飛機？"],
            [3, "整組約十五公斤，一個人扛著對準直升機。"],
            [7.417, "飛彈頭部的紅外線感測器，看見引擎的熱。"],
            [12, "鎖定後，會發出嗶嗶聲。"],
            [14.667, "扣下扳機，飛彈先被彈出管外，"],
            [18.125, "主引擎才點火，不會燒到射手。"],
            [21.5, "它自己追熱源，射程約五公里，射手立刻跑開，"],
            [26.083, "這就叫「射後不理」。"],
            [28.5, "直升機放出熱焰彈，它還分得出來嗎？"]
          ],
          "seconds": 32.51,
          "previewSeconds": 30
        }
      },
      "exercise": {
        "title": "熱焰彈判斷",
        "go": "進防空遊戲",
        "choices": [
          "亮點一定來自引擎",
          "單看亮點還不能確定"
        ],
        "answer": 1,
        "hint": "想想片尾的熱焰彈。畫面裡只有引擎會發熱嗎？",
        "result": "引擎和熱焰彈都能發出紅外線。試試看，在遊戲裡多核對一個特徵，能少一次誤判嗎？"
      }
    },
    {
      "id": "missile-types",
      "title": "飛彈有幾種？先看從哪打到哪",
      "subject": "飛彈種類",
      "series": "military",
      "place": "camp-visitor",
      "zone": "另一站，位置待定",
      "exhibit": null,
      "stamp": null,
      "cover": "./assets/shorts/missile-types.svg",
      "status": "pending",
      "editions": {
        "zh-Hant-wide": {
          "status": "定版，待上傳",
          "cloud": null,
          "youtube": null,
          "transcript": null,
          "seconds": 33.8
        },
        "en-wide": {
          "status": "定版，待上傳",
          "cloud": null,
          "youtube": null,
          "transcript": null,
          "seconds": 41.3,
          "title": "How Many Types of Missiles Are There?"
        },
        "en-tall": {
          "status": "退修中",
          "cloud": null,
          "youtube": null,
          "transcript": null
        }
      }
    }
  ]
};
