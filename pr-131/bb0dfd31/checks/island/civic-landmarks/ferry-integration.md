# 港口試接 · 第二線新客船

本次以主線 [f3c49ee](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/f3c49eec321d6be739d4b65e98b853a52838c12f)、第三線 [a8f2809](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/a8f2809e59b4f1849b9a1363df96175da40273df) 和第二線 [03d224f](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/03d224fe890381fdd94ecb1c2275fcf5954453aa) 預演。單獨接入 [#63](https://github.com/huangchiwei05180518-arch/learning-lab-explore/pull/63) 無須變更港口。**若一併整合這版 [#62](https://github.com/huangchiwei05180518-arch/learning-lab-explore/pull/62)，只需調整第三線私有檔 `port.js` 的窗前救生圈。保留原橫樑及第二線自己的分層測試。** 沿用 `03d224f` 時，切勿套用舊版 `69249da` 的橫樑或測試差異。

## 整合順序與註冊點

1. #62 整條分支試接在主線有 15 處衝突，試接在第三線有 16 處。新增的一處在 `city/architecture/blocks.js` 的匯入列。保留 `airportStreet` 再匯入 `ferryProfile`。第三線 `airportStreet` 已呼叫 `airSilhouette`，不必另畫舊航廈。遠景同時呼叫 `portStreet(b)`、`harbourFront(b)` 和 `ferryProfile(b,ferryPose)`，不要疊回原有的客船方塊。保留 `onCampWalk`。
2. `sites.js` 保留機場屋頂高度 8.104、展廊後牆和展廊屋頂。`air-rim.js` 保留後方的條件開口。`cloud-garden.js` 保留主線連續落水。`terminal.js` 保留主線預載和 `displays`、`terminalBatches`。全數檔案列於 [試接收據](proof/chain-ferry.json)。
3. 兩個版本直接疊合時，既有救生圈背板會遮住新窗。隔離副本撤下兩面背板，改把兩個救生圈掛在實體窗台的碰撞範圍內，中心高度 0.465，縮至 0.71 倍，保留其餘救生設備。其餘 18 份第三線專屬模組、第二線 `pier-vault.mjs` 和 `ferry-sight.mjs` 逐位元不變。重建及核對 `street-assets.mjs`，正式整合時請依實際採用的模組更新入口快取版本。
4. 若主線已改用其他候船棚版本，請先比對玻璃位置和救生圈，避免重複套用。水岸試接與兩條工程線保留各自的驗收紀錄。

## 隔離預演

原樣疊合時第一條失敗的視線為 `blocked sight 91.629,89.948,-0.121,2.7243051421663544`。副本移除背板後，10 項驗證通過，含壓縮檔、候船棚、客船、航廈、路線與分載。機場原 18 站和港口 12 站逐一核對，兩處門位相同，飛行展廊另接 4 站。

|檢查|實測|
|---|---|
|候船棚|3,438 條射線，1,990 個步行和邊界樣點|
|折頂和拱頂|最小抽樣間隙 0.095793 公尺，原要求大於 0.072 公尺|
|新客船|708 條射線，204 個甲板與艙內通道檢查，8 條開放視線|
|第三線港口|1,738 次岸橋邊界與遠近景各 2,440 條視線|

僅為匯出副本的 Node 預演，未寫入任一分支的遊戲程式。雙線合併副本未驗瀏覽器三寬、實機、護照或全程記憶體。這份紀錄不替代 #63 自己的三寬實走。

## 副本中唯一改動的第三線模組

```diff
--- a/city/architecture/civic-landmarks/port.js
+++ b/city/architecture/civic-landmarks/port.js
@@ -31,14 +31,12 @@
   tube(navy,[x,2.575,p.z+.84],[x+.31,2.575,p.z+.84],.042,.042,6);
   tube(bronze,[x,2.54,z],[x,3.173,z],.039,.039,6);
   float(s,x-.097,2.592,z,-half-.1);
-  // Bronze-rimmed lights and rescue equipment on the rear bulkhead.
+  // The solid part of the shore wall is now below the glass. Bolt
+  // the two life rings to that sill, within its existing collision strip.
   for(const d of [-1,1]){
     const u=92.27+2.314*d;
-    box(sea,u,1.751,54.557,1.265,1.843,.084);
-    for(const a of [-1,1])box(navy,u+a*.582,1.739,54.627,.038,1.863,.053);
-    ring(bronze,u,1.806,54.603,.481,.063);
-    tube(navy,[u,1.806,54.588],[u,1.806,54.611],.436,.436,16);
-    float(s,u,1.806,54.663,0,.994);
+    tube(bronze,[u,.465,54.649],[u,.465,54.672],.218,.218,16);
+    float(s,u,.465,54.686,0,.71);
   }
 }

```
