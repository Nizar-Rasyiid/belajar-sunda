import { useState } from "react";
import "./Login.css";

const DEMO_ACCOUNTS = [
  { email: "siswa1@sd.com", password: "password", name: "Ani Rahayu", kelas: "Kelas 5A", role: "siswa" },
  { email: "siswa2@sd.com", password: "password", name: "Budi Santoso", kelas: "Kelas 5B", role: "siswa" },
  { email: "admin@sd.com", password: "admin123", name: "Admin Sekolah", kelas: "—", role: "admin" },
];

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(() => {
      const account = DEMO_ACCOUNTS.find((a) => a.email === email && a.password === password);
      if (account) {
        onLogin(account);
      } else {
        setError("Email atawa kecap akses teu cocog. Cobian deui!");
      }
      setLoading(false);
    }, 700);
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-icon">
          <span>📖</span>
        </div>
        <h1 className="login-title">Diajar Basa Sunda</h1>
        <p className="login-subtitle">Platform Pembelajaran Bahasa Sunda untuk Kelas 5 SD</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="siswa@sd.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? (
              <span className="btn-loading">
                <span className="spinner"></span> Ngolah...
              </span>
            ) : (
              "Asup (Login)"
            )}
          </button>
        </form>

        <div className="demo-box">
          <p className="demo-title">Demo Account:</p>
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              className="demo-acc-btn"
              onClick={() => {
                setEmail(a.email);
                setPassword(a.password);
              }}
            >
              <span className="demo-email">{a.email}</span>
              <span className="demo-sep"> / </span>
              <span className="demo-pass">password</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
