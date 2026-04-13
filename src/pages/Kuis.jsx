import { useState, useEffect } from "react";
import "./Kuis.css";

async function apiFetch(url) {
  try {
    const res = await fetch(url);
    const text = await res.text();
    if (!text) throw new Error("Empty response");
    const json = JSON.parse(text);
    if (!json.ok) throw new Error(json.error || "API error");
    return json.data;
  } catch (e) {
    console.error("API Error:", e.message);
    return [];
  }
}

export default function Kuis({ onQuizComplete }) {
  const [kuiss, setKuiss] = useState([]);
  const [selectedKuisId, setSelectedKuisId] = useState(null);
  const [soals, setSoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAns, setSelectedAns] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  // Load quizzes on mount
  useEffect(() => {
    const loadKuiss = async () => {
      try {
        setLoading(true);
        const data = await apiFetch("/api/kuis");
        if (data) {
          setKuiss(data);
        }
      } finally {
        setLoading(false);
      }
    };
    loadKuiss();
  }, []);

  const startKuis = async (kuisId) => {
    try {
      setLoading(true);
      const data = await apiFetch(`/api/kuis/${kuisId}/soal`);
      setSoals(data || []);
      setSelectedKuisId(kuisId);
      setCurrentQ(0);
      setSelectedAns(null);
      setScore(0);
      setFinished(false);
    } catch (e) {
      alert("Error loading soal: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (idx) => {
    if (selectedAns !== null || !soals[currentQ]) return;

    setSelectedAns(idx);
    const soal = soals[currentQ];
    const jawaban = soal.jawaban?.toUpperCase();
    const selectedOption = String.fromCharCode(65 + idx);

    if (selectedOption === jawaban) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (currentQ < soals.length - 1) {
      setCurrentQ((q) => q + 1);
      setSelectedAns(null);
    } else {
      setFinished(true);
      const pct = Math.round((score / soals.length) * 100);
      onQuizComplete(pct);
    }
  };

  const selectedKuis = kuiss.find((k) => k.id === selectedKuisId);

  if (loading && selectedKuisId) {
    return (
      <div className="kuis-page">
        <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>
          <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>📝 Memuat soal...</div>
        </div>
      </div>
    );
  }

  if (selectedKuisId && selectedKuis && soals.length > 0) {
    if (finished) {
      const pct = Math.round((score / soals.length) * 100);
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
              {score} dina {soals.length} soal bener
            </p>
            <div className="result-actions">
              <button className="result-btn-primary" onClick={() => startKuis(selectedKuisId)}>
                Ulang Deui
              </button>
              <button className="result-btn-outline" onClick={() => setSelectedKuisId(null)}>
                Pilih Kuis Séjén
              </button>
            </div>
          </div>
        </div>
      );
    }

    const soal = soals[currentQ];
    if (!soal) {
      return (
        <div className="kuis-page">
          <div style={{ textAlign: "center", padding: "3rem" }}>
            <p style={{ color: "#ef4444" }}>⚠️ Teu aya soal untuk kuis ieu</p>
            <button className="result-btn-outline" onClick={() => setSelectedKuisId(null)} style={{ marginTop: "1rem" }}>
              Balik
            </button>
          </div>
        </div>
      );
    }

    const progress = ((currentQ + 1) / soals.length) * 100;
    const isAnswered = selectedAns !== null;
    const isCorrect = isAnswered && String.fromCharCode(65 + selectedAns) === soal.jawaban?.toUpperCase();
    const opsiArray = typeof soal.opsi === "string" ? JSON.parse(soal.opsi) : soal.opsi || [];

    return (
      <div className="kuis-page">
        <button className="back-btn" onClick={() => setSelectedKuisId(null)}>
          ← Balik
        </button>
        <div className="kuis-container">
          <div className="kuis-top">
            <div className="kuis-info">
              <span className="kuis-name">{selectedKuis.title}</span>
              <span className="kuis-counter">
                {currentQ + 1} / {soals.length}
              </span>
            </div>
            <div className="kuis-bar">
              <div className="kuis-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="question-card">
            <div className="question-num">Soal {soal.no || currentQ + 1}</div>
            <h3 className="question-text">{soal.soal}</h3>
            {soal.hints && <p className="question-hints">💡 Hint: {soal.hints}</p>}
          </div>

          <div className="options-grid">
            {opsiArray.map((opt, i) => {
              let cls = "option-btn";
              if (isAnswered) {
                if (String.fromCharCode(65 + i) === soal.jawaban?.toUpperCase()) cls += " option-correct";
                else if (i === selectedAns) cls += " option-wrong";
                else cls += " option-disabled";
              }
              return (
                <button key={i} className={cls} onClick={() => handleAnswer(i)} disabled={isAnswered}>
                  <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className={`answer-feedback ${isCorrect ? "feedback-correct" : "feedback-wrong"}`}>
              {isCorrect ? "✅ Bener!" : `❌ Salah. Jawaban bener: ${soal.jawaban?.toUpperCase()}`}
              <button className="next-btn" onClick={handleNext}>
                {currentQ < soals.length - 1 ? "Soal Saterusna →" : "Tingali Hasil"}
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
      {kuiss.length === 0 ? (
        <div style={{ textAlign: "center", padding: "3rem", color: "#9ca3af" }}>
          <p>Teu aya kuis anu tersedia</p>
        </div>
      ) : (
        <div className="kuis-grid">
          {kuiss.map((k) => (
            <div key={k.id} className="kuis-card" onClick={() => startKuis(k.id)}>
              <div className="kuis-card-icon" style={{ background: "#e0f2fe" }}>
                {k.icon || "📝"}
              </div>
              <div className="kuis-card-info">
                <h3>{k.title}</h3>
                <p>{k.desc}</p>
                <span className="kuis-count">{k.totalSoal} soal</span>
              </div>
              <button className="kuis-start-btn">Mimitian →</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
