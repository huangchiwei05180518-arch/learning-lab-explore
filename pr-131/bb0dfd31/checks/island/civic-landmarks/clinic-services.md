# 教學醫院的門診與交班

[前一版配置](clinic.md) · [街道總圖](../../../island-plan.html) · [現場入口](../../../knowledge-city.html?place=hospital)

在原地點 `hospital` 面向正門。按 E 或點「選院內路線」，可選門診掛號、急診交班、[衛教操作](../line2/clinic.md)或到人體模型。前兩項為各自獨立的虛構案例。院內可以改用自由步行。在分岔點回頭時看走廊兩端的指標。這是教學模擬，實際就診依院方指示。手術教學室只練習病人安全溝通。

|從哪裡開始|沿途做什麼|用位置回想|
|---|---|---|
|正門選門診|櫃台取 B11 → 候診比對叫號 → 診間說明不舒服的時間和部位 → 藥局找出同號異名的藥袋 → 正門|記住先看到的叫號牌和後來拿到的藥袋。兩個號碼各能幫你確認什麼？|
|正門選急診，或直接走到紅色雨棚|在檢傷台看專業人員已評定的先後 → 到手術教學室比對手環與交班單 → 病房重新核對病人資料 → 出急診 → 正門|回想檢傷桌上兩張卡片，誰先到、誰先交接？換床後還能只記床號嗎？|

案例表單在點選後才載入。答錯看提示，留在原站重試。設備回應與答對後的核對狀態同時更新，收起面板可看現場。號碼和人物是案例識別用的虛構資料，兩案各自獨立。急診沒有固定的「檢傷後接手術」流程，本例由醫療團隊另行安排，省略治療時間。

正門按 F 或「沿青綠線進大廳」可以沿原來的 22 站走。大廳左側報到，右側候診。中間走道保留直通衛教區和花園的路。選「到人體模型」會沿穿過兩道門的路走到衛教區右側，與原導覽共用正面看人體那一站。站在模型正面或側面，面對模型按 E 才載入既有 GLB。關閉回原位。人體模型另計載入，進門或開路線選單不會抓取模型。走路失效時可用明示的平面備援。回正門可選另一條路。

## 位置與驗收

主線管理本批。院區沿用 [hospital-plan.js](../../../city/architecture/civic-landmarks/hospital-plan.js)。西翼的房間、門洞、觀察點、碰撞和設備通道由 [care-plan.js](../../../city/architecture/civic-landmarks/care-plan.js) 產生。由 [care-visit.js](../../../city/care-visit.js) 接兩條任務，仍使用原本的行走和開門機制。保留原大廳與附加展示可獨立擴充。下方數字是施工前後的範圍說明，搬動時改位置資料。

- `node checks/island/clinic-guide.mjs --check` 對照平面備援與院內資料。變更房間、入口或設備位置後去掉 `--check` 可依設定重新產生示意圖。
- `python checks/island/clinic_gate.py --out /tmp/clinic-gate` 走正門選單與取消、沿青綠線進入、報到櫃台、轉向和回程。另用 `clinic_body.py` 走四站血流，帶 `--from-stand` 可改走完整的前十步。
- `node checks/island/clinic-services.mjs` 檢查兩案共 11 段和正門回程。
- `python checks/island/clinic_shift.py --width 1280 390 320 844 --out /tmp/clinic-shift` 鍵盤及觸控模擬走兩案，抽驗選錯改答、收起再開、按鈕可點、回正門和廣場。
- `python checks/island/clinic_foot.py --width 390 --out /tmp/clinic-foot` 手動進急診、走兩通口、實碰門診桌、正門出院，再訪公車站和番茄田。
- `python checks/island/clinic_body.py --width 390 --out /tmp/clinic-body` 在大廳載入 3D 人體，走血液循環全程，關閉回同位置。記憶體要連同西翼一起算。醫院複用既有分批組合圖集，避免人體因場景超額而退到平面。
- 入口延遲和失敗用 `civic-landmarks/hospital-door.py` 測。臨時中斷大廳資源時要保留原地重試和退路。測正式站在上述瀏覽器指令加 `--url` 和 `--source`，後者指定頁尾原始碼的完整 commit。

## 施工界線

保留 hospital、正門 (−25, 9.618)、衛教大廳原 13 站、花園與後棟 9 站。新增西翼只利用原建物和體育館站間的空地。建築外緣 x −41.149 至 −30.014、z −1.376 至 10.462（含屋簷與雨棚），南側步行區銜接舊院前，西緣到月台保留 1.812 m。院內東西向通道打兩個門洞，分別通門診走道與藥局。急診另闢入口 (−35.974, 9.618)。不得移動後方橫向步道、接駁站、番茄田或破壞兩條回程。圖為島上教學比例。動線標記取自 care-plan.js、舊站設備與站體資料。

- 墨爾本皇家兒童醫院平面圖的一樓主要通道連接專科、藥局與急診。取其公共空間連接各科、分流與庭院採光的做法。設計方室內照片用於木格柵、藍綠色分區與停等空間，未匯入圖片或品牌。
- 澳洲醫療設施指引六份平面與立體配置圖用於定前台、診桌、檢傷台、手術燈、病床及藥局櫃台的相對位置。僅教學動線，不按真院比例，不作醫療或建築指引。案例以院方病人指引和 WHO 手術團隊安全溝通為依據。

- [院方一樓導覽](https://www.rch.org.au/uploadedFiles/Main/Content/info/Visitor_Directory_Map.pdf)
- [BLP 實景照片](https://www.blp.com.au/portfolio/rchmelbourne/)
- [掛號](https://healthfacilityguidelines.com.au/sites/default/files/download/RLS_RECP-15_6.pdf)
- [門診](https://healthfacilityguidelines.com.au/sites/default/files/download/RLS_CONS_8.pdf)
- [急診檢傷](https://healthfacilityguidelines.com.au/sites/default/files/RLS_TRIAGE-CO_3.pdf)
- [手術室](https://healthfacilityguidelines.com.au/sites/default/files/download/RLS_OR-GEN_7.pdf)
- [單人病房](https://healthfacilityguidelines.com.au/sites/default/files/RLS_1BR-IN1_7.pdf)
- [藥局](https://healthfacilityguidelines.com.au/sites/default/files/download/RLS_PHA-CO_4.pdf)
- [報到](https://www.rch.org.au/specialist-clinics/check-in/)
- [領藥](https://www.rch.org.au/info/az_guide/Pharmacy_patients/)
- [到院分流](https://www.rch.org.au/emergency-department/When_you_arrive/)
- [處理順序](https://www.rch.org.au/emerg_rch/status/)
- [手術前後](https://www.rch.org.au/surgery/surgery_pathways/Surgery_pathways/)
- [團隊安全確認](https://www.who.int/teams/integrated-health-services/patient-safety/research/safe-surgery)
