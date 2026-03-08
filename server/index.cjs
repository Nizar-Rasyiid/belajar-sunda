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
   START
   ================================================================ */
app.listen(PORT, () => {
  console.log(`✅  API server berjalan di http://localhost:${PORT}`);
  console.log(`📁  Database: ${require("path").join(__dirname, "belajar_sunda.db")}`);
});
