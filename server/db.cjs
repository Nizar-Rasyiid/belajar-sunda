// server/db.cjs – SQLite database initialisation & seed data
// Uses CommonJS (.cjs) so it is compatible with the root "type":"module" package.

const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "belajar_sunda.db");
const db = new Database(DB_PATH);

// ── Enable WAL for better concurrent read performance ───────
db.pragma("journal_mode = WAL");

// ── Schema ───────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS chapters (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    title    TEXT    NOT NULL,
    desc     TEXT    NOT NULL DEFAULT '',
    ordering INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS categories (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    chapter_id INTEGER NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
    name       TEXT    NOT NULL,
    icon       TEXT    NOT NULL DEFAULT '📚',
    ordering   INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS materi (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id   INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    icon          TEXT    NOT NULL DEFAULT '📄',
    title         TEXT    NOT NULL,
    desc          TEXT    NOT NULL DEFAULT '',
    level         TEXT    NOT NULL DEFAULT 'Dasar',
    duration       INTEGER NOT NULL DEFAULT 10,
    ordering       INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS materi_content (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    materi_id  INTEGER NOT NULL UNIQUE REFERENCES materi(id) ON DELETE CASCADE,
    body       TEXT    NOT NULL DEFAULT '',
    videoUrl   TEXT    NOT NULL DEFAULT '',
    insights   TEXT    NOT NULL DEFAULT '[]'
  );

  CREATE TABLE IF NOT EXISTS language_insights (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    content_id INTEGER NOT NULL REFERENCES materi_content(id) ON DELETE CASCADE,
    title      TEXT    NOT NULL,
    note       TEXT    NOT NULL,
    type       TEXT    NOT NULL DEFAULT 'grammar'
  );

  CREATE TABLE IF NOT EXISTS kuis (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    icon       TEXT    NOT NULL DEFAULT '📝',
    title      TEXT    NOT NULL,
    desc       TEXT    NOT NULL DEFAULT '',
    level      TEXT    NOT NULL DEFAULT 'Dasar',
    totalSoal  INTEGER NOT NULL DEFAULT 5,
    coverImage TEXT    NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS soal (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    kuis_id  INTEGER NOT NULL REFERENCES kuis(id) ON DELETE CASCADE,
    no       INTEGER NOT NULL,
    soal     TEXT    NOT NULL,
    opsi     TEXT    NOT NULL DEFAULT '[]',
    jawaban  TEXT    NOT NULL,
    hints    TEXT    NOT NULL DEFAULT '',
    imageUrl TEXT    NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS students (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    kelas        TEXT    NOT NULL,
    materiSelesai INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS quiz_scores (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    kuis_id    INTEGER NOT NULL REFERENCES kuis(id)    ON DELETE CASCADE,
    score      INTEGER NOT NULL DEFAULT 0
  );
`);

// ── Seed only if tables are empty ────────────────────────────
const seedChapter = db.prepare("INSERT INTO chapters (title,desc,ordering) VALUES (?,?,?)");
const seedCategory = db.prepare("INSERT INTO categories (chapter_id,name,icon,ordering) VALUES (?,?,?,?)");
const seedMateri = db.prepare("INSERT INTO materi (category_id,icon,title,desc,level,duration,ordering) VALUES (?,?,?,?,?,?,?)");
const seedKuis = db.prepare("INSERT INTO kuis (icon,title,desc,level,totalSoal) VALUES (?,?,?,?,?)");
const seedStudent = db.prepare("INSERT INTO students (name,kelas,materiSelesai) VALUES (?,?,?)");
const seedScore = db.prepare("INSERT INTO quiz_scores (student_id,kuis_id,score) VALUES (?,?,?)");

const runSeed = db.transaction(() => {
  if (db.prepare("SELECT COUNT(*) AS c FROM chapters").get().c === 0) {
    // Create chapter
    const chapter1 = seedChapter.run("Bab 1: Pengenalan Dasar Sunda", "Pelajari dasar-dasar bahasa Sunda", 1);

    // Create categories in chapter
    const catKosakata = seedCategory.run(chapter1.lastInsertRowid, "Kosakata", "📚", 1);
    const catAksara = seedCategory.run(chapter1.lastInsertRowid, "Aksara", "✍️", 2);
    const catBudaya = seedCategory.run(chapter1.lastInsertRowid, "Budaya", "🎵", 3);

    // Add materials to Kosakata
    [
      ["🫁", "Unggal-unggalan Awak", "Bagian tubuh dalam bahasa Sunda", "Dasar", 15, 1],
      ["👨‍👩‍👧‍👦", "Kulawarga (Keluarga)", "Sebutan anggota keluarga", "Dasar", 20, 2],
      ["🐾", "Sasatoan (Hewan)", "Nama-nama hewan dalam bahasa Sunda", "Dasar", 15, 3],
      ["🏃", "Kecap Pagawean", "Kata kerja bahasa Sunda", "Menengah", 20, 4],
    ].forEach((r) => seedMateri.run(catKosakata.lastInsertRowid, ...r));

    // Add materials to Aksara
    seedMateri.run(catAksara.lastInsertRowid, "✍️", "Aksara Sunda", "Pengenalan aksara Sunda", "Menengah", 30, 1);

    // Add materials to Budaya
    seedMateri.run(catBudaya.lastInsertRowid, "🎵", "Tembang Sunda", "Lagu tradisional Sunda", "Lanjutan", 25, 1);
  }

  if (db.prepare("SELECT COUNT(*) AS c FROM kuis").get().c === 0) {
    [
      ["📝", "Kuis Kosakata Dasar", "Uji kosakata bahasa Sunda", "Dasar", 5],
      ["🔢", "Kuis Angka sareng Warna", "Angka dan warna bahasa Sunda", "Dasar", 5],
      ["👨‍👩‍👧", "Kuis Kakulawargaan", "Istilah kekeluargaan Sunda", "Dasar", 5],
    ].forEach((r) => seedKuis.run(...r));
  }

  if (db.prepare("SELECT COUNT(*) AS c FROM students").get().c === 0) {
    const students = [
      ["Dian Permata", "Kelas 5A", 5],
      ["Rizki Maulana", "Kelas 5B", 4],
      ["Siti Nurhaliza", "Kelas 5A", 6],
      ["Andi Wijaya", "Kelas 5C", 3],
      ["Dewi Rahayu", "Kelas 5B", 4],
      ["Farhan Nugroho", "Kelas 5C", 2],
      ["Lina Kartika", "Kelas 5A", 6],
      ["Bagas Pratama", "Kelas 5B", 3],
    ];
    const scoreGrid = [
      [100, 80, 100],
      [80, 100, 80],
      [80, 80, 100],
      [60, 80, 80],
      [80, 60, 80],
      [40, 60, 80],
      [100, 100, 80],
      [60, 40, 60],
    ];
    students.forEach(([name, kelas, mat], si) => {
      const info = seedStudent.run(name, kelas, mat);
      scoreGrid[si].forEach((score, qi) => {
        seedScore.run(info.lastInsertRowid, qi + 1, score);
      });
    });
  }
});

runSeed();

module.exports = db;
