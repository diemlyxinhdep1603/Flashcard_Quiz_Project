import React from 'react';

export default function HomeTab({ decks, totalCards, learnedCards, accuracy, onSelectDeck, onQuizDeck, onManageDeck, onAddDeck }) {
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
                <span>📚 {deck.cards ? deck.cards.length : 0} thẻ</span>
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