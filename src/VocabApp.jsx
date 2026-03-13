import { useState, useEffect, useCallback } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const INITIAL_DECKS = [
  {
    id: "deck-1",
    name: "🌸 Tiếng Nhật N5",
    color: "#FF6B6B",
    cards: [
      { id: "c1", word: "猫 (Neko)", meaning: "Con mèo", example: "猫が好きです。", pronunciation: "neko" },
      { id: "c2", word: "犬 (Inu)", meaning: "Con chó", example: "犬を飼っています。", pronunciation: "inu" },
      { id: "c3", word: "水 (Mizu)", meaning: "Nước", example: "水を飲みます。", pronunciation: "mizu" },
      { id: "c4", word: "空 (Sora)", meaning: "Bầu trời", example: "空が青い。", pronunciation: "sora" },
      { id: "c5", word: "花 (Hana)", meaning: "Bông hoa", example: "花が綺麗です。", pronunciation: "hana" },
    ],
  },
  {
    id: "deck-2",
    name: "🗼 Tiếng Anh IELTS",
    color: "#4ECDC4",
    cards: [
      { id: "c6", word: "Ambiguous", meaning: "Mơ hồ, không rõ ràng", example: "The instructions were ambiguous.", pronunciation: "æmˈbɪɡjuəs" },
      { id: "c7", word: "Benevolent", meaning: "Nhân từ, hay giúp đỡ", example: "She was a benevolent leader.", pronunciation: "bɪˈnevələnt" },
      { id: "c8", word: "Concise", meaning: "Súc tích, ngắn gọn", example: "Keep your answer concise.", pronunciation: "kənˈsaɪs" },
      { id: "c9", word: "Diligent", meaning: "Chăm chỉ, cần cù", example: "He is a diligent student.", pronunciation: "ˈdɪlɪdʒənt" },
    ],
  },
];

const INITIAL_PROGRESS = {};

// ─── SPACED REPETITION ────────────────────────────────────────────────────────
function getNextReview(correct, interval = 1) {
  if (correct) return Math.min(interval * 2, 30);
  return 1;
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const icons = {
    flashcard: "🃏", quiz: "📝", stats: "📊", home: "🏠",
    add: "➕", delete: "🗑️", edit: "✏️", play: "▶️",
    check: "✅", x: "❌", rotate: "🔄", speaker: "🔊",
    star: "⭐", fire: "🔥", trophy: "🏆", book: "📖",
    arrow_left: "←", arrow_right: "→", close: "✕",
  };
  return <span style={{ fontSize: size }}>{icons[name] || "•"}</span>;
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&family=Noto+Sans+JP:wght@400;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0D0D14;
    --surface: #16161F;
    --surface2: #1E1E2E;
    --border: #2A2A3E;
    --accent: #7C6FFF;
    --accent2: #FF6B9D;
    --accent3: #4ECDC4;
    --text: #E8E8F0;
    --text2: #888899;
    --success: #56CFB2;
    --danger: #FF5F7E;
    --radius: 16px;
    --shadow: 0 8px 32px rgba(0,0,0,0.4);
  }

  body { font-family: 'Sora', sans-serif; background: var(--bg); color: var(--text); }

  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    max-width: 480px;
    margin: 0 auto;
    background: var(--bg);
    position: relative;
  }

  /* ── HEADER ── */
  .header {
    padding: 20px 20px 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .header-logo { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; }
  .header-logo span { color: var(--accent); }
  .streak { display: flex; align-items: center; gap: 6px; background: var(--surface2);
    padding: 6px 14px; border-radius: 20px; font-size: 14px; font-weight: 700; }

  /* ── NAV ── */
  .bottom-nav {
    position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
    width: 100%; max-width: 480px;
    background: var(--surface);
    border-top: 1px solid var(--border);
    display: flex; justify-content: space-around; align-items: center;
    padding: 12px 0 20px;
    z-index: 100;
  }
  .nav-item {
    display: flex; flex-direction: column; align-items: center; gap: 4px;
    cursor: pointer; padding: 8px 20px; border-radius: 12px;
    transition: all 0.2s; border: none; background: transparent; color: var(--text2);
    font-family: 'Sora', sans-serif; font-size: 11px;
  }
  .nav-item.active { color: var(--accent); }
  .nav-item.active .nav-dot { background: var(--accent); }
  .nav-dot { width: 4px; height: 4px; border-radius: 2px; background: transparent; margin-top: 2px; }

  /* ── CONTENT ── */
  .content { flex: 1; overflow-y: auto; padding: 20px 20px 100px; }

  /* ── CARDS ── */
  .card {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px;
    margin-bottom: 16px; transition: all 0.2s;
  }
  .card:hover { border-color: var(--accent); transform: translateY(-1px); }

  /* ── DECK CARD ── */
  .deck-card {
    background: var(--surface2);
    border: 1px solid var(--border);
    border-radius: var(--radius); padding: 20px;
    margin-bottom: 14px; cursor: pointer;
    transition: all 0.25s;
    position: relative; overflow: hidden;
  }
  .deck-card::before {
    content: ''; position: absolute; top: 0; left: 0;
    width: 4px; height: 100%;
    background: var(--deck-color, var(--accent));
  }
  .deck-card:hover { transform: translateX(4px); border-color: var(--deck-color, var(--accent)); }
  .deck-title { font-size: 17px; font-weight: 700; margin-bottom: 6px; }
  .deck-meta { font-size: 13px; color: var(--text2); display: flex; gap: 12px; }

  /* ── FLASHCARD ── */
  .flashcard-wrap {
    perspective: 1200px; width: 100%; height: 260px; cursor: pointer;
  }
  .flashcard-inner {
    width: 100%; height: 100%;
    position: relative; transform-style: preserve-3d;
    transition: transform 0.5s cubic-bezier(0.4,0,0.2,1);
    border-radius: 20px;
  }
  .flashcard-inner.flipped { transform: rotateY(180deg); }
  .flashcard-face {
    position: absolute; width: 100%; height: 100%;
    backface-visibility: hidden; border-radius: 20px;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    padding: 30px; text-align: center;
    background: linear-gradient(135deg, var(--surface2) 0%, var(--surface) 100%);
    border: 1px solid var(--border);
  }
  .flashcard-back { transform: rotateY(180deg); background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%); }
  .flashcard-word { font-size: 32px; font-weight: 800; margin-bottom: 8px; }
  .flashcard-pronunciation { font-size: 14px; color: var(--accent3); font-style: italic; margin-bottom: 12px; }
  .flashcard-meaning { font-size: 20px; font-weight: 700; color: var(--accent); margin-bottom: 10px; }
  .flashcard-example { font-size: 14px; color: var(--text2); line-height: 1.5; }
  .flashcard-hint { font-size: 12px; color: var(--text2); margin-top: 16px; }

  /* ── BUTTONS ── */
  .btn {
    display: inline-flex; align-items: center; gap: 8px; justify-content: center;
    padding: 12px 24px; border-radius: 12px; font-family: 'Sora', sans-serif;
    font-size: 14px; font-weight: 700; cursor: pointer; border: none;
    transition: all 0.2s; text-decoration: none;
  }
  .btn-primary { background: var(--accent); color: white; }
  .btn-primary:hover { background: #9585FF; transform: translateY(-1px); box-shadow: 0 4px 20px rgba(124,111,255,0.4); }
  .btn-success { background: var(--success); color: white; }
  .btn-danger { background: var(--danger); color: white; }
  .btn-ghost { background: var(--surface2); color: var(--text); border: 1px solid var(--border); }
  .btn-ghost:hover { border-color: var(--accent); color: var(--accent); }
  .btn-sm { padding: 8px 16px; font-size: 13px; }
  .btn-full { width: 100%; }
  .btn-row { display: flex; gap: 12px; margin-top: 20px; }

  /* ── QUIZ ── */
  .quiz-option {
    width: 100%; padding: 16px 20px; border-radius: 12px; margin-bottom: 10px;
    text-align: left; font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600;
    cursor: pointer; border: 2px solid var(--border); background: var(--surface2);
    color: var(--text); transition: all 0.2s;
  }
  .quiz-option:hover:not(:disabled) { border-color: var(--accent); background: rgba(124,111,255,0.1); }
  .quiz-option.correct { border-color: var(--success); background: rgba(86,207,178,0.15); color: var(--success); }
  .quiz-option.wrong { border-color: var(--danger); background: rgba(255,95,126,0.15); color: var(--danger); }
  .quiz-option:disabled { cursor: default; }

  /* ── PROGRESS ── */
  .progress-bar-bg {
    height: 8px; background: var(--surface2); border-radius: 4px; overflow: hidden;
  }
  .progress-bar-fill {
    height: 100%; border-radius: 4px;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    transition: width 0.5s ease;
  }

  /* ── STATS GRID ── */
  .stats-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px; }
  .stat-box {
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius); padding: 18px; text-align: center;
  }
  .stat-number { font-size: 32px; font-weight: 800; color: var(--accent); }
  .stat-label { font-size: 12px; color: var(--text2); margin-top: 4px; }

  /* ── FORM ── */
  .input {
    width: 100%; padding: 12px 16px; border-radius: 10px;
    background: var(--surface2); border: 1px solid var(--border);
    color: var(--text); font-family: 'Sora', sans-serif; font-size: 14px;
    outline: none; transition: border-color 0.2s; margin-bottom: 12px;
  }
  .input:focus { border-color: var(--accent); }
  .input::placeholder { color: var(--text2); }
  label { font-size: 13px; color: var(--text2); display: block; margin-bottom: 6px; }

  /* ── MODAL ── */
  .modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: flex-end; justify-content: center;
    z-index: 200; backdrop-filter: blur(4px);
  }
  .modal {
    background: var(--surface); border-radius: 24px 24px 0 0;
    padding: 28px 24px 40px; width: 100%; max-width: 480px;
    border-top: 1px solid var(--border); animation: slideUp 0.3s ease;
  }
  @keyframes slideUp { from { transform: translateY(60px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .modal-title { font-size: 20px; font-weight: 800; margin-bottom: 20px; }

  /* ── SECTION TITLE ── */
  .section-title { font-size: 20px; font-weight: 800; margin-bottom: 6px; }
  .section-sub { font-size: 14px; color: var(--text2); margin-bottom: 20px; }

  /* ── BADGE ── */
  .badge {
    display: inline-block; padding: 3px 10px; border-radius: 20px;
    font-size: 11px; font-weight: 700;
    background: rgba(124,111,255,0.2); color: var(--accent);
  }

  /* ── EMPTY STATE ── */
  .empty { text-align: center; padding: 60px 20px; color: var(--text2); }
  .empty-icon { font-size: 48px; margin-bottom: 12px; }

  /* ── RESULT ── */
  .result-circle {
    width: 120px; height: 120px; border-radius: 50%; margin: 0 auto 20px;
    display: flex; align-items: center; justify-content: center; flex-direction: column;
    border: 4px solid var(--accent); background: rgba(124,111,255,0.1);
  }
  .result-score { font-size: 36px; font-weight: 800; color: var(--accent); }
  .result-total { font-size: 14px; color: var(--text2); }

  /* ── CHIP ROW ── */
  .chip-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
  .chip {
    padding: 6px 14px; border-radius: 20px; font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all 0.2s;
    border: 1px solid var(--border); background: var(--surface2); color: var(--text2);
  }
  .chip.active { background: var(--accent); color: white; border-color: var(--accent); }

  /* ── CARD LIST ITEM ── */
  .card-item {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px; border-radius: 12px;
    background: var(--surface2); border: 1px solid var(--border);
    margin-bottom: 10px;
  }
  .card-item-icon {
    width: 40px; height: 40px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    background: rgba(124,111,255,0.15); font-size: 18px; flex-shrink: 0;
  }
  .card-item-info { flex: 1; }
  .card-item-word { font-size: 15px; font-weight: 700; }
  .card-item-meaning { font-size: 13px; color: var(--text2); margin-top: 2px; }
  .card-item-actions { display: flex; gap: 8px; }
  .icon-btn {
    width: 32px; height: 32px; border-radius: 8px; border: none;
    background: var(--surface); color: var(--text2); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s; font-size: 14px;
  }
  .icon-btn:hover { background: var(--accent); color: white; }

  .divider { height: 1px; background: var(--border); margin: 20px 0; }
  .text-center { text-align: center; }
  .mt-8 { margin-top: 8px; }
  .mt-16 { margin-top: 16px; }
  .row { display: flex; align-items: center; justify-content: space-between; }
`;

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function VocabApp() {
  const [tab, setTab] = useState("home");
  const [decks, setDecks] = useState(INITIAL_DECKS);
  const [progress, setProgress] = useState(INITIAL_PROGRESS);
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [mode, setMode] = useState(null); // "flashcard" | "quiz" | "manage"
  const [streak, setStreak] = useState(7);
  const [showAddDeck, setShowAddDeck] = useState(false);
  const [showAddCard, setShowAddCard] = useState(false);
  const [editCard, setEditCard] = useState(null);

  // ── Computed stats ──
  const totalCards = decks.reduce((s, d) => s + d.cards.length, 0);
  const learnedCards = Object.values(progress).filter((p) => p?.level >= 3).length;
  const accuracy = Object.values(progress).length
    ? Math.round((Object.values(progress).filter((p) => p?.lastCorrect).length / Object.values(progress).length) * 100)
    : 0;

  const updateProgress = (cardId, correct) => {
    setProgress((prev) => {
      const cur = prev[cardId] || { level: 0, reviews: 0, correct: 0 };
      return {
        ...prev,
        [cardId]: {
          level: Math.max(0, Math.min(5, correct ? cur.level + 1 : cur.level - 1)),
          reviews: cur.reviews + 1,
          correct: cur.correct + (correct ? 1 : 0),
          lastCorrect: correct,
          nextReview: Date.now() + getNextReview(correct, cur.level) * 86400000,
        },
      };
    });
  };

  if (mode === "flashcard" && selectedDeck) {
    return (
      <>
        <style>{css}</style>
        <FlashcardMode
          deck={selectedDeck}
          progress={progress}
          onUpdate={updateProgress}
          onBack={() => setMode(null)}
        />
      </>
    );
  }

  if (mode === "quiz" && selectedDeck) {
    return (
      <>
        <style>{css}</style>
        <QuizMode
          deck={selectedDeck}
          allDecks={decks}
          progress={progress}
          onUpdate={updateProgress}
          onBack={() => setMode(null)}
        />
      </>
    );
  }

  if (mode === "manage" && selectedDeck) {
    return (
      <>
        <style>{css}</style>
        <ManageDeck
          deck={selectedDeck}
          progress={progress}
          onBack={() => { setMode(null); setSelectedDeck(null); }}
          onUpdateDeck={(updated) => {
            setDecks((ds) => ds.map((d) => (d.id === updated.id ? updated : d)));
            setSelectedDeck(updated);
          }}
        />
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* HEADER */}
        <div className="header">
          <div className="header-logo">Vocab<span>Pro</span></div>
          <div className="streak">🔥 {streak} ngày</div>
        </div>

        {/* CONTENT */}
        <div className="content">
          {tab === "home" && (
            <HomeTab
              decks={decks}
              totalCards={totalCards}
              learnedCards={learnedCards}
              accuracy={accuracy}
              onSelectDeck={(deck) => { setSelectedDeck(deck); setMode("flashcard"); }}
              onQuizDeck={(deck) => { setSelectedDeck(deck); setMode("quiz"); }}
              onManageDeck={(deck) => { setSelectedDeck(deck); setMode("manage"); }}
              onAddDeck={() => setShowAddDeck(true)}
            />
          )}
          {tab === "flashcard" && (
            <DecksTab
              decks={decks}
              label="Luyện Flashcard"
              action="flashcard"
              onSelect={(deck) => { setSelectedDeck(deck); setMode("flashcard"); }}
            />
          )}
          {tab === "quiz" && (
            <DecksTab
              decks={decks}
              label="Làm Quiz"
              action="quiz"
              onSelect={(deck) => { setSelectedDeck(deck); setMode("quiz"); }}
            />
          )}
          {tab === "stats" && (
            <StatsTab
              decks={decks}
              progress={progress}
              totalCards={totalCards}
              learnedCards={learnedCards}
              accuracy={accuracy}
              streak={streak}
            />
          )}
        </div>

        {/* BOTTOM NAV */}
        <nav className="bottom-nav">
          {[
            { id: "home", icon: "🏠", label: "Trang chủ" },
            { id: "flashcard", icon: "🃏", label: "Flashcard" },
            { id: "quiz", icon: "📝", label: "Quiz" },
            { id: "stats", icon: "📊", label: "Tiến độ" },
          ].map((n) => (
            <button key={n.id} className={`nav-item ${tab === n.id ? "active" : ""}`} onClick={() => setTab(n.id)}>
              <span style={{ fontSize: 22 }}>{n.icon}</span>
              {n.label}
              <div className="nav-dot" />
            </button>
          ))}
        </nav>

        {/* ADD DECK MODAL */}
        {showAddDeck && (
          <AddDeckModal
            onClose={() => setShowAddDeck(false)}
            onAdd={(deck) => { setDecks((ds) => [...ds, deck]); setShowAddDeck(false); }}
          />
        )}
      </div>
    </>
  );
}

// ─── HOME TAB ─────────────────────────────────────────────────────────────────
function HomeTab({ decks, totalCards, learnedCards, accuracy, onSelectDeck, onQuizDeck, onManageDeck, onAddDeck }) {
  return (
    <>
      <div style={{ marginBottom: 24 }}>
        <div className="section-title">Xin chào! 👋</div>
        <div className="section-sub">Hôm nay bạn muốn học gì?</div>
      </div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-number">{totalCards}</div>
          <div className="stat-label">Tổng từ vựng</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "var(--success)" }}>{learnedCards}</div>
          <div className="stat-label">Đã thuộc</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "var(--accent2)" }}>{accuracy}%</div>
          <div className="stat-label">Tỉ lệ đúng</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "var(--accent3)" }}>{decks.length}</div>
          <div className="stat-label">Bộ thẻ</div>
        </div>
      </div>

      <div className="row" style={{ marginBottom: 14 }}>
        <div style={{ fontWeight: 700, fontSize: 16 }}>Bộ thẻ của bạn</div>
        <button className="btn btn-primary btn-sm" onClick={onAddDeck}>➕ Thêm bộ</button>
      </div>

      {decks.map((deck) => (
        <div key={deck.id} className="deck-card" style={{ "--deck-color": deck.color }}>
          <div className="row">
            <div>
              <div className="deck-title">{deck.name}</div>
              <div className="deck-meta">
                <span>📚 {deck.cards.length} thẻ</span>
              </div>
            </div>
          </div>
          <div className="btn-row" style={{ marginTop: 14 }}>
            <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => onSelectDeck(deck)}>🃏 Flashcard</button>
            <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onQuizDeck(deck)}>📝 Quiz</button>
            <button className="btn btn-ghost btn-sm" onClick={() => onManageDeck(deck)}>⚙️</button>
          </div>
        </div>
      ))}
    </>
  );
}

// ─── DECKS TAB ────────────────────────────────────────────────────────────────
function DecksTab({ decks, label, onSelect }) {
  return (
    <>
      <div className="section-title">{label}</div>
      <div className="section-sub">Chọn bộ thẻ để bắt đầu</div>
      {decks.map((deck) => (
        <div key={deck.id} className="deck-card" style={{ "--deck-color": deck.color, cursor: "pointer" }} onClick={() => onSelect(deck)}>
          <div className="deck-title">{deck.name}</div>
          <div className="deck-meta"><span>📚 {deck.cards.length} thẻ</span></div>
        </div>
      ))}
    </>
  );
}

// ─── FLASHCARD MODE ───────────────────────────────────────────────────────────
function FlashcardMode({ deck, progress, onUpdate, onBack }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [done, setDone] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  const cards = deck.cards;
  const card = cards[index];
  const prog = progress[card?.id] || {};

  const handleAnswer = (correct) => {
    if (answered) return;
    setAnswered(true);
    onUpdate(card.id, correct);
    if (correct) setSessionCorrect((s) => s + 1);
  };

  const next = () => {
    if (index >= cards.length - 1) { setDone(true); return; }
    setIndex((i) => i + 1);
    setFlipped(false);
    setAnswered(false);
  };

  if (done) {
    return (
      <div className="app">
        <div className="content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>🎉</div>
          <div className="section-title text-center">Hoàn thành!</div>
          <div className="section-sub text-center">Bạn đã ôn hết {cards.length} thẻ</div>
          <div className="result-circle">
            <div className="result-score">{sessionCorrect}</div>
            <div className="result-total">/ {cards.length} đúng</div>
          </div>
          <div className="btn-row">
            <button className="btn btn-ghost" onClick={onBack}>← Về</button>
            <button className="btn btn-primary" onClick={() => { setIndex(0); setFlipped(false); setAnswered(false); setDone(false); setSessionCorrect(0); }}>🔄 Học lại</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="content">
        <div className="row" style={{ marginBottom: 20 }}>
          <button className="btn btn-ghost btn-sm" onClick={onBack}>← Về</button>
          <span style={{ fontSize: 14, color: "var(--text2)" }}>{index + 1} / {cards.length}</span>
          <div className="badge">Lv.{prog.level || 0}</div>
        </div>

        {/* Progress */}
        <div className="progress-bar-bg" style={{ marginBottom: 24 }}>
          <div className="progress-bar-fill" style={{ width: `${((index + 1) / cards.length) * 100}%` }} />
        </div>

        {/* Flashcard */}
        <div className="flashcard-wrap" onClick={() => setFlipped((f) => !f)}>
          <div className={`flashcard-inner ${flipped ? "flipped" : ""}`}>
            <div className="flashcard-face">
              <div className="flashcard-word">{card.word}</div>
              {card.pronunciation && <div className="flashcard-pronunciation">/{card.pronunciation}/</div>}
              <div className="flashcard-hint">Nhấn để lật thẻ 🔄</div>
            </div>
            <div className="flashcard-face flashcard-back">
              <div className="flashcard-meaning">{card.meaning}</div>
              {card.example && <div className="flashcard-example">"{card.example}"</div>}
            </div>
          </div>
        </div>

        {flipped && !answered && (
          <div className="btn-row" style={{ marginTop: 24 }}>
            <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleAnswer(false)}>❌ Chưa nhớ</button>
            <button className="btn btn-success" style={{ flex: 1 }} onClick={() => handleAnswer(true)}>✅ Đã nhớ</button>
          </div>
        )}

        {answered && (
          <div style={{ marginTop: 24, textAlign: "center" }}>
            <button className="btn btn-primary btn-full" onClick={next}>
              {index >= cards.length - 1 ? "Xem kết quả 🎉" : "Thẻ tiếp theo →"}
            </button>
          </div>
        )}

        {!flipped && (
          <p style={{ textAlign: "center", marginTop: 16, color: "var(--text2)", fontSize: 13 }}>
            Nhấn vào thẻ để xem nghĩa
          </p>
        )}
      </div>
    </div>
  );
}

// ─── QUIZ MODE ────────────────────────────────────────────────────────────────
function QuizMode({ deck, allDecks, progress, onUpdate, onBack }) {
  const allCards = allDecks.flatMap((d) => d.cards);
  const [questions, setQuestions] = useState(() => generateQuiz(deck.cards, allCards));
  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[qi];

  function generateQuiz(deckCards, allCards) {
    return deckCards.map((card) => {
      const distractors = allCards.filter((c) => c.id !== card.id).sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [...distractors, card].sort(() => Math.random() - 0.5);
      return { card, options, correct: card.id };
    });
  }

  const handleSelect = (opt) => {
    if (selected) return;
    setSelected(opt.id);
    const correct = opt.id === q.correct;
    onUpdate(q.card.id, correct);
    if (correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (qi >= questions.length - 1) { setDone(true); return; }
    setQi((i) => i + 1);
    setSelected(null);
  };

  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <div className="app">
        <div className="content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>{pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "💪"}</div>
          <div className="section-title text-center">Kết quả Quiz</div>
          <div className="result-circle" style={{ marginTop: 20 }}>
            <div className="result-score">{pct}%</div>
            <div className="result-total">{score}/{questions.length} đúng</div>
          </div>
          <div style={{ marginTop: 20, textAlign: "center", fontSize: 15, color: "var(--text2)" }}>
            {pct === 100 ? "Xuất sắc! Bạn thuộc hết rồi! 🎉" : pct >= 80 ? "Rất tốt! Tiếp tục nhé!" : "Hãy ôn lại nhé!"}
          </div>
          <div className="btn-row">
            <button className="btn btn-ghost" onClick={onBack}>← Về</button>
            <button className="btn btn-primary" onClick={() => { setQuestions(generateQuiz(deck.cards, allCards)); setQi(0); setSelected(null); setScore(0); setDone(false); }}>🔄 Làm lại</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="content">
        <div className="row" style={{ marginBottom: 20 }}>
          <button className="btn btn-ghost btn-sm" onClick={onBack}>← Về</button>
          <span style={{ fontSize: 14, color: "var(--text2)" }}>{qi + 1} / {questions.length}</span>
          <div className="badge">🏆 {score}</div>
        </div>

        <div className="progress-bar-bg" style={{ marginBottom: 24 }}>
          <div className="progress-bar-fill" style={{ width: `${((qi + 1) / questions.length) * 100}%` }} />
        </div>

        <div className="card" style={{ marginBottom: 24, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: "var(--text2)", marginBottom: 8 }}>Nghĩa của từ là gì?</div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>{q.card.word}</div>
          {q.card.pronunciation && <div style={{ fontSize: 13, color: "var(--accent3)", marginTop: 6 }}>/{q.card.pronunciation}/</div>}
        </div>

        {q.options.map((opt) => {
          let cls = "quiz-option";
          if (selected) {
            if (opt.id === q.correct) cls += " correct";
            else if (opt.id === selected) cls += " wrong";
          }
          return (
            <button key={opt.id} className={cls} onClick={() => handleSelect(opt)} disabled={!!selected}>
              {opt.meaning}
            </button>
          );
        })}

        {selected && (
          <button className="btn btn-primary btn-full" style={{ marginTop: 12 }} onClick={next}>
            {qi >= questions.length - 1 ? "Xem kết quả 🎉" : "Câu tiếp →"}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── MANAGE DECK ──────────────────────────────────────────────────────────────
function ManageDeck({ deck, progress, onBack, onUpdateDeck }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editCard, setEditCard] = useState(null);
  const [form, setForm] = useState({ word: "", meaning: "", example: "", pronunciation: "" });

  const openAdd = () => { setForm({ word: "", meaning: "", example: "", pronunciation: "" }); setEditCard(null); setShowAdd(true); };
  const openEdit = (card) => { setForm({ ...card }); setEditCard(card); setShowAdd(true); };

  const saveCard = () => {
    if (!form.word || !form.meaning) return;
    let updated;
    if (editCard) {
      updated = { ...deck, cards: deck.cards.map((c) => (c.id === editCard.id ? { ...form, id: c.id } : c)) };
    } else {
      updated = { ...deck, cards: [...deck.cards, { ...form, id: `c-${Date.now()}` }] };
    }
    onUpdateDeck(updated);
    setShowAdd(false);
  };

  const deleteCard = (cardId) => {
    onUpdateDeck({ ...deck, cards: deck.cards.filter((c) => c.id !== cardId) });
  };

  return (
    <div className="app">
      <div className="content">
        <div className="row" style={{ marginBottom: 20 }}>
          <button className="btn btn-ghost btn-sm" onClick={onBack}>← Về</button>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>➕ Thêm thẻ</button>
        </div>

        <div className="section-title">{deck.name}</div>
        <div className="section-sub">{deck.cards.length} thẻ từ vựng</div>

        {deck.cards.map((card) => {
          const prog = progress[card.id] || {};
          return (
            <div key={card.id} className="card-item">
              <div className="card-item-icon">
                {prog.level >= 3 ? "⭐" : "📖"}
              </div>
              <div className="card-item-info">
                <div className="card-item-word">{card.word}</div>
                <div className="card-item-meaning">{card.meaning}</div>
              </div>
              <div className="card-item-actions">
                <button className="icon-btn" onClick={() => openEdit(card)}>✏️</button>
                <button className="icon-btn" onClick={() => deleteCard(card.id)} style={{ color: "var(--danger)" }}>🗑️</button>
              </div>
            </div>
          );
        })}

        {deck.cards.length === 0 && (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <div>Chưa có thẻ nào. Thêm thẻ mới nhé!</div>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <div className="modal-title">{editCard ? "Sửa thẻ" : "Thêm thẻ mới"}</div>
              <button className="icon-btn" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <label>Từ vựng *</label>
            <input className="input" placeholder="VD: 猫 (Neko)" value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} />
            <label>Nghĩa *</label>
            <input className="input" placeholder="VD: Con mèo" value={form.meaning} onChange={(e) => setForm({ ...form, meaning: e.target.value })} />
            <label>Phiên âm</label>
            <input className="input" placeholder="VD: neko" value={form.pronunciation} onChange={(e) => setForm({ ...form, pronunciation: e.target.value })} />
            <label>Ví dụ</label>
            <input className="input" placeholder="VD: 猫が好きです。" value={form.example} onChange={(e) => setForm({ ...form, example: e.target.value })} />
            <button className="btn btn-primary btn-full" onClick={saveCard}>
              {editCard ? "Lưu thay đổi ✅" : "Thêm thẻ ➕"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── STATS TAB ────────────────────────────────────────────────────────────────
function StatsTab({ decks, progress, totalCards, learnedCards, accuracy, streak }) {
  const totalReviews = Object.values(progress).reduce((s, p) => s + (p.reviews || 0), 0);

  return (
    <>
      <div className="section-title">📊 Thống kê học tập</div>
      <div className="section-sub">Theo dõi tiến độ của bạn</div>

      <div className="stats-grid">
        <div className="stat-box">
          <div className="stat-number">🔥 {streak}</div>
          <div className="stat-label">Ngày liên tiếp</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">{totalReviews}</div>
          <div className="stat-label">Lần ôn tập</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "var(--success)" }}>{learnedCards}</div>
          <div className="stat-label">Đã thuộc ({totalCards} tổng)</div>
        </div>
        <div className="stat-box">
          <div className="stat-number" style={{ color: "var(--accent2)" }}>{accuracy}%</div>
          <div className="stat-label">Tỉ lệ đúng</div>
        </div>
      </div>

      <div className="divider" />

      <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 14 }}>Tiến độ theo bộ thẻ</div>
      {decks.map((deck) => {
        const deckLearned = deck.cards.filter((c) => (progress[c.id]?.level || 0) >= 3).length;
        const pct = deck.cards.length > 0 ? Math.round((deckLearned / deck.cards.length) * 100) : 0;
        return (
          <div key={deck.id} className="card" style={{ marginBottom: 14 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <span style={{ fontWeight: 700 }}>{deck.name}</span>
              <span style={{ fontSize: 13, color: "var(--text2)" }}>{deckLearned}/{deck.cards.length} thẻ</span>
            </div>
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: `${pct}%`, background: deck.color }} />
            </div>
            <div style={{ fontSize: 12, color: "var(--text2)", marginTop: 6 }}>{pct}% hoàn thành</div>
          </div>
        );
      })}
    </>
  );
}

// ─── ADD DECK MODAL ───────────────────────────────────────────────────────────
function AddDeckModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const colors = ["#FF6B6B", "#4ECDC4", "#7C6FFF", "#FF6B9D", "#FFD93D", "#6BCB77"];
  const [color, setColor] = useState(colors[0]);

  const submit = () => {
    if (!name.trim()) return;
    onAdd({ id: `deck-${Date.now()}`, name, color, cards: [] });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <div className="modal-title">Tạo bộ thẻ mới</div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <label>Tên bộ thẻ</label>
        <input className="input" placeholder="VD: 🇯🇵 Tiếng Nhật N4" value={name} onChange={(e) => setName(e.target.value)} />
        <label>Màu sắc</label>
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          {colors.map((c) => (
            <div key={c} onClick={() => setColor(c)} style={{
              width: 32, height: 32, borderRadius: 8, background: c, cursor: "pointer",
              border: color === c ? "3px solid white" : "3px solid transparent",
              transition: "border 0.2s",
            }} />
          ))}
        </div>
        <button className="btn btn-primary btn-full" onClick={submit}>Tạo bộ thẻ ✅</button>
      </div>
    </div>
  );
}
