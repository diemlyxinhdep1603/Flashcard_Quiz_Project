import React from 'react';

export default function StatsTab({ decks, progress, totalCards, learnedCards, accuracy, streak }) {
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
        const cards = deck.cards || [];
        const deckLearned = cards.filter((c) => (progress[c.id]?.level || 0) >= 3).length;
        const pct = cards.length > 0 ? Math.round((deckLearned / cards.length) * 100) : 0;
        return (
          <div key={deck.id} className="card" style={{ marginBottom: 14 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <span style={{ fontWeight: 700 }}>{deck.name}</span>
              <span style={{ fontSize: 13, color: "var(--text2)" }}>{deckLearned}/{cards.length} thẻ</span>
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