// 商品清單。要加商品：在 ITEMS 加一筆，圖片放進 img/。
// need 是要買幾件；null 代表不限數量。id 是記帳用的編號，用過就不要改。
// shop 是去哪裡買，要跟 SHOPS 裡的名稱一樣。說明文字裡的 ₩ 金額會自動換算台幣。
const RATE = { krw: 40.36, date: "12/27" }; // 還沒填匯率時的預設：1 台幣換多少韓幣（市場匯率）
const SHOPS = ["Olive Young", "SPAO", "樂天利", "藥局", "medicube 門市", "百貨・免稅店"];
const PEOPLE = [
  { id: "ting", name: "庭" },
  { id: "qiao", name: "喬" },
  { id: "mom", name: "媽媽" },
  { id: "me", name: "我" },
];

const ITEMS = [
  { id: "anua-foam", shop: "Olive Young", who: "ting", img: "anua", need: 2, name: "Anua 魚腥草 BHA 深層潔面泡沫", sub: "HEARTLEAF + BHA PORE DEEP CLEANSING FOAM", spec: "150 ml" },
  { id: "skin1004-ampoule", shop: "Olive Young", who: "ting", img: "skin1004-ampoule", need: 1, name: "SKIN1004 積雪草精華液", sub: "MADAGASCAR CENTELLA AMPOULE", spec: "100 ml（大瓶）" },
  { id: "melamate", shop: "Olive Young", who: "ting", img: "melamate", need: 1, name: "MelaMate 睡眠軟糖", sub: "CJ WELLCARE 멜라메이트 구미", spec: "20 顆｜酸櫻桃口味" },
  { id: "exoproxyl", shop: "藥局", who: "ting", img: "exoproxyl", need: 1, name: "EXOPROXYL 積雪草外泌體安瓶", sub: "CICA EXOSOmethod PLUS AMPOULE", spec: "30 ml", tip: "明洞、弘大的藥局比較好找。包裝要有 PLUS 字樣，同系列還有其他濃度。" },
  { id: "skin1004-toner", shop: "Olive Young", who: "ting", img: "skin1004-toner", need: 1, name: "SKIN1004 TECA 舒緩化妝水", sub: "TECA SOOTHING TONER", spec: "210 ml" },

  { id: "mediheal", shop: "Olive Young", who: "qiao", img: "mediheal", need: null, name: "MEDIHEAL 積雪草面膜", sub: "MADECASSOSIDE ESSENTIAL MASK", spec: "一盒 10 張｜綠色盒" },
  { id: "spao-yellow", shop: "SPAO", who: "qiao", img: "spao-yellow", need: 1, name: "SPAO 長袖睡衣套裝・麵包超人", sub: "호빵맨 수면 파자마 (Yellow)", spec: "L 號｜黃色・貨號 SPPPG4VU60" },
  { id: "spao-purple", shop: "SPAO", who: "qiao", img: "spao-purple", need: 1, name: "SPAO 長袖睡衣套裝・細菌人", sub: "호빵맨 수면 파자마 (Purple)", spec: "L 號｜紫色・貨號 SPPPG4VU60" },
  { id: "spao-raglan", shop: "SPAO", who: "qiao", img: "spao-raglan", need: 1, name: "SPAO 麵包超人棒球袖上衣", sub: "호빵맨 긴팔티 (Gray)", spec: "L 號｜灰白配色黑領・貨號 SPLAG4VU02" },
  { id: "lotteria", shop: "樂天利", who: "qiao", img: "lotteria", need: 1, name: "樂天利 寶可夢列車鑰匙圈", sub: "LOTTERIA 포켓몬 열차 키링", spec: "4 款隨機｜套餐加購 ₩9,900／單買 ₩15,000", tip: "12/23 開賣、售完為止，只有部分門市販售。" },

  {
    id: "mom-serum", who: "mom", need: 1, name: "媽媽的精華液", options: [
      { id: "first", shop: "百貨・免稅店", img: "sulwhasoo-first", tag: "首選", name: "雪花秀 潤燥精華 第六代", sub: "설화수 윤조에센스 6세대", spec: "90 ml", price: "官網 ₩140,000・60 ml ₩105,000", why: "洗臉後第一瓶就用，原本的保養照常接著擦，不必重新適應整套步驟。送長輩也體面。" },
      { id: "ginseng", shop: "百貨・免稅店", img: "sulwhasoo-ginseng", tag: "想加強緊緻", name: "雪花秀 滋陰生人蔘膠囊精華", sub: "설화수 자음생캡슐세럼", spec: "30 ml", price: "官網 ₩155,000・50 ml ₩235,000", why: "品牌主打緊緻抗老的人蔘系列，價格也最高。" },
      { id: "medicube", shop: "Olive Young", img: "medicube", tag: "預算友善", name: "medicube PDRN 粉紅胜肽精華", sub: "메디큐브 PDRN 핑크 펩타이드 세럼", spec: "30 ml", price: "約 ₩24,000 起，依組合而定", why: "Olive Young 就買得到。成分含鮭魚 PDRN，對魚類過敏或吃素要避開。" },
    ],
  },

  { id: "booster-cleanser", shop: "medicube 門市", who: "me", img: "booster-cleanser", need: 1, name: "medicube AGE-R Booster Cleanser 潔面美容儀", sub: "메디큐브 부스터 진동 클렌저", spec: "粉色｜主機 ₩129,000＋潔面刷頭 ₩49,000", tip: "主機（부스터 프로 미니 플러스）和刷頭（진동클렌저 헤드）可能分開賣，兩個都要拿。台灣官網特價 NT$4,799，買之前比一下。" },
];
