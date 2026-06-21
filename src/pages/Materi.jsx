import { useState, useEffect } from "react";
import "./Materi.css";

// ═══════════════════════════════════════════════════════════════════════════════
// MATERI COMPONENT - Display hierarchical chapters, categories, and materials
// ═══════════════════════════════════════════════════════════════════════════════

// Extract YouTube video ID from various URL formats
function getYouTubeId(url) {
  if (!url) return null;

  // If it's just an ID
  if (url.length === 11 && !url.includes("/")) return url;

  // Extract from full URL
  const patterns = [/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/, /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

async function apiFetch(url) {
  try {
    const res = await fetch(url);
    const text = await res.text();
    if (!text) throw new Error("Empty response");
    const json = JSON.parse(text);
    if (!json.ok) throw new Error(json.error || "API error");
    return json.data;
  } catch (e) {
    console.error("API Error:", e.message);
    return null;
  }
}

export default function Materi({ progress, onCompleteMateri }) {
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMateri, setSelectedMateri] = useState(null);
  const [selectedContent, setSelectedContent] = useState(null);
  const [selectedInsights, setSelectedInsights] = useState([]);
  const [expandedChapter, setExpandedChapter] = useState(null);
  const [expandedCategory, setExpandedCategory] = useState(null);

  useEffect(() => {
    loadChapters();
  }, []);

  const loadChapters = async () => {
    try {
      setLoading(true);
      const data = await apiFetch("/api/materi");
      if (data) {
        setChapters(data);
        // Auto expand first chapter
        if (data.length > 0) {
          setExpandedChapter(data[0].id);
          if (data[0].categories?.length > 0) {
            setExpandedCategory(data[0].categories[0].id);
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMateri = async (materi) => {
    setSelectedMateri(materi);
    try {
      const content = await apiFetch(`/api/materi/${materi.id}/content`);
      setSelectedContent(content);
      if (content?.insights) {
        setSelectedInsights(content.insights);
      }
    } catch (e) {
      console.error("Error loading content:", e);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "2rem", color: "#6b7280" }}>
        <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>📚 Memuat materi...</div>
      </div>
    );
  }

  return (
    <div className="materi-page">
      <div className="materi-container">
        {!selectedMateri ? (
          <>
            {/* Chapters View */}
            <div className="chapters-section">
              <h2>📚 Bab-Bab Pembelajaran</h2>
              <div className="chapters-list">
                {chapters.map((chapter) => (
                  <div key={chapter.id} className="chapter-card">
                    <div className="chapter-header" onClick={() => setExpandedChapter(expandedChapter === chapter.id ? null : chapter.id)}>
                      <span className="chapter-title">{chapter.title}</span>
                      <span className="chapter-toggle">{expandedChapter === chapter.id ? "▼" : "▶"}</span>
                    </div>
                    {expandedChapter === chapter.id && chapter.desc && <p className="chapter-desc">{chapter.desc}</p>}

                    {/* Categories */}
                    {expandedChapter === chapter.id && (
                      <div className="categories-list">
                        {chapter.categories?.map((category) => (
                          <div key={category.id} className="category-item">
                            <div className="category-header" onClick={() => setExpandedCategory(expandedCategory === category.id ? null : category.id)}>
                              <span className="category-name">
                                {category.icon} {category.name}
                              </span>
                              <span className="category-toggle">{expandedCategory === category.id ? "▼" : "▶"}</span>
                            </div>

                            {/* Materials */}
                            {expandedCategory === category.id && (
                              <div className="materi-grid">
                                {category.materials?.map((materi) => {
                                  const isCompleted = progress.completedMateri.includes(materi.id);
                                  return (
                                    <div key={materi.id} className={`materi-card ${isCompleted ? "completed" : ""}`} onClick={() => handleSelectMateri(materi)}>
                                      <div className="card-header">
                                        <span className="card-icon">{materi.icon}</span>
                                        <span className="card-level">{materi.level}</span>
                                        {isCompleted && <span className="card-badge">✓</span>}
                                      </div>
                                      <h3 className="card-title">{materi.title}</h3>
                                      <p className="card-desc">{materi.desc}</p>
                                      <div className="card-footer">
                                        <span className="card-cat">{category.name}</span>
                                        <span className="card-duration">⏱️ {materi.duration} mnt</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {chapters.length === 0 && <div style={{ textAlign: "center", padding: "3rem", color: "#9ca3af" }}>Teu aya bab pembelajaran</div>}
          </>
        ) : (
          <>
            {/* Content View */}
            <div className="materi-content-view">
              <button className="btn-back" onClick={() => setSelectedMateri(null)}>
                ← Balik
              </button>

              <div className="content-header">
                <h2>
                  {selectedMateri.icon} {selectedMateri.title}
                </h2>
                <p>{selectedMateri.desc}</p>
                <div className="content-meta">
                  <span>{selectedMateri.level}</span>
                  <span>⏱️ {selectedMateri.duration} menit</span>
                </div>
              </div>

              {/* YouTube Video Player */}
              {selectedContent?.videoUrl && (
                <div className="video-player-section">
                  {(() => {
                    const videoId = getYouTubeId(selectedContent.videoUrl);
                    if (videoId) {
                      return (
                        <div className="video-player-wrapper">
                          <iframe
                            className="video-player"
                            src={`https://www.youtube.com/embed/${videoId}`}
                            title={selectedMateri.title}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      );
                    }
                    return <div className="content-empty">Link YouTube tidak valid</div>;
                  })()}
                </div>
              )}

              {/* Main Content */}
              {selectedContent?.body ? (
                <div className="content-body">
                  <div className="rich-text">
                    {selectedContent.body.split("\n").map((line, i) => (
                      <p key={i}>{line || "\u00A0"}</p>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="content-empty">Belum ada konten untuk materi ini</div>
              )}

              {/* Language Insights */}
              {selectedInsights.length > 0 && (
                <div className="insights-section">
                  <h3>💡 Language Insights</h3>
                  <div className="insights">
                    {selectedInsights.map((insight) => (
                      <div key={insight.id} className="insight-box">
                        <h4>{insight.title}</h4>
                        <p>{insight.note}</p>
                        <span className="insight-type">{insight.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Complete Button */}
              {!progress.completedMateri.includes(selectedMateri.id) && (
                <button className="btn-complete" onClick={() => onCompleteMateri(selectedMateri.id)}>
                  ✓ Tandai Selesai
                </button>
              )}
              {progress.completedMateri.includes(selectedMateri.id) && <div className="btn-completed">✓ Sudah Selesai</div>}
            </div>
          </>
        )}
      </div>

      <style>{`
        .materi-page {
          padding: 2rem 1rem;
          max-width: 1000px;
          margin: 0 auto;
        }
        .materi-container {
          background: white;
          border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          padding: 2rem;
        }
        .materi-filter {
          margin-bottom: 2rem;
        }
        .materi-filter h2 {
          margin: 0 0 1rem;
          color: #1f2937;
          font-size: 1.5rem;
        }
        .category-chips {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }
        .chip {
          padding: 0.5rem 1rem;
          border: 2px solid #e5e7eb;
          background: white;
          border-radius: 20px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }
        .chip:hover {
          border-color: #3b82f6;
          color: #3b82f6;
        }
        .chip.active {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }
        .materi-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .materi-card {
          background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.3s;
          position: relative;
        }
        .materi-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
          border-color: #3b82f6;
        }
        .materi-card.completed {
          opacity: 0.7;
          background: rgba(34, 197, 94, 0.05);
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1rem;
        }
        .card-icon {
          font-size: 2rem;
        }
        .card-level {
          background: #3b82f6;
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .card-badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: #22c55e;
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }
        .card-title {
          margin: 0.5rem 0;
          color: #1f2937;
          font-size: 1.1rem;
          font-weight: 600;
        }
        .card-desc {
          margin: 0.5rem 0 1rem;
          color: #6b7280;
          font-size: 0.9rem;
          line-height: 1.4;
        }
        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          color: #9ca3af;
        }
        .card-cat {
          background: #dbeafe;
          color: #1e40af;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .materi-content-view {
          animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .btn-back {
          background: none;
          border: none;
          color: #3b82f6;
          cursor: pointer;
          font-weight: 600;
          margin-bottom: 1rem;
          font-size: 1rem;
          transition: color 0.2s;
        }
        .btn-back:hover {
          color: #2563eb;
        }
        .content-header {
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #e5e7eb;
        }
        .content-header h2 {
          margin: 0 0 0.5rem;
          color: #1f2937;
          font-size: 1.8rem;
        }
        .content-header p {
          margin: 0 0 1rem;
          color: #6b7280;
          font-size: 1rem;
        }
        .content-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.9rem;
          color: #9ca3af;
        }
        .content-meta span {
          background: #f3f4f6;
          padding: 0.5rem 1rem;
          border-radius: 6px;
        }
        .video-player-section {
          margin-bottom: 2rem;
        }
        .video-player-wrapper {
          position: relative;
          width: 100%;
          padding-bottom: 56.25%;
          height: 0;
          overflow: hidden;
          background: #000;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        .video-player {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: none;
        }
        .content-body {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 2rem;
          margin-bottom: 2rem;
        }
        .rich-text {
          color: #374151;
          line-height: 1.8;
          font-size: 1rem;
        }
        .rich-text p {
          margin: 0.5rem 0;
        }
        .content-empty {
          background: #fef3c7;
          border: 1px solid #fcd34d;
          color: #92400e;
          padding: 1.5rem;
          border-radius: 8px;
          margin-bottom: 2rem;
          text-align: center;
        }
        .insights-section {
          margin-bottom: 2rem;
        }
        .insights-section h3 {
          margin: 0 0 1rem;
          color: #1f2937;
          font-size: 1.25rem;
        }
        .insights {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }
        .insight-box {
          background: linear-gradient(135deg, #fef3c7 0%, #fce8f8 100%);
          border-left: 4px solid #f59e0b;
          padding: 1rem;
          border-radius: 8px;
        }
        .insight-box h4 {
          margin: 0 0 0.5rem;
          color: #1f2937;
          font-size: 0.95rem;
        }
        .insight-box p {
          margin: 0 0 0.75rem;
          color: #6b7280;
          font-size: 0.9rem;
          line-height: 1.5;
        }
        .insight-type {
          display: inline-block;
          background: #f59e0b;
          color: white;
          padding: 0.25rem 0.6rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }
        .btn-complete {
          width: 100%;
          padding: 1rem;
          background: #22c55e;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-complete:hover {
          background: #16a34a;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
        }
        .btn-completed {
          width: 100%;
          padding: 1rem;
          background: #dbeafe;
          color: #0284c7;
          border: 2px solid #0284c7;
          border-radius: 8px;
          font-weight: 600;
          text-align: center;
        }
      `}</style>
    </div>
  );
}
