import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Materi from "./pages/Materi";
import Kuis from "./pages/Kuis";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";
import AdminDashboard from "./pages/AdminDashboard";
import Navbar from "./components/Navbar";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({
    completedMateri: [],
    quizScores: [],
  });

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setActivePage(parsedUser.role === "admin" ? "admin" : "dashboard");
      } catch (e) {
        console.error("Failed to parse saved user:", e);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (account) => {
    setUser(account);
    localStorage.setItem("user", JSON.stringify(account));
    setActivePage(account.role === "admin" ? "admin" : "dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    setProgress({ completedMateri: [], quizScores: [] });
    setActivePage("dashboard");
  };

  const handleCompleteMateri = (id) => {
    setProgress((prev) => ({
      ...prev,
      completedMateri: prev.completedMateri.includes(id) ? prev.completedMateri : [...prev.completedMateri, id],
    }));
  };

  const handleQuizComplete = (score) => {
    setProgress((prev) => ({
      ...prev,
      quizScores: [...prev.quizScores, score],
    }));
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#f3f4f6" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: "40px", height: "40px", border: "4px solid #e5e7eb", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 1rem" }} />
          <p style={{ color: "#6b7280" }}>Muat aplikasi...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard user={user} progress={progress} onNavigate={setActivePage} />;
      case "materi":
        return <Materi progress={progress} onCompleteMateri={handleCompleteMateri} />;
      case "kuis":
        return <Kuis onQuizComplete={handleQuizComplete} />;
      case "leaderboard":
        return <Leaderboard user={user} progress={progress} />;
      case "admin":
        return <AdminDashboard user={user} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Navbar user={user} activePage={activePage} onNavigate={setActivePage} onLogout={handleLogout} />
      <main className="app-main">{renderPage()}</main>

      {/* Help button */}
      <button className="help-btn" title="Bantuan">
        ?
      </button>
    </div>
  );
}

export default App;
