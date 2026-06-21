# 📖 Material Manager - Complete Guide

## Overview

Material Manager adalah panel admin untuk mengelola konten pembelajaran dengan fitur lengkap: konten teks, video YouTube, gambar, dan language insights.

---

## ✨ Fitur-Fitur Utama

### 1. **Tambah/Edit Materi Dasar**

- **Ikon**: Personalisasi dengan emoji (📚, 📖, 🎤, dll)
- **Judul**: Nama materi
- **Deskripsi**: Penjelasan singkat
- **Kategori**: Kosakata, Cerita Rakyat, Lagu, Permainan, Aksara, Budaya
- **Level**: Dasar, Menengah, Lanjutan
- **Durasi**: Estimasi waktu belajar (dalam menit)

### 2. **📝 Konten Materi**

Kelola isi pembelajaran dengan:

- **Isi Materi**: Area teks untuk penjelasan lengkap, frase, contoh penggunaan, etc
- **Video YouTube**: Embed video pembelajaran langsung
- **Gambar Materi**: Upload ilustrasi untuk mendukung pembelajaran

### 3. **💡 Language Insights**

Tambahkan catatan khusus untuk membantu siswa memahami nuansa bahasa:

#### Tipe-Tipe Insight:

| Tipe            | Gunakan Untuk                                         |
| --------------- | ----------------------------------------------------- |
| **Tata Bahasa** | Penjelasan struktur kalimat, conjugation, tenses, dll |
| **Pengucapan**  | Panduan cara melafalkan kata dengan benar             |
| **Budaya**      | Konteks budaya, tradisi, kebiasaan yang terkait       |
| **Penggunaan**  | Kapan dan bagaimana menggunakan kata/frase tersebut   |
| **Ekspresi**    | Idiom, ungkapan, atau ekspresi yang unik              |

**Contoh Insights:**

```
Judul: "Suara 'eu' dalam bahasa Sunda"
Tipe: Pengucapan
Catatan: "Suara 'eu' diucapkan seperti 'o' dalam kata Inggris 'do'.
Kontraskan dengan 'o' biasa yang lebih ringkas."

---

Judul: "Penggunaan 'kumaha' vs 'naon'"
Tipe: Penggunaan
Catatan: "'kumaha' = bagaimana (bertanya tentang keadaan/cara)
'naon' = apa (bertanya tentang hal/benda)"
```

---

## 🎯 Panduan Penggunaan

### Membuka Material Manager

1. Login ke Dashboard Admin
2. Klik tab **"📚 Materi"** pada menu atas

### Menambah Materi Baru

1. Klik tombol **"+ Tambah Materi"**
2. Isi form dasar (Ikon, Judul, Deskripsi, Kategori, Level, Durasi)
3. Klik **"Simpan"**
4. Materi baru sudah ditambahkan ke list

### Edit Konten Materi

1. Arahkan ke materi yang ingin diedit
2. Klik tombol **"📖 Kelola Konten"** (buku icon)
3. Modal konten editor akan terbuka dengan 4 section:

#### **Section 1: Isi Materi**

- Tulis penjelasan/konten pembelajaran
- Gunakan format teks biasa atau markdown sederhana

#### **Section 2: Video YouTube**

- Paste link YouTube lengkap: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`
- Atau cukup ID video: `dQw4w9WgXcQ`
- Preview video akan otomatis muncul

#### **Section 3: Gambar Materi**

- Klik area unggah atau drag-drop gambar
- Gunakan format: JPG, PNG, WebP
- Ukuran ideal: 800x600 px atau lebih

#### **Section 4: Language Insights**

1. Isi **Judul Insight** (misal: "Pengucapan 'eu'")
2. Pilih **Tipe** dari dropdown
3. Tulis **Catatan** dengan penjelasan detail
4. Klik **"+ Tambah Insight"**
5. Insight akan tampil di list bawah

### Menghapus Insight

- Klik tombol **"🗑️"** di samping insight yang ingin dihapus

### Edit Basic Info Materi

1. Di tabel materi, klik tombol **"✏️ Edit"**
2. Ubah field yang diinginkan
3. Klik **"Simpan"**

### Menghapus Materi

1. Klik tombol **"🗑️ Hapus"** pada materi
2. Confirm dialog akan muncul
3. Klik **"Hapus"** untuk konfirmasi

---

## 📱 Tampilan di Siswa

Ketika siswa membuka materi dari search atau learning path:

```
┌─────────────────────────────┐
│  [Ikon] Judul Materi        │
├─────────────────────────────┤
│  Deskripsi singkat          │
│  Level: Dasar | Durasi: 10m │
├─────────────────────────────┤
│                             │
│  [Konten Materi]           │  ← Ditampilkan sebagai text
│  Adi cinyuk ka ... (text)   │
│                             │
│ 🎥 [YouTube Video Preview]  │  ← Jika ada
│                             │
│ 📸 [Gambar Materi]          │  ← Jika ada
│                             │
├─────────────────────────────┤
│  💡 Language Insights       │
│  • Pengucapan 'eu': ...     │
│  • Tata Bahasa: ...         │
│  • Budaya: ...              │
└─────────────────────────────┘
```

---

## 💾 Penyimpanan Data

### Di Database

- **Tabel `materi`**: title, desc, category, level, duration, icon
- **Tabel `materi_content`**: body, videoUrl, imageUrl (per materi)
- **Tabel `language_insights`**: title, note, type (grammar, pronunciation, dll)

### Internal State (Temporary)

Saat edit, data disimpan di state React dan baru dipersisten ke database saat klik "Simpan"

---

## 🔄 Workflow Rekomendasi

### Untuk Materi Baru

1. **Buat struktur dasar** (icon, judul, level, durasi)
2. **Tulis konten utama** di "Isi Materi"
3. **Tambahkan video** jika relevan
4. **Upload gambar** untuk visual learning
5. **Tambahkan insights** untuk nuansa bahasa penting
6. **Preview sebagai siswa** untuk verifikasi

### Untuk Update Materi Existing

1. Klik "📖 Kelola Konten"
2. Update bagian yang perlu diperbaiki
3. Preview hasil
4. Simpan

---

## ⚙️ Tips & Best Practices

### ✅ DO:

- ✓ Gunakan ikon yang relevan dengan topik
- ✓ Tulis konten yang jelas dan terstruktur
- ✓ Tambahkan video yang mendukung pembelajaran
- ✓ Provide insights untuk kata/ekspresi yang tricky
- ✓ Gunakan gambar berkualitas tinggi
- ✓ Test tampilan dari sudut pandang siswa

### ❌ DON'T:

- ✗ Jangan tulis konten terlalu panjang tanpa struktur
- ✗ Jangan tambahkan video random yang tidak relevan
- ✗ Jangan upload gambar dengan ukuran sangat besar (>5MB)
- ✗ Jangan berikan insights yang membingungkan
- ✗ Jangan lupa menyimpan sebelum close modal

---

## 🐛 Troubleshooting

| Problem                     | Solution                                              |
| --------------------------- | ----------------------------------------------------- |
| Gambar tidak terupload      | Pastikan format JPG/PNG, ukuran < 5MB                 |
| Video tidak muncul          | Gunakan link YouTube yang valid atau ID video         |
| Insight tidak tersimpan     | Pastikan sudah klik "+ Tambah Insight" sebelum simpan |
| Modal terlalu kecil         | Try maximize browser window atau fullscreen           |
| Data hilang setelah refresh | Pastikan sudah klik "Simpan Konten" (bukan yang lain) |

---

## 📊 Statistik

Dalam Material Manager dapat melihat:

- Total materi yang dibuat
- Breakdown per kategori
- Average materi per level

---

## 🔜 Fitur Mendatang (Roadmap)

- [ ] Rich text editor (Bold, Italic, Lists, Links)
- [ ] Multiple images per materi
- [ ] Video upload (tidak hanya embed YouTube)
- [ ] Insights versioning (track history perubahan)
- [ ] Translation tool untuk insights
- [ ] Batch import dari Excel
- [ ] AI-powered insight suggestions

---

**Terakhir diupdate**: 2025-04-14
**Versi**: 1.0 Enhanced Material Manager
