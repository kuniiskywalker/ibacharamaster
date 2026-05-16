import { useState, useEffect, useRef } from "react";

// 茨城県ご当地ガチャ ~いばらきコレクション~
// レアリティ別 茨城のキャラ・名産品データ
const ITEMS = [
  // ===== N (ノーマル) =====
  { id: 1, name: "納豆", emoji: "🫘", rarity: "N", category: "名産品", desc: "茨城といえばコレ!水戸納豆は全国的にも有名。" },
  { id: 2, name: "れんこん", emoji: "🪷", rarity: "N", category: "名産品", desc: "生産量日本一!霞ヶ浦周辺で栽培されています。" },
  { id: 3, name: "栗", emoji: "🌰", rarity: "N", category: "名産品", desc: "栗の生産量日本一!笠間の栗が特に有名。" },
  { id: 4, name: "ピーマン", emoji: "🫑", rarity: "N", category: "名産品", desc: "生産量日本一の隠れた茨城名物。" },
  { id: 5, name: "水戸の梅", emoji: "🌸", rarity: "N", category: "名産品", desc: "梅菓子の定番。偕楽園の梅から生まれた銘菓。" },

  // ===== R (レア) =====
  { id: 6, name: "干し芋", emoji: "🍠", rarity: "R", category: "名産品", desc: "ひたちなか市が日本一の産地!甘くてもっちり。" },
  { id: 7, name: "笠間焼", emoji: "🏺", rarity: "R", category: "伝統工芸", desc: "茨城が誇る焼き物。素朴で温かみのある器。" },
  { id: 8, name: "鹿島アントラーズ", emoji: "🦌", rarity: "R", category: "スポーツ", desc: "鹿嶋市本拠地。Jリーグ屈指の名門クラブ。" },
  { id: 9, name: "筑波山", emoji: "⛰️", rarity: "R", category: "観光", desc: "日本百名山。西の富士、東の筑波と称される名峰。" },
  { id: 10, name: "ローズポーク", emoji: "🐖", rarity: "R", category: "名産品", desc: "茨城ブランド豚肉。ジューシーで上品な甘み。" },

  // ===== SR (スーパーレア) =====
  { id: 11, name: "あんこう鍋", emoji: "🍲", rarity: "SR", category: "グルメ", desc: "冬の茨城を代表する郷土料理。北茨城の名物!" },
  { id: 12, name: "メロン", emoji: "🍈", rarity: "SR", category: "名産品", desc: "なんと生産量日本一!鉾田市は日本一のメロン産地。" },
  { id: 13, name: "袋田の滝", emoji: "💦", rarity: "SR", category: "観光", desc: "日本三名瀑のひとつ。四度の滝とも呼ばれる絶景。" },
  { id: 14, name: "偕楽園の梅", emoji: "🌺", rarity: "SR", category: "観光", desc: "日本三名園のひとつ。約3,000本の梅が咲き誇る。" },
  { id: 15, name: "ねば〜る君", emoji: "🟢", rarity: "SR", category: "ご当地キャラ", desc: "ゆるキャラ界の納豆の妖精。伸びる伸びる〜!" },

  // ===== SSR (超スーパーレア) =====
  { id: 16, name: "水戸黄門", emoji: "👴", rarity: "SSR", category: "歴史", desc: "「この紋所が目に入らぬか!」茨城が誇る歴史ヒーロー。" },
  { id: 17, name: "牛久大仏", emoji: "🗿", rarity: "SSR", category: "観光", desc: "全高120m!ギネス認定の世界最大級ブロンズ立像。" },
  { id: 18, name: "ハッスル黄門", emoji: "🎌", rarity: "SSR", category: "ご当地キャラ", desc: "茨城県公式マスコット!元気いっぱい県の顔。" },
  { id: 19, name: "JAXA筑波宇宙センター", emoji: "🚀", rarity: "SSR", category: "観光", desc: "日本の宇宙開発の心臓部。ロケットの実物大模型は必見!" },
];

const RARITY_CONFIG = {
  N:   { label: "N",   color: "#9CA3AF", glow: "#D1D5DB", weight: 55, stars: 1, bgGrad: "from-gray-300 to-gray-400" },
  R:   { label: "R",   color: "#3B82F6", glow: "#60A5FA", weight: 25, stars: 2, bgGrad: "from-blue-400 to-blue-600" },
  SR:  { label: "SR",  color: "#A855F7", glow: "#C084FC", weight: 15, stars: 3, bgGrad: "from-purple-400 to-pink-500" },
  SSR: { label: "SSR", color: "#F59E0B", glow: "#FBBF24", weight: 5,  stars: 4, bgGrad: "from-yellow-300 via-orange-400 to-red-500" },
};

// 重み付き抽選
function rollItem() {
  const totalWeight = Object.values(RARITY_CONFIG).reduce((s, r) => s + r.weight, 0);
  let rnd = Math.random() * totalWeight;
  let rolledRarity = "N";
  for (const [key, cfg] of Object.entries(RARITY_CONFIG)) {
    if (rnd < cfg.weight) { rolledRarity = key; break; }
    rnd -= cfg.weight;
  }
  const pool = ITEMS.filter((i) => i.rarity === rolledRarity);
  return pool[Math.floor(Math.random() * pool.length)];
}

// 星表示
function Stars({ count, color }) {
  return (
    <div className="flex justify-center gap-1 my-2">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="text-2xl" style={{ color, textShadow: `0 0 8px ${color}` }}>★</span>
      ))}
    </div>
  );
}

// 紙吹雪
function Confetti({ trigger, color }) {
  if (!trigger) return null;
  const pieces = Array.from({ length: 40 });
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.5;
        const dur = 1.5 + Math.random() * 1.5;
        const size = 6 + Math.random() * 8;
        const colors = [color, "#FCD34D", "#F472B6", "#34D399", "#60A5FA"];
        const c = colors[i % colors.length];
        return (
          <div
            key={i}
            className="absolute rounded-sm"
            style={{
              left: `${left}%`,
              top: "-10%",
              width: `${size}px`,
              height: `${size}px`,
              background: c,
              animation: `fall ${dur}s ${delay}s linear forwards`,
            }}
          />
        );
      })}
    </div>
  );
}

export default function IbarakiGacha() {
  const [phase, setPhase] = useState("idle"); // idle | rolling | reveal
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [collection, setCollection] = useState(new Set());
  const [coins, setCoins] = useState(10);
  const [showCollection, setShowCollection] = useState(false);
  const audioCtxRef = useRef(null);

  const playSound = (type) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      if (type === "roll") {
        o.frequency.value = 200; o.type = "square";
        g.gain.setValueAtTime(0.05, ctx.currentTime);
        o.start(); o.stop(ctx.currentTime + 0.1);
      } else if (type === "ssr") {
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
          const oo = ctx.createOscillator();
          const gg = ctx.createGain();
          oo.connect(gg); gg.connect(ctx.destination);
          oo.frequency.value = freq; oo.type = "sine";
          gg.gain.setValueAtTime(0.08, ctx.currentTime + i * 0.1);
          gg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
          oo.start(ctx.currentTime + i * 0.1);
          oo.stop(ctx.currentTime + i * 0.1 + 0.3);
        });
      } else if (type === "normal") {
        o.frequency.value = 600; o.type = "triangle";
        g.gain.setValueAtTime(0.06, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
        o.start(); o.stop(ctx.currentTime + 0.3);
      }
    } catch (e) { /* no-op */ }
  };

  const doRoll = () => {
    if (phase !== "idle" || coins <= 0) return;
    setCoins((c) => c - 1);
    setPhase("rolling");
    playSound("roll");
    const item = rollItem();
    setTimeout(() => {
      setResult(item);
      setPhase("reveal");
      setHistory((h) => [item, ...h].slice(0, 20));
      setCollection((s) => new Set([...s, item.id]));
      playSound(["SSR", "SR"].includes(item.rarity) ? "ssr" : "normal");
    }, 1800);
  };

  const closeReveal = () => {
    setResult(null);
    setPhase("idle");
  };

  const addCoins = () => setCoins((c) => c + 10);

  const cfg = result ? RARITY_CONFIG[result.rarity] : RARITY_CONFIG.N;
  const totalItems = ITEMS.length;
  const collectedCount = collection.size;

  return (
    <div
      className="min-h-screen w-full p-4 flex flex-col items-center"
      style={{
        background:
          "radial-gradient(circle at 20% 10%, #fde68a 0%, transparent 40%), radial-gradient(circle at 80% 80%, #fbcfe8 0%, transparent 40%), linear-gradient(180deg, #fef3c7 0%, #fce7f3 50%, #ddd6fe 100%)",
        fontFamily: "'M PLUS Rounded 1c', 'Hiragino Maru Gothic ProN', sans-serif",
      }}
    >
      <style>{`
        @keyframes fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(120vh) rotate(720deg); opacity: 0; }
        }
        @keyframes shake {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(-4px, 2px) rotate(-3deg); }
          50% { transform: translate(4px, -2px) rotate(3deg); }
          75% { transform: translate(-3px, 3px) rotate(-2deg); }
        }
        @keyframes pop {
          0% { transform: scale(0) rotate(-180deg); opacity: 0; }
          70% { transform: scale(1.2) rotate(10deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes shine {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes bobble {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes rainbow {
          0% { filter: hue-rotate(0deg); }
          100% { filter: hue-rotate(360deg); }
        }
        .shake-anim { animation: shake 0.3s infinite; }
        .pop-anim { animation: pop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .bobble { animation: bobble 2s ease-in-out infinite; }
        .ssr-rainbow { animation: rainbow 3s linear infinite; }
        .shine-text {
          background: linear-gradient(90deg, #fff 0%, #fff 30%, #ffd700 50%, #fff 70%, #fff 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 2s linear infinite;
        }
      `}</style>

      {/* ヘッダー */}
      <div className="w-full max-w-2xl text-center mb-4">
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-orange-500 to-yellow-500 drop-shadow-md">
          🌸 いばらきガチャ 🍈
        </h1>
        <p className="text-sm text-gray-700 mt-1 font-bold">
          ~ご当地キャラ&名産コレクション~
        </p>
      </div>

      {/* ステータスバー */}
      <div className="w-full max-w-2xl bg-white/70 backdrop-blur rounded-2xl p-3 mb-4 shadow-lg flex flex-wrap justify-around items-center gap-2 border-4 border-pink-300">
        <div className="text-center">
          <div className="text-xs text-gray-600 font-bold">所持コイン</div>
          <div className="text-2xl font-black text-orange-500">🪙 {coins}</div>
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-600 font-bold">コンプ率</div>
          <div className="text-2xl font-black text-pink-500">
            {collectedCount}/{totalItems}
          </div>
        </div>
        <button
          onClick={() => setShowCollection(!showCollection)}
          className="px-4 py-2 bg-gradient-to-r from-purple-400 to-pink-400 text-white font-black rounded-full shadow-md hover:scale-105 transition-transform text-sm"
        >
          📖 図鑑
        </button>
        <button
          onClick={addCoins}
          className="px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-500 text-white font-black rounded-full shadow-md hover:scale-105 transition-transform text-sm"
        >
          +10🪙
        </button>
      </div>

      {/* メインガチャエリア */}
      {!showCollection && (
        <div className="relative w-full max-w-md aspect-square bg-gradient-to-br from-red-400 via-pink-400 to-purple-500 rounded-3xl shadow-2xl border-8 border-yellow-300 flex flex-col items-center justify-center overflow-hidden">
          {/* 装飾 */}
          <div className="absolute top-2 left-2 text-3xl bobble">🍈</div>
          <div className="absolute top-2 right-2 text-3xl bobble" style={{ animationDelay: "0.5s" }}>🌸</div>
          <div className="absolute bottom-2 left-2 text-3xl bobble" style={{ animationDelay: "1s" }}>🦌</div>
          <div className="absolute bottom-2 right-2 text-3xl bobble" style={{ animationDelay: "1.5s" }}>🗿</div>

          {/* ガチャマシン */}
          <div className="relative">
            <div
              className={`w-48 h-48 md:w-56 md:h-56 rounded-full bg-gradient-to-b from-yellow-200 to-yellow-400 shadow-inner flex items-center justify-center border-8 border-white ${phase === "rolling" ? "shake-anim" : ""}`}
            >
              <div className="text-7xl md:text-8xl">
                {phase === "rolling" ? "❓" : "🎁"}
              </div>
            </div>
            {phase === "idle" && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full text-xs font-black text-pink-500 shadow-md">
                TAP TO ROLL!
              </div>
            )}
          </div>

          <button
            onClick={doRoll}
            disabled={phase !== "idle" || coins <= 0}
            className="mt-6 px-8 py-4 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white text-2xl font-black rounded-full shadow-xl hover:scale-110 active:scale-95 transition-transform disabled:opacity-50 disabled:cursor-not-allowed border-4 border-white"
          >
            {coins <= 0 ? "コイン不足!" : phase === "rolling" ? "抽選中..." : "ガチャを回す! 🎰"}
          </button>
          <div className="mt-2 text-xs text-white font-bold drop-shadow">
            1回 🪙1コイン
          </div>
        </div>
      )}

      {/* 図鑑表示 */}
      {showCollection && (
        <div className="w-full max-w-2xl bg-white/80 backdrop-blur rounded-3xl p-4 shadow-2xl border-4 border-purple-300">
          <h2 className="text-2xl font-black text-center text-purple-600 mb-3">
            📖 いばらき図鑑
          </h2>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
            {ITEMS.map((item) => {
              const got = collection.has(item.id);
              const c = RARITY_CONFIG[item.rarity];
              return (
                <div
                  key={item.id}
                  className="aspect-square rounded-xl border-4 flex flex-col items-center justify-center p-1 text-center"
                  style={{
                    borderColor: got ? c.color : "#E5E7EB",
                    background: got
                      ? `linear-gradient(135deg, ${c.glow}33, ${c.color}22)`
                      : "#F3F4F6",
                    boxShadow: got ? `0 0 12px ${c.glow}88` : "none",
                  }}
                >
                  <div className="text-3xl md:text-4xl">{got ? item.emoji : "❔"}</div>
                  <div
                    className="text-[10px] md:text-xs font-black mt-1 leading-tight"
                    style={{ color: got ? c.color : "#9CA3AF" }}
                  >
                    {got ? item.name : "???"}
                  </div>
                  <div
                    className="text-[9px] font-black px-1 rounded"
                    style={{ background: got ? c.color : "#9CA3AF", color: "white" }}
                  >
                    {item.rarity}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 排出履歴 */}
      {!showCollection && history.length > 0 && (
        <div className="w-full max-w-2xl mt-4 bg-white/70 backdrop-blur rounded-2xl p-3 shadow-md">
          <div className="text-xs font-black text-gray-600 mb-2">📜 最近の排出</div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {history.map((h, i) => {
              const c = RARITY_CONFIG[h.rarity];
              return (
                <div
                  key={i}
                  className="flex-shrink-0 w-14 h-14 rounded-lg border-2 flex flex-col items-center justify-center"
                  style={{ borderColor: c.color, background: `${c.glow}22` }}
                  title={h.name}
                >
                  <div className="text-2xl">{h.emoji}</div>
                  <div className="text-[8px] font-black" style={{ color: c.color }}>{h.rarity}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 排出率表示 */}
      <div className="w-full max-w-2xl mt-4 bg-white/60 backdrop-blur rounded-xl p-3 shadow-sm text-xs">
        <div className="font-black text-gray-600 mb-1">✨ 排出率</div>
        <div className="flex flex-wrap gap-2">
          {Object.entries(RARITY_CONFIG).map(([k, v]) => (
            <div key={k} className="flex items-center gap-1">
              <span
                className="px-2 py-0.5 rounded font-black text-white text-[10px]"
                style={{ background: v.color }}
              >
                {v.label}
              </span>
              <span className="font-bold text-gray-700">{v.weight}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* リザルトモーダル */}
      {phase === "reveal" && result && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)" }}
          onClick={closeReveal}
        >
          <Confetti
            trigger={["SR", "SSR"].includes(result.rarity)}
            color={cfg.glow}
          />
          <div
            className={`relative max-w-sm w-full rounded-3xl p-6 text-center shadow-2xl pop-anim bg-gradient-to-br ${cfg.bgGrad} ${result.rarity === "SSR" ? "ssr-rainbow" : ""}`}
            style={{
              boxShadow: `0 0 60px ${cfg.glow}, 0 0 100px ${cfg.glow}66`,
              border: `6px solid ${cfg.glow}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="inline-block px-4 py-1 rounded-full text-3xl font-black mb-2 shine-text"
              style={{ background: "rgba(0,0,0,0.3)" }}
            >
              {result.rarity}
            </div>
            <Stars count={cfg.stars} color="#FFD700" />
            <div className="text-8xl my-4 drop-shadow-lg">{result.emoji}</div>
            <div className="text-3xl font-black text-white drop-shadow-lg mb-1">
              {result.name}
            </div>
            <div className="inline-block bg-black/30 text-white text-xs px-3 py-1 rounded-full font-bold mb-3">
              {result.category}
            </div>
            <p className="text-white text-sm font-bold leading-relaxed drop-shadow">
              {result.desc}
            </p>
            <button
              onClick={closeReveal}
              className="mt-5 px-6 py-2 bg-white text-pink-500 font-black rounded-full shadow-lg hover:scale-105 transition-transform"
            >
              OK!
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 text-xs text-gray-500 text-center font-bold">
        🌸 茨城県の魅力をたっぷり詰め込んだガチャアプリ 🍈<br/>
        いばらきの素敵を集めよう!
      </div>
    </div>
  );
}
