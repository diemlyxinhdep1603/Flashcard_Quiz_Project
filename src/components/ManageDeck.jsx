import React, { useState } from 'react';

export default function ManageDeck({ deck, progress, onBack, onUpdateDeck, onDeleteDeck }) {
  const [showAdd, setShowAdd] = useState(false);
  const [editCard, setEditCard] = useState(null);
  const [form, setForm] = useState({ word: "", meaning: "", example: "", pronunciation: "", audioUrl: "" });
  const [isFetching, setIsFetching] = useState(false); 
  
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000); 
  };

  const cards = deck.cards || [];

  const openAdd = () => { 
    setForm({ word: "", meaning: "", example: "", pronunciation: "", audioUrl: "" }); 
    setEditCard(null); 
    setToast(null); 
    setShowAdd(true); 
  };
  
  const openEdit = (card) => { 
    setForm({ ...card }); 
    setEditCard(card); 
    setToast(null);
    setShowAdd(true); 
  };

  const autoFetchAudio = async () => {
    if (!form.word) {
      showToast("⚠️ Vui lòng nhập Từ vựng trước khi lấy âm thanh!", "error");
      return;
    }
    setIsFetching(true);
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${form.word}`);
      if (!res.ok) throw new Error("Không tìm thấy từ trên API");
      
      const data = await res.json();
      const audioObj = data[0]?.phonetics?.find(p => p.audio && p.audio.length > 0);
      
      if (!audioObj || !audioObj.audio) {
        showToast("⚠️ Từ này không có sẵn âm thanh.", "error");
        setIsFetching(false);
        return;
      }

      setForm({ ...form, audioUrl: audioObj.audio, pronunciation: audioObj.text || form.pronunciation });
      showToast("🎉 Lấy âm thanh và phiên âm thành công!", "success");

    } catch (error) {
      console.error("Lỗi Auto Audio:", error);
      showToast("❌ Không tìm thấy âm thanh cho từ này.", "error");
    }
    setIsFetching(false);
  };

  const saveCard = async () => {
    if (!form.word || !form.meaning) {
      showToast("⚠️ Vui lòng nhập đủ Từ vựng và Nghĩa!", "error");
      return;
    }
    
    let updated;
    if (editCard) {
      updated = { ...deck, cards: cards.map((c) => (c.id === editCard.id ? { ...form, id: c.id } : c)) };
    } else {
      updated = { ...deck, cards: [...cards, { ...form, id: `c-${Date.now()}` }] };
    }
    
    await onUpdateDeck(updated);
    setShowAdd(false);
  };

  const deleteCard = (cardId) => {
    onUpdateDeck({ ...deck, cards: cards.filter((c) => c.id !== cardId) });
  };

  const playAudio = (url) => {
    if (url) new Audio(url).play();
  };

  return (
    <div className="app">
      <div className="content">
        <div className="row" style={{ marginBottom: 20 }}>
          <button className="btn btn-ghost btn-sm" onClick={onBack}>← Về</button>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>➕ Thêm thẻ</button>
            <button className="btn btn-danger btn-sm" onClick={() => onDeleteDeck(deck.id)}>🗑️ Xóa bộ</button>
          </div>
        </div>

        <div className="section-title">{deck.name}</div>
        <div className="section-sub">{cards.length} thẻ</div>

        {cards.map((card) => {
          const prog = progress[card.id] || {};
          return (
            <div key={card.id} className="card-item">
              <div className="card-item-icon">
                {prog.level >= 3 ? "⭐" : "📖"}
              </div>
              <div className="card-item-info">
                <div className="card-item-word">
                  {card.word} 
                  {card.audioUrl && <span style={{marginLeft: 6, cursor: 'pointer'}} onClick={() => playAudio(card.audioUrl)}>🔊</span>}
                </div>
                <div className="card-item-meaning">{card.meaning}</div>
              </div>
              <div className="card-item-actions">
                <button className="icon-btn" onClick={() => openEdit(card)}>✏️</button>
                <button className="icon-btn" onClick={() => deleteCard(card.id)} style={{ color: "var(--danger)" }}>🗑️</button>
              </div>
            </div>
          );
        })}

        {cards.length === 0 && (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <div>Chưa có thẻ nào. Thêm thẻ mới nhé!</div>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal-overlay" onClick={() => !isFetching && setShowAdd(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <div className="modal-title">{editCard ? "Sửa thẻ" : "Thêm thẻ mới"}</div>
              {!isFetching && <button className="icon-btn" onClick={() => setShowAdd(false)}>✕</button>}
            </div>

            {toast && (
              <div style={{
                padding: "10px", marginBottom: "16px", borderRadius: "8px", textAlign: "center", fontSize: "13px", fontWeight: "bold",
                backgroundColor: toast.type === "success" ? "rgba(86,207,178,0.15)" : "rgba(255,95,126,0.15)",
                color: toast.type === "success" ? "var(--success)" : "var(--danger)",
              }}>
                {toast.msg}
              </div>
            )}
            
            <label>Từ vựng *</label>
            <input className="input" placeholder="VD: Penalty / Cue" value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} disabled={isFetching} />
            
            <label>Nghĩa *</label>
            <input className="input" placeholder="VD: Phạt đền / Cây cơ" value={form.meaning} onChange={(e) => setForm({ ...form, meaning: e.target.value })} disabled={isFetching} />
            
            <label>Phiên âm</label>
            <input className="input" placeholder="VD: /ˈpen.əl.ti/" value={form.pronunciation} onChange={(e) => setForm({ ...form, pronunciation: e.target.value })} disabled={isFetching} />
            
            <label>Ví dụ</label>
            <input className="input" placeholder="VD: He scored a penalty." value={form.example} onChange={(e) => setForm({ ...form, example: e.target.value })} disabled={isFetching} />
            
            <label>Âm thanh phát âm</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button 
                className="btn btn-primary btn-full" 
                style={{ padding: '10px' }}
                onClick={autoFetchAudio}
                disabled={isFetching || !form.word}
              >
                {isFetching ? "⏳ Đang tìm âm thanh..." : "⚡ Tự động lấy Audio & Phiên âm"}
              </button>
            </div>
            {form.audioUrl && <div style={{ fontSize: 12, color: "var(--success)", marginBottom: 10, wordBreak: "break-all" }}>✅ Đã ghim link: {form.audioUrl}</div>}

            <button className="btn btn-success btn-full" onClick={saveCard} disabled={isFetching}>
              {editCard ? "Lưu thay đổi ✅" : "Thêm thẻ ➕"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}