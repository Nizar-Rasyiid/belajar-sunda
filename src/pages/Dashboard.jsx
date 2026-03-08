import "./Dashboard.css";

const LEADERBOARD_DATA = [
  { rank: 1, name: "Dian Permata", kelas: "Kelas 5A", score: 1240, avatar: "👧" },
  { rank: 2, name: "Rizki Maulana", kelas: "Kelas 5B", score: 1180, avatar: "👦" },
  { rank: 3, name: "Siti Nurhaliza", kelas: "Kelas 5A", score: 1120, avatar: "👧" },
  { rank: 4, name: "Andi Wijaya", kelas: "Kelas 5C", score: 1050, avatar: "👦" },
  { rank: 5, name: "Dewi Rahayu", kelas: "Kelas 5B", score: 980, avatar: "👧" },
];

export default function Dashboard({ user, progress, onNavigate }) {
  const completedMateri = progress.completedMateri?.length || 0;
  const totalMateri = 12;
  const avgKuis = progress.quizScores?.length > 0 ? Math.round(progress.quizScores.reduce((a, b) => a + b, 0) / progress.quizScores.length) : 0;
  const quizDone = progress.quizScores?.length || 0;

  const statCards = [
    {
      label: "Materi Selesai",
      value: `${completedMateri}/${totalMateri}`,
      icon: "📋",
      iconBg: "#e8f4f8",
      iconColor: "#4a90d9",
    },
    {
      label: "Rata-rata Kuis",
      value: `${avgKuis}%`,
      icon: "📈",
      iconBg: "#e8f8ee",
      iconColor: "#27ae60",
    },
    {
      label: "Kuis Diselesaikan",
      value: quizDone,
      icon: "❓",
      iconBg: "#f5eeff",
      iconColor: "#9b59b6",
    },
  ];

  return (
    <div className="dashboard">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-content">
          <h2 className="welcome-title">Wilujeng Sumping, {user.name}! 👋</h2>
          <p className="welcome-desc">Hayu urang diajar basa Sunda babarengan. Pilih materi atawa kuis pikeun ngamimitian!</p>
        </div>
        <div className="welcome-deco">🌿</div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((card) => (
          <div className="stat-card" key={card.label}>
            <div className="stat-top">
              <span className="stat-label">{card.label}</span>
              <div className="stat-icon" style={{ background: card.iconBg, color: card.iconColor }}>
                {card.icon}
              </div>
            </div>
            <div className="stat-value">{card.value}</div>
          </div>
        ))}
      </div>

      {/* Action Cards */}
      <div className="action-grid">
        <div className="action-card">
          <div className="action-icon-wrap" style={{ background: "#eef2ff" }}>
            <span>📋</span>
          </div>
          <div className="action-info">
            <h3>Diajar Materi</h3>
            <p>Pelajari kosakata sareng tata basa Sunda</p>
          </div>
          <button className="action-btn action-btn-primary" onClick={() => onNavigate("materi")}>
            Muka Materi
          </button>
        </div>

        <div className="action-card">
          <div className="action-icon-wrap" style={{ background: "#f5eeff" }}>
            <span>❓</span>
          </div>
          <div className="action-info">
            <h3>Ngerjakeun Kuis</h3>
            <p>Uji pamahaman anjeun ngeunaan basa Sunda</p>
          </div>
          <button className="action-btn action-btn-outline" onClick={() => onNavigate("kuis")}>
            Mimitian Kuis
          </button>
        </div>
      </div>

      {/* Leaderboard Preview */}
      <div className="lb-section">
        <div className="lb-header">
          <div className="lb-title-row">
            <span className="lb-trophy">🏆</span>
            <span className="lb-title">Papan Peringkat</span>
          </div>
          <button className="lb-view-all" onClick={() => onNavigate("leaderboard")}>
            Tingali Sadaya
          </button>
        </div>
        <p className="lb-desc">Tingali posisi anjeun dina papan peringkat kelas sareng saingan babaturan anjeun!</p>

        <div className="lb-list">
          {LEADERBOARD_DATA.map((item) => (
            <div key={item.rank} className={`lb-item ${item.rank <= 3 ? "lb-item-top" : ""}`}>
              <div className={`lb-rank lb-rank-${item.rank}`}>{item.rank <= 3 ? ["🥇", "🥈", "🥉"][item.rank - 1] : item.rank}</div>
              <div className="lb-avatar">{item.avatar}</div>
              <div className="lb-info">
                <span className="lb-name">{item.name}</span>
                <span className="lb-kelas">{item.kelas}</span>
              </div>
              <div className="lb-score">{item.score.toLocaleString()} poin</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
