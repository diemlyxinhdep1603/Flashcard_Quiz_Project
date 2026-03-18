import React from 'react';

export default function DecksTab({ decks, label, onSelect }) {
  return (
    <>
      <div className="section-title">{label}</div>
      <div className="section-sub">Chọn bộ thẻ để bắt đầu</div>
      {decks.map((deck) => (
        <div key={deck.id} className="deck-card" style={{ "--deck-color": deck.color, cursor: "pointer" }} onClick={() => onSelect(deck)}>
          <div className="deck-title">{deck.name}</div>
          <div className="deck-meta"><span>📚 {deck.cards ? deck.cards.length : 0} thẻ</span></div>
        </div>
      ))}
    </>
  );
}