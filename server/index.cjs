// server/index.cjs – Express REST API backed by SQLite
// Run with: node server/index.cjs

const express = require("express");
const cors = require("cors");
const db = require("./db.cjs");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ── helper ────────────────────────────────────────────────────
const ok = (res, data) => res.json({ ok: true, data });
const err = (res, msg, s = 400) => res.status(s).json({ ok: false, error: msg });

/* ================================================================
   MATERI
   ================================================================ */
app.get("/api/materi", (_req, res) => {
  ok(res, db.prepare("SELECT * FROM materi ORDER BY id").all());
});

app.post("/api/materi", (req, res) => {
  const { icon, title, desc, category, level, duration } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("INSERT INTO materi (icon,title,desc,category,level,duration) VALUES (?,?,?,?,?,?)").run(icon || "📄", title.trim(), desc || "", category || "Kosakata", level || "Dasar", duration || 10);
  ok(res, db.prepare("SELECT * FROM materi WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/materi/:id", (req, res) => {
  const { icon, title, desc, category, level, duration } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("UPDATE materi SET icon=?,title=?,desc=?,category=?,level=?,duration=? WHERE id=?").run(icon || "📄", title.trim(), desc || "", category || "Kosakata", level || "Dasar", duration || 10, req.params.id);
  if (!info.changes) return err(res, "Materi tidak ditemukan", 404);
  ok(res, db.prepare("SELECT * FROM materi WHERE id=?").get(req.params.id));
});

app.delete("/api/materi/:id", (req, res) => {
  const info = db.prepare("DELETE FROM materi WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Materi tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
});

/* ================================================================
   KUIS
   ================================================================ */
app.get("/api/kuis", (_req, res) => {
  ok(res, db.prepare("SELECT * FROM kuis ORDER BY id").all());
});

app.post("/api/kuis", (req, res) => {
  const { icon, title, desc, level, totalSoal } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("INSERT INTO kuis (icon,title,desc,level,totalSoal) VALUES (?,?,?,?,?)").run(icon || "📝", title.trim(), desc || "", level || "Dasar", totalSoal || 5);
  ok(res, db.prepare("SELECT * FROM kuis WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/kuis/:id", (req, res) => {
  const { icon, title, desc, level, totalSoal } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("UPDATE kuis SET icon=?,title=?,desc=?,level=?,totalSoal=? WHERE id=?").run(icon || "📝", title.trim(), desc || "", level || "Dasar", totalSoal || 5, req.params.id);
  if (!info.changes) return err(res, "Kuis tidak ditemukan", 404);
  ok(res, db.prepare("SELECT * FROM kuis WHERE id=?").get(req.params.id));
});

app.delete("/api/kuis/:id", (req, res) => {
  const info = db.prepare("DELETE FROM kuis WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Kuis tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
});

/* ================================================================
   STUDENTS + SCORES (nilai murid)
   Nilai dikembalikan sebagai array per-baris kuis:
   { id, name, kelas, materiSelesai, quizScores: [score|null, ...] }
   ================================================================ */
app.get("/api/students", (_req, res) => {
  const students = db.prepare("SELECT * FROM students ORDER BY id").all();
  const kuiss = db.prepare("SELECT * FROM kuis ORDER BY id").all();
  const scores = db.prepare("SELECT * FROM quiz_scores").all();

  const data = students.map((s) => ({
    ...s,
    quizScores: kuiss.map((k) => {
      const row = scores.find((sc) => sc.student_id === s.id && sc.kuis_id === k.id);
      return row ? row.score : null;
    }),
  }));
  ok(res, data);
});

// Update a single score (or insert if missing)
app.put("/api/students/:studentId/scores/:kuisId", (req, res) => {
  const { score } = req.body;
  if (score === undefined || score === null) return err(res, "score wajib diisi");
  const existing = db.prepare("SELECT id FROM quiz_scores WHERE student_id=? AND kuis_id=?").get(req.params.studentId, req.params.kuisId);

  if (existing) {
    db.prepare("UPDATE quiz_scores SET score=? WHERE id=?").run(score, existing.id);
  } else {
    db.prepare("INSERT INTO quiz_scores (student_id,kuis_id,score) VALUES (?,?,?)").run(req.params.studentId, req.params.kuisId, score);
  }
  ok(res, { student_id: Number(req.params.studentId), kuis_id: Number(req.params.kuisId), score });
});

/* ================================================================
   MATERI CONTENT (Isi Materi dengan Language Insights)
   ================================================================ */
app.get("/api/materi/:id/content", (req, res) => {
  const content = db.prepare("SELECT * FROM materi_content WHERE materi_id=?").get(req.params.id);
  if (!content) {
    return ok(res, { id: null, materi_id: Number(req.params.id), body: "", insights: [] });
  }
  const insights = db.prepare("SELECT * FROM language_insights WHERE content_id=?").all(content.id);
  ok(res, { ...content, insights });
});

app.post("/api/materi/:id/content", (req, res) => {
  const { body, videoUrl } = req.body;
  const materi = db.prepare("SELECT id FROM materi WHERE id=?").get(req.params.id);
  if (!materi) return err(res, "Materi tidak ditemukan", 404);

  const existing = db.prepare("SELECT id FROM materi_content WHERE materi_id=?").get(req.params.id);
  if (existing) {
    db.prepare("UPDATE materi_content SET body=?, videoUrl=? WHERE materi_id=?").run(body || "", videoUrl || "", req.params.id);
  } else {
    db.prepare("INSERT INTO materi_content (materi_id,body,videoUrl) VALUES (?,?,?)").run(req.params.id, body || "", videoUrl || "");
  }

  ok(res, db.prepare("SELECT * FROM materi_content WHERE materi_id=?").get(req.params.id));
});

/* Language Insights */
app.post("/api/materi/:id/insights", (req, res) => {
  const { title, note, type } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");

  const content = db.prepare("SELECT id FROM materi_content WHERE materi_id=?").get(req.params.id);
  if (!content) return err(res, "Konten materi belum dibuat", 404);

  const info = db.prepare("INSERT INTO language_insights (content_id,title,note,type) VALUES (?,?,?,?)").run(content.id, title.trim(), note || "", type || "grammar");
  ok(res, db.prepare("SELECT * FROM language_insights WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/insights/:id", (req, res) => {
  const { title, note, type } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");

  const info = db.prepare("UPDATE language_insights SET title=?,note=?,type=? WHERE id=?").run(title.trim(), note || "", type || "grammar", req.params.id);
  if (!info.changes) return err(res, "Insights tidak ditemukan", 404);
  ok(res, db.prepare("SELECT * FROM language_insights WHERE id=?").get(req.params.id));
});

app.delete("/api/insights/:id", (req, res) => {
  const info = db.prepare("DELETE FROM language_insights WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Insights tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
});

/* ================================================================
   KUIS SOAL (Pertanyaan Kuis)
   ================================================================ */
app.get("/api/kuis/:id/soal", (req, res) => {
  ok(res, db.prepare("SELECT * FROM soal WHERE kuis_id=? ORDER BY no").all(req.params.id));
});

app.post("/api/kuis/:id/soal", (req, res) => {
  const { no, soal, opsi, jawaban, hints } = req.body;
  if (!soal?.trim() || opsi === undefined) return err(res, "soal dan opsi wajib diisi");

  const kuis = db.prepare("SELECT id FROM kuis WHERE id=?").get(req.params.id);
  if (!kuis) return err(res, "Kuis tidak ditemukan", 404);

  const opsiStr = Array.isArray(opsi) ? JSON.stringify(opsi) : opsi;
  const info = db.prepare("INSERT INTO soal (kuis_id,no,soal,opsi,jawaban,hints) VALUES (?,?,?,?,?,?)").run(req.params.id, no || 1, soal.trim(), opsiStr, jawaban || "", hints || "");
  const created = db.prepare("SELECT * FROM soal WHERE id=?").get(info.lastInsertRowid);
  created.opsi = JSON.parse(created.opsi);
  ok(res, created);
});

app.put("/api/soal/:id", (req, res) => {
  const { no, soal, opsi, jawaban, hints } = req.body;
  if (!soal?.trim() || opsi === undefined) return err(res, "soal dan opsi wajib diisi");

  const opsiStr = Array.isArray(opsi) ? JSON.stringify(opsi) : opsi;
  const info = db.prepare("UPDATE soal SET no=?,soal=?,opsi=?,jawaban=?,hints=? WHERE id=?").run(no || 1, soal.trim(), opsiStr, jawaban || "", hints || "", req.params.id);
  if (!info.changes) return err(res, "Soal tidak ditemukan", 404);

  const updated = db.prepare("SELECT * FROM soal WHERE id=?").get(req.params.id);
  updated.opsi = JSON.parse(updated.opsi);
  ok(res, updated);
});

app.delete("/api/soal/:id", (req, res) => {
  const info = db.prepare("DELETE FROM soal WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Soal tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
});

/* ================================================================
   ERROR HANDLERS
   ================================================================ */
app.use((req, res) => {
  err(res, "Endpoint tidak ditemukan", 404);
});

app.use((error, req, res, next) => {
  console.error("❌ Error:", error);
  err(res, error.message || "Internal server error", 500);
});

/* ================================================================
   START
   ================================================================ */
app.listen(PORT, () => {
  console.log(`✅  API server berjalan di http://localhost:${PORT}`);
  console.log(`📁  Database: ${require("path").join(__dirname, "belajar_sunda.db")}`);
});
