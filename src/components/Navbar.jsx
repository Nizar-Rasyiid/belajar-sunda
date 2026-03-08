import "./Navbar.css";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "⊞", adminOnly: false },
  { key: "materi", label: "Materi", icon: "📋", adminOnly: false },
  { key: "kuis", label: "Kuis", icon: "❓", adminOnly: false },
  { key: "leaderboard", label: "Leaderboard", icon: "🏆", adminOnly: false },
  { key: "admin", label: "Admin", icon: "🛡️", adminOnly: true },
];

export default function Navbar({ user, activePage, onNavigate, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo & Brand */}
        <div className="navbar-brand">
          <div className="navbar-logo">📖</div>
          <div className="navbar-brand-text">
            <span className="navbar-app-name">Diajar Basa Sunda</span>
            <span className="navbar-class">Kelas 5 SD</span>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="navbar-nav">
          {NAV_ITEMS.filter((item) => !item.adminOnly || user.role === "admin").map((item) => (
            <button key={item.key} className={`nav-item ${activePage === item.key ? "nav-item-active" : ""} ${item.adminOnly ? "nav-item-admin" : ""}`} onClick={() => onNavigate(item.key)}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* User Info */}
        <div className="navbar-user">
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user.name}</span>
            <span className="navbar-user-class">{user.kelas}</span>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <span className="logout-icon">→</span>
            Kaluar
          </button>
        </div>
      </div>
    </nav>
  );
}
