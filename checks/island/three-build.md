# 知識島嶼的 3D 核心

`knowledge-city.html` 在既有 import map 指定 three r180 官方壓縮版。相對網址與套件名 `three` 都指向同一個模組，載入模型、飛行和地面場景共用同一組類別。這項設定限於島嶼頁面。教材和其他入口仍能使用原本的可讀檔。

## 來源與更新方式

- 來源為 [three 0.180.0](https://www.npmjs.com/package/three/v/0.180.0) 的[官方套件](https://registry.npmjs.org/three/-/three-0.180.0.tgz)，授權文字見 [THREE-LICENSE.txt](../../vendor/THREE-LICENSE.txt)。
- 套件 SRI 為 `sha512-o+qycAMZrh+TsE01GqWUxUIKR1AL0S8pq7zDkYOQw8GqfX8b8VoCKYUoHbhiX5j+7hr8XsuHDVU6+gkQJQKg9w==`。部署和使用者端都不用連外部 CDN。
- 先核對套件完整性，再比對套件中的 LICENSE、build/three.module.js、build/three.core.js 與現有版本。從同一來源取用 build/three.module.min.js 與 build/three.core.min.js，保留版權註記。兩檔合計 720,032 B，取代島嶼執行期原本 2,006,568 B 的解碼量。這並非傳輸量，正式站數值需另外量。
- 以 `node checks/island/three-build.mjs` 離線核對五個檔案、版本、公開匯出與共用的 Mesh、Texture、BufferGeometry。升級時要同步確認載入器相容性與檔案識別值。要回退時復原島嶼的 import map，其他頁面不用搬動。
- 在冷啟動及進入街區後查 Resource Timing。正常隔離的分頁只會出現各一份 `vendor/three.module.min.js` 和 `vendor/three.core.min.js`。若頁面發生模組錯誤、同時要求兩版、3D 畫面全黑或無法回到廣場，先排查對應與網路快取。用同一個瀏覽器的相同寬度、相同動線對照傳輸和場景峰值。桌機軟體繪圖或觸控模擬都不能推論實體手機的速度。
