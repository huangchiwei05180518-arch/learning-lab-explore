# 廣場、值勤燈與商場複驗

這四項使用現有入口與房間。配套以 [空間工程規則](../../.agents/skills/knowledge-island-spatial-planning/SKILL.md) 和 [總平面資料](plan/README.md) 為準。先從[中央廣場](../../knowledge-city.html)走一次，再用入口連結比對位置。一次只看一個櫃位。

| 區域 | 從哪裡走 | 應能親手核對 | 容易漏掉的情況 |
| --- | --- | --- | --- |
| [綠坡展廊](../../knowledge-city.html?place=green-roof) | 初始總覽點水滴圖示「綠坡展廊」。西門進廊，走到屋頂閥門，走回西門。 | 總覽有六顆浮標。綠坡在鏡頭後方，使用邊緣捷徑。地名、小地圖、入口提示指向同一扇門。 | 右下的書本屋頂仍屬圖書館。綠坡是電力教學站附屬門，主場館共 49 處，地圖提供 50 個入口。 |
| [軍營展示區](../../knowledge-city.html?place=camp-visitor) | 軍營體驗開始值勤，依序經哨所、營舍、集合、訓練、警戒棚，再到指揮所交班。 | 警戒棚兩側可讀「防空陣地」。值勤員面前的黃牌、下方「本班燈號」和三個圖形同框。記住亮起的形狀再回報。 | 從訓練場及指揮所兩側走近，不遮燈、無反字。不改任務、護照條件或教學內容。 |
| [購物中心](../../knowledge-city.html?place=shopping-centre) | 進中庭左轉到書桌。面向書架或桌上書，點貨品或按互動。跨走廊到服飾店，帶回書店結帳。空手先到櫃台按一次「結帳」，再去貨架。 | 可自由走動，也能用「逛貨架」及下一架捷徑。取、放都在原位。衣架分類和價格要同框。從書桌原地轉身，在掃描器下找「結帳」，窄版不能被方向鍵擋住。核對品名、件數、合計、找零與收據。 | 空手按結帳只提示先選貨，提袋不能多出商品。街口與中庭沒有結帳鈕。海岸手帳 135 元，放回觀察筆記後，取棉布襯衫 185 元，兩件合計 320 元，付 500 找 180。可選另一架的暖黃上衣。皆為練習價，沒有真實交易。 |
| [電影院](../../knowledge-city.html?place=cinema) | 從商場收據上樓或共用走廊去售票處，先選片，再選紅座 1 廳或藍座 2 廳，劃位、驗票、入座、回想、下樓。先不買票走進兩廳各看一次提示。 | 用《燈塔來信》試 2 廳 C3，看船離開燈塔。用《雨後的列車》試 1 廳 B2，看列車過橋。原搭配也要能看。 | 沒有票時，樓下、走廊和兩廳都不能選片或入座，只提示先到售票台。提袋沒結帳時也不能買票。不能買 A2。座位依廳別，驗票、放映、散場的銀幕與答案都依片名。離席回同一走道，再下樓回入場點。兩廳共用兩部原創短片，不複製模型或影片檔。 |

## 核對方法

* 以場館局部座標定義貨架、售價、視角和可取範圍，見 [fixtures.js](../../city/architecture/fixtures.js)。跨店走道與收銀台沿用 [visits.js](../../city/architecture/visits.js)。貨架只在一樓、面向商品且伸手可及時生效。手勢只在實際點中陳列區時攔下。進度不寫入內容庫。
* [shelf-basket.mjs](shelf-basket.mjs) 檢查四架、兩入口、區域重設、不可售座位，以及先選貨才結帳、先買票才入座。[mall_order.py](mall_order.py) 以公開按鈕實走這兩段，含空手到櫃台和無票進廳。修改前後畫面見 [1280](proof/shop-order-1280.webp) 與 [390](proof/shop-order-390.webp)。以 [rain_marker.py](rain_marker.py)、[camp_shift.py](camp_shift.py)、[arcade_shop.py](arcade_shop.py)、[arcade_roam.py](arcade_roam.py)、[cinema_visit.py](cinema_visit.py)、[cinema_swap.py](cinema_swap.py) 核對公開控制項。另走 [mall_walk.py](mall_walk.py) 量相鄰街區往返。
* 工程驗收分桌機、390 和 320 CSS 像素模擬。以同一候選比對作者與非作者的紀錄，部署後核對頁尾和變更檔。正式站的壓縮回應本體、進區追加、按需面板、場景資源及替換保守峰值分開列。瀏覽器行程、實機 GPU 與裝置耗電需另測。

## 原批實景參照

* 綠坡沿用[加州科學院平面圖](https://www.archdaily.com/6810/california-academy-of-sciences-renzo-piano/5721cbebe58ece7096000003-california-academy-of-sciences-renzo-piano-public-floor-plan)與[綠屋頂和參觀動線](https://www.rpbw.com/project/california-academy-of-sciences)。邊緣捷徑只改指引。
* 軍營沿用[斯科特堡平面圖](https://www.nps.gov/fosc/planyourvisit/maps.htm)、[拉恩德堡參觀路線](https://www.nps.gov/fols/learn/photosmultimedia/virtual-tour.htm)與[營舍照片](https://www.nps.gov/fols/learn/photosmultimedia/barracks.htm)。只借集合場、營舍與交班點的相對位置，識別牌沿用島上既有警戒棚。
* 商場沿用[日比谷樓層圖](https://www.hibiya.tokyo-midtown.com/assets/pdf/floor/floorguide.pdf)、[共用動線與影城大廳照片](https://www.hibiya.tokyo-midtown.com/jp/cinema/)及[影廳座位與銀幕](https://www.tohotheater.jp/theater/081/institution.html)。入口共用，設備、貨架和選座表依島上平面配置。
