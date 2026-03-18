import React, { useState } from 'react';

export default function AddDeckModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const colors = ["#FF6B6B", "#4ECDC4", "#7C6FFF", "#FF6B9D", "#FFD93D", "#6BCB77"];
  const [color, setColor] = useState(colors[0]);

  const submit = () => {
    if (!name.trim()) return;
    onAdd({ name, color });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <div className="modal-title">Tạo bộ thẻ mới</div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <label>Tên bộ thẻ</label>
        <input className="input" placeholder="VD: 🎱 Thuật ngữ Bida / ⚽ Chiến thuật Bóng đá" value={name} onChange={(e) => setName(e.target.value)} />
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