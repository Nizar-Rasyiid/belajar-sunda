import { useState, useEffect, useCallback } from "react";
import "./AdminDashboard.css";

/* ─── Constants ─────────────────────────────────────────────── */
const LEVEL_LIST = ["Dasar", "Menengah", "Lanjutan"];
const CATEGORY_LIST = ["Kosakata", "Cerita Rakyat", "Lagu", "Permainan", "Aksara", "Budaya"];
const INSIGHT_TYPES = ["grammar", "pronunciation", "cultural", "usage", "expression"];

/* ─── API helpers ────────────────────────────────────────────── */
async function apiFetch(url, opts = {}) {
  try {
    const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
    const text = await res.text();

    if (!text) {
      throw new Error("Server tidak merespon");
    }

    const json = JSON.parse(text);

    if (!res.ok || !json.ok) {
      throw new Error(json.error || `HTTP ${res.status}`);
    }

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

  // Materi Content
  getContent: (id) => apiFetch(`/api/materi/${id}/content`),
  saveContent: (id, body) => apiFetch(`/api/materi/${id}/content`, { method: "POST", body: JSON.stringify(body) }),

  // Language Insights
  addInsight: (id, body) => apiFetch(`/api/materi/${id}/insights`, { method: "POST", body: JSON.stringify(body) }),
  editInsight: (id, body) => apiFetch(`/api/insights/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delInsight: (id) => apiFetch(`/api/insights/${id}`, { method: "DELETE" }),

  // Kuis
  getKuis: () => apiFetch("/api/kuis"),
  addKuis: (body) => apiFetch("/api/kuis", { method: "POST", body: JSON.stringify(body) }),
  editKuis: (id, body) => apiFetch(`/api/kuis/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delKuis: (id) => apiFetch(`/api/kuis/${id}`, { method: "DELETE" }),

  // Soal (Pertanyaan)
  getSoal: (id) => apiFetch(`/api/kuis/${id}/soal`),
  addSoal: (id, body) => apiFetch(`/api/kuis/${id}/soal`, { method: "POST", body: JSON.stringify(body) }),
  editSoal: (id, body) => apiFetch(`/api/soal/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  delSoal: (id) => apiFetch(`/api/soal/${id}`, { method: "DELETE" }),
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

/* ─── Section: Material Management ─────────────────────────── */
function MateriManager() {
  const [materis, setMateris] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: "", desc: "", category: "Kosakata", level: "Dasar", duration: 10, icon: "📄" });
  const [search, setSearch] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const loadMateris = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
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

      {deleteId && <ConfirmDialog message="Hapus materi ini?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} dangerous />}
    </div>
  );
}

/* ─── Section: Material Content Editor ──────────────────────── */
function MateriContentEditor() {
  const [materis, setMateris] = useState([]);
  const [selectedMateri, setSelectedMateri] = useState(null);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    api.getMateri().then(setMateris);
  }, []);

  const handleSelectMateri = useCallback(async (materiId) => {
    try {
      setLoading(true);
      const data = await api.getContent(materiId);
      setSelectedMateri(materiId);
      setContent(data);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSaveContent = async () => {
    try {
      setSaveLoading(true);
      await api.saveContent(selectedMateri, { body: content.body, videoUrl: content.videoUrl || "" });
      alert("Konten tersimpan!");
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="toolbar">
        <select className="select-field" value={selectedMateri || ""} onChange={(e) => handleSelectMateri(Number(e.target.value))}>
          <option value="">-- Pilih Materi --</option>
          {materis.map((m) => (
            <option key={m.id} value={m.id}>
              {m.icon} {m.title}
            </option>
          ))}
        </select>
      </div>

      {loading && <Spinner />}

      {content && (
        <div className="editor-wrap">
          <div className="editor-section">
            <label className="editor-label">Isi Materi</label>
            <textarea
              className="editor-textarea"
              rows={15}
              value={content.body}
              onChange={(e) => setContent({ ...content, body: e.target.value })}
              placeholder="Tulis materi di sini. Anda bisa menggunakan:&#10;- Paragraf normal&#10;- *teks tebal*&#10;- _teks miring_&#10;- Daftar poin (- item)"
            />
          </div>

          {selectedMateri && materis.find((m) => m.id === selectedMateri)?.category === "Lagu" && (
            <div className="editor-section">
              <label className="editor-label">YouTube Video Link</label>
              <input type="text" className="input-field" placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ" value={content.videoUrl || ""} onChange={(e) => setContent({ ...content, videoUrl: e.target.value })} />
              <small style={{ color: "#6b7280", marginTop: "0.5rem", display: "block" }}>Paste link YouTube lengkap atau ID video (cth: dQw4w9WgXcQ)</small>
            </div>
          )}

          <div className="editor-footer">
            <button className="btn btn-primary" onClick={handleSaveContent} disabled={saveLoading}>
              {saveLoading ? "Menyimpan..." : "Simpan Materi"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Section: Language Insights Manager ──────────────────────*/
function InsightsManager() {
  const [materis, setMateris] = useState([]);
  const [selectedMateri, setSelectedMateri] = useState(null);
  const [content, setContent] = useState(null);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: "", note: "", type: "grammar" });
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    api.getMateri().then(setMateris);
  }, []);

  const handleSelectMateri = useCallback(async (materiId) => {
    try {
      setLoading(true);
      const data = await api.getContent(materiId);
      setSelectedMateri(materiId);
      setContent(data);
      setInsights(data.insights || []);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const openAdd = () => {
    setForm({ title: "", note: "", type: "grammar" });
    setModal("add");
  };

  const openEdit = (insight) => {
    setForm({ ...insight });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.note.trim()) return alert("Semua field harus diisi");
    try {
      setSaveLoading(true);
      if (modal === "add") {
        const newInsight = await api.addInsight(selectedMateri, form);
        setInsights([...insights, newInsight]);
      } else {
        const updated = await api.editInsight(form.id, form);
        setInsights(insights.map((i) => (i.id === form.id ? updated : i)));
      }
      setModal(null);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaveLoading(true);
      await api.delInsight(deleteId);
      setInsights(insights.filter((i) => i.id !== deleteId));
      setDeleteId(null);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="toolbar">
        <select className="select-field" value={selectedMateri || ""} onChange={(e) => handleSelectMateri(Number(e.target.value))}>
          <option value="">-- Pilih Materi --</option>
          {materis.map((m) => (
            <option key={m.id} value={m.id}>
              {m.icon} {m.title}
            </option>
          ))}
        </select>
        {selectedMateri && (
          <button className="btn btn-primary" onClick={openAdd}>
            + Tambah Insight
          </button>
        )}
      </div>

      {loading && <Spinner />}

      {selectedMateri && (
        <div className="insights-list">
          {insights.length === 0 ? (
            <p className="empty-msg">Tidak ada insights untuk materi ini</p>
          ) : (
            insights.map((insight) => (
              <div key={insight.id} className="insight-card">
                <div className="insight-header">
                  <h4>{insight.title}</h4>
                  <span className="insight-badge">{insight.type}</span>
                </div>
                <p className="insight-note">{insight.note}</p>
                <div className="insight-actions">
                  <button className="btn-icon btn-info" onClick={() => openEdit(insight)}>
                    ✏️
                  </button>
                  <button className="btn-icon btn-danger" onClick={() => setDeleteId(insight.id)}>
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {modal && (
        <Modal title={modal === "add" ? "Tambah Language Insight" : "Edit Insight"} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="form-field full">
              <label>Judul Insight *</label>
              <input value={form.title} placeholder="Contoh: Pengucapan 'eu'" onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Catatan / Penjelasan *</label>
              <textarea rows={5} value={form.note} placeholder="Jelaskan detailnya..." onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Tipe Insight</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {INSIGHT_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.title.trim() || !form.note.trim()}>
              Simpan
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Hapus insight ini?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} dangerous />}
    </div>
  );
}

/* ─── Section: Quiz Questions Manager ──────────────────────── */
function SoalManager() {
  const [kuiss, setKuiss] = useState([]);
  const [selectedKuis, setSelectedKuis] = useState(null);
  const [soals, setSoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ no: 1, soal: "", opsi: ["", "", "", ""], jawaban: "", hints: "" });
  const [saveLoading, setSaveLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    api.getKuis().then(setKuiss);
  }, []);

  const handleSelectKuis = useCallback(async (kuisId) => {
    try {
      setLoading(true);
      const data = await api.getSoal(kuisId);
      setSelectedKuis(kuisId);
      setSoals(data);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const openAdd = () => {
    setForm({ no: (soals.length || 0) + 1, soal: "", opsi: ["", "", "", ""], jawaban: "", hints: "" });
    setModal("add");
  };

  const openEdit = (soal) => {
    setForm({ ...soal, opsi: Array.isArray(soal.opsi) ? soal.opsi : JSON.parse(soal.opsi) });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.soal.trim() || form.opsi.some((o) => !o.trim())) return alert("Semua opsi harus diisi");
    if (!form.jawaban.trim()) return alert("Jawaban harus diisi");

    try {
      setSaveLoading(true);
      const payload = { ...form, jawaban: form.jawaban.trim() };
      if (modal === "add") {
        const newSoal = await api.addSoal(selectedKuis, payload);
        setSoals([...soals, newSoal]);
      } else {
        const updated = await api.editSoal(form.id, payload);
        setSoals(soals.map((s) => (s.id === form.id ? updated : s)));
      }
      setModal(null);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setSaveLoading(true);
      await api.delSoal(deleteId);
      setSoals(soals.filter((s) => s.id !== deleteId));
      setDeleteId(null);
    } catch (e) {
      alert("Error: " + e.message);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <div className="toolbar">
        <select className="select-field" value={selectedKuis || ""} onChange={(e) => handleSelectKuis(Number(e.target.value))}>
          <option value="">-- Pilih Kuis --</option>
          {kuiss.map((k) => (
            <option key={k.id} value={k.id}>
              {k.icon} {k.title}
            </option>
          ))}
        </select>
        {selectedKuis && (
          <button className="btn btn-primary" onClick={openAdd}>
            + Tambah Soal
          </button>
        )}
      </div>

      {loading && <Spinner />}

      {selectedKuis && (
        <div className="soals-list">
          {soals.length === 0 ? (
            <p className="empty-msg">Belum ada soal untuk kuis ini</p>
          ) : (
            soals.map((soal, idx) => (
              <div key={soal.id} className="soal-card">
                <div className="soal-header">
                  <span className="soal-no">#{soal.no}</span>
                  <span className="soal-text">{soal.soal.substring(0, 80)}...</span>
                </div>
                <div className="soal-preview">
                  <div className="preview-label">Opsi:</div>
                  {(Array.isArray(soal.opsi) ? soal.opsi : JSON.parse(soal.opsi)).map((o, i) => (
                    <div key={i} className="preview-opsi">
                      {String.fromCharCode(65 + i)}) {o.substring(0, 50)}
                    </div>
                  ))}
                  <div className="preview-answer">
                    Jawaban: <strong>{soal.jawaban}</strong>
                  </div>
                </div>
                <div className="soal-actions">
                  <button className="btn-icon btn-info" onClick={() => openEdit(soal)}>
                    ✏️
                  </button>
                  <button className="btn-icon btn-danger" onClick={() => setDeleteId(soal.id)}>
                    🗑️
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {modal && (
        <Modal title={modal === "add" ? "Tambah Soal" : "Edit Soal"} size="lg" onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="field-row-2">
              <div className="form-field">
                <label>No. Soal</label>
                <input type="number" min={1} value={form.no} onChange={(e) => setForm({ ...form, no: Number(e.target.value) })} />
              </div>
            </div>
            <div className="form-field full">
              <label>Soal *</label>
              <textarea rows={3} value={form.soal} placeholder="Tulis soal di sini..." onChange={(e) => setForm({ ...form, soal: e.target.value })} />
            </div>
            <div className="form-field full">
              <label>Opsi Jawaban *</label>
              {form.opsi.map((opsi, i) => (
                <div key={i} className="opsi-row">
                  <span className="opsi-label">{String.fromCharCode(65 + i)})</span>
                  <input
                    value={opsi}
                    placeholder={`Opsi ${String.fromCharCode(65 + i)}...`}
                    onChange={(e) => {
                      const newOpsi = [...form.opsi];
                      newOpsi[i] = e.target.value;
                      setForm({ ...form, opsi: newOpsi });
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="form-field full">
              <label>Jawaban Benar * (A, B, C, atau D)</label>
              <input value={form.jawaban} placeholder="Contoh: A" maxLength={1} onChange={(e) => setForm({ ...form, jawaban: e.target.value.toUpperCase() })} />
            </div>
            <div className="form-field full">
              <label>Hints / Petunjuk</label>
              <textarea rows={2} value={form.hints} placeholder="Opsional: berikan petunjuk untuk membantu siswa..." onChange={(e) => setForm({ ...form, hints: e.target.value })} />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={() => setModal(null)}>
              Batal
            </button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saveLoading || !form.soal.trim()}>
              Simpan Soal
            </button>
          </div>
        </Modal>
      )}

      {deleteId && <ConfirmDialog message="Hapus soal ini?" onConfirm={handleDelete} onCancel={() => setDeleteId(null)} dangerous />}
    </div>
  );
}

/* ─── Main Admin Dashboard ──────────────────────────────────── */
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("materi");

  const tabs = [
    { id: "materi", label: "📚 Kelola Materi", component: <MateriManager /> },
    { id: "content", label: "✍️ Isi Materi", component: <MateriContentEditor /> },
    { id: "insights", label: "💡 Language Insights", component: <InsightsManager /> },
    { id: "soal", label: "❓ Kelola Soal", component: <SoalManager /> },
  ];

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>🎓 CMS Admin Dashboard</h1>
        <p>Kelola semua materi, quiz, dan insights bahasa Sunda</p>
      </div>

      <div className="dashboard-tabs">
        {tabs.map((tab) => (
          <button key={tab.id} className={`tab-btn ${activeTab === tab.id ? "active" : ""}`} onClick={() => setActiveTab(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="dashboard-content">{tabs.find((t) => t.id === activeTab)?.component}</div>
    </div>
  );
}
