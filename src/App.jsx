import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Materi from "./pages/Materi";
import Kuis from "./pages/Kuis";
import Leaderboard from "./pages/Leaderboard";
import Admin from "./pages/Admin";
import Navbar from "./components/Navbar";
import "./App.css";

function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("dashboard");
  const [progress, setProgress] = useState({
    completedMateri: [],
    quizScores: [],
  });

  const handleLogin = (account) => {
    setUser(account);
    setActivePage(account.role === "admin" ? "admin" : "dashboard");
  };

  const handleLogout = () => {
    setUser(null);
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
        return <Admin user={user} />;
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
