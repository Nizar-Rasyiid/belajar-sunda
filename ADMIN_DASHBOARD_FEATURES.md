# 🎓 Admin Dashboard - Fitur Lengkap

Admin Dashboard telah di-upgrade dengan fitur-fitur komprehensif untuk mengelola materi, kuis, siswa, dan nilai. Berikut adalah penjelasan lengkapnya:

## 📋 Tab-Tab Utama

### 1. **📊 Dashboard**

Dashboard overview menampilkan statistik ringkas:

- **Total Materi** - Jumlah materi pembelajaran yang tersedia
- **Total Kuis** - Jumlah kuis yang telah dibuat
- **Total Siswa** - Jumlah siswa terdaftar
- **Rata-rata Nilai** - Rata-rata nilai keseluruhan siswa

### 2. **📚 Materi**

Kelola semua materi pembelajaran Sunda:

- ✅ Tambah materi baru dengan judul, deskripsi, kategori, level, durasi
- ✏️ Edit materi yang sudah ada
- 🗑️ Hapus materi
- 🔍 Cari materi dengan filter real-time

**Kategori Materi:**

- Kosakata
- Cerita Rakyat
- Lagu
- Permainan
- Aksara
- Budaya

**Level Kesulitan:**

- Dasar
- Menengah
- Lanjutan

### 3. **✏️ Kuis & Soal**

Kelola kuis dan soal-soal dengan fitur upload gambar lanjutan:

#### Fitur Kuis:

- ✅ Tambah kuis baru
- 📸 **Upload Cover Gambar Kuis** - Tambahkan gambar cover untuk setiap kuis
- ✏️ Edit kuis
- 🗑️ Hapus kuis
- 🔍 Cari kuis

#### Fitur Soal:

- ✅ Tambah soal baru
- 📸 **Upload Gambar di Soal** - Tambahkan gambar untuk setiap pertanyaan
- ✏️ Edit soal
- 🗑️ Hapus soal
- 4️⃣ Support 4 pilihan jawaban (A, B, C, D)
- 💡 Tambahkan hints/petunjuk untuk setiap soal
- ✔️ Tentukan jawaban yang benar

**Cara Upload Gambar:**

1. Klik area "📸 Klik untuk unggah gambar"
2. Pilih file gambar dari komputer (JPG, PNG, GIF, WebP)
3. Gambar akan ditampilkan sebagai preview
4. Klik "Hapus Gambar" jika ingin mengganti

**Layout Soal:**

- Sidebar kiri menampilkan list kuis
- Klik kuis untuk melihat soal-soalnya
- Soal ditampilkan dalam card format dengan preview gambar

### 4. **👥 Siswa & Nilai**

Kelola data siswa dan nilai mereka:

#### Fitur Siswa:

- ✅ Tambah siswa baru (Nama, Kelas)
- ✏️ Edit data siswa
- 🗑️ Hapus siswa
- 🔍 Cari siswa

#### Fitur Nilai/Score:

- 📊 Tabel interaktif menampilkan nilai siswa per kuis
- 🖱️ **Klik untuk Edit Nilai** - Klik langsung di cell nilai untuk mengedit
- 🎯 Input nilai 0-100
- ✨ Warna indikator:
  - 🟢 Hijau (≥70) = Lulus
  - 🟡 Kuning (<70) = Perlu Perbaikan
  - ⚪ Abu (Belum) = Belum Mengerjakan

**Kolom Tabel:**

- No. (urutan)
- Nama Siswa
- Kelas
- Materi Selesai (jumlah materi yang sudah dikerjakan)
- Nilai untuk setiap kuis
- Aksi (Edit/Hapus)

### 5. **📈 Laporan**

Laporan komprehensif hasil quiz:

#### Statistik per Kuis:

- 📊 Rata-rata nilai kelas
- 🎯 Nilai tertinggi
- 📉 Nilai terendah

#### Detail Siswa:

- Nama siswa
- Kelas
- Nilai yang diperoleh
- Status (Lulus/Perlu Perbaikan/Belum Mengerjakan)

---

## 🎨 UI/UX Enhancements

### Desain Modern

- ✨ Gradient background yang elegan
- 🎯 Tab navigation yang intuitif
- 📱 Responsive design (mobile-friendly)
- 🌈 Color-coded status indicators

### Komponen UI

- **Modal Dialogs** - Form input dalam dialog modal
- **Data Tables** - Tabel sortable dengan hover effects
- **Cards** - Layout kartu untuk soal dan konten
- **Buttons** - CTA buttons dengan berbagai style
- **Form Inputs** - Field input dengan validasi

### Animasi

- Smooth transitions
- Slide-in animations
- Fade effects
- Hover interactions

---

## 🗄️ Database Changes

### Tabel `kuis` - Ditambah field:

```sql
coverImage TEXT NOT NULL DEFAULT ''
```

### Tabel `soal` - Ditambah field:

```sql
imageUrl TEXT NOT NULL DEFAULT ''
```

---

## 🔌 API Endpoints

### Materi

```
GET    /api/materi
POST   /api/materi
PUT    /api/materi/:id
DELETE /api/materi/:id
```

### Kuis

```
GET    /api/kuis
POST   /api/kuis
PUT    /api/kuis/:id
DELETE /api/kuis/:id
```

### Soal

```
GET    /api/kuis/:id/soal
POST   /api/kuis/:id/soal
PUT    /api/soal/:id
DELETE /api/soal/:id
```

### Students

```
GET    /api/students
POST   /api/students
PUT    /api/students/:id
DELETE /api/students/:id
PUT    /api/students/:studentId/scores/:kuisId
```

---

## 💡 Tips & Tricks

### Upload Gambar

- Gambar disimpan sebagai Base64 Data URL
- Ukuran file optimal: < 2MB
- Format yang didukung: JPG, PNG, GIF, WebP
- Gunakan gambar berkualitas tinggi untuk hasil terbaik

### Edit Nilai

1. Klik cell nilai yang ingin diubah
2. Input nilai baru (0-100)
3. Tekan Enter atau klik di luar cell
4. Nilai akan tersimpan otomatis

### Membuat Soal dengan Gambar

1. Buka tab "Kuis & Soal"
2. Pilih atau buat kuis baru
3. Klik "+ Soal"
4. Upload gambar soal (opsional tapi disarankan untuk pembelajaran visual)
5. Isi pertanyaan dan 4 pilihan jawaban
6. Tentukan jawaban yang benar
7. Tambah hints jika diperlukan

---

## 🚀 Cara Menggunakan

### Alur Workflow

1. **Setup Kuis:**
   - Buka tab "Kuis & Soal"
   - Klik "+ Kuis"
   - Isi judul, deskripsi, dan upload cover image
   - Klik "Simpan"

2. **Tambah Soal:**
   - Pilih kuis dari sidebar
   - Klik "+ Soal"
   - Upload gambar soal (jika perlu)
   - Isi pertanyaan dan opsi jawaban
   - set jawaban yang benar
   - Klik "Simpan"

3. **Kelola Siswa:**
   - Buka tab "Siswa & Nilai"
   - Klik "+ Tambah Siswa"
   - Isi nama dan kelas
   - Klik "Simpan"

4. **Input Nilai:**
   - Di tabel Siswa & Nilai, klik cell nilai
   - Input nilai (0-100)
   - Tekan Enter untuk menyimpan

5. **Lihat Laporan:**
   - Buka tab "Laporan"
   - Lihat statistik per kuis dan status siswa

---

## ⚠️ Catatan

- Gambar sudah kompatibel dengan browser modern
- Data disimpan secara real-time
- Validasi input sudah built-in
- Anda bisa undo dengan refresh halaman (data sudah tersimpan di database)

---

## 📝 Fitur Masa Depan (Potential)

- 📊 Export data ke Excel/PDF
- 🔐 Role-based access control
- 📧 Notifikasi email ke siswa
- 📱 Mobile app
- 🌍 Multi-language support

---

**Last Updated:** April 2026  
**Version:** 1.0 - Enhanced Admin Dashboard with Image Upload
