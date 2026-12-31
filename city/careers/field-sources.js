// The picture and the evidence are separate. All visualisations in the
// field desk are our own analogies. No external media is embedded here.
const army='https://www.army.mil/',rtx='https://www.rtx.com/raytheon/what-we-do/';
const ray=rtx+'integrated-air-and-missile-defense/';
const heat=['NASA｜紅外線與熱影像','https://science.nasa.gov/ems/07_infraredwaves/'];
export const notes={
  'camp-day':[
    ['現實例子','以美國陸軍公開資料為例，入伍審查包含說明與健康評估。體能測驗另有棒式、兩英里跑等項目。各地、各身分的判準會不同。'],
    ['防護用途','高可視背心提高辨識度，防噪耳罩用來保護聽力。此處只配對用途，實際需求須由現場專業人員評估。'],
    ['島上規則','識別證、三格機會與四步節奏都是遊戲設定。手指跟拍無法評估體能或入營資格。'],
    ['美國陸軍｜入伍審查','https://www.goarmy.com/how-to-join/steps/processing-station'],
    ['美國陸軍｜體能測驗',army+'aft/'],
    ['美國聯邦公路總署｜高可視服裝','https://mutcd.fhwa.dot.gov/htm/2009/part6/part6d.htm'],
    ['美國 CDC｜聽力保護','https://www.cdc.gov/niosh/noise/prevent/ppe.html']
  ],
  'camp-compare':[
    ['刺針 Stinger','美國陸軍介紹的型別能感知紅外線和紫外線。圖中只示意熱輻射造成的紅外差異。熱圖用假色，人眼不會直接看到這些顏色。'],
    ['愛國者 Patriot','這是一整套系統，包含雷達、指揮控制和不同型別的攔截器。連續觀測讓人能估計移動變化。'],
    ['圖解限制','把兩個問題拆開看。真實系統可能同時感測和預測。接球只比喻預想會合點，沒有重現任何型號的演算法。'],
    ['美國陸軍｜刺針的感測方式',army+'article/137184/stinger_upgrade_to_increase_service_life_capabilities'],
    ['Raytheon｜刺針簡介',ray+'stinger-missile'],
    ['Raytheon｜愛國者系統組成',ray+'patriot'],
    ['CSIS｜愛國者家族與沿革','https://missilethreat.csis.org/system/patriot/'],heat
  ],
  'camp-command':[
    ['遊戲目標','在三輪中各找出一個練習靶。圖形和點數都必須符合卡片。只有一項符合的是假訊號。'],
    ['遊戲代價','開雷達或再掃一次都加一格曝光。連續開啟時每六秒再加一格。逐回合模式改成開著送出加一格。滿五格，虛構對手就會定位反擊。關機保留圖像與累積值。'],
    ['指揮台規則','起始四枚棋子飛彈。判錯也耗一枚。若餘量不足以完成剩餘回合，這局提前結束。重試沿用同組圖案。'],
    ['設計界線','所有圖形、點數、容量與反擊條件都是本島虛構。沒有套用真實裝備數據、辨識方式或作戰流程。']
  ],
  'air-sidewinder':[
    ['空對空','以響尾蛇家族的 AIM-9X 為例。公開資料提到空對空用途及紅外線追蹤。畫面只示範空對空這個例子。'],
    ['蛇行機動','把會左右轉彎的熱點畫成彎曲的軌跡，方便觀察追蹤對象如何改變方向。圖上亮線是熱點走過的位置。不同型別與情境的運動方式會不同。'],
    ['原創示意','外形、時間、顏色與路徑都已簡化。假色標示相對的紅外差異，沒有對應真實溫度。'],
    ['美國海軍航空系統司令部｜響尾蛇','https://www.navair.navy.mil/product/AIM-9X-Sidewinder'],
    ['Raytheon｜AIM-9X 紅外追蹤',rtx+'sea/aim-9x-sidewinder-missile'],heat
  ],
  'port-hf3':[
    ['雄風三型','國家中山科學研究院介紹了這個低空掠海的反艦飛彈案例。由臺灣研發，並非全球標準。'],
    ['看圖方法','剖面中的海天交界代表平均水面。水深從海面量到海床，圖上的飛行高度則從海面往上看。'],
    ['原創示意','只替換海底地形。飛行物和海浪經放大，沒有呈現實際高度、比例、速度或航線。'],
    ['國家中山科學研究院｜雄風三型','https://www.ncsist.org.tw/csistdup/products/product.aspx?product_Id=10&catalog=30'],
    ['CSIS｜雄風三型研發背景','https://missilethreat.csis.org/missile/hsiung-feng-iii/']
  ]
};
