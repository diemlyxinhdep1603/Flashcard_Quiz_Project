import React, { useState } from 'react';

export default function FlashcardMode({ deck, progress, onUpdate, onBack }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [done, setDone] = useState(false);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  const cards = deck.cards || [];
  
  if (cards.length === 0) {
    return (
      <div className="app">
        <div className="content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
          <div className="empty-icon">📭</div>
          <div style={{color: "var(--text2)", marginBottom: 20}}>Bộ thẻ này chưa có thẻ nào!</div>
          <button className="btn btn-primary" onClick={onBack}>← Quay về</button>
        </div>
      </div>
    );
  }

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

  const playAudio = (e) => {
    e.stopPropagation(); 
    if (card.audioUrl) {
      new Audio(card.audioUrl).play();
    }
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

        <div className="progress-bar-bg" style={{ marginBottom: 24 }}>
          <div className="progress-bar-fill" style={{ width: `${((index + 1) / cards.length) * 100}%` }} />
        </div>

        <div className="flashcard-wrap" onClick={() => setFlipped((f) => !f)}>
          <div className={`flashcard-inner ${flipped ? "flipped" : ""}`}>
            <div className="flashcard-face">
              <div className="flashcard-word">{card.word}</div>
              {card.pronunciation && <div className="flashcard-pronunciation">/{card.pronunciation}/</div>}
              {card.audioUrl && (
                <button onClick={playAudio} className="btn btn-ghost btn-sm" style={{ marginTop: 10, borderRadius: 20 }}>
                  🔊 Nghe
                </button>
              )}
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