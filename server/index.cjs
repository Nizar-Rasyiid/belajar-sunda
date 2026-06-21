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
   CHAPTERS
   ================================================================ */
app.get("/api/chapters", (_req, res) => {
  ok(res, db.prepare("SELECT * FROM chapters ORDER BY ordering").all());
});

app.post("/api/chapters", (req, res) => {
  const { title, desc } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const ordering = db.prepare("SELECT MAX(ordering) as max FROM chapters").get().max || 0;
  const info = db.prepare("INSERT INTO chapters (title,desc,ordering) VALUES (?,?,?)").run(title.trim(), desc || "", ordering + 1);
  ok(res, db.prepare("SELECT * FROM chapters WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/chapters/:id", (req, res) => {
  const { title, desc, ordering } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("UPDATE chapters SET title=?,desc=?,ordering=? WHERE id=?").run(title.trim(), desc || "", ordering || 0, req.params.id);
  if (!info.changes) return err(res, "Chapter tidak ditemukan", 404);
  ok(res, db.prepare("SELECT * FROM chapters WHERE id=?").get(req.params.id));
});

app.delete("/api/chapters/:id", (req, res) => {
  const info = db.prepare("DELETE FROM chapters WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Chapter tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
});

/* ================================================================
   CATEGORIES
   ================================================================ */
app.get("/api/chapters/:chapterId/categories", (req, res) => {
  ok(res, db.prepare("SELECT * FROM categories WHERE chapter_id=? ORDER BY ordering").all(req.params.chapterId));
});

app.post("/api/chapters/:chapterId/categories", (req, res) => {
  const { name, icon } = req.body;
  if (!name?.trim()) return err(res, "name wajib diisi");
  const ordering = db.prepare("SELECT MAX(ordering) as max FROM categories WHERE chapter_id=?").get(req.params.chapterId).max || 0;
  const info = db.prepare("INSERT INTO categories (chapter_id,name,icon,ordering) VALUES (?,?,?,?)").run(req.params.chapterId, name.trim(), icon || "📚", ordering + 1);
  ok(res, db.prepare("SELECT * FROM categories WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/categories/:id", (req, res) => {
  const { name, icon, ordering } = req.body;
  if (!name?.trim()) return err(res, "name wajib diisi");
  const info = db.prepare("UPDATE categories SET name=?,icon=?,ordering=? WHERE id=?").run(name.trim(), icon || "📚", ordering || 0, req.params.id);
  if (!info.changes) return err(res, "Category tidak ditemukan", 404);
  ok(res, db.prepare("SELECT * FROM categories WHERE id=?").get(req.params.id));
});

app.delete("/api/categories/:id", (req, res) => {
  const info = db.prepare("DELETE FROM categories WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Category tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
});

/* ================================================================
   MATERI
   ================================================================ */
app.get("/api/materi", (_req, res) => {
  const chapters = db.prepare("SELECT * FROM chapters ORDER BY ordering").all();
  const result = chapters.map((ch) => {
    const categories = db.prepare("SELECT * FROM categories WHERE chapter_id=? ORDER BY ordering").all(ch.id);
    return {
      ...ch,
      categories: categories.map((cat) => {
        const materials = db.prepare("SELECT * FROM materi WHERE category_id=? ORDER BY ordering").all(cat.id);
        return { ...cat, materials };
      }),
    };
  });
  ok(res, result);
});

app.get("/api/categories/:categoryId/materi", (req, res) => {
  ok(res, db.prepare("SELECT * FROM materi WHERE category_id=? ORDER BY ordering").all(req.params.categoryId));
});

app.post("/api/categories/:categoryId/materi", (req, res) => {
  const { icon, title, desc, level, duration } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const ordering = db.prepare("SELECT MAX(ordering) as max FROM materi WHERE category_id=?").get(req.params.categoryId).max || 0;
  const info = db.prepare("INSERT INTO materi (category_id,icon,title,desc,level,duration,ordering) VALUES (?,?,?,?,?,?,?)").run(req.params.categoryId, icon || "📄", title.trim(), desc || "", level || "Dasar", duration || 10, ordering + 1);
  ok(res, db.prepare("SELECT * FROM materi WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/materi/:id", (req, res) => {
  const { icon, title, desc, level, duration, ordering } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("UPDATE materi SET icon=?,title=?,desc=?,level=?,duration=?,ordering=? WHERE id=?").run(icon || "📄", title.trim(), desc || "", level || "Dasar", duration || 10, ordering || 0, req.params.id);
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
  const { icon, title, desc, level, totalSoal, coverImage } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("INSERT INTO kuis (icon,title,desc,level,totalSoal,coverImage) VALUES (?,?,?,?,?,?)").run(icon || "📝", title.trim(), desc || "", level || "Dasar", totalSoal || 5, coverImage || "");
  ok(res, db.prepare("SELECT * FROM kuis WHERE id=?").get(info.lastInsertRowid));
});

app.put("/api/kuis/:id", (req, res) => {
  const { icon, title, desc, level, totalSoal, coverImage } = req.body;
  if (!title?.trim()) return err(res, "title wajib diisi");
  const info = db.prepare("UPDATE kuis SET icon=?,title=?,desc=?,level=?,totalSoal=?,coverImage=? WHERE id=?").run(icon || "📝", title.trim(), desc || "", level || "Dasar", totalSoal || 5, coverImage || "", req.params.id);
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

// Add new student
app.post("/api/students", (req, res) => {
  const { name, kelas } = req.body;
  if (!name?.trim()) return err(res, "Nama siswa wajib diisi");
  if (!kelas?.trim()) return err(res, "Kelas wajib diisi");

  const info = db.prepare("INSERT INTO students (name,kelas,materiSelesai) VALUES (?,?,?)").run(name.trim(), kelas.trim(), 0);
  ok(res, db.prepare("SELECT * FROM students WHERE id=?").get(info.lastInsertRowid));
});

// Update student
app.put("/api/students/:id", (req, res) => {
  const { name, kelas, materiSelesai } = req.body;
  if (!name?.trim()) return err(res, "Nama siswa wajib diisi");
  if (!kelas?.trim()) return err(res, "Kelas wajib diisi");

  const info = db.prepare("UPDATE students SET name=?,kelas=?,materiSelesai=? WHERE id=?").run(name.trim(), kelas.trim(), materiSelesai || 0, req.params.id);
  if (!info.changes) return err(res, "Siswa tidak ditemukan", 404);
  ok(res, db.prepare("SELECT * FROM students WHERE id=?").get(req.params.id));
});

// Delete student
app.delete("/api/students/:id", (req, res) => {
  const info = db.prepare("DELETE FROM students WHERE id=?").run(req.params.id);
  if (!info.changes) return err(res, "Siswa tidak ditemukan", 404);
  ok(res, { id: Number(req.params.id) });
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
  const { no, soal, opsi, jawaban, hints, imageUrl } = req.body;
  if (!soal?.trim() || opsi === undefined) return err(res, "soal dan opsi wajib diisi");

  const kuis = db.prepare("SELECT id FROM kuis WHERE id=?").get(req.params.id);
  if (!kuis) return err(res, "Kuis tidak ditemukan", 404);

  const opsiStr = Array.isArray(opsi) ? JSON.stringify(opsi) : opsi;
  const info = db.prepare("INSERT INTO soal (kuis_id,no,soal,opsi,jawaban,hints,imageUrl) VALUES (?,?,?,?,?,?,?)").run(req.params.id, no || 1, soal.trim(), opsiStr, jawaban || "", hints || "", imageUrl || "");
  const created = db.prepare("SELECT * FROM soal WHERE id=?").get(info.lastInsertRowid);
  created.opsi = JSON.parse(created.opsi);
  ok(res, created);
});

app.put("/api/soal/:id", (req, res) => {
  const { no, soal, opsi, jawaban, hints, imageUrl } = req.body;
  if (!soal?.trim() || opsi === undefined) return err(res, "soal dan opsi wajib diisi");

  const opsiStr = Array.isArray(opsi) ? JSON.stringify(opsi) : opsi;
  const info = db.prepare("UPDATE soal SET no=?,soal=?,opsi=?,jawaban=?,hints=?,imageUrl=? WHERE id=?").run(no || 1, soal.trim(), opsiStr, jawaban || "", hints || "", imageUrl || "", req.params.id);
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
