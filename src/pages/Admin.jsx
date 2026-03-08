import { useState, useEffect, useCallback } from "react";
import "./Admin.css";

/* ─── Constants ─────────────────────────────────────────────── */
const KELAS_LIST = ["Sadaya", "Kelas 5A", "Kelas 5B", "Kelas 5C"];
const LEVEL_LIST = ["Dasar", "Menengah", "Lanjutan"];
const CATEGORY_LIST = ["Kosakata", "Cerita Rakyat", "Lagu", "Permainan", "Aksara", "Budaya"];

const emptyMateri = { title: "", desc: "", category: "Kosakata", level: "Dasar", duration: 10, icon: "📄" };
const emptyKuis = { title: "", desc: "", icon: "📝", totalSoal: 5, level: "Dasar" };

/* ─── API helpers ────────────────────────────────────────────── */
async function apiFetch(url, opts = {}) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Server error");
  return json.data;
}

const api = {
  getMateri: () => apiFetch("/api/materi"),
  addMateri: (body) => apiFetch("/api/materi", { method: "POST", body: JSON.stringify(body) }),
  editMateri: (id, body) => apiFetch(`/api/materi/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delMateri: (id) => apiFetch(`/api/materi/${id}`, { method: "DELETE" }),

  getKuis: () => apiFetch("/api/kuis"),
  addKuis: (body) => apiFetch("/api/kuis", { method: "POST", body: JSON.stringify(body) }),
  editKuis: (id, body) => apiFetch(`/api/kuis/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delKuis: (id) => apiFetch(`/api/kuis/${id}`, { method: "DELETE" }),

  getStudents: () => apiFetch("/api/students"),
  editScore: (sid, kid, sc) => apiFetch(`/api/students/${sid}/scores/${kid}`, { method: "PUT", body: JSON.stringify({ score: sc }) }),
};

/* ─── Helpers ────────────────────────────────────────────────── */
function avg(arr) {
  const valid = (arr ?? []).filter((v) => v !== null && v !== undefined);
  if (!valid.length) return 0;
  return Math.round(valid.reduce((a, b) => a + b, 0) / valid.length);
}

function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner-ring" />
    </div>
  );
}

function ErrBanner({ msg, onRetry }) {
  return (
    <div className="err-banner">
      <span>⚠️ {msg}</span>
      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}

/* ─── Small UI ──────────────────────────────────────────────── */
function ScoreBadge({ val }) {
  const color = val >= 80 ? "#22c55e" : val >= 60 ? "#f59e0b" : "#ef4444";
  const bg = val >= 80 ? "#dcfce7" : val >= 60 ? "#fef3c7" : "#fee2e2";
  return (
    <span className="score-badge" style={{ color, background: bg }}>
      {val}%
    </span>
  );
}

function LevelBadge({ val }) {
  const colors = { Dasar: "#3b82f6", Menengah: "#f59e0b", Lanjutan: "#ef4444" };
  const bgs = { Dasar: "#dbeafe", Menengah: "#fef3c7", Lanjutan: "#fee2e2" };
  return (
    <span className="level-badge" style={{ color: colors[val] || "#6b7280", background: bgs[val] || "#f3f4f6" }}>
      {val}
    </span>
  );
}

/* ─── Modal ─────────────────────────────────────────────────── */
function Modal({ title, onClose, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ─── Confirm Dialog ─────────────────────────────────────────── */
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <p className="confirm-msg">{message}</p>
        <div className="confirm-actions">
          <button className="btn btn-danger" onClick={onConfirm}>
            Hapus
          </button>
          <button className="btn btn-secondary" onClick={onCancel}>
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Materi Section ─────────────────────────────────────────── */
function MateriSection({ materis, reload }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyMateri);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [apiErr, setApiErr] = useState(null);

  const openAdd = () => {
    setForm(emptyMateri);
    setModal({ mode: "add" });
  };
  const openEdit = (m) => {
    setForm({ ...m });
    setModal({ mode: "edit", id: m.id });
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    setApiErr(null);
    try {
      if (modal.mode === "add") await api.addMateri(form);
      else await api.editMateri(modal.id, form);
      setModal(null);
      reload("materi");
    } catch (e) {
      setApiErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setApiErr(null);
    try {
      await api.delMateri(deleteId);
      setDeleteId(null);
      reload("materi");
    } catch (e) {
      setApiErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = materis.filter((m) => m.title.toLowerCase().includes(search.toLowerCase()) || m.category.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-section">
      {apiErr && <ErrBanner msg={apiErr} onRetry={() => setApiErr(null)} />}

      <div className="section-toolbar">
        <input className="search-input" placeholder="Saring materi..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah Materi
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Ikon</th>
              <th>Judul</th>
              <th>Kategori</th>
              <th>Level</th>
              <th>Durasi</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="empty-row">
                  Teu aya materi anu kapendak.
                </td>
              </tr>
            )}
            {filtered.map((m, i) => (
              <tr key={m.id}>
                <td className="td-num">{i + 1}</td>
                <td className="td-icon">{m.icon}</td>
                <td>
                  <div className="td-title">{m.title}</div>
                  <div className="td-desc">{m.desc}</div>
                </td>
                <td>{m.category}</td>
                <td>
                  <LevelBadge val={m.level} />
                </td>
                <td>{m.duration} mnt</td>
                <td>
                  <div className="td-actions">
                    <button className="btn-icon btn-edit" onClick={() => openEdit(m)} title="Edit">
                      ✏️
                    </button>
                    <button className="btn-icon btn-del" onClick={() => setDeleteId(m.id)} title="Hapus">
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal.mode === "add" ? "Tambah Materi" : "Edit Materi"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-row">
              <label>Ikon</label>
              <input value={form.icon} maxLength={4} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Judul Materi *</label>
              <input value={form.title} placeholder="Judul materi..." onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Deskripsi</label>
              <input value={form.desc} placeholder="Deskripsi singkat..." onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Kategori</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORY_LIST.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Level</label>
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {LEVEL_LIST.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Durasi (menit)</label>
              <input type="number" min={1} value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.title.trim()}>
              {saving ? "Nyimpen..." : modal.mode === "add" ? "Tambahkeun" : "Simpen"}
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Yakin bade hapus materi ieu?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />}
    </div>
  );
}

/* ─── Kuis Section ───────────────────────────────────────────── */
function KuisSection({ kuiss, reload }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyKuis);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [apiErr, setApiErr] = useState(null);

  const openAdd = () => {
    setForm(emptyKuis);
    setModal({ mode: "add" });
  };
  const openEdit = (k) => {
    setForm({ ...k });
    setModal({ mode: "edit", id: k.id });
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    setApiErr(null);
    try {
      if (modal.mode === "add") await api.addKuis(form);
      else await api.editKuis(modal.id, form);
      setModal(null);
      reload("kuis");
    } catch (e) {
      setApiErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setApiErr(null);
    try {
      await api.delKuis(deleteId);
      setDeleteId(null);
      reload("kuis");
    } catch (e) {
      setApiErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = kuiss.filter((k) => k.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-section">
      {apiErr && <ErrBanner msg={apiErr} onRetry={() => setApiErr(null)} />}

      <div className="section-toolbar">
        <input className="search-input" placeholder="Saring kuis..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah Kuis
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Ikon</th>
              <th>Judul</th>
              <th>Level</th>
              <th>Jumlah Soal</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="empty-row">
                  Teu aya kuis anu kapendak.
                </td>
              </tr>
            )}
            {filtered.map((k, i) => (
              <tr key={k.id}>
                <td className="td-num">{i + 1}</td>
                <td className="td-icon">{k.icon}</td>
                <td>
                  <div className="td-title">{k.title}</div>
                  <div className="td-desc">{k.desc}</div>
                </td>
                <td>
                  <LevelBadge val={k.level} />
                </td>
                <td>{k.totalSoal} soal</td>
                <td>
                  <div className="td-actions">
                    <button className="btn-icon btn-edit" onClick={() => openEdit(k)} title="Edit">
                      ✏️
                    </button>
                    <button className="btn-icon btn-del" onClick={() => setDeleteId(k.id)} title="Hapus">
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal.mode === "add" ? "Tambah Kuis" : "Edit Kuis"} onClose={() => setModal(null)}>
          <div className="form-grid">
            <div className="form-row">
              <label>Ikon</label>
              <input value={form.icon} maxLength={4} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Judul Kuis *</label>
              <input value={form.title} placeholder="Judul kuis..." onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Deskripsi</label>
              <input value={form.desc} placeholder="Deskripsi singkat..." onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            </div>
            <div className="form-row">
              <label>Level</label>
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {LEVEL_LIST.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Jumlah Soal</label>
              <input type="number" min={1} max={50} value={form.totalSoal} onChange={(e) => setForm({ ...form, totalSoal: Number(e.target.value) })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving || !form.title.trim()}>
              {saving ? "Nyimpen..." : modal.mode === "add" ? "Tambahkeun" : "Simpen"}
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Yakin bade hapus kuis ieu?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />}
    </div>
  );
}

/* ─── Nilai Murid Section ────────────────────────────────────── */
function NilaiSection({ kuiss, students, loadingStudents, reloadStudents }) {
  const [filterKelas, setFilterKelas] = useState("Sadaya");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("avg");
  const [editCell, setEditCell] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [saving, setSaving] = useState(false);

  const visible = students
    .filter((s) => filterKelas === "Sadaya" || s.kelas === filterKelas)
    .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === "avg") return avg(b.quizScores) - avg(a.quizScores);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "materi") return b.materiSelesai - a.materiSelesai;
      return 0;
    });

  const totalStudents = students.length;
  const avgAll = avg(students.map((s) => avg(s.quizScores)));
  const topStudent = [...students].sort((a, b) => avg(b.quizScores) - avg(a.quizScores))[0];
  const needHelp = students.filter((s) => avg(s.quizScores) < 60).length;

  const openEdit = (studentId, kuisId, current) => {
    setEditCell({ studentId, kuisId });
    setEditVal(current !== null && current !== undefined ? String(current) : "");
  };

  const saveScore = async () => {
    const score = parseInt(editVal, 10);
    if (isNaN(score) || score < 0 || score > 100) return;
    setSaving(true);
    try {
      await api.editScore(editCell.studentId, editCell.kuisId, score);
      setEditCell(null);
      reloadStudents();
    } finally {
      setSaving(false);
    }
  };

  if (loadingStudents) return <Spinner />;

  return (
    <div className="admin-section">
      {/* Stats */}
      <div className="nilai-stats">
        <div className="nilai-stat-card stat-blue">
          <span className="nstat-icon">👥</span>
          <div>
            <div className="nstat-val">{totalStudents}</div>
            <div className="nstat-label">Total Murid</div>
          </div>
        </div>
        <div className="nilai-stat-card stat-green">
          <span className="nstat-icon">📈</span>
          <div>
            <div className="nstat-val">{avgAll}%</div>
            <div className="nstat-label">Rata-rata Kelas</div>
          </div>
        </div>
        <div className="nilai-stat-card stat-yellow">
          <span className="nstat-icon">🏅</span>
          <div>
            <div className="nstat-val">{topStudent?.name.split(" ")[0] || "—"}</div>
            <div className="nstat-label">Nilai Terbaik</div>
          </div>
        </div>
        <div className="nilai-stat-card stat-red">
          <span className="nstat-icon">⚠️</span>
          <div>
            <div className="nstat-val">{needHelp}</div>
            <div className="nstat-label">Perlu Perhatian</div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="section-toolbar">
        <input className="search-input" placeholder="Saring murid..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="toolbar-right">
          <select className="select-filter" value={filterKelas} onChange={(e) => setFilterKelas(e.target.value)}>
            {KELAS_LIST.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <select className="select-filter" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="avg">Urut: Nilai</option>
            <option value="name">Urut: Nama</option>
            <option value="materi">Urut: Materi</option>
          </select>
        </div>
      </div>

      <p className="nilai-hint">💡 Klik nilai untuk mengedit langsung</p>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Nama</th>
              <th>Kelas</th>
              {kuiss.map((k) => (
                <th key={k.id} className="th-kuis">
                  {k.icon} {k.title.replace("Kuis ", "")}
                </th>
              ))}
              <th>Rata-rata</th>
              <th>Materi</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={kuiss.length + 6} className="empty-row">
                  Teu aya murid anu kapendak.
                </td>
              </tr>
            )}
            {visible.map((s, i) => {
              const scores = kuiss.map((_, qi) => s.quizScores[qi] ?? null);
              const avgScore = avg(scores.filter((v) => v !== null));
              const status = avgScore >= 80 ? "Luar Biasa" : avgScore >= 60 ? "Cekap" : "Perlu Bimbingan";
              const statusCls = avgScore >= 80 ? "status-green" : avgScore >= 60 ? "status-yellow" : "status-red";
              return (
                <tr key={s.id}>
                  <td className="td-rank">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : <span className="rank-num">{i + 1}</span>}</td>
                  <td>
                    <div className="student-name">{s.name}</div>
                  </td>
                  <td className="td-kelas">{s.kelas}</td>
                  {kuiss.map((k, qi) => {
                    const score = s.quizScores[qi] ?? null;
                    const isEdit = editCell?.studentId === s.id && editCell?.kuisId === k.id;
                    return (
                      <td key={k.id} className="td-score">
                        {isEdit ? (
                          <div className="score-edit-wrap">
                            <input
                              className="score-input"
                              type="number"
                              min={0}
                              max={100}
                              value={editVal}
                              onChange={(e) => setEditVal(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveScore();
                                if (e.key === "Escape") setEditCell(null);
                              }}
                              autoFocus
                            />
                            <button className="btn-icon btn-edit" onClick={saveScore} disabled={saving} title="Simpan">
                              ✔
                            </button>
                            <button className="btn-icon btn-del" onClick={() => setEditCell(null)} title="Batal">
                              ✕
                            </button>
                          </div>
                        ) : (
                          <span className="score-clickable" onClick={() => openEdit(s.id, k.id, score)} title="Klik untuk edit">
                            {score !== null ? <ScoreBadge val={score} /> : <span className="no-score">—</span>}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  <td className="td-avg">
                    <ScoreBadge val={avgScore} />
                  </td>
                  <td className="td-materi">
                    {s.materiSelesai} / {kuiss.length}
                  </td>
                  <td>
                    <span className={`status-chip ${statusCls}`}>{status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Main Admin Page ────────────────────────────────────────── */
const TABS = [
  { key: "materi", label: "Manajemen Materi", icon: "📋" },
  { key: "kuis", label: "Manajemen Kuis", icon: "❓" },
  { key: "nilai", label: "Nilai Murid", icon: "📊" },
];

export default function Admin({ user }) {
  const [activeTab, setActiveTab] = useState("materi");
  const [materis, setMateris] = useState([]);
  const [kuiss, setKuiss] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [fetchErr, setFetchErr] = useState(null);

  const loadMateri = useCallback(async () => {
    try {
      setMateris(await api.getMateri());
    } catch (e) {
      setFetchErr(e.message);
    }
  }, []);

  const loadKuis = useCallback(async () => {
    try {
      setKuiss(await api.getKuis());
    } catch (e) {
      setFetchErr(e.message);
    }
  }, []);

  const loadStudents = useCallback(async () => {
    setLoadingStudents(true);
    try {
      setStudents(await api.getStudents());
    } catch (e) {
      setFetchErr(e.message);
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([loadMateri(), loadKuis(), loadStudents()]);
      setLoading(false);
    })();
  }, [loadMateri, loadKuis, loadStudents]);

  const reload = useCallback(
    (what) => {
      if (what === "materi") loadMateri();
      else if (what === "kuis") loadKuis();
    },
    [loadMateri, loadKuis],
  );

  const avgNilai = students.length ? avg(students.map((s) => avg(s.quizScores))) : 0;

  const stats = [
    { label: "Total Materi", value: materis.length, icon: "📋", bg: "#eef2ff", color: "#4f46e5" },
    { label: "Total Kuis", value: kuiss.length, icon: "❓", bg: "#f5eeff", color: "#9b59b6" },
    { label: "Total Murid", value: students.length, icon: "👥", bg: "#e8f8ee", color: "#27ae60" },
    { label: "Rata-rata Nilai", value: `${avgNilai}%`, icon: "📈", bg: "#fff5e6", color: "#e67e22" },
  ];

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-left">
          <div className="admin-avatar">🛡️</div>
          <div>
            <h1 className="admin-title">Panel Admin</h1>
            <p className="admin-subtitle">Selamat datang, {user?.name || "Admin"} — Kelola konten pembelajaran</p>
          </div>
        </div>
        <div className="admin-header-right">
          <span className="admin-badge">Admin</span>
          <span className="db-badge">🗄️ SQLite</span>
        </div>
      </div>

      {fetchErr && (
        <ErrBanner
          msg={`Gagal konek ke server: ${fetchErr}. Pastikan server berjalan (npm run server).`}
          onRetry={() => {
            setFetchErr(null);
            loadMateri();
            loadKuis();
            loadStudents();
          }}
        />
      )}

      {/* Summary Stats */}
      <div className="admin-stats-grid">
        {stats.map((s) => (
          <div className="admin-stat-card" key={s.label}>
            <div className="astat-icon" style={{ background: s.bg, color: s.color }}>
              {s.icon}
            </div>
            <div>
              <div className="astat-val">{loading ? "…" : s.value}</div>
              <div className="astat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        {TABS.map((t) => (
          <button key={t.key} className={`admin-tab-btn ${activeTab === t.key ? "admin-tab-active" : ""}`} onClick={() => setActiveTab(t.key)}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="admin-content">
        {loading ? (
          <Spinner />
        ) : (
          <>
            {activeTab === "materi" && <MateriSection materis={materis} reload={reload} />}
            {activeTab === "kuis" && <KuisSection kuiss={kuiss} reload={reload} />}
            {activeTab === "nilai" && <NilaiSection kuiss={kuiss} students={students} loadingStudents={loadingStudents} reloadStudents={loadStudents} />}
          </>
        )}
      </div>
    </div>
  );
}
