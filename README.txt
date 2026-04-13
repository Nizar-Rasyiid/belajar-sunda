=====================================================
    BELAJAR SUNDA - Learning Platform
    Platform Pembelajaran Bahasa & Budaya Sunda
=====================================================

FITUR UTAMA:
✅ Admin CMS Dashboard - Manajemen konten materi, quiz, insights
✅ Materi Pembelajaran - Kosakata, cerita, lagu, permainan, aksara, budaya
✅ Quiz Interaktif - Sistem ujian dengan penilaian otomatis
✅ Video YouTube - Embed video untuk kategori Lagu
✅ Language Insights - Tips grammar, pronunciation, cultural, usage
✅ Leaderboard - Tracking progress dan ranking siswa
✅ Persistent Login - Session tersimpan di browser
✅ Real-time Data Sync - Data admin langsung terlihat di halaman user


REQUIREMENT:
- Node.js v18+ (cek: node --version)
- npm v9+ (cek: npm --version)


CARA RUNNING:
═════════════════════════════════════════════════════

1. Install Dependencies
   $ npm install

2. Buka 2 Terminal Terpisah

   TERMINAL 1 - Backend Server (Port 3001):
   $ npm run server
   
   Output yang diharapkan:
   ✅  API server berjalan di http://localhost:3001
   📁  Database: D:\...\server\belajar_sunda.db

   
   TERMINAL 2 - Frontend Development (Port 5173):
   $ npm run dev
   
   Output yang diharapkan:
   VITE v7.3.1  ready in XXX ms
   ➜  Local:   http://localhost:5173/


3. Buka Browser
   Akses: http://localhost:5173/


DEFAULT CREDENTIALS:
════════════════════════════════════════════════════
Email:    admin@sd.com
Password: admin123


STRUKTUR FOLDER:
════════════════════════════════════════════════════
belajar-sunda/
├── server/
│   ├── index.cjs           # Express API server
│   ├── db.cjs              # SQLite database & schema
│   └── belajar_sunda.db    # Database (auto-created)
├── src/
│   ├── components/Navbar.*
│   ├── pages/
│   │   ├── Admin.jsx       # Login page
│   │   ├── AdminDashboard.jsx  # CMS (4 tabs)
│   │   ├── Dashboard.jsx   # Home page
│   │   ├── Materi.jsx      # Learning + Video Player
│   │   ├── Kuis.jsx        # Quiz page
│   │   ├── Leaderboard.jsx # Rankings
│   │   └── *.css
│   ├── App.jsx             # Root component
│   └── main.jsx
├── package.json
└── vite.config.js


PANDUAN PENGGUNAAN:
════════════════════════════════════════════════════

LOGIN:
1. Buka http://localhost:5173/
2. Masuk sebagai admin@sd.com / admin123


ADMIN DASHBOARD:
Setelah login → Klik "Admin Dashboard"
Tersedia 4 tab:

  TAB 1: Materi
  - CRUD materi pembelajaran
  - Set icon, judul, deskripsi, kategori, level, durasi

  TAB 2: Content Editor
  - Edit isi materi (text)
  - Upload link YouTube (khusus kategori "Lagu")
  - Manage language insights

  TAB 3: Insights
  - Tambah tips pembelajaran (grammar, pronunciation, cultural, usage, expression)
  - Kelola insight per materi

  TAB 4: Soal Quiz
  - CRUD pertanyaan quiz
  - Set opsi A/B/C/D
  - Tentukan jawaban benar


KATEGORI MATERI (6 Pilihan):
1. Kosakata      - Kumpulan kata dan istilah
2. Cerita Rakyat - Dongeng tradisional
3. Lagu 🎵       - Musik dengan video YouTube
4. Permainan     - Game edukatif
5. Aksara        - Tulisan Sunda
6. Budaya        - Tradisi Sunda


TAMBAH VIDEO YOUTUBE (UNTUK LAGU):
1. Di Tab "Content Editor", pilih materi kategori "Lagu"
2. Kolom "YouTube Video Link" akan muncul
3. Paste link YouTube dalam salah satu format:
   - Lengkap: https://www.youtube.com/watch?v=dQw4w9WgXcQ
   - ID saja: dQw4w9WgXcQ
4. Klik "Simpan Materi"
5. Video langsung tampil untuk user yang akses materi


USER PAGE:
Setelah login sebagai user biasa:
- Materi     - Browse & baca materi, lihat video
- Kuis       - Jawab soal, lihat score
- Leaderboard- Bandingkan score siswa
- Dashboard  - Overview progress


TROUBLESHOOTING:
════════════════════════════════════════════════════

ERROR: Port 3001 / 5173 sudah terpakai
SOLUSI:
- Backend: Edit server/index.cjs, ubah "const PORT = 3001"
- Frontend: Vite otomatis cari port berikutnya (5174, 5175, dll)


ERROR: Database error
SOLUSI:
  cd server
  del belajar_sunda.db*
  npm run server
  (Database akan auto-create dengan seed data)


ERROR: Video YouTube tidak tampil
SOLUSI:
- Gunakan YouTube URL lengkap atau video ID benar
- Cek console browser (F12) untuk error
- Pastikan video bukan private/unlisted


ERROR: CORS error / data tidak muncul
SOLUSI:
- Pastikan backend running di port 3001
- Reload halaman (Ctrl+R)
- Clear browser cache (Ctrl+Shift+Delete)


SCRIPTS:
════════════════════════════════════════════════════
npm run dev          # Start frontend dev (port 5173)
npm run server       # Start backend API (port 3001)
npm run build        # Build production
npm run preview      # Preview production
npm run dev:full     # Kedua server jika ada


FITUR SIMPANAN DATA:
════════════════════════════════════════════════════
✓ Login session - Tersimpan di localStorage browser
✓ Database - SQLite di server/belajar_sunda.db
✓ Data persistent - Tahan setelah restart
✓ Real-time sync - Admin perubahan langsung ke user


DATABASE SCHEMA:
════════════════════════════════════════════════════

materi (Metadata Pembelajaran)
  ├─ id, icon, title, desc, category, level, duration

materi_content (Isi & Video)
  ├─ id, materi_id, body, videoUrl, insights

language_insights (Tips & Penjelasan)
  ├─ id, content_id, title, note, type

kuis (Metadata Quiz)
  ├─ id, icon, title, desc, level, totalSoal

soal (Pertanyaan Quiz)
  ├─ id, kuis_id, no, soal, opsi (JSON), jawaban

students (Data Siswa)
  ├─ id, name, kelas, materiSelesai

quiz_scores (Nilai Quiz)
  ├─ id, student_id, kuis_id, score


QUICK START:
════════════════════════════════════════════════════

$ npm install
$ npm run server    # Terminal 1
$ npm run dev       # Terminal 2 (beda terminal)

# Buka: http://localhost:5173/
# Login: admin@sd.com / admin123
# DONE! ✅


TIPS PENGGUNAAN:
════════════════════════════════════════════════════
- Backend harus jalan untuk data bisa tersimpan
- Gunakan Chrome/Edge untuk best compatibility
- Mobile responsive - cocok di tablet/HP
- Data seed otomatis diisi saat first run
- Logout = clear localStorage


SUPPORT:
════════════════════════════════════════════════════
1. Cek console error (F12 → Console)
2. Pastikan 2 server running
3. Cache browser clear (Ctrl+Shift+Delete)
4. Restart kedua terminal


═════════════════════════════════════════════════════
Happy Learning! 🎵📚

Dibuat untuk pembelajaran Bahasa & Budaya Sunda
Version 1.0 - 2026
═════════════════════════════════════════════════════
