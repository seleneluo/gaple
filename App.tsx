import React, { useState, useEffect, useRef } from 'react';
import { GameMode, DominoTile, Card, Suit, CardValue } from './types';
import { ALL_DOMINO_TILES, ALL_CARDS, TRANSLATIONS, SUITS, VALUES } from './constants';
import { DominoTileView } from './components/DominoTileView';
import { CardView } from './components/CardView';

// 程序化生成具备“Megamendung”风格的印尼Batik纹样
const generateSultanBatik = (seed: number) => {
  const pseudoRand = (s: number) => {
    const x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  };
  const size = 80 + Math.floor(pseudoRand(seed) * 120);
  const elements = [];
  const layers = 5 + Math.floor(pseudoRand(seed + 1) * 3);
  const hueBase = 35 + pseudoRand(seed + 2) * 10; // 热情金橙色调

  for (let i = 0; i < layers; i++) {
    const s = seed + (i * 313);
    const type = Math.floor(pseudoRand(s) * 7);
    const opacity = 0.15 + pseudoRand(s + 1) * 0.25;
    const color = `hsla(${hueBase + pseudoRand(s + 2) * 15}, ${80 + pseudoRand(s + 3) * 20}%, ${45 + pseudoRand(s + 4) * 35}%, ${opacity})`;
    const sw = 1 + pseudoRand(s + 5) * 5;

    if (type === 0) { // 同心波纹 (Megamendung style)
      elements.push(`<path d="M0 ${size/2} Q${size/4} 0 ${size/2} ${size/2} T${size} ${size/2}" fill="none" stroke="${color}" stroke-width="${sw}" />`);
    } else if (type === 1) { // Parang 斜纹
      elements.push(`<line x1="0" y1="0" x2="${size}" y2="${size}" stroke="${color}" stroke-width="${sw}" />`);
    } else if (type === 2) { // 菱形印花
      elements.push(`<path d="M${size/2} 0 L${size} ${size/2} L${size/2} ${size} L0 ${size/2} Z" fill="none" stroke="${color}" stroke-width="${sw/2}" />`);
      elements.push(`<circle cx="${size/2}" cy="${size/2}" r="${size/8}" fill="${color}" />`);
    } else if (type === 3) { // 繁复花瓣
      elements.push(`<circle cx="${size/2}" cy="${size/2}" r="${size/3}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="5,5" />`);
    } else if (type === 4) { // 金星点缀
      for(let j=0; j<5; j++) {
        const x = pseudoRand(s+j)*size; const y = pseudoRand(s+j+1)*size;
        elements.push(`<circle cx="${x}" cy="${y}" r="2" fill="${color}" />`);
      }
    } else { // 凯尔特结
      elements.push(`<rect x="${size/4}" y="${size/4}" width="${size/2}" height="${size/2}" rx="10" fill="none" stroke="${color}" stroke-width="${sw}" transform="rotate(${pseudoRand(s+8)*90} ${size/2} ${size/2})" />`);
    }
  }

  const svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">${elements.join('')}</svg>`;
  return { url: `url("data:image/svg+xml;base64,${btoa(svg)}")`, size };
};

const RANDOM_NAMES = ["Raja_Bali", "Sultan_Solo", "Dewa_Judi", "Hoki_King", "Boss_Gacor", "Indo_Master", "Mega_Cuan", "Sakti_Domino"];

const App: React.FC = () => {
  const [mode, setMode] = useState<GameMode>('LOBBY');
  const [lang, setLang] = useState<'id' | 'zh'>('id');
  const [coins, setCoins] = useState(8888888);
  const [activeTab, setActiveTab] = useState<'Play' | 'Shop' | 'Social'>('Play');
  
  // 个人资料
  const [userName, setUserName] = useState('Sultan_Indo_2026');
  const [avatarSeed, setAvatarSeed] = useState('Indo_Init');
  const [batikSeed, setBatikSeed] = useState(Math.random());
  const [batikStyle, setBatikStyle] = useState(generateSultanBatik(batikSeed));
  const [showProfile, setShowProfile] = useState(false);

  // 通用状态
  const [turn, setTurn] = useState(0); 
  const [gameResult, setGameResult] = useState<null | 'WIN' | 'LOSE'>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const handRef = useRef<HTMLDivElement>(null);

  // --- Gaple 专属 ---
  const [gapleBoard, setGapleBoard] = useState<DominoTile[]>([]);
  const [playerGapleHand, setPlayerGapleHand] = useState<DominoTile[]>([]);
  const [aiGapleHands, setAiGapleHands] = useState<DominoTile[][]>([[], [], []]);
  const [boardEnds, setBoardEnds] = useState<[number | null, number | null]>([null, null]);
  const [selectedTile, setSelectedTile] = useState<DominoTile | null>(null);

  // --- QiuQiu 专属 ---
  const [qiuHand, setQiuHand] = useState<DominoTile[]>([]);
  const [qiuAiHands, setQiuAiHands] = useState<DominoTile[][]>([[], [], []]);
  const [qiuScores, setQiuScores] = useState<[number, number]>([0, 0]);

  // --- Remi 专属 ---
  const [remiHand, setRemiHand] = useState<Card[]>([]);
  const [remiDeck, setRemiDeck] = useState<Card[]>([]);
  const [remiDiscard, setRemiDiscard] = useState<Card[]>([]);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);

  useEffect(() => {
    setBatikStyle(generateSultanBatik(batikSeed));
  }, [batikSeed]);

  const t = (key: keyof typeof TRANSLATIONS['id']) => (TRANSLATIONS[lang] as any)[key] || key;

  const randomizeAll = () => {
    const s = Math.random();
    setBatikSeed(s);
    setAvatarSeed(s.toString(36).substring(6));
    setUserName(RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)] + "_" + Math.floor(Math.random() * 99));
  };

  // --- 模式启动逻辑 ---
  const startGaple = () => {
    const shuffled = [...ALL_DOMINO_TILES].sort(() => Math.random() - 0.5).map((t, idx) => ({ ...t, id: `g-${idx}` } as DominoTile));
    setPlayerGapleHand(shuffled.slice(0, 7));
    setAiGapleHands([shuffled.slice(7, 14), shuffled.slice(14, 21), shuffled.slice(21, 28)]);
    setGapleBoard([]); setBoardEnds([null, null]); setTurn(0); setMode('GAPLE'); setGameResult(null);
  };

  const startQiuQiu = () => {
    const shuffled = [...ALL_DOMINO_TILES].sort(() => Math.random() - 0.5).map((t, idx) => ({ ...t, id: `q-${idx}` } as DominoTile));
    setQiuHand(shuffled.slice(0, 4));
    setQiuAiHands([shuffled.slice(4, 8), shuffled.slice(8, 12), shuffled.slice(12, 16)]);
    const s1 = (shuffled[0].sideA + shuffled[0].sideB + shuffled[1].sideA + shuffled[1].sideB) % 10;
    const s2 = (shuffled[2].sideA + shuffled[2].sideB + shuffled[3].sideA + shuffled[3].sideB) % 10;
    setQiuScores([s1, s2]);
    setTurn(0); setMode('QIUQIU'); setGameResult(null);
  };

  const startRemi = () => {
    const deck = [...ALL_CARDS].sort(() => Math.random() - 0.5).map((c, idx) => ({ ...c, id: `r-${idx}` }));
    setRemiHand(deck.slice(0, 7));
    setRemiDiscard([deck[7]]);
    setRemiDeck(deck.slice(8));
    setTurn(0); setMode('REMI'); setGameResult(null);
  };

  // --- Gaple 逻辑 ---
  const handleGaplePlay = (tile: DominoTile, pos: 'left' | 'right' | 'first') => {
    const [L, R] = boardEnds;
    let nL = L, nR = R; let nT = { ...tile };
    if (pos === 'first') { nL = tile.sideA; nR = tile.sideB; nT.isVertical = tile.sideA === tile.sideB; setGapleBoard([nT]); }
    else if (pos === 'left') {
      if (tile.sideB === L) nL = tile.sideA; else { nL = tile.sideB; nT = { ...nT, sideA: tile.sideB, sideB: tile.sideA }; }
      nT.isVertical = tile.sideA === tile.sideB; setGapleBoard(prev => [nT, ...prev]);
    } else {
      if (tile.sideA === R) nR = tile.sideB; else { nR = tile.sideA; nT = { ...nT, sideA: tile.sideB, sideB: tile.sideA }; }
      nT.isVertical = tile.sideA === tile.sideB; setGapleBoard(prev => [...prev, nT]);
    }
    setBoardEnds([nL, nR]);
    if (turn === 0) {
      const updated = playerGapleHand.filter(t => t.id !== tile.id);
      setPlayerGapleHand(updated); setSelectedTile(null);
      if (updated.length === 0) { setGameResult('WIN'); setCoins(c => c + 1000000); } else setTurn(1);
    } else {
      const h = aiGapleHands[turn - 1]; if (h.length === 0) setGameResult('LOSE'); else setTurn((turn + 1) % 4);
    }
    setTimeout(() => boardRef.current?.scrollTo({ left: pos === 'left' ? 0 : 5000, behavior: 'smooth' }), 100);
  };

  useEffect(() => {
    if (mode === 'GAPLE' && turn > 0 && !gameResult) {
      const timer = setTimeout(() => {
        const h = aiGapleHands[turn-1]; const [L, R] = boardEnds;
        const pIdx = h.findIndex(t => L === null || t.sideA === L || t.sideB === L || t.sideA === R || t.sideB === R);
        if (pIdx !== -1) {
          const tile = h[pIdx]; const newAi = [...aiGapleHands]; newAi[turn-1] = h.filter((_, i) => i !== pIdx);
          setAiGapleHands(newAi);
          handleGaplePlay(tile, L === null ? 'first' : (tile.sideA === L || tile.sideB === L ? 'left' : 'right'));
        } else setTurn((turn + 1) % 4);
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [turn, mode, aiGapleHands, boardEnds, gameResult]);

  // --- Remi 逻辑 ---
  const handleDrawRemi = () => {
    if (turn !== 0 || remiDeck.length === 0) return;
    const card = remiDeck[0];
    setRemiHand([...remiHand, card]);
    setRemiDeck(remiDeck.slice(1));
  };
  const handleDiscardRemi = (card: Card) => {
    if (turn !== 0) return;
    setRemiDiscard([card, ...remiDiscard]);
    setRemiHand(remiHand.filter(c => c.id !== card.id));
    setSelectedCard(null);
    setTurn(1);
    setTimeout(() => { // 简易AI
      const aiDraw = remiDeck[0];
      setRemiDeck(remiDeck.slice(1));
      setRemiDiscard([aiDraw, ...remiDiscard]);
      setTurn(0);
    }, 1500);
  };

  // --- 通用视图 ---
  const ProfileModal = () => (
    <div className="absolute inset-0 bg-black/98 z-[1000] flex items-center justify-center p-6 backdrop-blur-3xl animate-in zoom-in duration-300">
      <div className="bg-[#2d0505] w-full max-w-[320px] rounded-[60px] border-4 border-yellow-500/30 p-10 flex flex-col items-center relative overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-15 batik-dynamic" style={{backgroundImage: batikStyle.url, backgroundSize: `${batikStyle.size}px`}}></div>
        <button onClick={() => setShowProfile(false)} className="absolute top-6 right-6 text-yellow-500/50 text-3xl">✕</button>
        <h2 className="text-2xl font-black italic gold-glow text-yellow-400 mb-8 uppercase tracking-widest font-sultan">SULTAN PROFILE</h2>
        <div className="w-32 h-32 rounded-full border-4 border-yellow-500 overflow-hidden bg-black mb-8 shadow-2xl scale-110">
          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} className="w-full h-full" />
        </div>
        <input 
          value={userName} onChange={(e) => setUserName(e.target.value)}
          className="bg-black/60 border-2 border-yellow-900/40 rounded-3xl w-full py-4 px-6 text-white text-center font-black text-lg mb-8 outline-none focus:border-yellow-400"
        />
        <button onClick={randomizeAll} className="btn-sultan w-full py-5 rounded-full text-lg font-black text-red-950 uppercase shadow-2xl active:scale-95 transition-all">ACAK SEMUA ✨</button>
      </div>
    </div>
  );

  const Lobby = () => (
    <div className="flex flex-col h-full bg-[#1a0202] relative overflow-hidden">
      {showProfile && <ProfileModal />}
      <div className="batik-dynamic" style={{ backgroundImage: batikStyle.url, backgroundSize: `${batikStyle.size}px` }}></div>
      <div className="golden-shimmer"></div>
      
      <div className="p-4 flex justify-between items-center bg-black/80 z-20 border-b border-yellow-600/10">
        <div onClick={() => setShowProfile(true)} className="flex items-center space-x-4 cursor-pointer group active:scale-95 transition-all">
           <div className="w-14 h-14 rounded-full border-2 border-yellow-500 overflow-hidden bg-black shrink-0 shadow-xl">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} />
           </div>
           <div className="flex flex-col">
              <p className="font-black text-[10px] text-yellow-400 uppercase italic gold-glow tracking-widest">👑 VIP INDO</p>
              <p className="font-black text-sm text-white drop-shadow-lg truncate w-32">{userName}</p>
           </div>
        </div>
        <div className="flex bg-black/40 rounded-full p-1 border border-white/10">
          <button onClick={() => setLang('id')} className={`px-2.5 py-1.5 rounded-full text-[10px] font-black ${lang === 'id' ? 'lang-btn-active' : 'text-zinc-600'}`}>ID</button>
          <button onClick={() => setLang('zh')} className={`px-2.5 py-1.5 rounded-full text-[10px] font-black ${lang === 'zh' ? 'lang-btn-active' : 'text-zinc-600'}`}>ZH</button>
        </div>
      </div>

      <div className="flex-1 p-6 z-20 overflow-y-auto no-scrollbar pb-28">
        {activeTab === 'Play' && (
          <div className="space-y-6 pt-4 animate-in slide-in-from-bottom-10 duration-500">
            <div onClick={startGaple} className="btn-sultan p-10 rounded-[50px] relative overflow-hidden group border-2 border-white/10 shadow-[0_30px_60px_rgba(0,0,0,0.5)] active:scale-95 transition-all">
              <div className="absolute top-0 right-0 p-6 text-8xl opacity-20">🎲</div>
              <h2 className="text-5xl font-black text-red-950 font-sultan tracking-tighter uppercase italic gold-glow">GAPLE</h2>
              <p className="text-[12px] text-red-950/80 font-black uppercase mt-3 tracking-widest">{t('gaple_desc')}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-5">
              <div onClick={startQiuQiu} className="bg-gradient-to-br from-emerald-900 to-[#031d14] p-6 rounded-[45px] border-2 border-emerald-500/20 cursor-pointer active:scale-95 transition-all h-44 flex flex-col justify-end group shadow-2xl relative overflow-hidden">
                 <div className="absolute -top-4 -right-4 text-7xl opacity-5 group-hover:scale-125 transition-transform">🎴</div>
                 <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">{t('qiuqiu')}</h3>
                 <p className="text-[10px] text-emerald-400 uppercase mt-2 font-black tracking-widest">{t('qiuqiu_desc')}</p>
              </div>
              <div onClick={startRemi} className="bg-gradient-to-br from-indigo-900 to-[#04041a] p-6 rounded-[45px] border-2 border-indigo-500/20 cursor-pointer active:scale-95 transition-all h-44 flex flex-col justify-end group shadow-2xl relative overflow-hidden">
                 <div className="absolute -top-4 -right-4 text-7xl opacity-5 group-hover:scale-125 transition-transform">🃏</div>
                 <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">{t('remi')}</h3>
                 <p className="text-[10px] text-indigo-400 uppercase mt-2 font-black tracking-widest">{t('remi_desc')}</p>
              </div>
            </div>
            <div className="bg-gradient-to-r from-yellow-700 to-yellow-400 text-red-950 px-6 py-4 rounded-3xl font-black text-lg shadow-2xl flex items-center justify-between border-2 border-white/20">
              <div className="flex items-center space-x-3"><span>💰</span><span>{coins.toLocaleString()}</span></div>
              <div className="text-[10px] bg-red-950/20 px-3 py-1 rounded-full">SULTAN BALANCE</div>
            </div>
          </div>
        )}

        {activeTab === 'Shop' && (
          <div className="pt-4 space-y-4 animate-in fade-in duration-500">
            <h2 className="text-2xl font-black italic gold-glow text-yellow-400 uppercase mb-8 font-sultan tracking-widest text-center">{t('shop_title')}</h2>
            {[ { a: '1B', p: 'IDR 500K' }, { a: '250M', p: 'IDR 120K' }, { a: '50M', p: 'IDR 30K' } ].map((item, i) => (
              <div key={i} className="bg-black/40 border border-yellow-500/20 rounded-[35px] p-6 flex justify-between items-center shadow-2xl active:scale-95 transition-all">
                <div className="flex items-center space-x-4">
                  <span className="text-3xl drop-shadow-lg">💎</span>
                  <p className="text-white font-black text-2xl italic">{item.a}</p>
                </div>
                <button className="bg-emerald-600 px-6 py-3 rounded-2xl text-white font-black text-[12px] shadow-xl border-t border-white/20 active:bg-emerald-500">BELI: {item.p}</button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Social' && (
          <div className="pt-4 space-y-4 animate-in fade-in duration-500">
            <h2 className="text-2xl font-black italic gold-glow text-yellow-400 uppercase mb-8 font-sultan tracking-widest text-center">{t('ranking')}</h2>
            <div className="bg-black/50 rounded-[50px] overflow-hidden border border-white/5 shadow-inner">
              {[ { n: 'Sultan_Bali', c: '128B' }, { n: 'Raja_Cuan', c: '84B' }, { n: 'Boss_Solo', c: '56B' }, { n: 'Dewa_Hoki', c: '32B' } ].map((p, i) => (
                <div key={i} className="flex items-center justify-between p-6 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                  <div className="flex items-center space-x-4">
                    <span className={`text-xl font-black font-sultan ${i < 3 ? 'text-yellow-400 gold-glow' : 'text-zinc-600'}`}>#{i+1}</span>
                    <div className="w-12 h-12 rounded-full border border-white/10 overflow-hidden bg-zinc-900"><img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${p.n}`} /></div>
                    <span className="text-white font-black text-base tracking-tight">{p.n}</span>
                  </div>
                  <span className="text-yellow-500 font-black italic text-xl tracking-tighter">{p.c} 💰</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-black/95 p-5 flex justify-around border-t border-yellow-600/10 pb-12 z-50 backdrop-blur-2xl">
         {[ {id:'Play', icon:'🎮', l:'MAIN'}, {id:'Shop', icon:'🏦', l:'BANK'}, {id:'Social', icon:'🏆', l:'TOP'} ].map(k => (
           <button key={k.id} onClick={() => { setActiveTab(k.id as any); setBatikSeed(Math.random()); }} className={`flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === k.id ? 'text-yellow-400 scale-125 -translate-y-2' : 'text-zinc-600'}`}>
             <span className={`text-3xl ${activeTab === k.id ? 'drop-shadow-[0_0_15px_rgba(251,191,36,0.6)]' : 'opacity-40 grayscale'}`}>{k.icon}</span>
             <span className="text-[10px] font-black uppercase tracking-[0.2em]">{k.l}</span>
           </button>
         ))}
      </div>
    </div>
  );

  // --- Gaple View ---
  if (mode === 'GAPLE') {
    const isP = turn === 0;
    const canP = playerGapleHand.some(t => {
      const [L, R] = boardEnds;
      if (L === null) return true;
      return t.sideA === L || t.sideB === L || t.sideA === R || t.sideB === R;
    });

    return (
      <div className="flex flex-col h-full board-gradient relative overflow-hidden">
        {gameResult && <div className="absolute inset-0 bg-black/98 z-[2000] flex flex-col items-center justify-center p-8 backdrop-blur-3xl animate-in zoom-in">
          <div className="text-[130px] mb-10 drop-shadow-[0_0_50px_rgba(251,191,36,0.5)] animate-bounce">{gameResult === 'WIN' ? '🏆' : '💸'}</div>
          <h2 className="text-6xl font-black italic font-sultan text-yellow-400 mb-6 gold-glow">{gameResult === 'WIN' ? t('win') : t('lose')}</h2>
          <button onClick={() => { setMode('LOBBY'); setGameResult(null); randomizeAll(); }} className="btn-sultan px-20 py-6 rounded-full text-2xl font-black text-red-950 uppercase shadow-3xl">KE LOBBY</button>
        </div>}
        <div className="batik-dynamic opacity-25" style={{ backgroundImage: batikStyle.url, backgroundSize: `${batikStyle.size}px` }}></div>
        <div className="p-4 flex justify-between items-center bg-black/95 border-b border-yellow-600/10 z-50">
          <button onClick={() => setMode('LOBBY')} className="bg-red-950/90 text-red-100 px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase shadow-xl border-b-4 border-red-900 active:scale-95">← {t('exit')}</button>
          <div className="flex space-x-3">
            {[1,2,3].map(i => (
              <div key={i} className={`w-12 h-12 rounded-full border-2 relative transition-all ${turn === i ? 'border-yellow-400 scale-110 shadow-2xl' : 'border-white/5 opacity-40'}`}>
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=B${i*turn}`} className="rounded-full bg-zinc-900" />
                <div className="absolute -bottom-1 -right-1 bg-yellow-500 px-2 rounded-full text-[9px] font-black text-black border-2 border-black">{aiGapleHands[i-1].length}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center relative z-10 overflow-hidden">
          <div ref={boardRef} className="flex flex-row items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth px-[50%] w-full h-full cursor-grab">
            {gapleBoard.map(t => <DominoTileView key={t.id} sideA={t.sideA} sideB={t.sideB} isVertical={t.isVertical} isBoardTile disabled />)}
            {gapleBoard.length === 0 && <div className="text-white/5 text-[100px] font-black italic uppercase font-sultan animate-pulse">GAPLE</div>}
          </div>
          {isP && !canP && !gameResult && <div className="absolute bottom-44 animate-bounce z-[100]"><button onClick={() => setTurn(1)} className="btn-sultan px-16 py-6 rounded-full font-black text-3xl text-red-950 uppercase shadow-[0_0_60px_rgba(251,191,36,0.6)]">PASS / LEWAT</button></div>}
        </div>
        <div className="bg-black/98 p-6 pb-14 border-t-4 border-yellow-900/20 z-50 backdrop-blur-3xl shadow-[0_-30px_100px_rgba(0,0,0,1)]">
          <div className="flex items-center space-x-6">
            <div className={`w-20 h-20 rounded-full border-4 shrink-0 transition-all duration-500 relative ${isP ? 'border-emerald-500 shadow-[0_0_50px_rgba(16,185,129,0.5)] scale-110' : 'opacity-20 grayscale border-white/5'}`}>
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`} className="rounded-full bg-zinc-900 shadow-inner" />
              {isP && <div className="absolute -top-1 -right-1 w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center text-[12px] font-black border-2 border-black animate-pulse shadow-lg">★</div>}
            </div>
            {/* 横向滑动看牌区 - 解决遮挡问题 */}
            <div className="flex-1 overflow-x-auto sultan-scrollbar py-12 -my-12 items-center flex gap-5 px-6" style={{ minWidth: 0 }}>
              {playerGapleHand.map(tile => {
                const canPlay = isP && (() => { const [L, R] = boardEnds; if (L === null) return true; return tile.sideA === L || tile.sideB === L || tile.sideA === R || tile.sideB === R; })();
                const isS = selectedTile?.id === tile.id;
                return (
                  <div key={tile.id} className={`shrink-0 transition-all duration-300 ${isS ? '-translate-y-16 scale-125 z-20' : ''}`}>
                    <DominoTileView 
                      sideA={tile.sideA} sideB={tile.sideB} isHighlighted={canPlay && !isS} disabled={!canPlay && isP}
                      onClick={() => {
                        if (!isP || !canPlay) return;
                        const [L, R] = boardEnds;
                        if (L === null) handleGaplePlay(tile, 'first');
                        else if ((tile.sideA === L || tile.sideB === L) && (tile.sideA === R || tile.sideB === R)) setSelectedTile(tile);
                        else if (tile.sideA === L || tile.sideB === L) handleGaplePlay(tile, 'left');
                        else handleGaplePlay(tile, 'right');
                      }} 
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {selectedTile && (
          <div className="absolute inset-0 bg-black/98 z-[3000] flex items-center justify-center p-8 backdrop-blur-3xl animate-in fade-in duration-200">
            <div className="bg-[#1a0202] p-12 rounded-[70px] border-4 border-yellow-500 flex flex-col items-center space-y-14 w-full max-w-[340px] shadow-[0_0_100px_rgba(0,0,0,1)] relative overflow-hidden">
               <div className="absolute inset-0 opacity-10 batik-dynamic" style={{backgroundImage: batikStyle.url}}></div>
               <div className="scale-[2.8] drop-shadow-[0_30px_60px_rgba(0,0,0,1)] z-10"><DominoTileView sideA={selectedTile.sideA} sideB={selectedTile.sideB} disabled /></div>
               <div className="flex space-x-6 w-full mt-8 z-10">
                 <button onClick={() => handleGaplePlay(selectedTile, 'left')} className="flex-1 bg-yellow-500 py-8 rounded-[40px] font-black text-red-950 text-2xl uppercase shadow-3xl border-t border-white/40 active:scale-90">{t('left')}</button>
                 <button onClick={() => handleGaplePlay(selectedTile, 'right')} className="flex-1 bg-yellow-600 py-8 rounded-[40px] font-black text-red-950 text-2xl uppercase shadow-3xl border-t border-white/30 active:scale-90">{t('right')}</button>
               </div>
               <button onClick={() => setSelectedTile(null)} className="text-yellow-500/40 font-bold uppercase tracking-[0.6em] text-[11px] z-10 hover:text-white transition-colors">BATAL</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- QiuQiu View ---
  if (mode === 'QIUQIU') {
    return (
      <div className="flex flex-col h-full board-gradient relative overflow-hidden">
        <div className="batik-dynamic opacity-25" style={{ backgroundImage: batikStyle.url, backgroundSize: `${batikStyle.size}px` }}></div>
        <div className="p-4 flex justify-between items-center bg-black/95 border-b border-emerald-600/20 z-50">
          <button onClick={() => setMode('LOBBY')} className="bg-red-950 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase">← {t('exit')}</button>
          <h2 className="text-xl font-black text-emerald-400 font-sultan tracking-widest italic gold-glow">QIU QIU MEJA VIP</h2>
          <div className="w-10"></div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-12">
          <div className="flex space-x-4 animate-in slide-in-from-top duration-500">
             {qiuAiHands.map((_, i) => (
                <div key={i} className="flex flex-col items-center space-y-2 opacity-40">
                   <div className="w-10 h-10 rounded-full border border-white/20 overflow-hidden"><img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=Q${i}`} /></div>
                   <div className="flex space-x-0.5"><div className="w-4 h-6 bg-white/10 rounded-sm"></div><div className="w-4 h-6 bg-white/10 rounded-sm"></div></div>
                </div>
             ))}
          </div>
          <div className="flex items-center space-x-10 animate-in zoom-in duration-500">
             <div className="flex space-x-2 bg-black/40 p-6 rounded-[35px] border-2 border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.2)]">
                <DominoTileView sideA={qiuHand[0].sideA} sideB={qiuHand[0].sideB} isBoardTile />
                <DominoTileView sideA={qiuHand[1].sideA} sideB={qiuHand[1].sideB} isBoardTile />
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white font-black text-2xl px-4 py-1 rounded-full shadow-lg">{qiuScores[0]}</div>
             </div>
             <div className="flex space-x-2 bg-black/40 p-6 rounded-[35px] border-2 border-emerald-500/30 shadow-[0_0_50px_rgba(16,185,129,0.2)] relative">
                <DominoTileView sideA={qiuHand[2].sideA} sideB={qiuHand[2].sideB} isBoardTile />
                <DominoTileView sideA={qiuHand[3].sideA} sideB={qiuHand[3].sideB} isBoardTile />
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-white font-black text-2xl px-4 py-1 rounded-full shadow-lg">{qiuScores[1]}</div>
             </div>
          </div>
          <div className="text-4xl font-black italic gold-glow text-yellow-400 font-sultan uppercase tracking-widest">{qiuScores[0] === 9 || qiuScores[1] === 9 ? 'QIU QIU!' : 'ADU HOKI'}</div>
        </div>
        <div className="p-8 bg-black/95 border-t-4 border-emerald-950/40 flex justify-center space-x-6 pb-12">
           <button onClick={startQiuQiu} className="btn-sultan flex-1 py-6 rounded-[35px] font-black text-red-950 text-2xl uppercase">HAJAR! (BET)</button>
           <button onClick={() => setMode('LOBBY')} className="bg-zinc-800 text-white flex-1 py-6 rounded-[35px] font-black text-2xl uppercase border-t border-white/10">FOLD</button>
        </div>
      </div>
    );
  }

  // --- Remi View ---
  if (mode === 'REMI') {
    return (
      <div className="flex flex-col h-full board-gradient relative overflow-hidden">
        <div className="batik-dynamic opacity-25" style={{ backgroundImage: batikStyle.url, backgroundSize: `${batikStyle.size}px` }}></div>
        <div className="p-4 flex justify-between items-center bg-black/95 border-b border-indigo-600/20 z-50">
          <button onClick={() => setMode('LOBBY')} className="bg-red-950 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase">← {t('exit')}</button>
          <h2 className="text-xl font-black text-indigo-400 font-sultan tracking-widest italic gold-glow">REMI KLASIK</h2>
          <div className="w-10"></div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-8">
           <div className="flex space-x-10">
              <div onClick={handleDrawRemi} className="w-24 h-36 bg-gradient-to-br from-indigo-700 to-indigo-900 rounded-xl border-2 border-indigo-400/50 shadow-2xl flex items-center justify-center cursor-pointer active:scale-95 transition-transform group">
                 <div className="text-3xl opacity-20 group-hover:scale-125 transition-transform">🃏</div>
                 <div className="absolute -top-3 -right-3 bg-indigo-500 px-2 rounded-full font-black text-xs text-white shadow-lg">{remiDeck.length}</div>
              </div>
              <div className="relative card-stack">
                {remiDiscard.slice(0, 3).reverse().map((c, i) => (
                   <div key={c.id} className="absolute inset-0" style={{ transform: `rotate(${i * 5}deg) translate(${i*3}px, ${i*3}px)` }}>
                     <CardView card={c} disabled className="!w-24 !h-36" />
                   </div>
                ))}
              </div>
           </div>
           <div className="text-white/20 font-black uppercase tracking-[0.5em] text-[10px]">PILIH KARTU UNTUK DIBUANG</div>
        </div>
        <div className="bg-black/98 p-6 pb-12 border-t-4 border-indigo-950/40 z-50">
           {/* 横向滑动看牌区 - 解决遮挡问题 */}
           <div className="flex-1 overflow-x-auto sultan-scrollbar py-12 -my-12 items-center flex gap-4 px-6">
              {remiHand.map(c => (
                 <div key={c.id} className={`shrink-0 transition-all ${selectedCard?.id === c.id ? '-translate-y-12' : ''}`}>
                    <CardView 
                       card={c} 
                       selected={selectedCard?.id === c.id} 
                       className="!w-24 !h-36"
                       onClick={() => {
                         if(selectedCard?.id === c.id) handleDiscardRemi(c);
                         else setSelectedCard(c);
                       }} 
                    />
                 </div>
              ))}
           </div>
        </div>
      </div>
    );
  }

  return <Lobby />;
};

export default App;