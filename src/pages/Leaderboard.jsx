import { useState } from "react";
import "./Leaderboard.css";

const LB_CATEGORIES = ["Keseluruhan", "Kosakata", "Cerita", "Budaya"];

/* Static demo classmates per category */
const LEADERBOARD_DATA = {
  Keseluruhan: [
    { name: "Dian Permata", kelas: "Kelas 5A", score: 92, quizTag: "Sasatoan (Hewan)", date: "3 Mar" },
    { name: "Rizki Maulana", kelas: "Kelas 5B", score: 88, quizTag: "Kulawarga", date: "3 Mar" },
    { name: "Siti Nurhaliza", kelas: "Kelas 5A", score: 85, quizTag: "Angka sareng Warna", date: "2 Mar" },
    { name: "Andi Wijaya", kelas: "Kelas 5C", score: 80, quizTag: "Kecap Pagawean", date: "2 Mar" },
    { name: "Dewi Rahayu", kelas: "Kelas 5B", score: 76, quizTag: "Kulawarga", date: "1 Mar" },
    { name: "Fajar Nugraha", kelas: "Kelas 5A", score: 72, quizTag: "Sasatoan (Hewan)", date: "1 Mar" },
    { name: "Nurul Hidayah", kelas: "Kelas 5C", score: 68, quizTag: "Aksara Sunda", date: "28 Feb" },
    { name: "Bagas Pratama", kelas: "Kelas 5B", score: 65, quizTag: "Wayang Golek", date: "28 Feb" },
  ],
  Kosakata: [
    { name: "Dian Permata", kelas: "Kelas 5A", score: 95, quizTag: "Bagian Tubuh", date: "3 Mar" },
    { name: "Siti Nurhaliza", kelas: "Kelas 5A", score: 90, quizTag: "Kulawarga", date: "2 Mar" },
    { name: "Andi Wijaya", kelas: "Kelas 5C", score: 85, quizTag: "Sasatoan", date: "2 Mar" },
    { name: "Rizki Maulana", kelas: "Kelas 5B", score: 80, quizTag: "Pakéan", date: "1 Mar" },
  ],
  Cerita: [
    { name: "Rizki Maulana", kelas: "Kelas 5B", score: 88, quizTag: "Sangkuriang", date: "3 Mar" },
    { name: "Dewi Rahayu", kelas: "Kelas 5B", score: 82, quizTag: "Lutung Kasarung", date: "2 Mar" },
    { name: "Nurul Hidayah", kelas: "Kelas 5C", score: 75, quizTag: "Sangkuriang", date: "1 Mar" },
  ],
  Budaya: [
    { name: "Fajar Nugraha", kelas: "Kelas 5A", score: 91, quizTag: "Wayang Golek", date: "3 Mar" },
    { name: "Bagas Pratama", kelas: "Kelas 5B", score: 84, quizTag: "Angklung", date: "2 Mar" },
    { name: "Siti Nurhaliza", kelas: "Kelas 5A", score: 79, quizTag: "Angklung", date: "1 Mar" },
  ],
};

const RANK_BADGE = ["🏆 Juara 1", "🥈 Juara 2", "🥉 Juara 3"];

export default function Leaderboard({ user, progress }) {
  const [activeTab, setActiveTab] = useState("Keseluruhan");

  /* Compute user stats */
  const scores = progress?.quizScores || [];
  const totalSiswa = scores.length > 0 ? LEADERBOARD_DATA[activeTab].length + 1 : LEADERBOARD_DATA[activeTab].length;
  const classAvg =
    scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length + LEADERBOARD_DATA[activeTab].reduce((a, s) => a + s.score, 0) / LEADERBOARD_DATA[activeTab].length) / 2)
      : Math.round(LEADERBOARD_DATA[activeTab].reduce((a, s) => a + s.score, 0) / LEADERBOARD_DATA[activeTab].length);

  const userAvg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

  /* Build ranked list: merge user + static data if user has scores */
  const baseList = [...LEADERBOARD_DATA[activeTab]];
  let ranked = baseList;
  let userEntry = null;

  if (userAvg !== null) {
    userEntry = { name: user.name, kelas: user.kelas, score: userAvg, quizTag: "Kuis Anjeun", date: "4 Mar", isUser: true };
    ranked = [...baseList, userEntry].sort((a, b) => b.score - a.score);
  }

  return (
    <div className="lb2-page">
      {/* Header */}
      <div className="lb2-header">
        <h2 className="lb2-title">Papan Peringkat</h2>
        <p className="lb2-sub">Tingali posisi anjeun di kelas!</p>
      </div>

      {/* Stats */}
      <div className="lb2-stats">
        <div className="lb2-stat-card">
          <div className="lb2-stat-top">
            <span className="lb2-stat-label">Total Siswa</span>
            <span className="lb2-stat-icon">↗</span>
          </div>
          <div className="lb2-stat-val">{totalSiswa}</div>
          <div className="lb2-stat-note">Anu parantos ngerjakeun kuis</div>
        </div>
        <div className="lb2-stat-card">
          <div className="lb2-stat-top">
            <span className="lb2-stat-label">Rata-rata Skor</span>
            <span className="lb2-stat-icon lb2-icon-trophy">🏆</span>
          </div>
          <div className="lb2-stat-val">{classAvg}%</div>
          <div className="lb2-stat-note">Skor rata-rata kelas</div>
        </div>
        <div className="lb2-stat-card">
          <div className="lb2-stat-top">
            <span className="lb2-stat-label">Skor Pangluhurna</span>
            <span className="lb2-stat-icon lb2-icon-medal">🥇</span>
          </div>
          <div className="lb2-stat-val">{userAvg === null ? "-" : `${userAvg}%`}</div>
          <div className="lb2-stat-note">{userAvg === null ? "Acan aya skor" : `ku ${user.name}`}</div>
        </div>
      </div>

      {/* Category filter tabs */}
      <div className="lb2-tabs">
        {LB_CATEGORIES.map((c) => (
          <button key={c} className={`lb2-tab ${activeTab === c ? "lb2-tab-active" : ""}`} onClick={() => setActiveTab(c)}>
            {c}
          </button>
        ))}
      </div>

      {/* Ranking section */}
      <div className="lb2-section">
        <h3 className="lb2-section-title">Peringkat {activeTab}</h3>
        <p className="lb2-section-sub">Dumasar rata-rata skor sadaya kuis</p>

        <div className="lb2-list">
          {ranked.map((s, i) => {
            const isUser = s.name === user.name;
            const rankBadge = RANK_BADGE[i] || null;
            const trophyColors = ["lb2-gold", "lb2-silver", "lb2-bronze"];
            const trophyClass = trophyColors[i] || "lb2-plain";
            return (
              <div key={s.name + i} className={`lb2-row ${isUser ? "lb2-row-you" : ""}`}>
                <div className="lb2-row-left">
                  <div className={`lb2-trophy-icon ${trophyClass}`}>🏆</div>
                  <div className="lb2-row-info">
                    <div className="lb2-row-name-row">
                      <span className="lb2-row-name">{s.name}</span>
                      {isUser && <span className="lb2-you-tag">Anjeun</span>}
                      <span className="lb2-quiz-tag">{s.quizTag}</span>
                    </div>
                    <div className="lb2-row-kelas">{s.kelas}</div>
                  </div>
                </div>
                <div className="lb2-row-right">
                  {rankBadge && <span className={`lb2-rank-badge rank-${i}`}>{rankBadge}</span>}
                  <span className="lb2-row-score">{s.score}%</span>
                  <span className="lb2-row-date">{s.date}</span>
                </div>
              </div>
            );
          })}

          {userAvg === null && <div className="lb2-no-score">📝 Anjeun acan ngerjakeun kuis. Pék mimitian pikeun asup ka papan peringkat!</div>}
        </div>
      </div>
    </div>
  );
}
