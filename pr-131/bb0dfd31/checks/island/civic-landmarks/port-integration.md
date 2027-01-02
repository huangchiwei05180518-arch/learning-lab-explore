# 第二線與第三線共用港口時的交接

> 這是 `69249da` 舊版預演。採用 `03d224f` 新客船時只需移動救生圈，詳見[更新後的單一差異](ferry-integration.md)。請勿套用以下舊版的橫樑和測試變動。

這份紀錄涵蓋 [f3c49ee](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/f3c49eec321d6be739d4b65e98b853a52838c12f) 主線、[a8f2809](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/a8f2809e59b4f1849b9a1363df96175da40273df) 第三線和 [69249da](https://github.com/huangchiwei05180518-arch/learning-lab-explore/commit/69249da776c0b1ccef69d127f4726e67822ba771) 第二線的隔離預演。

**單獨接 #63 不需要這三份差異**。若主線之後已自行處理候船棚、屋頂或測試，請按各版本重新核對，不要整包套用。

## 試接結果

- 在主線與第三線上分別預演整條 #62，皆有相同的 16 處衝突。7 份檢查與歷史文件、5 份來源、4 份壓縮檔。這個數字只適用於這三個提交。精確檔名和各檔處置見 [JSON](proof/chain-port-window.json)。
- 註冊點 `blocks.js` 同時保留 `onCampWalk`、`harbourFront` 和第三線 `portStreet`。`sites.js` 保留 8.104 的航廈屋頂和 `reclaimWall`、`terminalPlan.wingRoof`。`air-rim.js` 採隨展廊開口的綠籬，`cloud-garden.js` 沿用主線既有的連續落水。`terminal.js` 保留正門預載、`displays` 和 `terminalBatches`，另接原飛行展廊。上游的機場斜向投影判斷仍在。
- 衝突的驗收文件沿用主線側，隔離預演另行跑第二線新增的檢查。以 `node checks/island/street-assets.mjs` 和 `--check` 重建並核對。之後實際整合時，請同步入口映射的版本，避免舊快取。
- 兩棟原站位與入口逐值相同，機場原 18 站和飛行展廊另 4 站，港口原 12 站。第二線單獨的候船棚測試原本通過 1,886 條射線及 1,990 個步行與邊界樣點。雙線直接疊合時，舊救生圈底板先擋住新窗，從 (91.629, 56.77) 看向窗邊 X 89.948 的視線命中距離 2.724305。移開後遇到第二個問題，原測試從頂向下先撞到第三線折頂，無法直接量到下層拱頂。
- 原橫樑 X 95.914 會伸進兩層屋頂之間。在 X 95.808、Z 54.918 的測線先碰到這根樑。副本僅改兩個港口私有檔和一個分層量測檔，保留原容差。修正後透過兩個屋頂各自的上下表面判定是否分離。

## 三份差異的用途

1. **窗下救生圈**　將兩面高背板撤下。把救生圈縮至 0.71 倍，中心下移至 Y 0.465，鎖在新窗下的實體矮牆內。未移動櫃台、後方圖板或碰撞區。
2. **橫樑**　將橫樑沿 X 方向從 95.914 移到 95.995，避開新拱頂的東緣。
3. **雙層量測**　保留透窗、碰撞、原拱頂輪廓和底面的驗收，再單獨驗折頂、兩層的實際間距和上緣。從每種模型的 388 個位置量得最小間隙，遠景 0.165192，近景 0.164437。為抽樣最小值，不代表連續曲面的解析最小值。

## 驗證範圍

在副本驗證三份差異可依次套用。重建、機場展廊與機翼、航廈穹頂、港口、醫院、路徑及遮擋共 18 項通過。分層測試通過 3,438 條射線及 1,990 個步行與邊界樣點，另驗船側護欄 1,738 次，遠近景視線各 2,440 條。這組結果來自 Node 的結構、射線及路徑測試。**雙線試接副本未做瀏覽器三寬、手機實機、蓋章或整體 24 MiB 驗收。** #63 三寬和載入實測另列，兩份數字不相加。

## 供主線檢視的三份差異

以下三處以兩個指定版本同時存在為前提。只有隔離副本採用這些調整。若主線只整合 #63，原有牆面與單獨檢查都可維持。驗證時先跑 `node checks/island/pier-vault.mjs`，再跑 `node checks/island/civic-landmarks/port-sight.mjs`。其他測試命令列在 [交接明細](proof/chain-port-window.json)。

### 窗下救生圈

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

### 折頂端部橫樑

```diff
--- a/city/architecture/civic-landmarks/port-front.js
+++ b/city/architecture/civic-landmarks/port-front.js
@@ -82,7 +82,7 @@
       tube(marine,[x,2.49,z],[tip[0],tip[1]-.13,tip[2]],.066,.039,6);
     }
     // Tie the old end beam into the new fold at both shoulders.
-    tube(marine,[95.914,2.93,54.273],[95.914,3.584,62.224],.123,.123,7);
+    tube(marine,[95.995,2.93,54.273],[95.995,3.584,62.224],.123,.123,7);
     for(const d of [-1,1]){
       const apex=end(folds[d<0?3:7]);
       const foot=[95.22,2.38,p.z+d*1.53];
```

### 從外層與中間分別量測

```diff
--- a/checks/island/pier-vault.mjs
+++ b/checks/island/pier-vault.mjs
@@ -61,12 +61,30 @@
 for(const [x,z] of [ferryCounter,passageChart,helm].map(a=>a.position)){
   assert.ok(serviceObstacle(x,z)&&!canWalk(x,z));walks++;
 }
+// The projecting folded weather shield has its own exterior profile.
+// Measure the second line's roof below it without changing that roof's tolerance.
+const folds=[[88.562,3.456],[89.893,4.31],[90.991,4.31],[92.26,3.486],
+             [93.553,4.31],[94.644,4.31],[95.96,3.456]];
+function foldedTop(x,z){
+  const i=folds.findIndex(([u])=>u>=x);
+  assert.ok(i>0);
+  const [a,l]=folds[i-1],[b,h]=folds[i];
+  return l+(h-l)*(x-a)/(b-a)+.073*(z-58.13);
+}
+const layers=[];
 // Verify both spans and the rim continuously from above and inside.
 for(const [level,m] of [['street',street],['near',close]]){
   for(const z of [54.918,57.203,59.347,61.451]){
     for(let i=0;i<=96;i++){
       const x=88.71+i*(95.808-88.71)/96;
-      const h=vaultTop(x,z),y=5.6-hit(m.solid,x,5.6,z,0,-1,0,3.21);
+      const h=vaultTop(x,z),top=5.6-hit(m.solid,x,5.6,z,0,-1,0,3.21);
+      const folded=foldedTop(x,z),between=h+.08;
+      assert.ok(Math.abs(top-folded)<.049&&top<site.roofs[0][4],'fold '+[level,x,z,top,folded]);
+      const y=between-hit(m.solid,x,between,z,0,-1,0,3.21);
+      const bottom=between+hit(m.solid,x,between,z,0,1,0,1.5);
+      assert.ok(y<between&&bottom>between&&bottom<=top&&Math.abs(top-bottom-.14)<.049,
+           'two separate shells '+[level,x,z,y,between,bottom,top]);
+      layers.push({level,x,z,outer:top,inner:y,space:bottom-y,foldError:Math.abs(top-folded),vaultError:Math.abs(y-h)});
       assert.ok(Math.abs(y-h)<.049,'profile '+[level,x,z,y,h]);
       assert.ok(y<site.roofs[0][4]);
     }
@@ -105,3 +123,10 @@
 }
 assert.equal(pierElevation(118,deck.z,118.05,deck.z),null);
 console.log('PASS',rays,'rays',walks,'walk/edge samples; two vaulted spans, curved glazing and closed pier');
+
+for(const level of ['street','near']){
+  const q=layers.filter(l=>l.level===level);
+  assert.equal(q.length,4*97);
+  console.log(JSON.stringify({level,count:q.length,lowest:q.reduce((v,l)=>v.space<l.space?v:l),
+    maxFoldError:Math.max(...q.map(l=>l.foldError)),maxVaultError:Math.max(...q.map(l=>l.vaultError))}));
+}
```
