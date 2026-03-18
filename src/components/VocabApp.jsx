import React, { useState, useEffect } from "react";
import { db } from '../config/firebase';
import { collection, getDocs, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import '../styles/VocabApp.css'; 

// Import các màn hình con
import HomeTab from './HomeTab';
import FlashcardMode from './FlashcardMode';
import QuizMode from './QuizMode';
import ManageDeck from './ManageDeck';
import StatsTab from './StatsTab';
import AddDeckModal from './AddDeckModal';

// ─── THUẬT TOÁN SRS (SPACED REPETITION SYSTEM) ────────────────────────────────
function getNextReview(correct, currentLevel = 0) {
  if (!correct) return 1; 

  const intervals = [1, 3, 7, 14, 30, 90]; 
  const nextLevel = Math.min(currentLevel + 1, intervals.length - 1);
  return intervals[nextLevel];
}

// ─── DECKS TAB COMPONENT ──────────────────────────────────────────────────────
function DecksTab({ decks, label, onSelect }) {
  return (
    <>
      <div className="section-title">{label}</div>
      <div className="section-sub">Chọn bộ thẻ để bắt đầu ôn tập</div>
      {decks.map((deck) => (
        <div key={deck.id} className="deck-card" style={{ "--deck-color": deck.color, cursor: "pointer" }} onClick={() => onSelect(deck)}>
          <div className="deck-title">{deck.name}</div>
          <div className="deck-meta"><span>📚 {deck.cards?.length || 0} thẻ</span></div>
        </div>
      ))}
    </>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function VocabApp() {
  const [tab, setTab] = useState("home");
  const [decks, setDecks] = useState([]); 
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Khởi tạo progress từ localStorage
  const [progress, setProgress] = useState(() => {
    const saved = localStorage.getItem("vocabProgress");
    return saved ? JSON.parse(saved) : {};
  });

  const [selectedDeck, setSelectedDeck] = useState(null);
  const [mode, setMode] = useState(null); 
  const [showAddDeck, setShowAddDeck] = useState(false);

  // ─── LOGIC STREAK (CHUỖI NGÀY HỌC) ───
  const [streak, setStreak] = useState(() => {
    return parseInt(localStorage.getItem("vocabStreak")) || 1;
  });

  useEffect(() => {
    const lastLogin = localStorage.getItem("lastLoginDate");
    const today = new Date().toDateString();

    if (lastLogin !== today) {
      // 86400000 là số miligiây trong 1 ngày
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      
      // Nếu hôm qua có đăng nhập -> cộng 1. Nếu bỏ lỡ -> về 1.
      const newStreak = (lastLogin === yesterday) ? streak + 1 : 1;
      
      setStreak(newStreak);
      localStorage.setItem("vocabStreak", newStreak.toString());
      localStorage.setItem("lastLoginDate", today);
    }
  }, [streak]);
  // ──────────────────────────────────────

  // Theo dõi trạng thái mạng
  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);
  
  // Lưu progress khi có thay đổi
  useEffect(() => {
    localStorage.setItem("vocabProgress", JSON.stringify(progress));
  }, [progress]);

  // Fetch dữ liệu hỗ trợ Offline
  const fetchDecks = async () => {
    try {
      console.log("🔄 Đang tải dữ liệu...");
      const querySnapshot = await getDocs(collection(db, "decks"));
      const source = querySnapshot.metadata.fromCache ? "Local Cache" : "Server";
      console.log("✅ Dữ liệu lấy từ:", source);

      const decksData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDecks(decksData);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
    }
  };

  useEffect(() => {
    fetchDecks();
  }, []);

  // ── Firebase Operations ──
  const handleAddDeckFirebase = async (newDeck) => {
    try {
      const docRef = await addDoc(collection(db, "decks"), {
        name: newDeck.name, color: newDeck.color, cards: []
      });
      setDecks((prev) => [...prev, { id: docRef.id, ...newDeck, cards: [] }]);
      setShowAddDeck(false);
    } catch (e) { console.error("Lỗi thêm bộ thẻ:", e); }
  };

  const handleUpdateDeckFirebase = async (updatedDeck) => {
    try {
      const deckRef = doc(db, "decks", updatedDeck.id);
      await updateDoc(deckRef, { cards: updatedDeck.cards });
      setDecks((ds) => ds.map((d) => (d.id === updatedDeck.id ? updatedDeck : d)));
      setSelectedDeck(updatedDeck);
    } catch (error) { console.error("Lỗi cập nhật bộ thẻ:", error); }
  };

  const handleDeleteDeckFirebase = async (deckId) => {
    if (window.confirm("Xác nhận xóa bộ thẻ này?")) {
      try {
        await deleteDoc(doc(db, "decks", deckId));
        setDecks((prev) => prev.filter((d) => d.id !== deckId));
        setMode(null); setSelectedDeck(null);
      } catch (error) { console.error("Lỗi xóa bộ thẻ:", error); }
    }
  };

  // ── Computed Stats (Logic SRS thực tế) ──
  const totalCards = decks.reduce((s, d) => s + (d.cards?.length || 0), 0);
  
  const learnedCards = Object.values(progress).filter((p) => p?.level >= 3).length;
  
  const accuracy = Object.values(progress).length
    ? Math.round((Object.values(progress).filter((p) => p?.lastCorrect).length / Object.values(progress).length) * 100)
    : 0;

  const updateProgress = (cardId, correct) => {
    setProgress((prev) => {
      const cur = prev[cardId] || { level: 0, reviews: 0, correct: 0 };
      const nextLevel = correct ? Math.min(cur.level + 1, 5) : Math.max(0, cur.level - 1);
      const daysToAdd = getNextReview(correct, cur.level);

      return {
        ...prev,
        [cardId]: {
          level: nextLevel,
          reviews: cur.reviews + 1,
          correct: cur.correct + (correct ? 1 : 0),
          lastCorrect: correct,
          nextReview: Date.now() + daysToAdd * 86400000, 
        },
      };
    });
  };

  // ── Điều hướng màn hình (Routing) ──
  if (mode === "flashcard" && selectedDeck) {
    return <FlashcardMode deck={selectedDeck} progress={progress} onUpdate={updateProgress} onBack={() => setMode(null)} />;
  }

  if (mode === "quiz" && selectedDeck) {
    return <QuizMode deck={selectedDeck} allDecks={decks} progress={progress} onUpdate={updateProgress} onBack={() => setMode(null)} />;
  }

  if (mode === "manage" && selectedDeck) {
    return <ManageDeck deck={selectedDeck} progress={progress} onBack={() => { setMode(null); setSelectedDeck(null); }} onUpdateDeck={handleUpdateDeckFirebase} onDeleteDeck={handleDeleteDeckFirebase} />;
  }

  return (
    <div className="app">
      <div className="header">
        <div className="header-logo">Vocab<span>Pro</span></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {!isOnline && <span title="Đang offline" style={{ fontSize: '18px' }}>📶❌</span>}
          <div className="streak">🔥 {streak} ngày</div>
        </div>
      </div>

      <div className="content">
        {tab === "home" && (
          <HomeTab decks={decks} totalCards={totalCards} learnedCards={learnedCards} accuracy={accuracy}
            onSelectDeck={(deck) => { setSelectedDeck(deck); setMode("flashcard"); }}
            onQuizDeck={(deck) => { setSelectedDeck(deck); setMode("quiz"); }}
            onManageDeck={(deck) => { setSelectedDeck(deck); setMode("manage"); }}
            onAddDeck={() => setShowAddDeck(true)}
          />
        )}
        {tab === "flashcard" && <DecksTab decks={decks} label="Luyện Flashcard" onSelect={(deck) => { setSelectedDeck(deck); setMode("flashcard"); }} />}
        {tab === "quiz" && <DecksTab decks={decks} label="Làm Quiz" onSelect={(deck) => { setSelectedDeck(deck); setMode("quiz"); }} />}
        {tab === "stats" && <StatsTab decks={decks} progress={progress} totalCards={totalCards} learnedCards={learnedCards} accuracy={accuracy} streak={streak} />}
      </div>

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

      {showAddDeck && <AddDeckModal onClose={() => setShowAddDeck(false)} onAdd={handleAddDeckFirebase} />}
    </div>
  );
}