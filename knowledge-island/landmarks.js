(() => {
  // Each stop has one observation the reader can make using the teaching diagram.
  const place = (id, name, theme, view, clue, question, choices, explanation, extra = {}) =>
    ({id, name, theme, view, clue, question, choices, explanation, ...extra});

  const groups = {
    C: ['北部', 'https://www.klcg.gov.tw/', [
      place('keelung-marine','國立海洋科技博物館','science','coast','從日照較多的近岸朝深海比較水層。','哪一層最能利用日光行光合作用？',['表層透光水域','海底無光水域'],'光往下逐漸減少。多數浮游藻類需要光，集中在透光水域；深海生物仍可從沉降有機物等來源取得能量。',{source:'https://www.nmmst.gov.tw/',related:['山海生態剖面','../ecology-profile.html?scene=ecosystem-ocean']}),
      place('heping-island','和平島地質公園','nature','coast','圖中較高的岩面已露出，較低的窪處仍然有水。','退潮後去哪裡找潮池？',['岩面的凹處','突起的岩脊'],'窪地能蓄住海水。相距很短的地方也可能有不同的浸水時間。',{source:'https://www.hpigeopark.org/',related:['潮池知識卡','../eco-cards.html#tide-pool']}),
      place('zhengbin-harbor','正濱漁港','heritage','harbor','找水面、碼頭和沿岸相連的街屋。','船靠岸後，最直接的貨物轉運介面在哪裡？',['緊鄰水面的碼頭','離水最遠的屋頂'],'碼頭把水路和陸路接在一起。港邊的街屋和倉儲還能沿著這條界面排布。')
    ]],
    A: ['北部', 'https://www.travel.taipei/zh-tw', [
      place('taipei-hospital','臺大醫院西址','science','building','由站前沿公共外廊到紅磚教學館。','血液在這一段循環的哪裡取得氧氣？',['肺的毛細血管','右心室'],'右心室把血液送向肺。血液在肺的毛細血管和肺泡交換氣體，再回到左心。',{route:'hospital',source:'https://www.ntuh.gov.tw/ntuh/Fpage.action?fid=7744',related:['肺循環教學','../human-body.html']}),
      place('beitou-library','臺北市立圖書館北投分館','heritage','building','觀察投向窗面的日光與上方挑出的屋簷。','哪個構造先攔下從高處斜射的陽光？',['挑出的屋簷','地板上的書架'],'屋簷可以遮住一部分直射光。實際遮蔭會隨季節、方位和太陽高度改變。',{source:'https://tpml.gov.taipei/'}),
      place('taipei-astronomy','臺北市立天文科學教育館','science','sky','在示意圖切換觀察者面向，找同一顆星的方位。','「方位角」量的是哪一種變化？',['沿地平線轉了多少','離地平線升高多少'],'方位角描述水平方向。星星離地平線有多高是仰角，兩個角度一起才能在天空定位。',{source:'https://tam.gov.taipei/'})
    ]],
    F: ['北部', 'https://newtaipei.travel/zh-tw', [
      place('jinguashi','金瓜石','heritage','hill','沿等高線讀地形，再分別試走坡巷和階梯。','等高線靠得比較近，代表什麼？',['同一段水平距離內的高差較大','同一段水平距離內的高差較小'],'相鄰等高線代表固定高差。線距縮短時，走同一段水平距離會升降更多。',{route:'slope',source:'https://www.culture.ntpc.gov.tw/museum_chi/xmdoc/cont?sid=0G297833531391475181&xsmsid=0G275735901206394658'}),
      place('banqiao-power','板橋電幻1號所','science','machine','從發電、輸電到住宅，找各段所需的不同電壓。','送電進住宅前，哪個環節能把電壓降下來？',['配電變壓器','高壓輸電線本身'],'變壓器改變交流電壓。高壓輸電有利於降低長程損耗，末端會調整到適合用戶的電壓。',{source:'https://newtaipei.travel/zh-tw/attractions/detail/403689',related:['電力五站','../city/power/']}),
      place('yehliu','野柳地質公園','nature','rock','找出突出岩體的頂部和較細的頸部。','同一時間看不同部位，首先能判斷哪件事？',['侵蝕後的形狀並不均一','每個部位下次崩落的日期'],'形狀顯示各部位經歷的作用程度不同。從一張圖無法判定精確時間或崩落時刻。',{source:'https://www.ylgeopark.org.tw/'})
    ]],
    H: ['北部','https://travel.tycg.gov.tw/zh-tw',[
      place('datung','大湳森林公園','nature','forest','比較相同空間在舊營區與公共公園兩種情境下的路徑。','公園要容許民眾穿行，最直接的改變是什麼？',['提供可辨認的開放入口與步道','把樹冠全部換成同一形狀'],'開放入口和步道改變人的移動方式。樹冠可繼續提供遮蔭。',{source:'https://playfulpark-taoyuan.tycg.gov.tw/playgrounds/349'}),
      place('daxi-old-street','大溪老街','heritage','building','在狹長店屋示意中找街面立面和後方空間。','招牌與裝飾最直接面向誰？',['從街道經過的人','在屋後庭院活動的人'],'沿街立面接觸最多行人，能同時辨認店家和呈現建築裝飾。'),
      place('shimen-reservoir','石門水庫','nature','lake','切換同一岸坡的高、低水位。','水面升高時，原本靠岸的低地會怎樣？',['部分被水覆蓋','地面隨水面一起抬高'],'水位線移動的是水陸交界。岸坡的位置本身沒有立即改變。',{related:['湖泊水位教具','../ecology-profile.html?scene=ecosystem-lake']})
    ]],
    O: ['北部','https://www.hccg.gov.tw/',[
      place('hsinchu-glass','新竹市玻璃工藝博物館','heritage','light','比較透明玻璃與霧面玻璃後方的圖樣。','哪一種通常讓後方輪廓比較清楚？',['透明玻璃','霧面玻璃'],'透明玻璃讓光較整齊地穿透。霧面表面會把光散向多個方向，因此輪廓模糊。'),
      place('yingxi-gate','迎曦門','heritage','building','看城門洞口、左右牆體與外側廣場。','哪一處最能指出原本穿過城門的方向？',['門洞前後相連的通道','門樓最上方的屋頂'],'開口界定可穿行的位置，牆面則界定阻隔。可先讓視線穿過開口來讀方向。'),
      place('hsinchu-park','新竹公園','nature','forest','比較同一路線上樹冠下與開放空地的日照。','中午哪裡更可能有連續的陰影？',['樹冠彼此相接的步道','沒有任何遮擋的空地'],'樹冠會截住部分陽光。相鄰樹冠能讓陰影更連續，但陰影位置仍會隨太陽移動。')
    ]],
    J: ['北部','https://www.hsinchu.gov.tw/',[
      place('beipu-old-street','北埔老街','heritage','building','沿著有店面的街道走，看廣場如何與街巷相接。','哪一處最能讓行人暫停、集合？',['街巷交會的廣場','只能單人通行的窄巷'],'相交的動線和較寬的空間方便聚集。窄巷則適合通過。'),
      place('neiwan-railway','內灣老街與車站','heritage','rail','在圖面找月台、軌道和通往街區的步道。','下車後要從哪裡銜接街區？',['先到月台再走出站通道','沿兩條鋼軌之間直接前進'],'月台服務上下車，人行通道連到街區。軌道空間留給列車。'),
      place('sheipa-guanwu','觀霧國家森林遊樂區','nature','forest','沿高山步道比較林冠高低與近地光線。','枝葉較密時，林下通常收到多少直射光？',['較少','一定較多'],'枝葉攔阻部分光線。林隙或邊緣則可能讓地面收到較多光。',{source:'https://www.spnp.gov.tw/',related:['高山生態剖面','../ecology-profile.html?scene=ecosystem-alpine']})
    ]],
    K: ['中部','https://www.miaoli.gov.tw/',[
      place('miaoli-oil','台灣油礦陳列館','industry','rock','將有孔隙的地層和上方緻密岩層放在一起看。','哪一層較可能容納流體？',['彼此連通的孔隙較多的岩層','幾乎沒有孔隙的岩層'],'流體會在孔隙中存在或流動，上覆緻密層則可能限制流體往上移動。',{source:'https://www.tad.gov.tw/m1.aspx?id=A12-00389&sNo=0001016'}),
      place('shengxing-station','勝興車站','heritage','rail','把理想化的短陡線和較長緩線放在同一山勢上。','若要在相同高差下減小坡度，哪條路徑有利？',['拉長水平路徑','縮短水平路徑'],'坡度取決於高差與水平距離的比值。拉長路徑可降低同一高差下的平均坡度。'),
      place('longteng-bridge','龍騰斷橋','heritage','building','看拱形、橋墩和現在缺失的橋跨。','拱橋的拱形把荷重主要傳向哪裡？',['兩端支承','懸空的中央上方'],'拱形能沿拱圈傳遞壓力，需要兩端支承抵抗水平推力。這張圖只示意原理。')
    ]],
    B: ['中部','https://travel.taichung.gov.tw/zh-tw',[
      place('old-taichung-station','舊臺中車站','heritage','building','沿中軸看鐘塔，再比較左右翼樓。','正面中軸上最容易認出的部分是哪個？',['中央鐘塔','左翼最外側的窗'],'鐘塔在中央，兩旁翼樓的窗框和橫向飾帶形成重複節奏。',{source:'https://www.tchac.taichung.gov.tw/building?pid=1&uid=33',related:['開啟城內舊站教學','../knowledge-city.html?exhibit=old-taichung-station']}),
      place('ntmofa','國立臺灣美術館','heritage','light','先看一件帶狀雕塑的一側，再想像沿邊移動。','莫比烏斯帶沿同一條邊走一圈，標記會在哪裡？',['在起點旁的另一側','立即回到起始標記'],'沒有跨邊的情況下，會先經過看起來在另一側的位置，再走一圈才回原處。可試站內《迴帶》教具。',{source:'https://www.ntmofa.gov.tw/',related:['操作《迴帶》','../knowledge-city.html?exhibit=museum-ribbon']}),
      place('gaomei','高美濕地','nature','wetland','比較退潮後露出的泥灘與漲潮的水面。','要在露出的泥面觀察底棲小動物，哪個時段通常更有機會？',['退潮後泥灘露出時','泥灘已被潮水蓋住時'],'退潮後泥灘較容易從岸上觀察。實際潮時與開放狀況，應依現地公告。',{related:['河口與潮位','../ecology-profile.html?scene=ecosystem-estuary']})
    ]],
    N: ['中部','https://tourism.chcg.gov.tw/',[
      place('changhua-roundhouse','彰化扇形車庫','industry','rail','中央平台可以轉向不同放射狀庫道。','要讓同一條進車線銜接另一條庫道，應該改變什麼？',['轉車臺對準的方向','整座扇形車庫的位置'],'中央轉車臺轉動後才會和特定軌道對齊，讓機車可從同一處分流。'),
    ]],
    M: ['中部','https://www.nantou.gov.tw/',[
      place('sun-moon-lake','日月潭','nature','lake','在同一湖岸切換水線，沿緩坡看露出地面的寬度。','同樣升高一些水位，哪種岸坡通常淹到更遠的水平距離？',['緩斜岸坡','很陡的岸坡'],'緩坡的地面高度升得慢。同樣的垂直水位變化，會讓水線沿緩坡移得更遠。',{source:'https://www.sunmoonlake.gov.tw/',related:['湖泊水線教具','../ecology-profile.html?scene=ecosystem-lake']}),
      place('checheng','車埕車站','industry','rail','找山谷鐵道和貯放木材的空間如何銜接。','要將木材轉運到外地，最重要的相鄰位置是哪一組？',['堆置區與裝卸軌道','屋頂和觀景窗'],'相鄰的裝卸位置減少搬運距離。鐵路能把貨物從山區的集散場所運往其他地方。'),
    ]],
    P: ['中部','https://www.yunlin.gov.tw/',[
      place('yunlin-puppet','雲林布袋戲館','heritage','light','比較手指直接在戲偶內動作和透過幕布投影。','布袋戲的主要動作從哪裡傳到戲偶？',['表演者伸進戲偶的手指','幕後光源的亮度'],'手指直接控制布袋戲偶的頭手。皮影則透過操縱影偶與投影呈現，光的位置會影響影子。',{related:['皮影小試驗','../knowledge-city.html?exhibit=museum-shadow']}),
      place('caoling','草嶺地景','nature','hill','沿坡頂到谷底比對陡坡和堆積區。','落下的土石比較可能在何處減速堆積？',['坡度較緩的坡腳','坡面最陡的上段'],'材料沿坡運移時，常在坡度變緩的地方逐步減速。現地風險與範圍要依正式防災資訊。')
    ]],
    I: ['南部','https://travel.chiayi.gov.tw/',[
      place('hinoki-village','檜意森活村','heritage','building','由屋簷往下看木立柱和牆面之間的關係。','哪個線索最適合用來辨認主要木構架？',['連到樑與柱腳的木柱','窗旁可以移動的擺設'],'構架把屋面的重量一路傳到基礎。與樑、柱腳相接的構件，比表面擺設更能說明受力路徑。'),
      place('beimen-station','北門驛','heritage','rail','將林鐵的鐵道、站房和月台放在一起觀察。','站房旁哪個空間最直接服務乘客上下車？',['月台','軌道外的屋脊'],'月台讓乘客在安全的高度候車和上下。站房則處理進出、等候與旅客服務。'),
      place('chiayi-park','嘉義公園與射日塔','nature','forest','視線從步道拉到高處，看看公園和街區在圖上的相對位置。','要辨認園地、道路和周邊街區的配置，哪個視點較合適？',['可以俯瞰的高視點','被牆面擋住的近地視點'],'高處能把多個空間一起收入視野。地面則比較適合近看步道、植栽與細節。')
    ]],
    Q: ['南部','https://www.cyhg.gov.tw/',[
      place('alishan','阿里山國家森林遊樂區','nature','forest','在高山剖面沿海拔上升，比較不同高度的植被。','要比較海拔和林相，應先記錄什麼資料？',['各觀察點的高度與植物線索','只記下最後一站的顏色'],'高度、坡向和棲地條件都可能影響植物。分站記錄才能比較差異。',{source:'https://www.ali-nsa.net/',related:['高山植群教程','../ecology-profile.html?scene=ecosystem-alpine']}),
      place('npm-southern','國立故宮博物院南部院區','heritage','light','在教學光箱裡比較同樣表面被正面光與斜光照亮的樣子。','想看清凸起的紋樣，哪種比較容易產生小陰影？',['從側面來的斜光','完全平均的各向照明'],'斜光打過凸起時，背光的小區域會形成陰影。兩種打光方式可互補。',{source:'https://south.npm.gov.tw/'}),
      place('dongshi-fishermans-wharf','東石漁人碼頭','industry','harbor','看低地潮水和港內繫泊區的位置關係。','為何不能只看同一張岸邊照片就推斷全天水深？',['水位會受潮汐及當時條件改變','岸上的建築每小時都會搬動'],'照片只是某一時刻。需要潮位資訊或現場量測才能理解一天中的變化。')
    ]],
    D: ['南部','https://www.twtainan.net/zh-tw',[
      place('nanying','南瀛天文館','science','sky','從觀景平台走到二樓圓頂，轉開口對準固定星位。','想讓望遠鏡透過圓頂開口看指定星位，要先做什麼？',['讓開口與觀測方向對齊','把開口轉到星位的反方向'],'圓頂的開口提供無遮擋的視線。它的方向要和望遠鏡的觀測方向配合。',{route:'observatory',source:'https://taea.tn.edu.tw/taea_area/item/page/a0000000-0000-0000-0000-000000000020',related:['觀月台望遠鏡','../knowledge-city.html?exhibit=observatory-sky']}),
      place('anping-fort','安平古堡','heritage','building','比較城牆外側、城內與較高瞭望點的視野。','高處瞭望能改善哪一項？',['有機會越過近處遮擋看遠','可以改變遠處物體的大小'],'高度改變的是觀察視線與障礙的關係。遠處物體本身沒有改變。'),
      place('sicao','四草紅樹林','nature','wetland','在淺水岸邊找突出泥面的根部。','把氣生根暴露在空氣中，能作什麼用？',['幫助氣體交換','代替葉片吸收所有陽光'],'部分紅樹林植物利用露出土壤的根部協助和空氣交換氣體。不同物種根型不同。',{related:['呼吸根知識卡','../eco-cards.html#roots']})
    ]],
    E: ['南部','https://khh.travel/zh-tw',[
      place('qiaotou','橋仔頭糖廠','industry','machine','搭五分車到工場，比較壓榨後的蔗汁及蔗渣。','把甘蔗擠壓後，哪一組是接下來要分開觀察的產物？',['液體蔗汁與纖維蔗渣','鹽水與沙粒'],'甘蔗的液體被壓出，纖維留下。壓榨是後續製糖前的分離步驟。',{external:'./qiaotou/?from=island',source:'https://tcmb.culture.tw/zh-tw/detail?id=20201124000003&indexCode=BOCH_CountryCulture_11'}),
      place('takao-consulate','打狗英國領事館文化園區','heritage','hill','沿岸邊往小丘上移，觀察港口是否被前景遮住。','小丘上的視點為何常適合看港口？',['可越過較低的前景障礙','可讓所有船隻忽然靠近'],'視點提高能越過一些障礙。可見範圍仍受地形、天氣和建築影響。'),
      place('national-science-technology','國立科學工藝博物館','science','machine','比較小、大齒輪咬合轉動時的轉速與方向。','兩個直接咬合的齒輪會往哪裡轉？',['轉向相反','必定同方向'],'接觸處的輪齒一起移動，但兩輪繞各自的中心朝相反方向轉。齒數也會影響轉速比。',{source:'https://www.nstm.gov.tw/'})
    ]],
    T: ['南部','https://www.pthg.gov.tw/',[
      place('victory-village','屏東勝利星村','heritage','building','走進同一展間，比較軍歌館與故事空間。','改成以訪客故事為主，圖中哪一種配置較合適？',['面對面座位與口述紀錄桌','整面牆都只留給曲譜陳列'],'用途可藉陳列、座位和動線改變。房屋平面在這個比較裡維持相同。',{route:'house',source:'https://rhs.boch.gov.tw/rhs/news_D.aspx?id=183'}),
      place('kenting-eluanbi','鵝鑾鼻燈塔','heritage','light','沿海面看高處的光點和低處的岩岸。','在簡化圖中，把光源放高會先改善什麼？',['較容易越過近處遮擋','可讓海浪停止'],'高處的燈光可越過一部分近岸障礙。實際燈塔能見距離還受曲率和天氣影響。',{source:'https://www.ktnp.gov.tw/'}),
      place('national-museum-marine-biology','國立海洋生物博物館','science','coast','比較礁體表面、縫隙和上方水域。','要找藏在岩縫裡的生物，先看哪一帶？',['礁體的凹處與縫隙','遠離岩塊的開放水面'],'同一片礁有不同的微棲地。縫隙能提供遮蔽，上方水域則適合能游動的生物。',{source:'https://www.nmmba.gov.tw/',related:['近岸生態剖面','../ecology-profile.html?scene=ecosystem-nearshore']})
    ]],
    G: ['東部','https://www.e-land.gov.tw/',[
      place('yilan-traditional-arts','宜蘭傳藝園區','heritage','light','固定燈和幕，移動兩者之間的影偶。','在這張點光源示意中，把影偶移近燈，影子會如何變化？',['變大','變小'],'同樣大小的物體靠光源越近，截住的光線張角越大，投到固定的幕上影子越大。',{source:'https://www.ncfta.gov.tw/',related:['操作同一個皮影教具','../knowledge-city.html?exhibit=museum-shadow']}),
      place('lanyang-museum','蘭陽博物館','heritage','hill','側面比較有斜面的館體與傾斜環境地景。','要比較兩種斜面的方向，先找哪個視角？',['能看見完整斜線的側面','只面對一塊與斜線無關的平牆'],'側面能看到高低和斜面方向，較適合放在同一尺度比較。',{source:'https://www.lym.gov.tw/'}),
      place('wufengqi','五峰旗瀑布','nature','hill','跟著水從高處往下，觀察階梯地形在哪裡有突出的落差。','水流最可能在哪一段形成明顯落水？',['高低差集中的陡階','完全平坦的水面'],'陡階讓水從高處集中往下落。跌水的形狀會受水量與岩面形態影響。')
    ]],
    U: ['東部','https://tour-hualien.hl.gov.tw/',[
      place('shitiping-shore','石梯坪','nature','coast','在海蝕平台示意比對凸岩和較低的凹處。','退潮後，圖中哪一處比較可能留水？',['低窪的岩池','突出的乾岩面'],'低處可蓄水，高處較快露出。這是共同地形原理，現場以安全步道和潮汐資訊為準。',{source:'https://www.eastcoast-nsa.gov.tw/zh-tw/attractions/detail/12/',related:['開啟潮池知識卡','../eco-cards.html#tide-pool']}),
      place('taroko-gorge','太魯閣峽谷','nature','rock','看河谷剖面上的河床與高聳兩側岩壁。','這個剖面上，河流長期向下侵蝕的位置在哪裡？',['兩側岩壁之間的河床','高出河面的遠端屋頂'],'河流在谷底搬運砂礫並侵蝕岩石。長期下切與地體抬升共同塑造峽谷。',{source:'https://www.taroko.gov.tw/'}),
      place('hualien-railway-culture','花蓮鐵道文化園區','heritage','rail','把舊鐵道路線、站房和維修空間畫在一起。','維修場與主線相接的功能是什麼？',['讓車輛能進出整備再返回主線','讓乘客在運轉中的主線散步'],'維修整備需要車輛可移入專用空間。通過車流和作業可透過支線分開。')
    ]],
    V: ['東部','https://tour.taitung.gov.tw/zh-tw',[
      place('chishang-dapo','池上大坡池','nature','lake','在池畔剖面上比較淺岸與中央水面。','觀察涉水覓食的鳥時，先查看哪種區域？',['水淺的岸緣','整片池水最深的位置'],'水淺的地方較容易站立和找底部食物。鳥種、季節和水位不同，利用的區塊也會變。',{source:'https://www.tad.gov.tw/m1.aspx?id=2584&sNo=0001123',related:['湖泊水面線','../ecology-profile.html?scene=ecosystem-lake']}),
      place('xiaoyeliu','小野柳','nature','rock','從不同方向看海岸岩面現有的凹槽和隆起。','只靠看見一個凹洞，能確定它花多久形成嗎？',['不能，還要查岩性和長期作用的證據','能，凹洞的寬度就是年代'],'形狀可以作為提出問題的線索，確定成因或年代仍要更多地質證據。',{source:'https://www.eastcoast-nsa.gov.tw/'}),
      place('national-prehistory','國立臺灣史前文化博物館','heritage','rock','把同一探坑上下兩層的物件分別標位。','哪些紀錄最能讓別人重查物件的出土脈絡？',['深度、地層和相鄰的位置','照片的濾鏡名稱'],'物件與所在層位、相對位置會提供脈絡。僅保存物件而失去出土位置，就少了重要資訊。',{source:'https://www.nmp.gov.tw/'})
    ]],
    X: ['離島','https://www.penghu-nsa.gov.tw/Traditional/',[
      place('tongpan','桶盤嶼','nature','rock','沿岩壁看一排長形岩柱與其分隔線。','柱狀節理中的分隔線是在說明什麼？',['岩體的裂隙分布','人工把每根柱子排起來的接縫'],'熔岩冷卻收縮可能產生規律裂隙。柱形來自裂隙的分割。'),
      place('penghu-great-bridge','澎湖跨海大橋','heritage','harbor','看橋面如何跨過兩岸之間的水道。','橋把兩側陸路連起來，同時保留哪一道空間？',['橋面以下的水道','把全部水面掩埋成高地'],'橋面提供陸路跨越。橋墩之間仍保留水的通道，依橋型和現場規範使用。'),
      place('erkan','二崁傳統聚落','heritage','building','比較石牆的厚度、洞口位置與迎風面。','哪個線索最適合用來討論沿海建物的擋風安排？',['門窗大小及朝向','室內桌椅的顏色'],'洞口的面積與方向影響風如何進入。還需查地方材料和居民實際用途，才能解讀整棟建物。')
    ]],
    W: ['離島','https://kinmen.travel/zh-tw',[
      place('shuitou','金門水頭聚落','heritage','building','比對立面裝飾、主入口和窗戶排列。','哪組特徵較適合用來比對不同年代的建築？',['入口、窗型與構造','路過車輛停了多久'],'形制和材料能協助提出年代與用途的比較，再和歷史資料對照。'),
      place('zhushan','珠山聚落','heritage','lake','把聚落的水面、宅院和小巷放在同一張平面示意。','要看出房屋是否圍繞公共水面配置，使用哪個視角最合適？',['能同時看見水面與多棟房屋的俯視','只放大一片房瓦的近照'],'俯視能比較各建物和公共空間的位置關係。近照可補足材料等資訊。'),
      place('ci-lake','慈湖','nature','wetland','對照開放水面和近岸遮蔽物，找水鳥可能停留的區域。','觀察鳥時，哪個方式較能保留可比的觀察條件？',['站在固定位置並記下時間與距離','每次都追到鳥旁邊才看'],'固定位置記錄較容易比較，也能降低接近時驚擾水鳥的機會。',{related:['湖泊與水鳥','../ecology-profile.html?scene=ecosystem-lake']})
    ]],
    Z: ['離島','https://www.matsu-nsa.gov.tw/',[
      place('qinbi','北竿芹壁','heritage','hill','沿坡地看石屋、階梯和面海開口。','階梯和巷道在哪個方向最需要處理高度差？',['朝上坡與下坡的方向','沿同一高度橫移的方向'],'沿同一等高線行走高差小。跨越等高線時有高度差，因此常要用階梯或坡道。'),
      place('nianyu-jetties','南竿津沙聚落','heritage','harbor','用「岸邊、房屋、坡地」三帶讀聚落配置。','要比較海岸和山坡如何限制房屋位置，先看什麼？',['可建平地在海岸與坡面間的寬度','單扇窗上裝飾的顏色'],'有限的平地會影響房屋和巷道的擺位。裝飾可以是另一個觀察主題。'),
      place('dongyin-lighthouse','東引島燈塔','heritage','light','移動觀察者的視點，看看高處光源是否超出岩脊。','近岸岩脊擋住視線時，哪個變化可保留原觀察方向？',['提高視點以檢查能否越過岩脊','把觀察方向反轉到另一側'],'同方向下提高視點，可能看見先前被近物遮住的部分。現地觀景須在開放範圍內。')
    ]]
  };

  window.ISLAND_LANDMARKS = Object.entries(groups).flatMap(([county, [region, portal, entries]]) =>
    entries.map(entry => ({...entry, county, region, source: entry.source ?? portal})));
})();
