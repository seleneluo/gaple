
import { Suit, CardValue } from './types';

export const PHRASES = {
  id: [
    "Ayo dong!", "Aman bang", "Waduh!", "Mantap!", "Hajar bos!", "Gas terus!", "Jangan lama-lama", "Hoki parah!"
  ],
  zh: [
    "快点啊！", "稳住，老兄", "我的天！", "太棒了！", "干得漂亮！", "冲冲冲！", "别磨蹭了", "运气太好了！"
  ]
};

export const TRANSLATIONS = {
  id: {
    lobby_title: "DOMINO GAPLE",
    lobby_subtitle: "Tradisi Sultan Indonesia",
    play_now: "MAIN SEKARANG",
    gaple: "GAPLE",
    qiuqiu: "QIU QIU",
    remi: "REMI",
    gaple_desc: "Main santai penuh taktik",
    qiuqiu_desc: "Adu hoki di meja VIP",
    remi_desc: "Klasik Rummy Kartu",
    vip_level: "VIP SULTAN",
    coins: "Koin",
    exit: "KELUAR",
    pot: "TOTAL HADIAH",
    ask_ai: "STRATEGI AI",
    ask_ai_desc: "Klik ✨ untuk saran AI",
    thinking: "AI sedang berpikir...",
    play: "MAINKAN",
    left: "KIRI",
    right: "KANAN",
    language: "Ganti Bahasa",
    win: "ANDA MENANG!",
    lose: "COBA LAGI!",
    ranking: "PAPAN SULTAN",
    sultan: "SULTAN",
    loading: "MENYIAPKAN MEJA...",
    cancel: "BATAL",
    discard_pile: "BUANGAN",
    shop_title: "BANK SULTAN",
    fold: "FOLD",
    check: "CHECK",
    bet: "BET"
  },
  zh: {
    lobby_title: "多米诺 GAPLE",
    lobby_subtitle: "印度尼西亚大亨传统",
    play_now: "立即开赛",
    gaple: "多米诺",
    qiuqiu: "QIU QIU",
    remi: "印尼拉米",
    gaple_desc: "充满战术的休闲玩法",
    qiuqiu_desc: "VIP牌桌运气对战",
    remi_desc: "经典纸牌游戏",
    vip_level: "大亨贵宾",
    coins: "金币",
    exit: "退出",
    pot: "奖池总额",
    ask_ai: "AI 智囊",
    ask_ai_desc: "点击 ✨ 获取 AI 建议",
    thinking: "AI 思考中...",
    play: "出牌",
    left: "放左边",
    right: "放右边",
    language: "切换语言",
    win: "你赢了！",
    lose: "再接再厉！",
    ranking: "大亨排行榜",
    sultan: "大亨",
    loading: "正在准备牌桌...",
    cancel: "取消",
    discard_pile: "弃牌堆",
    shop_title: "大亨银行",
    fold: "弃牌",
    check: "过牌",
    bet: "下注"
  }
};

export const EMOTES = ["😂", "🔥", "🤡", "😎", "😤", "👋", "💰", "🤞"];

export const ALL_DOMINO_TILES = (() => {
  const tiles: { sideA: number; sideB: number }[] = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      tiles.push({ sideA: i, sideB: j });
    }
  }
  return tiles;
})();

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
export const VALUES: CardValue[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const ALL_CARDS = (() => {
  const cards: { suit: Suit; value: CardValue; rank: number }[] = [];
  SUITS.forEach(suit => {
    VALUES.forEach((value, idx) => {
      cards.push({ suit, value, rank: idx + 1 });
    });
  });
  return cards;
})();

export const QIUQIU_SPECIALS = {
  SIX_DEVIL: "Six Devil", 
  TWIN: "Twin Cards", 
  BIG: "Big Mountain", 
  SMALL: "Small Mountain" 
};
