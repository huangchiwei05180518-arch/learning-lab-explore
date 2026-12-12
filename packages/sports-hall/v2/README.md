# 體育館 v1.1.0
教學示意，不是實際場館測量。'packages/sports-hall/v2' 是唯一模型與碰撞定義；兩站不各維護一份。模型採本地 Y 向上、門口朝 −Z。匯入端只選同一個比例 scale，禁止各軸另縮放，也不得加一張地坪穿過泳池或館內。請一起接入 geometry、physics、layout、activity；Three.js ESM 在 vendor（MIT），由消費端對應位置。匯入城內前，在實際街區重新驗門口、其他建築的碰撞間距、原門回街，不能只驗外觀。正式城市尚未更新。

球網、樓板四角落柱和地坪都在 geometry；投籃軌跡及游泳狀態由 activity 與 physics 共用。
