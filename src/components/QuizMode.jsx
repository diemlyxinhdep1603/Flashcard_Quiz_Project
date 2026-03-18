import React, { useState } from 'react';

export default function QuizMode({ deck, allDecks, progress, onUpdate, onBack }) {
  const allCards = allDecks.flatMap((d) => d.cards || []);
  const deckCards = deck.cards || [];
  
  if (deckCards.length === 0) {
    return (
      <div className="app">
        <div className="content" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
          <div className="empty-icon">📭</div>
          <div style={{color: "var(--text2)", marginBottom: 20}}>Cần ít nhất 1 thẻ để làm Quiz!</div>
          <button className="btn btn-primary" onClick={onBack}>← Quay về</button>
        </div>
      </div>
    );
  }

  const [questions, setQuestions] = useState(() => generateQuiz(deckCards, allCards));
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
            <button className="btn btn-primary" onClick={() => { setQuestions(generateQuiz(deckCards, allCards)); setQi(0); setSelected(null); setScore(0); setDone(false); }}>🔄 Làm lại</button>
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