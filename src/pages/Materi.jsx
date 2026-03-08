import { useState } from "react";
import "./Materi.css";

const THUMB = (seed) => `https://picsum.photos/seed/sunda${seed}/480/260`;

const CATEGORIES = ["Sadaya", "Kosakata", "Cerita Rakyat", "Lagu", "Permainan", "Aksara", "Budaya"];

const MATERI_LIST = [
  {
    id: 1,
    category: "Kosakata",
    title: "Unggal-unggalan Awak (Bagian Tubuh)",
    desc: "Diajar ngaran-ngaran bagian awak dina basa Sunda",
    icon: "🫁",
    level: "Dasar",
    duration: 15,
    content: [
      { term: "Sirah", meaning: "Kepala" },
      { term: "Panon", meaning: "Mata" },
      { term: "Ceuli", meaning: "Telinga" },
      { term: "Irung", meaning: "Hidung" },
      { term: "Baham", meaning: "Mulut" },
      { term: "Leungeun", meaning: "Tangan" },
      { term: "Suku", meaning: "Kaki" },
    ],
  },
  {
    id: 2,
    category: "Kosakata",
    title: "Kulawarga (Keluarga)",
    desc: "Diajar sebutan anggota kulawarga dina basa Sunda",
    icon: "👨‍👩‍👧‍👦",
    level: "Dasar",
    duration: 20,
    content: [
      { term: "Ema / Ibu", meaning: "Ibu" },
      { term: "Bapa / Abah", meaning: "Ayah" },
      { term: "Adi", meaning: "Adik" },
      { term: "Lanceuk", meaning: "Kakak" },
      { term: "Nini", meaning: "Nenek" },
      { term: "Aki", meaning: "Kakek" },
      { term: "Ua", meaning: "Paman / Bibi" },
    ],
  },
  {
    id: 3,
    category: "Kosakata",
    title: "Sasatoan (Hewan)",
    desc: "Diajar ngaran-ngaran sasatoan dina basa Sunda",
    icon: "🐾",
    level: "Dasar",
    duration: 15,
    content: [
      { term: "Maung", meaning: "Harimau" },
      { term: "Munding", meaning: "Kerbau" },
      { term: "Hayam", meaning: "Ayam" },
      { term: "Lauk", meaning: "Ikan" },
      { term: "Manuk", meaning: "Burung" },
    ],
  },
  {
    id: 4,
    category: "Kosakata",
    title: "Kecap Pagawean (Kata Kerja)",
    desc: "Diajar kecap-kecap pagawean bahasa Sunda",
    icon: "🏃",
    level: "Menengah",
    duration: 20,
    content: [
      { term: "Dahar / Neda", meaning: "Makan" },
      { term: "Nginum", meaning: "Minum" },
      { term: "Leumpang", meaning: "Berjalan" },
      { term: "Lumpat", meaning: "Berlari" },
      { term: "Bobo / Sare", meaning: "Tidur" },
    ],
  },
  {
    id: 5,
    category: "Kosakata",
    title: "Angka sareng Warna",
    desc: "Wilangan sareng warna dina basa Sunda",
    icon: "🔢",
    level: "Dasar",
    duration: 10,
    content: [
      { term: "Hiji", meaning: "Satu" },
      { term: "Dua", meaning: "Dua" },
      { term: "Tilu", meaning: "Tiga" },
      { term: "Beureum", meaning: "Merah" },
      { term: "Héjo", meaning: "Hijau" },
    ],
  },
  {
    id: 6,
    category: "Kosakata",
    title: "Pakéan sareng Barang",
    desc: "Ngaran pakéan sareng barang sapopoe",
    icon: "👕",
    level: "Dasar",
    duration: 15,
    content: [
      { term: "Samping / Jarik", meaning: "Kain batik" },
      { term: "Iket", meaning: "Ikat kepala" },
      { term: "Baju", meaning: "Baju" },
      { term: "Sapatu", meaning: "Sepatu" },
      { term: "Tas", meaning: "Tas" },
    ],
  },
  {
    id: 7,
    category: "Cerita Rakyat",
    title: "Sangkuriang",
    desc: "Legenda gunung Tangkuban Perahu ti tanah Sunda",
    icon: "🏔️",
    level: "Dasar",
    duration: 25,
    content: [
      { term: "Sangkuriang", meaning: "Nama tokoh utama cerita rakyat Sunda" },
      { term: "Dayang Sumbi", meaning: "Ibu Sangkuriang, simbol kecantikan abadi" },
      { term: "Tumang", meaning: "Anjing, jelmaan ayah Sangkuriang" },
      { term: "Tangkuban Perahu", meaning: "Gunung perahu terbalik, hasil kutukan" },
    ],
  },
  {
    id: 8,
    category: "Cerita Rakyat",
    title: "Lutung Kasarung",
    desc: "Carita ngeunaan lutung ajaib ti kahiyangan",
    icon: "🐒",
    level: "Menengah",
    duration: 30,
    content: [
      { term: "Lutung Kasarung", meaning: "Lutung yang tersesat, pangeran dari kayangan" },
      { term: "Purbasari", meaning: "Putri bungsu yang baik hati" },
      { term: "Purbararang", meaning: "Kakak yang dengki" },
      { term: "Kahiyangan", meaning: "Kayangan / surga" },
    ],
  },
  {
    id: 9,
    category: "Lagu",
    title: "Manuk Dadali",
    desc: "Lagu nasional Sunda ngeunaan manuk garuda",
    icon: "🦅",
    level: "Dasar",
    duration: 15,
    content: [
      { term: "Manuk dadali", meaning: "Burung garuda (elang)" },
      { term: "Ngapak-ngapak", meaning: "Mengepakkan sayap" },
      { term: "Ngabeungkeut", meaning: "Mengikat / menyatukan" },
      { term: "Tatar Sunda", meaning: "Tanah Sunda / Jawa Barat" },
    ],
  },
  {
    id: 10,
    category: "Lagu",
    title: "Es Lilin",
    desc: "Lagu tradisional Sunda nu geus kawentar",
    icon: "🎵",
    level: "Dasar",
    duration: 10,
    content: [
      { term: "Es lilin", meaning: "Es lilin (jajanan)" },
      { term: "Nyanghareup", meaning: "Menghadap" },
      { term: "Kalangkang", meaning: "Bayangan" },
      { term: "Ngalangkang", meaning: "Membayangi" },
    ],
  },
  {
    id: 11,
    category: "Permainan",
    title: "Congklak",
    desc: "Kaulinan tradisional make lubang sareng biji",
    icon: "🎮",
    level: "Dasar",
    duration: 20,
    content: [
      { term: "Congklak", meaning: "Permainan tradisional dengan lubang dan biji" },
      { term: "Siki", meaning: "Biji / butir congklak" },
      { term: "Liang", meaning: "Lubang congklak" },
      { term: "Indung", meaning: "Lubang utama / rumah" },
    ],
  },
  {
    id: 12,
    category: "Aksara",
    title: "Aksara Sunda Kuno",
    desc: "Diajar aksara tradisional masarakat Sunda",
    icon: "✍️",
    level: "Menengah",
    duration: 35,
    content: [
      { term: "Aksara Sunda", meaning: "Huruf/tulisan tradisional Sunda" },
      { term: "Ka-Na-Ca-Ra-Ka", meaning: "Deretan aksara Sunda dasar" },
      { term: "Rarangkén", meaning: "Tanda baca / diakritik aksara Sunda" },
      { term: "Ngalagena", meaning: "Konsonan dalam aksara Sunda" },
    ],
  },
  {
    id: 13,
    category: "Budaya",
    title: "Wayang Golek",
    desc: "Kesenian wayang golek khas tanah Sunda",
    icon: "🎭",
    level: "Menengah",
    duration: 30,
    content: [
      { term: "Wayang golek", meaning: "Boneka kayu tiga dimensi khas Sunda" },
      { term: "Dalang", meaning: "Pemain / pengendali wayang" },
      { term: "Gamelan", meaning: "Alat musik pengiring wayang" },
      { term: "Lakon", meaning: "Cerita / alur wayang" },
    ],
  },
  {
    id: 14,
    category: "Budaya",
    title: "Angklung",
    desc: "Alat musik bambu asli tatar Sunda",
    icon: "🎼",
    level: "Dasar",
    duration: 20,
    content: [
      { term: "Angklung", meaning: "Alat musik bamboo khas Sunda" },
      { term: "Bambu", meaning: "Bambu, bahan utama angklung" },
      { term: "Tabuh", meaning: "Memainkan alat musik" },
      { term: "Gending", meaning: "Lagu / melodi gamelan / angklung" },
    ],
  },
];

const LEVEL_COLOR = { Dasar: "#4f5bd5", Menengah: "#e67e22", Lanjutan: "#e74c3c" };

export default function Materi({ progress, onCompleteMateri }) {
  const [activeTab, setActiveTab] = useState("Sadaya");
  const [selectedMateri, setSelectedMateri] = useState(null);
  const completedIds = progress.completedMateri || [];

  /* ── Detail view ── */
  if (selectedMateri) {
    const materi = MATERI_LIST.find((m) => m.id === selectedMateri);
    const isCompleted = completedIds.includes(selectedMateri);
    return (
      <div className="materi-page">
        <button className="back-btn" onClick={() => setSelectedMateri(null)}>
          ← Balik
        </button>
        <div className="materi-detail">
          <div className="materi-detail-header">
            <div className="detail-thumb" style={{ backgroundImage: `url(${THUMB(selectedMateri)})` }} />
            <div className="detail-header-info">
              <span className="detail-category-tag">{materi.category}</span>
              <h2 className="materi-detail-title">
                {materi.icon} {materi.title}
              </h2>
              <p className="materi-detail-desc">{materi.desc}</p>
              <div className="detail-meta">
                <span className="meta-time">⏱ {materi.duration} menit</span>
                <span className="meta-level" style={{ background: LEVEL_COLOR[materi.level] + "22", color: LEVEL_COLOR[materi.level] }}>
                  {materi.level}
                </span>
              </div>
            </div>
          </div>
          <div className="vocab-cards">
            {materi.content.map((item, i) => (
              <div className="vocab-card" key={item.term + i}>
                <div className="vocab-num">{i + 1}</div>
                <div className="vocab-sunda">{item.term}</div>
                <div className="vocab-arrow">→</div>
                <div className="vocab-indo">{item.meaning}</div>
              </div>
            ))}
          </div>
          {!isCompleted ? (
            <button
              className="complete-btn"
              onClick={() => {
                onCompleteMateri(selectedMateri);
                setSelectedMateri(null);
              }}
            >
              ✓ Tandaan Réngsé
            </button>
          ) : (
            <div className="completed-badge">✅ Materi ieu geus réngsé</div>
          )}
        </div>
      </div>
    );
  }

  /* ── Filter ── */
  const filtered = activeTab === "Sadaya" ? MATERI_LIST : MATERI_LIST.filter((m) => m.category === activeTab);

  /* Group by category for "Sadaya" view */
  const grouped = CATEGORIES.filter((c) => c !== "Sadaya").reduce((acc, cat) => {
    const items = filtered.filter((m) => m.category === cat);
    if (items.length) acc.push({ cat, items });
    return acc;
  }, []);

  const totalCompleted = completedIds.length;
  const total = MATERI_LIST.length;

  return (
    <div className="materi-page">
      {/* Header */}
      <div className="materi-header">
        <h2 className="materi-page-title">Materi Palajaran</h2>
        <p className="materi-page-sub">Pilih materi pikeun ngamimitian diajar basa Sunda</p>
      </div>

      {/* Progress bar */}
      <div className="mp-progress-row">
        <div className="mp-progress-bar">
          <div className="mp-progress-fill" style={{ width: `${(totalCompleted / total) * 100}%` }} />
        </div>
        <span className="mp-progress-label">
          {totalCompleted}/{total} réngsé
        </span>
      </div>

      {/* Category tabs */}
      <div className="cat-tabs">
        {CATEGORIES.map((c) => (
          <button key={c} className={`cat-tab ${activeTab === c ? "cat-tab-active" : ""}`} onClick={() => setActiveTab(c)}>
            {c}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "Sadaya" ? (
        grouped.map(({ cat, items }) => (
          <div key={cat} className="materi-section">
            <div className="section-header">
              <h3 className="section-title">{cat}</h3>
              <span className="section-count">{items.length} materi</span>
            </div>
            <div className="materi-grid">
              {items.map((m) => (
                <MateriCard key={m.id} m={m} done={completedIds.includes(m.id)} onOpen={setSelectedMateri} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="materi-section">
          <div className="section-header">
            <h3 className="section-title">{activeTab}</h3>
            <span className="section-count">{filtered.length} materi</span>
          </div>
          <div className="materi-grid">
            {filtered.map((m) => (
              <MateriCard key={m.id} m={m} done={completedIds.includes(m.id)} onOpen={setSelectedMateri} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MateriCard({ m, done, onOpen }) {
  return (
    <div className="mc-wrap" onClick={() => onOpen(m.id)}>
      {/* Thumbnail */}
      <div className="mc-thumb">
        <img src={THUMB(m.id)} alt={m.title} loading="lazy" />
        {done && <span className="mc-done-badge">✔ Réngsé</span>}
      </div>
      {/* Body */}
      <div className="mc-body">
        <div className="mc-title-row">
          <span className="mc-icon">{m.icon}</span>
          <span className="mc-title">{m.title}</span>
        </div>
        <p className="mc-desc">{m.desc}</p>
        <div className="mc-meta">
          <span className="mc-time">⏱ {m.duration} menit</span>
          <span className="mc-tag mc-tag-level">{m.level}</span>
          <span className="mc-tag mc-tag-cat">{m.category}</span>
        </div>
        <button className={`mc-btn ${done ? "mc-btn-outline" : "mc-btn-primary"}`}>📖 {done ? "Baca Deui" : "Mimitian Diajar"}</button>
      </div>
    </div>
  );
}
