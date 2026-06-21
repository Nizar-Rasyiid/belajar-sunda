import { useState, useEffect, useCallback } from "react";
import "./AdminDashboard.css";

/* ─── Constants ─────────────────────────────────────────────── */
const LEVEL_LIST = ["Dasar", "Menengah", "Lanjutan"];
const CATEGORY_LIST = ["Kosakata", "Cerita Rakyat", "Lagu", "Permainan", "Aksara", "Budaya"];
const INSIGHT_TYPES = {
  grammar: "Tata Bahasa",
  pronunciation: "Pengucapan",
  cultural: "Budaya",
  usage: "Penggunaan",
  expression: "Ekspresi",
};
const INSIGHT_KEYS = Object.keys(INSIGHT_TYPES);
const TAB_LIST = ["dashboard", "chapters", "kuis", "siswa", "laporan"];

/* ─── API helpers ────────────────────────────────────────────── */
async function apiFetch(url, opts = {}) {
  try {
    const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
    const text = await res.text();
    if (!text) throw new Error("Server tidak merespon");
    const json = JSON.parse(text);
    if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
    return json.data;
  } catch (e) {
    throw new Error(e.message || "Gagal menghubungi server");
  }
}

const api = {
  // Materi
  getMateri: () => apiFetch("/api/materi"),
  addMateri: (body) => apiFetch("/api/materi", { method: "POST", body: JSON.stringify(body) }),
  editMateri: (id, body) => apiFetch(`/api/materi/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delMateri: (id) => apiFetch(`/api/materi/${id}`, { method: "DELETE" }),

  // Chapters & Categories
  getChapters: () => apiFetch("/api/chapters"),
  addChapter: (body) => apiFetch("/api/chapters", { method: "POST", body: JSON.stringify(body) }),
  editChapter: (id, body) => apiFetch(`/api/chapters/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delChapter: (id) => apiFetch(`/api/chapters/${id}`, { method: "DELETE" }),

  getCategoriesByChapter: (chapterId) => apiFetch(`/api/chapters/${chapterId}/categories`),
  addCategory: (chapterId, body) => apiFetch(`/api/chapters/${chapterId}/categories`, { method: "POST", body: JSON.stringify(body) }),
  editCategory: (id, body) => apiFetch(`/api/categories/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delCategory: (id) => apiFetch(`/api/categories/${id}`, { method: "DELETE" }),

  getMateriByCategory: (categoryId) => apiFetch(`/api/categories/${categoryId}/materi`),
  addMateriToCategory: (categoryId, body) => apiFetch(`/api/categories/${categoryId}/materi`, { method: "POST", body: JSON.stringify(body) }),

  // Kuis
  getKuis: () => apiFetch("/api/kuis"),
  addKuis: (body) => apiFetch("/api/kuis", { method: "POST", body: JSON.stringify(body) }),
  editKuis: (id, body) => apiFetch(`/api/kuis/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delKuis: (id) => apiFetch(`/api/kuis/${id}`, { method: "DELETE" }),

  // Soal
  getSoal: (id) => apiFetch(`/api/kuis/${id}/soal`),
  addSoal: (id, body) => apiFetch(`/api/kuis/${id}/soal`, { method: "POST", body: JSON.stringify(body) }),
  editSoal: (id, body) => apiFetch(`/api/soal/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delSoal: (id) => apiFetch(`/api/soal/${id}`, { method: "DELETE" }),

  // Students & Scores
  getStudents: () => apiFetch("/api/students"),
  addStudent: (body) => apiFetch("/api/students", { method: "POST", body: JSON.stringify(body) }),
  editStudent: (id, body) => apiFetch(`/api/students/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delStudent: (id) => apiFetch(`/api/students/${id}`, { method: "DELETE" }),
  updateScore: (studentId, kuisId, score) => apiFetch(`/api/students/${studentId}/scores/${kuisId}`, { method: "PUT", body: JSON.stringify({ score }) }),
};

/* ─── Utilities ─────────────────────────────────────────────── */
function Spinner() {
  return (
    <div className="spinner">
      <div className="spinner-spin" />
    </div>
  );
}

function Modal({ title, onClose, children, size = "md" }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-box modal-${size}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({ message, onConfirm, onCancel, dangerous = false }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <p>{message}</p>
        <div className="confirm-actions">
          <button className={`btn ${dangerous ? "btn-danger" : "btn-primary"}`} onClick={onConfirm}>
            Setuju
          </button>
          <button className="btn btn-secondary" onClick={onCancel}>
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}

function LevelBadge({ val }) {
  const bg = { Dasar: "#dbeafe", Menengah: "#fef3c7", Lanjutan: "#fee2e2" };
  const txt = { Dasar: "#0284c7", Menengah: "#ca8a04", Lanjutan: "#dc2626" };
  return <span style={{ background: bg[val], color: txt[val], padding: "4px 8px", borderRadius: "4px", fontSize: "12px", fontWeight: "600" }}>{val}</span>;
}

function ImageUploadField({ value, onChange, label = "Gambar Soal" }) {
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      onChange(ev.target?.result || "");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="image-upload-field">
      <label>{label}</label>
      <div className="upload-area">
        <input type="file" accept="image/*" onChange={handleImageUpload} className="file-input" />
        {value && <div className="image-preview" style={{ backgroundImage: `url(${value})` }} />}
        {!value && <div className="upload-placeholder">📸 Klik untuk unggah gambar</div>}
      </div>
      {value && (
        <button type="button" className="btn btn-sm btn-danger" style={{ marginTop: "0.5rem" }} onClick={() => onChange("")}>
          Hapus Gambar
        </button>
      )}
    </div>
  );
}

/* ─── Dashboard Overview ─────────────────────────────────────── */
function DashboardOverview() {
  const [stats, setStats] = useState({ materi: 0, kuis: 0, students: 0, totalScores: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const [materis, kuiss, studentData] = await Promise.all([api.getMateri(), api.getKuis(), api.getStudents()]);
        const avgScore = studentData.reduce((sum, s) => sum + (s.quizScores || []).reduce((a, b) => a + (b || 0), 0) / (s.quizScores?.length || 1), 0) / studentData.length || 0;
        setStats({
          materi: materis.length,
          kuis: kuiss.length,
          students: studentData.length,
          totalScores: Math.round(avgScore),
        });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="dashboard-overview">
      <div className="stat-card">
        <div className="stat-icon">📚</div>
        <div className="stat-content">
          <div className="stat-value">{stats.materi}</div>
          <div className="stat-label">Materi</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-icon">✏️</div>
        <div className="stat-content">
          <div className="stat-value">{stats.kuis}</div>
          <div className="stat-label">Kuis</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-icon">👥</div>
        <div className="stat-content">
          <div className="stat-value">{stats.students}</div>
          <div className="stat-label">Siswa</div>
        </div>
      </div>
      <div className="stat-card">
        <div className="stat-icon">⭐</div>
        <div className="stat-content">
          <div className="stat-value">{stats.totalScores}</div>
          <div className="stat-label">Rata-rata Nilai</div>
        </div>
      </div>
    </div>
  );
}

/* ─── Materi Manager ─────────────────────────────────────────── */
function MateriManager() {
  const [materis, setMateris] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: "", desc: "", category: "Kosakata", level: "Dasar", duration: 10, icon: "📄" });
  const [search, setSearch] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Content management
  const [contentModal, setContentModal] = useState(null);
  const [selectedMateri, setSelectedMateri] = useState(null);
  const [content, setContent] = useState(null);
  const [contentLoading, setContentLoading] = useState(false);
  const [insights, setInsights] = useState([]);
  const [insightForm, setInsightForm] = useState({ title: "", note: "", type: "grammar" });
  const [editingInsight, setEditingInsight] = useState(null);

  const loadMateris = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getMateri();
      setMateris(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMateris();
  }, [loadMateris]);

  const openAdd = () => {
    setForm({ title: "", desc: "", category: "Kosakata", level: "Dasar", duration: 10, icon: "📄" });
    setModal("add");
  };

  const openEdit = (m) => {
    setForm({ ...m });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.title.trim()) return alert("Judul tidak boleh kosong");
    try {
      setSaveLoading(true);
      if (modal === "add") await api.addMateri(form);
      else await api.editMateri(form.id, form);
      setModal(null);
      loadMateris();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaveLoading(true);
      await api.delMateri(deleteId);
      setDeleteId(null);
      loadMateris();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  // Content Management
  const openContentEditor = useCallback(async (materiId) => {
    try {
      setContentLoading(true);
      setSelectedMateri(materiId);
      // Mock API - extend dengan getContent jika ada
      setContent({ id: null, materi_id: materiId, body: "", videoUrl: "", insights: [] });
      setInsights([]);
      setContentModal("content");
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setContentLoading(false);
    }
  }, []);

  const handleSaveContent = async () => {
    if (!content.body.trim() && !content.videoUrl) return alert("Isi atau video harus diisi");
    try {
      setSaveLoading(true);
      // POST/PUT content - extend dengan actual API call
      alert("Konten tersimpan!");
      setContentModal(null);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddInsight = async () => {
    if (!insightForm.title.trim() || !insightForm.note.trim()) return alert("Semua field harus diisi");
    try {
      setSaveLoading(true);
      // Mock add insight
      const newInsight = { id: Date.now(), ...insightForm, content_id: content.id };
      setInsights([...insights, newInsight]);
      setInsightForm({ title: "", note: "", type: "grammar" });
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteInsight = (insightId) => {
    setInsights(insights.filter((i) => i.id !== insightId));
  };

  const filtered = materis.filter((m) => m.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Spinner />;

  return (
    <div className="admin-panel">
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="toolbar">
        <input className="search" placeholder="🔍 Cari materi..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah Materi
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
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
                <td colSpan={7} className="empty">
                  Tidak ada materi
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
                <td>{m.duration} min</td>
                <td className="td-actions">
                  <button className="btn-icon btn-info" onClick={() => openContentEditor(m.id)} title="Kelola Konten">
                    📖
                  </button>
                  <button className="btn-icon btn-info" onClick={() => openEdit(m)} title="Edit">
                    ✏️
                  </button>
                  <button className="btn-icon btn-danger" onClick={() => setDeleteId(m.id)} title="Hapus">
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tambah/Edit Materi Modal */}
      {modal && (
        <Modal title={modal === "add" ? "Tambah Materi" : "Edit Materi"} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="field-row-2">
              <div className="form-field">
                <label>Icon</label>
                <input maxLength={2} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Durasi (menit) *</label>
                <input type="number" min={1} value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
              </div>
            </div>
            <div className="form-field full">
              <label>Judul Materi *</label>
              <input value={form.title} placeholder="Masukkan judul materi..." onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Deskripsi</label>
              <textarea rows={3} value={form.desc} placeholder="Masukkan deskripsi..." onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            </div>
            <div className="field-row-2">
              <div className="form-field">
                <label>Kategori</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORY_LIST.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Level</label>
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                  {LEVEL_LIST.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.title.trim()}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {/* Content Editor Modal */}
      {contentModal === "content" && content && (
        <Modal title="📖 Kelola Konten Materi" onClose={() => setContentModal(null)} size="xl">
          <div className="form-fields">
            <div className="form-field full">
              <label>Isi Materi</label>
              <textarea rows={6} value={content.body} onChange={(e) => setContent({ ...content, body: e.target.value })} placeholder="Tulis isi materi di sini..." />
            </div>

            <div className="form-field full">
              <label>YouTube Video Link</label>
              <input value={content.videoUrl || ""} onChange={(e) => setContent({ ...content, videoUrl: e.target.value })} placeholder="Paste link YouTube (contoh: https://www.youtube.com/watch?v=dQw4w9WgXcQ)" />
              <small style={{ color: "#6b7280", marginTop: "0.5rem", display: "block" }}>Atau cukup paste ID video (contoh: dQw4w9WgXcQ)</small>
            </div>

            {content.videoUrl && (
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ marginBottom: "0.5rem", display: "block" }}>Preview Video</label>
                <div style={{ position: "relative", width: "100%", paddingBottom: "56.25%", background: "#000" }}>
                  <iframe
                    style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
                    src={`https://www.youtube.com/embed/${content.videoUrl.length === 11 ? content.videoUrl : content.videoUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/)?.[1]}`}
                    title="YouTube video"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            <h4 style={{ marginTop: "1.5rem", marginBottom: "0.5rem" }}>📸 Gambar Materi</h4>
            <ImageUploadField value={content.materiImage || ""} onChange={(v) => setContent({ ...content, materiImage: v })} label="Upload Gambar" />

            <h4 style={{ marginTop: "1.5rem", marginBottom: "0.5rem" }}>💡 Language Insights</h4>
            <div className="form-fields" style={{ border: "1px solid #e5e7eb", padding: "1rem", borderRadius: "6px" }}>
              <div className="field-row-2">
                <div className="form-field">
                  <label>Judul Insight *</label>
                  <input value={insightForm.title} onChange={(e) => setInsightForm({ ...insightForm, title: e.target.value })} placeholder="Contoh: Pengucapan 'eu'" />
                </div>
                <div className="form-field">
                  <label>Tipe</label>
                  <select value={insightForm.type} onChange={(e) => setInsightForm({ ...insightForm, type: e.target.value })}>
                    {INSIGHT_KEYS.map((t) => (
                      <option key={t} value={t}>
                        {INSIGHT_TYPES[t]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-field full">
                <label>Catatan *</label>
                <textarea rows={2} value={insightForm.note} onChange={(e) => setInsightForm({ ...insightForm, note: e.target.value })} placeholder="Jelaskan insight ini..." />
              </div>
              <button className="btn btn-sm btn-primary" onClick={handleAddInsight} disabled={saveLoading}>
                + Tambah Insight
              </button>
            </div>

            {insights.length > 0 && (
              <div style={{ marginTop: "1rem" }}>
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    style={{
                      padding: "0.75rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "6px",
                      marginBottom: "0.5rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                        <strong>{insight.title}</strong>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.5rem",
                            background: "#dbeafe",
                            color: "#0369a1",
                            borderRadius: "4px",
                            fontWeight: "600",
                          }}
                        >
                          {INSIGHT_TYPES[insight.type]}
                        </span>
                      </div>
                      <small style={{ color: "#6b7280" }}>{insight.note}</small>
                    </div>
                    <button className="btn-icon btn-danger btn-sm" onClick={() => handleDeleteInsight(insight.id)}>
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setContentModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSaveContent} disabled={saveLoading}>
              {saveLoading ? "Menyimpan..." : "Simpan Konten"}
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Hapus materi ini?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} dangerous />}
    </div>
  );
}

/* ─── Chapters, Categories & Materi Manager ────────────────────────── */
function ChaptersManager() {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteType, setDeleteType] = useState(null);

  const loadChapters = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getChapters();
      setChapters(data);
      if (data.length > 0) {
        setSelectedChapter(data[0].id);
        if (data[0].categories?.length > 0) {
          setSelectedCategory(data[0].categories[0].id);
        }
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChapters();
  }, [loadChapters]);

  const openAddChapter = () => {
    setForm({ title: "", desc: "" });
    setModal("chapter");
  };

  const openEditChapter = (ch) => {
    setForm({ ...ch });
    setModal("chapter");
  };

  const openAddCategory = () => {
    setForm({ name: "", icon: "📚" });
    setModal("category");
  };

  const openEditCategory = (cat) => {
    setForm({ ...cat });
    setModal("category");
  };

  const openAddMateri = () => {
    setForm({ title: "", desc: "", level: "Dasar", duration: 10, icon: "📄" });
    setModal("materi");
  };

  const openEditMateri = (m) => {
    setForm({ ...m });
    setModal("materi");
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      if (modal === "chapter") {
        if (form.id) {
          await api.editChapter(form.id, form);
        } else {
          await api.addChapter(form);
        }
      } else if (modal === "category") {
        if (form.id) {
          await api.editCategory(form.id, form);
        } else {
          await api.addCategory(selectedChapter, form);
        }
      } else if (modal === "materi") {
        if (form.id) {
          await api.editMateri(form.id, form);
        } else {
          await api.addMateriToCategory(selectedCategory, form);
        }
      }
      setModal(null);
      loadChapters();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaveLoading(true);
      if (deleteType === "chapter") {
        await api.delChapter(deleteId);
      } else if (deleteType === "category") {
        await api.delCategory(deleteId);
      } else if (deleteType === "materi") {
        await api.delMateri(deleteId);
      }
      setDeleteId(null);
      setDeleteType(null);
      loadChapters();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const currentChapter = chapters.find((c) => c.id === selectedChapter);
  const currentCategory = currentChapter?.categories?.find((ca) => ca.id === selectedCategory);
  const materials = currentCategory?.materials || [];

  if (loading) return <Spinner />;

  return (
    <div className="admin-panel">
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="chapters-manager">
        {/* Chapters List */}
        <div className="chapters-list-panel">
          <div className="panel-header">
            <h3>📚 Bab</h3>
            <button className="btn btn-sm btn-primary" onClick={openAddChapter}>
              + Bab
            </button>
          </div>
          <div className="chapters-list">
            {chapters.map((ch) => (
              <div key={ch.id} className={`chapter-item ${selectedChapter === ch.id ? "active" : ""}`} onClick={() => setSelectedChapter(ch.id)}>
                <div className="item-content">
                  <div className="item-title">{ch.title}</div>
                  <div className="item-meta">{ch.categories?.length || 0} kategori</div>
                </div>
                <div className="item-actions">
                  <button
                    className="btn-icon btn-sm btn-info"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditChapter(ch);
                    }}
                  >
                    ✏️
                  </button>
                  <button
                    className="btn-icon btn-sm btn-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(ch.id);
                      setDeleteType("chapter");
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories List */}
        <div className="categories-list-panel">
          <div className="panel-header">
            <h3>🏷️ Kategori</h3>
            <button className="btn btn-sm btn-primary" onClick={openAddCategory} disabled={!selectedChapter}>
              + Kategori
            </button>
          </div>
          {selectedChapter && (
            <div className="categories-list">
              {currentChapter?.categories?.map((cat) => (
                <div key={cat.id} className={`category-item ${selectedCategory === cat.id ? "active" : ""}`} onClick={() => setSelectedCategory(cat.id)}>
                  <div className="item-content">
                    <div className="item-icon">{cat.icon}</div>
                    <div>
                      <div className="item-title">{cat.name}</div>
                      <div className="item-meta">{cat.materials?.length || 0} materi</div>
                    </div>
                  </div>
                  <div className="item-actions">
                    <button
                      className="btn-icon btn-sm btn-info"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditCategory(cat);
                      }}
                    >
                      ✏️
                    </button>
                    <button
                      className="btn-icon btn-sm btn-danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(cat.id);
                        setDeleteType("category");
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              {currentChapter?.categories?.length === 0 && <p className="empty-msg">Belum ada kategori</p>}
            </div>
          )}
        </div>

        {/* Materi List */}
        <div className="materi-list-panel">
          <div className="panel-header">
            <h3>📄 Materi</h3>
            <button className="btn btn-sm btn-primary" onClick={openAddMateri} disabled={!selectedCategory}>
              + Materi
            </button>
          </div>
          {selectedCategory && (
            <div className="materi-list">
              {materials.map((m) => (
                <div key={m.id} className="materi-item">
                  <div className="item-content">
                    <div className="item-header">
                      <span className="item-icon">{m.icon}</span>
                      <div className="item-main">
                        <div className="item-title">{m.title}</div>
                        <div className="item-desc">{m.desc}</div>
                      </div>
                    </div>
                    <div className="item-meta">
                      <span className="meta-level">{m.level}</span>
                      <span className="meta-duration">⏱️ {m.duration} min</span>
                    </div>
                  </div>
                  <div className="item-actions">
                    <button className="btn-icon btn-sm btn-info" onClick={() => openEditMateri(m)}>
                      ✏️
                    </button>
                    <button
                      className="btn-icon btn-sm btn-danger"
                      onClick={() => {
                        setDeleteId(m.id);
                        setDeleteType("materi");
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
              {materials.length === 0 && <p className="empty-msg">Belum ada materi</p>}
            </div>
          )}
        </div>
      </div>

      {/* Chapter Modal */}
      {modal === "chapter" && (
        <Modal title={form.id ? "Edit Bab" : "Tambah Bab"} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="form-field full">
              <label>Judul Bab *</label>
              <input value={form.title || ""} placeholder="Contoh: Bab 1: Pengenalan Dasar" onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Deskripsi</label>
              <textarea rows={2} value={form.desc || ""} placeholder="Deskripsi bab..." onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.title?.trim()}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {/* Category Modal */}
      {modal === "category" && (
        <Modal title={form.id ? "Edit Kategori" : "Tambah Kategori"} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="field-row-2">
              <div className="form-field">
                <label>Icon</label>
                <input maxLength={2} value={form.icon || ""} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Nama Kategori *</label>
                <input value={form.name || ""} placeholder="Contoh: Kosakata" onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.name?.trim()}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {/* Materi Modal */}
      {modal === "materi" && (
        <Modal title={form.id ? "Edit Materi" : "Tambah Materi"} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="field-row-2">
              <div className="form-field">
                <label>Icon</label>
                <input maxLength={2} value={form.icon || ""} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Durasi (menit)</label>
                <input type="number" min={1} value={form.duration || 10} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} />
              </div>
            </div>
            <div className="form-field full">
              <label>Judul Materi *</label>
              <input value={form.title || ""} placeholder="Judul materi..." onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Deskripsi</label>
              <textarea rows={2} value={form.desc || ""} placeholder="Deskripsi materi..." onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            </div>
            <div className="form-field">
              <label>Level</label>
              <select value={form.level || "Dasar"} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                {LEVEL_LIST.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.title?.trim()}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {deleteId && (
        <ConfirmDialog
          message={`Hapus ${deleteType === "chapter" ? "bab" : deleteType === "category" ? "kategori" : "materi"} ini?`}
          onConfirm={handleDelete}
          onCancel={() => {
            setDeleteId(null);
            setDeleteType(null);
          }}
          dangerous
        />
      )}
    </div>
  );
}

/* ─── Kuis & Soal Manager ──────────────────────────────────── */
function KuisManager() {
  const [kuiss, setKuiss] = useState([]);
  const [selectedKuis, setSelectedKuis] = useState(null);
  const [soals, setSoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    id: null,
    title: "",
    desc: "",
    level: "Dasar",
    totalSoal: 5,
    coverImage: "",
    icon: "📝",
  });
  const [soalForm, setSoalForm] = useState({
    no: 1,
    soal: "",
    opsi: ["", "", "", ""],
    jawaban: "",
    hints: "",
    imageUrl: "",
  });
  const [editingSoal, setEditingSoal] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadKuiss();
  }, []);

  const loadKuiss = async () => {
    try {
      setLoading(true);
      const data = await api.getKuis();
      setKuiss(data);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectKuis = useCallback(async (kuisId) => {
    try {
      setSelectedKuis(kuisId);
      const data = await api.getSoal(kuisId);
      setSoals(data);
    } catch (e) {
      alert("Error: " + e.message);
    }
  }, []);

  const openAddKuis = () => {
    setForm({ id: null, title: "", desc: "", level: "Dasar", totalSoal: 5, coverImage: "", icon: "📝" });
    setModal("kuis");
  };

  const openEditKuis = (k) => {
    setForm({ ...k });
    setModal("kuis");
  };

  const handleSaveKuis = async () => {
    if (!form.title.trim()) return alert("Judul tidak boleh kosong");
    try {
      setSaveLoading(true);
      if (form.id) {
        await api.editKuis(form.id, form);
      } else {
        await api.addKuis(form);
      }
      setModal(null);
      loadKuiss();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const openAddSoal = () => {
    setSoalForm({ no: (soals.length || 0) + 1, soal: "", opsi: ["", "", "", ""], jawaban: "", hints: "", imageUrl: "" });
    setEditingSoal("add");
  };

  const openEditSoal = (soal) => {
    setSoalForm({ ...soal, opsi: Array.isArray(soal.opsi) ? soal.opsi : JSON.parse(soal.opsi) });
    setEditingSoal(soal.id);
  };

  const handleSaveSoal = async () => {
    if (!soalForm.soal.trim() || soalForm.opsi.some((o) => !o.trim())) return alert("Semua opsi harus diisi");
    if (!soalForm.jawaban.trim()) return alert("Jawaban harus diisi");

    try {
      setSaveLoading(true);
      const payload = { ...soalForm, jawaban: soalForm.jawaban.trim() };
      if (editingSoal === "add") {
        const newSoal = await api.addSoal(selectedKuis, payload);
        setSoals([...soals, newSoal]);
      } else {
        const updated = await api.editSoal(editingSoal, payload);
        setSoals(soals.map((s) => (s.id === editingSoal ? updated : s)));
      }
      setEditingSoal(null);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteKuis = async () => {
    try {
      setSaveLoading(true);
      await api.delKuis(deleteId);
      setDeleteId(null);
      setSelectedKuis(null);
      setSoals([]);
      loadKuiss();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteSoal = async (soalId) => {
    if (!confirm("Hapus soal ini?")) return;
    try {
      await api.delSoal(soalId);
      setSoals(soals.filter((s) => s.id !== soalId));
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const filtered = kuiss.filter((k) => k.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Spinner />;

  return (
    <div className="admin-panel">
      <div className="kuis-layout">
        <div className="kuis-sidebar">
          <div className="toolbar">
            <input className="search" placeholder="🔍 Cari kuis..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="btn btn-primary btn-sm" onClick={openAddKuis}>
              + Kuis
            </button>
          </div>

          <div className="kuis-list">
            {filtered.length === 0 && <p className="empty-msg">Tidak ada kuis</p>}
            {filtered.map((k) => (
              <div key={k.id} className={`kuis-item ${selectedKuis === k.id ? "active" : ""}`} onClick={() => handleSelectKuis(k.id)}>
                <div className="kuis-item-header">
                  <span className="kuis-icon">{k.icon}</span>
                  <div className="kuis-item-info">
                    <div className="kuis-item-title">{k.title}</div>
                    <div className="kuis-item-meta">{k.totalSoal} soal</div>
                  </div>
                </div>
                <div className="kuis-item-actions">
                  <button
                    className="btn-icon btn-sm btn-info"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditKuis(k);
                    }}
                  >
                    ✏️
                  </button>
                  <button
                    className="btn-icon btn-sm btn-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(k.id);
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="kuis-content">
          {selectedKuis && (
            <>
              <div className="soal-header">
                <h3>Daftar Soal</h3>
                <button className="btn btn-primary btn-sm" onClick={openAddSoal}>
                  + Soal
                </button>
              </div>

              {soals.length === 0 && <p className="empty-msg">Belum ada soal untuk kuis ini</p>}

              <div className="soals-list">
                {soals.map((soal) => (
                  <div key={soal.id} className="soal-card">
                    <div className="soal-card-header">
                      <h4>
                        No. {soal.no}: {soal.soal}
                      </h4>
                      <div className="soal-card-actions">
                        <button className="btn-icon btn-info" onClick={() => openEditSoal(soal)}>
                          ✏️
                        </button>
                        <button className="btn-icon btn-danger" onClick={() => handleDeleteSoal(soal.id)}>
                          🗑️
                        </button>
                      </div>
                    </div>
                    {soal.imageUrl && <div className="soal-image-preview" style={{ backgroundImage: `url(${soal.imageUrl})` }} />}
                    <div className="soal-opsi">
                      {(Array.isArray(soal.opsi) ? soal.opsi : JSON.parse(soal.opsi)).map((op, i) => (
                        <div key={i} className={`opsi-item ${soal.jawaban === op ? "jawaban" : ""}`}>
                          {String.fromCharCode(65 + i)}. {op}
                        </div>
                      ))}
                    </div>
                    {soal.hints && <div className="soal-hints">💡 {soal.hints}</div>}
                  </div>
                ))}
              </div>
            </>
          )}

          {!selectedKuis && (
            <div className="empty-msg" style={{ textAlign: "center" }}>
              Pilih kuis untuk melihat soalnya
            </div>
          )}
        </div>
      </div>

      {/* Kuis Modal */}
      {modal === "kuis" && (
        <Modal title={form.id ? "Edit Kuis" : "Tambah Kuis"} onClose={() => setModal(null)} size="lg">
          <div className="form-fields">
            <div className="field-row-2">
              <div className="form-field">
                <label>Icon</label>
                <input maxLength={2} value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
              </div>
              <div className="form-field">
                <label>Judul Kuis *</label>
                <input value={form.title} placeholder="Masukkan judul kuis..." onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
            </div>

            <ImageUploadField value={form.coverImage} onChange={(v) => setForm({ ...form, coverImage: v })} label="Cover Gambar Kuis" />

            <div className="form-field full">
              <label>Deskripsi</label>
              <textarea rows={3} value={form.desc} placeholder="Masukkan deskripsi kuis..." onChange={(e) => setForm({ ...form, desc: e.target.value })} />
            </div>

            <div className="field-row-2">
              <div className="form-field">
                <label>Level</label>
                <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                  {LEVEL_LIST.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label>Total Soal</label>
                <input type="number" min={1} value={form.totalSoal} onChange={(e) => setForm({ ...form, totalSoal: Number(e.target.value) })} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSaveKuis} disabled={saveLoading || !form.title.trim()}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {/* Soal Modal */}
      {editingSoal && (
        <Modal title={editingSoal === "add" ? "Tambah Soal" : "Edit Soal"} onClose={() => setEditingSoal(null)} size="lg">
          <div className="form-fields">
            <div className="field-row-2">
              <div className="form-field">
                <label>Nomor Soal</label>
                <input type="number" min={1} value={soalForm.no} onChange={(e) => setSoalForm({ ...soalForm, no: Number(e.target.value) })} />
              </div>
            </div>

            <div className="form-field full">
              <label>Pertanyaan *</label>
              <textarea rows={2} value={soalForm.soal} placeholder="Masukkan pertanyaan..." onChange={(e) => setSoalForm({ ...soalForm, soal: e.target.value })} />
            </div>

            <ImageUploadField value={soalForm.imageUrl} onChange={(v) => setSoalForm({ ...soalForm, imageUrl: v })} label="Gambar Soal (Opsional)" />

            <h4 style={{ margin: "1rem 0 0.5rem 0" }}>Pilihan Jawaban *</h4>
            {soalForm.opsi.map((op, i) => (
              <div key={i} className="form-field full">
                <label>{String.fromCharCode(65 + i)}</label>
                <input
                  value={op}
                  placeholder={`Opsi ${String.fromCharCode(65 + i)}...`}
                  onChange={(e) => {
                    const newOpsi = [...soalForm.opsi];
                    newOpsi[i] = e.target.value;
                    setSoalForm({ ...soalForm, opsi: newOpsi });
                  }}
                />
              </div>
            ))}

            <div className="form-field full">
              <label>Jawaban Benar *</label>
              <select value={soalForm.jawaban} onChange={(e) => setSoalForm({ ...soalForm, jawaban: e.target.value })}>
                <option value="">-- Pilih Jawaban --</option>
                {soalForm.opsi.map(
                  (op, i) =>
                    op.trim() && (
                      <option key={i} value={op}>
                        {String.fromCharCode(65 + i)}. {op}
                      </option>
                    ),
                )}
              </select>
            </div>

            <div className="form-field full">
              <label>Hints (Petunjuk)</label>
              <textarea rows={2} value={soalForm.hints} placeholder="Masukkan petunjuk untuk siswa..." onChange={(e) => setSoalForm({ ...soalForm, hints: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setEditingSoal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSaveSoal} disabled={saveLoading}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Hapus kuis ini?" onConfirm={handleDeleteKuis} onCancel={() => setDeleteId(null)} dangerous />}
    </div>
  );
}

/* ─── Siswa & Nilai Manager ────────────────────────────────── */
function SiswaManager() {
  const [students, setStudents] = useState([]);
  const [kuiss, setKuiss] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", kelas: "", materiSelesai: 0 });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [editScore, setEditScore] = useState(null);
  const [scoreValue, setScoreValue] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentData, kuisData] = await Promise.all([api.getStudents(), api.getKuis()]);
      setStudents(studentData);
      setKuiss(kuisData);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setForm({ name: "", kelas: "", materiSelesai: 0 });
    setEditingId(null);
    setModal("siswa");
  };

  const openEdit = (s) => {
    setForm({ ...s });
    setEditingId(s.id);
    setModal("siswa");
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.kelas.trim()) return alert("Semua field harus diisi");
    try {
      setSaveLoading(true);
      if (editingId) {
        await api.editStudent(editingId, form);
      } else {
        await api.addStudent(form);
      }
      setModal(null);
      loadData();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteSiswa = async () => {
    try {
      setSaveLoading(true);
      await api.delStudent(deleteId);
      setDeleteId(null);
      loadData();
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleUpdateScore = async (studentId, kuisId, value) => {
    try {
      await api.updateScore(studentId, kuisId, Number(value));
      loadData();
      setEditScore(null);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const filtered = students.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.kelas.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Spinner />;

  return (
    <div className="admin-panel">
      <div className="toolbar">
        <input className="search" placeholder="🔍 Cari siswa..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-primary" onClick={openAdd}>
          + Tambah Siswa
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nama Siswa</th>
              <th>Kelas</th>
              <th>Materi Selesai</th>
              {kuiss.map((k) => (
                <th key={k.id} style={{ minWidth: "80px" }}>
                  {k.title?.substring(0, 15)}
                </th>
              ))}
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5 + kuiss.length} className="empty">
                  Tidak ada data siswa
                </td>
              </tr>
            )}
            {filtered.map((s, i) => (
              <tr key={s.id}>
                <td className="td-num">{i + 1}</td>
                <td>
                  <strong>{s.name}</strong>
                </td>
                <td>{s.kelas}</td>
                <td>{s.materiSelesai}</td>
                {kuiss.map((k) => {
                  const scoreIdx = kuiss.findIndex((kk) => kk.id === k.id);
                  const score = s.quizScores?.[scoreIdx];
                  return (
                    <td
                      key={k.id}
                      className="score-cell"
                      onClick={() => {
                        setEditScore(`${s.id}-${k.id}`);
                        setScoreValue(score?.toString() || "");
                      }}
                    >
                      {editScore === `${s.id}-${k.id}` ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          priority="high"
                          autoFocus
                          value={scoreValue}
                          onChange={(e) => setScoreValue(e.target.value)}
                          onBlur={() => handleUpdateScore(s.id, k.id, scoreValue || 0)}
                          onKeyDown={(e) => e.key === "Enter" && handleUpdateScore(s.id, k.id, scoreValue || 0)}
                          style={{ width: "100%", padding: "4px", textAlign: "center" }}
                        />
                      ) : (
                        <span className={score ? (score >= 70 ? "score-good" : "score-ok") : "score-none"}>{score ?? "-"}</span>
                      )}
                    </td>
                  );
                })}
                <td className="td-actions">
                  <button className="btn-icon btn-info" onClick={() => openEdit(s)}>
                    ✏️
                  </button>
                  <button className="btn-icon btn-danger" onClick={() => setDeleteId(s.id)}>
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal === "siswa" && (
        <Modal title={editingId ? "Edit Siswa" : "Tambah Siswa"} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="form-field full">
              <label>Nama Siswa *</label>
              <input value={form.name} placeholder="Masukkan nama siswa..." onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Kelas *</label>
              <input value={form.kelas} placeholder="Contoh: Kelas 5A" onChange={(e) => setForm({ ...form, kelas: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Materi Selesai</label>
              <input type="number" min={0} value={form.materiSelesai} onChange={(e) => setForm({ ...form, materiSelesai: Number(e.target.value) })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.name.trim() || !form.kelas.trim()}>
              {saveLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Hapus siswa ini?" onConfirm={handleDeleteSiswa} onCancel={() => setDeleteId(null)} dangerous />}
    </div>
  );
}

/* ─── Laporan Quiz ────────────────────────────────────────── */
function LaporanQuiz() {
  const [students, setStudents] = useState([]);
  const [kuiss, setKuiss] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentData, kuisData] = await Promise.all([api.getStudents(), api.getKuis()]);
      setStudents(studentData);
      setKuiss(kuisData);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;

  const calculateStats = (scores) => {
    const valid = scores.filter((s) => s !== null);
    if (valid.length === 0) return { avg: 0, min: 0, max: 0 };
    return {
      avg: Math.round(valid.reduce((a, b) => a + b, 0) / valid.length),
      min: Math.min(...valid),
      max: Math.max(...valid),
    };
  };

  return (
    <div className="admin-panel">
      <h3>Laporan Hasil Kuis</h3>

      {kuiss.map((kuis) => {
        const kuisIdx = kuiss.indexOf(kuis);
        const allScores = students.map((s) => s.quizScores?.[kuisIdx]).filter((s) => s !== null);
        const stats = calculateStats(students.map((s) => s.quizScores?.[kuisIdx]));

        return (
          <div key={kuis.id} className="laporan-section">
            <div className="laporan-header">
              <h4>
                {kuis.icon} {kuis.title}
              </h4>
              <div className="laporan-stats">
                <div className="stat-mini">
                  <span className="stat-label">Rata-rata</span>
                  <span className="stat-value">{stats.avg}</span>
                </div>
                <div className="stat-mini">
                  <span className="stat-label">Tertinggi</span>
                  <span className="stat-value">{stats.max}</span>
                </div>
                <div className="stat-mini">
                  <span className="stat-label">Terendah</span>
                  <span className="stat-value">{stats.min}</span>
                </div>
              </div>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nama Siswa</th>
                  <th>Kelas</th>
                  <th>Nilai</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const score = s.quizScores?.[kuisIdx];
                  let status = "Belum Mengerjakan";
                  if (score !== null && score !== undefined) {
                    status = score >= 70 ? "Lulus" : "Perlu Perbaikan";
                  }

                  return (
                    <tr key={s.id}>
                      <td>{i + 1}</td>
                      <td>{s.name}</td>
                      <td>{s.kelas}</td>
                      <td>
                        <strong className={score !== null ? (score >= 70 ? "text-success" : "text-warning") : "text-muted"}>{score !== null ? score : "-"}</strong>
                      </td>
                      <td>
                        <span className={`badge badge-${status === "Lulus" ? "success" : status === "Perlu Perbaikan" ? "warning" : "secondary"}`}>{status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Main Admin Component ────────────────────────────────── */
export default function AdminDashboard() {
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>🎓 Admin Dashboard</h1>
        <p>Kelola materi, kuis, siswa, dan nilai</p>
      </header>

      <nav className="tab-nav">
        {TAB_LIST.map((t) => (
          <button key={t} className={`tab-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t === "dashboard" && "📊 Dashboard"}
            {t === "chapters" && "📚 Bab & Materi"}
            {t === "kuis" && "✏️ Kuis & Soal"}
            {t === "siswa" && "👥 Siswa & Nilai"}
            {t === "laporan" && "📈 Laporan"}
          </button>
        ))}
      </nav>

      <div className="admin-content">
        {tab === "dashboard" && <DashboardOverview />}
        {tab === "chapters" && <ChaptersManager />}
        {tab === "kuis" && <KuisManager />}
        {tab === "siswa" && <SiswaManager />}
        {tab === "laporan" && <LaporanQuiz />}
      </div>
    </div>
  );
}
