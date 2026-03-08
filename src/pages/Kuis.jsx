import { useState } from "react";
import "./Kuis.css";

const QUIZZES = [
  {
    id: 1,
    title: "Kuis Kosakata Dasar",
    desc: "Uji pangaweruh kosakata basa Sunda anjeun",
    icon: "📝",
    color: "#eef2ff",
    questions: [
      { q: 'Naon hartina "Hatur nuhun"?', options: ["Selamat pagi", "Terima kasih", "Mohon maaf", "Permisi"], answer: 1 },
      { q: 'Naon hartina "Mangga"?', options: ["Buah", "Silakan", "Baik", "Tidak"], answer: 1 },
      { q: '"Hiji" hartina...', options: ["Dua", "Tiga", "Satu", "Empat"], answer: 2 },
      { q: 'Kecap "Cai" hartina...', options: ["Api", "Tanah", "Angin", "Air"], answer: 3 },
      { q: '"Ema" hartina...', options: ["Ayah", "Kakak", "Ibu", "Adik"], answer: 2 },
    ],
  },
  {
    id: 2,
    title: "Kuis Angka sareng Warna",
    desc: "Uji pangaweruh angka sareng warna basa Sunda",
    icon: "🔢",
    color: "#fff5e6",
    questions: [
      { q: '"Tilu" hartina...', options: ["Lima", "Dua", "Empat", "Tiga"], answer: 3 },
      { q: '"Opat" hartina...', options: ["Tiga", "Empat", "Lima", "Enam"], answer: 1 },
      { q: "Beureum hartina...", options: ["Biru", "Hijau", "Merah", "Kuning"], answer: 2 },
      { q: "Héjo hartina...", options: ["Putih", "Hijau", "Hitam", "Ungu"], answer: 1 },
      { q: '"Dalapan" hartina...', options: ["Tujuh", "Sembilan", "Delapan", "Enam"], answer: 2 },
    ],
  },
  {
    id: 3,
    title: "Kuis Kakulawargaan",
    desc: "Uji pangaweruh istilah kekeluargaan Sunda",
    icon: "👨‍👩‍👧",
    color: "#fce8f8",
    questions: [
      { q: '"Lanceuk" hartina...', options: ["Adik", "Kakak", "Paman", "Bibi"], answer: 1 },
      { q: '"Adi" hartina...', options: ["Kakak", "Nenek", "Adik", "Kakek"], answer: 2 },
      { q: '"Aki" hartina...', options: ["Nenek", "Kakek", "Ayah", "Paman"], answer: 1 },
      { q: '"Nini" hartina...', options: ["Kakek", "Bibi", "Ibu", "Nenek"], answer: 3 },
      { q: '"Paman" dina basa Sunda...', options: ["Ua / Uwa", "Adi", "Aki", "Nini"], answer: 0 },
    ],
  },
];

export default function Kuis({ onQuizComplete }) {
  const [selectedKuis, setSelectedKuis] = useState(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAns, setSelectedAns] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const startKuis = (id) => {
    setSelectedKuis(id);
    setCurrentQ(0);
    setSelectedAns(null);
    setScore(0);
    setFinished(false);
  };

  const handleAnswer = (idx) => {
    if (selectedAns !== null) return;
    setSelectedAns(idx);
    const quiz = QUIZZES.find((k) => k.id === selectedKuis);
    const correct = quiz.questions[currentQ].answer === idx;
    if (correct) setScore((s) => s + 1);
  };

  const handleNext = () => {
    const quiz = QUIZZES.find((k) => k.id === selectedKuis);
    if (currentQ < quiz.questions.length - 1) {
      setCurrentQ((q) => q + 1);
      setSelectedAns(null);
    } else {
      setFinished(true);
      const pct = Math.round(((score + (selectedAns === quiz.questions[currentQ].answer ? 1 : 0)) / quiz.questions.length) * 100);
      onQuizComplete(pct);
    }
  };

  const quiz = QUIZZES.find((k) => k.id === selectedKuis);

  if (selectedKuis && quiz) {
    if (finished) {
      const pct = Math.round((score / quiz.questions.length) * 100);
      return (
        <div className="kuis-page">
          <div className="kuis-result-card">
            <div className="result-emoji">{pct >= 80 ? "🎉" : pct >= 60 ? "👍" : "📚"}</div>
            <h2 className="result-title">{pct >= 80 ? "Luar biasa!" : pct >= 60 ? "Alus!" : "Tetep Sumanget!"}</h2>
            <p className="result-subtitle">Hasil kuis anjeun</p>
            <div className="result-score-circle">
              <span className="result-score-num">{pct}%</span>
              <span className="result-score-label">Nilai</span>
            </div>
            <p className="result-detail">
              {score} dina {quiz.questions.length} soal bener
            </p>
            <div className="result-actions">
              <button className="result-btn-primary" onClick={() => startKuis(selectedKuis)}>
                Ulang Deui
              </button>
              <button className="result-btn-outline" onClick={() => setSelectedKuis(null)}>
                Pilih Kuis Séjén
              </button>
            </div>
          </div>
        </div>
      );
    }

    const q = quiz.questions[currentQ];
    const progress = (currentQ / quiz.questions.length) * 100;

    return (
      <div className="kuis-page">
        <button className="back-btn" onClick={() => setSelectedKuis(null)}>
          ← Balik
        </button>
        <div className="kuis-container">
          <div className="kuis-top">
            <div className="kuis-info">
              <span className="kuis-name">{quiz.title}</span>
              <span className="kuis-counter">
                {currentQ + 1} / {quiz.questions.length}
              </span>
            </div>
            <div className="kuis-bar">
              <div className="kuis-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="question-card">
            <div className="question-num">Soal {currentQ + 1}</div>
            <h3 className="question-text">{q.q}</h3>
          </div>

          <div className="options-grid">
            {q.options.map((opt, i) => {
              let cls = "option-btn";
              if (selectedAns !== null) {
                if (i === q.answer) cls += " option-correct";
                else if (i === selectedAns) cls += " option-wrong";
                else cls += " option-disabled";
              }
              return (
                <button key={i} className={cls} onClick={() => handleAnswer(i)} disabled={selectedAns !== null}>
                  <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {selectedAns !== null && (
            <div className={`answer-feedback ${selectedAns === q.answer ? "feedback-correct" : "feedback-wrong"}`}>
              {selectedAns === q.answer ? "✅ Bener!" : `❌ Salah. Jawaban bener: ${q.options[q.answer]}`}
              <button className="next-btn" onClick={handleNext}>
                {currentQ < quiz.questions.length - 1 ? "Soal Saterusna →" : "Tingali Hasil"}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="kuis-page">
      <div className="kuis-header">
        <h2 className="kuis-page-title">Ngerjakeun Kuis</h2>
        <p className="kuis-page-sub">Pilih kuis pikeun nguji pangaweruh anjeun ngeunaan basa Sunda</p>
      </div>
      <div className="kuis-grid">
        {QUIZZES.map((k) => (
          <div key={k.id} className="kuis-card" onClick={() => startKuis(k.id)}>
            <div className="kuis-card-icon" style={{ background: k.color }}>
              {k.icon}
            </div>
            <div className="kuis-card-info">
              <h3>{k.title}</h3>
              <p>{k.desc}</p>
              <span className="kuis-count">{k.questions.length} soal</span>
            </div>
            <button className="kuis-start-btn">Mimitian →</button>
          </div>
        ))}
      </div>
    </div>
  );
}
