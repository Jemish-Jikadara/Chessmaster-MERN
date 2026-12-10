import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const pageStyles = `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Orbitron:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');

.h-page{
  position:relative;
  background:#050510;
  color:#e8f4ff;
  font-family:'Inter', system-ui, sans-serif;
  min-height:100vh;
  overflow-x:hidden;
}

.h-page::before{
  content:'';
  position:fixed;
  inset:0;
  background-image:
    linear-gradient(rgba(0,229,255,0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,229,255,0.045) 1px, transparent 1px);
  background-size:52px 52px;
  mask-image:radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 80%);
  -webkit-mask-image:radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 80%);
  pointer-events:none;
  z-index:0;
  animation:h-grid 24s linear infinite;
}

.h-page::after{
  content:'';
  position:fixed;
  inset:0;
  background:
    radial-gradient(700px 400px at 12% 8%, rgba(0,229,255,0.14), transparent 60%),
    radial-gradient(600px 400px at 92% 20%, rgba(255,45,149,0.10), transparent 60%),
    radial-gradient(800px 500px at 50% 110%, rgba(139,92,246,0.12), transparent 60%);
  pointer-events:none;
  z-index:0;
}

@keyframes h-grid{
  0%{ background-position:0 0, 0 0; }
  100%{ background-position:52px 52px, 52px 52px; }
}

.h-page > *{ position:relative; z-index:1; }
.h-page *{ box-sizing:border-box; }

.cm2-wrap{
  width:min(1240px, calc(100% - 40px));
  margin:0 auto;
}

.cm2-divider{
  height:1px;
  background:linear-gradient(90deg, transparent, rgba(0,229,255,.35), rgba(255,45,149,.25), transparent);
  box-shadow:0 0 12px rgba(0,229,255,.25);
}

.cm2-section{
  padding:90px 0;
}

/* HERO */
.lb-hero{ position:relative; padding:100px 0 80px; }
.lb-head{ display:flex; justify-content:space-between; align-items:flex-end; gap:30px; flex-wrap:wrap; }
.lb-kicker{ display:inline-flex; align-items:center; gap:10px; color:#00e5ff; font-family:'Chakra Petch', system-ui, sans-serif; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:.22em; margin-bottom:16px; }
.lb-kicker::before{ content:'['; color:#a8f8ff; font-family:'Orbitron', system-ui, sans-serif; font-weight:900; }
.lb-kicker::after{ content:']'; color:#a8f8ff; font-family:'Orbitron', system-ui, sans-serif; font-weight:900; }
.lb-title{ margin:0; color:#fff; font-family:'Orbitron', system-ui, sans-serif; font-size:clamp(2.4rem, 5.6vw, 4.4rem); line-height:.98; font-weight:800; letter-spacing:-0.015em; text-transform:uppercase; }
.lb-title .cm2-accent{ background:linear-gradient(90deg, #00e5ff, #a8f8ff, #ff2d95); -webkit-background-clip:text; background-clip:text; color:transparent; filter:drop-shadow(0 0 24px rgba(0,229,255,.35)); }
.lb-sub{ max-width:600px; margin:20px 0 0; color:#b8c6dd; font-size:16px; line-height:1.75; }

/* BUTTONS */
.cm2-btn{ display:inline-flex; align-items:center; justify-content:center; gap:9px; min-height:48px; padding:0 24px; border-radius:6px; font-family:'Chakra Petch', system-ui, sans-serif; font-size:13px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; text-decoration:none; border:1px solid transparent; cursor:pointer; position:relative; transition:transform .18s ease, box-shadow .22s ease, background .22s ease, color .22s ease; overflow:hidden; }
.cm2-btn:hover{ transform:translateY(-2px); }
.cm2-btn-primary{ color:#050510; background:linear-gradient(90deg, #00e5ff, #a8f8ff); box-shadow:0 0 20px rgba(0,229,255,.55), 0 0 44px rgba(0,229,255,.25), inset 0 0 10px rgba(255,255,255,.4); }
.cm2-btn-primary:hover{ box-shadow:0 0 30px rgba(0,229,255,.8), 0 0 60px rgba(0,229,255,.4), inset 0 0 12px rgba(255,255,255,.55); }
.cm2-btn-primary::after{ content:''; position:absolute; inset:0; background:linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); transform:translateX(-100%); transition:transform .5s ease; }
.cm2-btn-primary:hover::after{ transform:translateX(100%); }
.cm2-corners{ position:relative; }
.cm2-corners::before, .cm2-corners::after{ content:''; position:absolute; width:8px; height:8px; border:1px solid currentColor; opacity:0.55; pointer-events:none; }
.cm2-corners::before{ top:3px; left:3px; border-right:0; border-bottom:0; }
.cm2-corners::after{ bottom:3px; right:3px; border-left:0; border-top:0; }

/* MODE BUTTONS */
.lb-mode-bar{ display:flex; gap:8px; margin-bottom:22px; flex-wrap:wrap; margin-top: 24px; }
.lb-mode-btn{ display:inline-flex; align-items:center; gap:8px; background:rgba(139,92,246,.04); border:1px solid rgba(139,92,246,.24); color:#b8c6dd; padding:10px 18px; border-radius:6px; font-family:'Chakra Petch', system-ui, sans-serif; font-size:12px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; cursor:pointer; transition:all .2s ease; }
.lb-mode-btn:hover{ border-color:rgba(139,92,246,.6); color:#c4b5fd; }
.lb-mode-btn.active{ background:rgba(139,92,246,.18); border-color:#8b5cf6; color:#c4b5fd; box-shadow:inset 0 0 14px rgba(139,92,246,.2), 0 0 22px rgba(139,92,246,.35); }

/* PLAYER CELL / RATING / WIN % */
.lb-player-cell{ display:flex; align-items:center; gap:12px; }
.lb-avatar{ width:36px; height:36px; border-radius:6px; flex-shrink:0; display:flex; align-items:center; justify-content:center; background:linear-gradient(135deg, #00e5ff, #8b5cf6); color:#050510; font-family:'Orbitron', system-ui, sans-serif; font-weight:800; font-size:14px; box-shadow:0 0 14px rgba(0,229,255,.4); overflow:hidden; }
.lb-avatar img{ width:100%; height:100%; object-fit:cover; }
.lb-player-name{ color:#fff; font-family:'Chakra Petch', system-ui, sans-serif; font-weight:700; font-size:14px; letter-spacing:.04em; }
.lb-player-country{ color:#7d8ba8; font-family:'Chakra Petch', system-ui, sans-serif; font-size:10.5px; letter-spacing:.12em; text-transform:uppercase; margin-top:2px; }
.lb-rating-val{ color:#00e5ff; font-family:'Orbitron', system-ui, sans-serif; font-weight:800; font-size:16px; text-shadow:0 0 12px rgba(0,229,255,.55); }
.lb-peak-val{ color:#7d8ba8; font-family:'Chakra Petch', system-ui, sans-serif; font-size:13px; font-weight:600; }
.lb-wl-cell{ font-family:'Chakra Petch', system-ui, sans-serif; font-size:12.5px; font-weight:700; letter-spacing:.04em; font-variant-numeric:tabular-nums; }
.lb-wl-cell .w{ color:#b6ff3c; }
.lb-wl-cell .l{ color:#ff6bb0; }
.lb-wl-cell .d{ color:#7d8ba8; }
.lb-winrate-cell{ color:#b6ff3c; font-family:'Orbitron', system-ui, sans-serif; font-weight:800; font-size:13px; text-shadow:0 0 8px rgba(182,255,60,.4); }

/* TOP 3 ACCENTS */
.lb-rank-row.top-1{ background:linear-gradient(90deg, rgba(255,215,0,.08), transparent 40%); }
.lb-rank-row.top-2{ background:linear-gradient(90deg, rgba(192,192,192,.07), transparent 40%); }
.lb-rank-row.top-3{ background:linear-gradient(90deg, rgba(205,127,50,.07), transparent 40%); }

/* TABLE */
.lb-table-wrap{ margin-top:34px; border-radius:8px; overflow:hidden; background:rgba(5,5,16,.75); border:1px solid rgba(0,229,255,.3); box-shadow:0 0 40px rgba(0,229,255,.15), inset 0 0 40px rgba(0,229,255,.04); }
.lb-table-wrap table{ width:100%; border-collapse:collapse; }
.lb-table-wrap thead{ background:rgba(0,229,255,.06); border-bottom:1px solid rgba(0,229,255,.24); }
.lb-table-wrap th{ padding:16px 18px; text-align:left; font-family:'Chakra Petch', system-ui, sans-serif; font-size:10.5px; text-transform:uppercase; letter-spacing:.22em; color:#00e5ff; font-weight:700; }
.lb-table-wrap td{ padding:16px 18px; border-bottom:1px solid rgba(255,255,255,.05); font-size:14px; color:#e8f4ff; transition:background .18s ease; font-family:'Inter', system-ui, sans-serif; }
.lb-table-wrap tbody tr:last-child td{ border-bottom:none; }
.lb-table-wrap tbody tr:hover td{ background:rgba(0,229,255,.06); }
.lb-td-num{ width:80px; font-family:'Orbitron', system-ui, sans-serif; font-weight:900; color:#00e5ff; font-size:15px; text-shadow:0 0 12px rgba(0,229,255,.55); }
.lb-td-player{ font-family:'Chakra Petch', system-ui, sans-serif; font-weight:700; color:#ffffff; font-size:14px; letter-spacing:.04em; }

/* EMPTY / LOADING */
.lb-empty{ margin-top:34px; padding:80px 24px; border-radius:8px; text-align:center; background:linear-gradient(180deg, rgba(0,229,255,.06), rgba(139,92,246,.03)), #08081a; border:1px solid rgba(0,229,255,.28); box-shadow:0 0 40px rgba(0,229,255,.12), inset 0 0 40px rgba(0,229,255,.04); position:relative; }
.lb-empty::before, .lb-empty::after{ content:''; position:absolute; width:22px; height:22px; border:2px solid #00e5ff; filter:drop-shadow(0 0 8px rgba(0,229,255,.7)); pointer-events:none; }
.lb-empty::before{ top:-2px; left:-2px; border-right:0; border-bottom:0; }
.lb-empty::after{ bottom:-2px; right:-2px; border-left:0; border-top:0; }
.lb-empty-icon{ font-size:48px; margin-bottom:20px; filter:drop-shadow(0 0 20px rgba(0,229,255,.6)); }
.lb-empty h2{ margin:0 0 10px; color:#fff; font-family:'Orbitron', system-ui, sans-serif; font-size:22px; font-weight:800; text-transform:uppercase; letter-spacing:.04em; }
.lb-empty p{ margin:0 0 24px; color:#7d8ba8; font-size:14px; line-height:1.7; }

/* MOBILE CARDS */
.lb-mobile-cards{ display:none; flex-direction:column; gap:16px; margin-top:34px; }
.lb-game-card{ display:block; text-decoration:none; color:inherit; padding:20px; border-radius:8px; background:linear-gradient(180deg, rgba(0,229,255,.06), rgba(139,92,246,.03)), #08081a; border:1px solid rgba(0,229,255,.24); transition:transform .2s ease, border-color .2s ease, box-shadow .2s ease; position:relative; }
.lb-card-head{ display:flex; justify-content:space-between; align-items:flex-start; gap:16px; margin-bottom:16px; }
.lb-match-num{ display:block; color:#00e5ff; font-family:'Chakra Petch', system-ui, sans-serif; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:.22em; margin-bottom:6px; }
.lb-card-head h3{ margin:0; color:#fff; font-family:'Chakra Petch', system-ui, sans-serif; font-size:15px; font-weight:700; letter-spacing:.04em; text-transform:uppercase; line-height:1.3; }
.lb-card-meta{ display:grid; grid-template-columns:repeat(2,1fr); gap:10px; }
.lb-meta-item{ background:rgba(0,229,255,.04); border:1px solid rgba(0,229,255,.18); border-radius:6px; padding:12px; }
.lb-meta-item span{ display:block; font-family:'Chakra Petch', system-ui, sans-serif; font-size:10px; text-transform:uppercase; letter-spacing:.18em; color:#00e5ff; margin-bottom:6px; font-weight:700; }
.lb-meta-item strong{ color:#fff; font-family:'Inter', system-ui, sans-serif; font-size:14px; font-weight:700; }

/* YOUR POSITION ROW */
.lb-me-divider-row td{ padding:0 !important; border:none !important; background:transparent !important; box-shadow:none !important; }
.lb-me-divider{ position:relative; text-align:center; padding:22px 0 12px; font-family:'Chakra Petch', system-ui, sans-serif; font-size:10.5px; font-weight:700; letter-spacing:.22em; text-transform:uppercase; color:#ff2d95; text-shadow:0 0 12px rgba(255,45,149,.55); }
.lb-me-divider::before, .lb-me-divider::after{ content:''; position:absolute; top:62%; width:calc(50% - 100px); height:1px; background:linear-gradient(90deg, transparent, rgba(255,45,149,.45), transparent); }
.lb-me-divider::before{ left:0; }
.lb-me-divider::after{ right:0; }
.lb-me-row td{ background:linear-gradient(90deg, rgba(255,45,149,.10), rgba(139,92,246,.06)) !important; border-top:1px solid rgba(255,45,149,.35) !important; border-bottom:1px solid rgba(255,45,149,.35) !important; }
.lb-me-row:hover td{ background:linear-gradient(90deg, rgba(255,45,149,.16), rgba(139,92,246,.10)) !important; }
.lb-me-row .lb-td-num{ color:#ff2d95 !important; text-shadow:0 0 14px rgba(255,45,149,.7) !important; }
.lb-me-row .lb-rating-val, .lb-me-row .lb-winrate-cell{ color:#ff9ecb !important; }
.lb-rank-row.is-me td{ background:linear-gradient(90deg, rgba(255,45,149,.10), rgba(139,92,246,.06)) !important; border-top:1px solid rgba(255,45,149,.35) !important; border-bottom:1px solid rgba(255,45,149,.35) !important; }
.lb-rank-row.is-me .lb-td-num{ color:#ff2d95 !important; text-shadow:0 0 14px rgba(255,45,149,.7) !important; }
.lb-you-tag{ display:inline-block; margin-left:8px; padding:2px 8px; font-family:'Chakra Petch', system-ui, sans-serif; font-size:9px; font-weight:800; letter-spacing:.18em; color:#ff2d95; background:rgba(255,45,149,.12); border:1px solid rgba(255,45,149,.5); border-radius:3px; vertical-align:middle; text-shadow:0 0 8px rgba(255,45,149,.6); }
.lb-game-card.is-me{ border-color:rgba(255,45,149,.55); background:linear-gradient(180deg, rgba(255,45,149,.10), rgba(139,92,246,.04)), #08081a; box-shadow:0 0 24px rgba(255,45,149,.25); }
.lb-game-card.is-me .lb-rating-val{ color:#ff9ecb; text-shadow:0 0 12px rgba(255,45,149,.55); }

/* BOTTOM NOTE */
.lb-me-note{ margin-top:18px; padding:14px 18px; border-radius:6px; text-align:center; font-family:'Chakra Petch', system-ui, sans-serif; font-size:12px; letter-spacing:.08em; color:#7d8ba8; background:rgba(0,229,255,.03); border:1px dashed rgba(0,229,255,.2); }

/* RESPONSIVE */
@media (max-width:960px){ .lb-hero{ padding:72px 0 60px; } .lb-head{ align-items:flex-start; } }
@media (max-width:820px){ .lb-table-wrap{ display:none; } .lb-mobile-cards{ display:flex; } .lb-hero{ padding:60px 0 50px; } }
@media (max-width:560px){ .cm2-wrap{ width:calc(100% - 24px); } .lb-hero{ padding:52px 0 44px; } .lb-title{ font-size:clamp(1.9rem, 10vw, 2.6rem); } .lb-sub{ font-size:14px; } .cm2-section{ padding:56px 0; } .cm2-btn{ width:100%; justify-content:center; } .lb-meta-item{ padding:10px; } .lb-meta-item strong{ font-size:13px; } }
`;

const MODES = [
  { id: "rapid", label: "Rapid", icon: "⚡" },
  { id: "blitz", label: "Blitz", icon: "🔥" },
  { id: "bullet", label: "Bullet", icon: "💥" },
];

const Leaderboard = () => {
  const { user } = useAuth();
  const [mode, setMode] = useState("rapid");
  const [rows, setRows] = useState([]);
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    api
      .get(`/api/leaderboard?mode=${mode}&limit=10`)
      .then((res) => {
        if (cancelled) return;
        setRows(res.data.leaderboard || []);
        setMe(res.data.me || null);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Leaderboard fetch error:", err);
        setError("Could not load rankings.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mode]);

  const getRankDisplay = (index) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return index + 1;
  };

  const renderPlayerCell = (r, isMe = false) => (
    <div className="lb-player-cell">
      <div className="lb-avatar">
        {r.profileImage ? (
          <img src={r.profileImage} alt="" />
        ) : (
          (r.username?.[0] || "?").toUpperCase()
        )}
      </div>
      <div>
        <div className="lb-player-name">
          {r.username || "Unknown"}
          {isMe && <span className="lb-you-tag">YOU</span>}
        </div>
        {r.country && <div className="lb-player-country">{r.country}</div>}
      </div>
    </div>
  );

  const meInRows =
    me && rows.some((r) => String(r.userId) === String(me.userId));

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />

      <main className="h-page">
        {/* HERO */}
        <section className="lb-hero">
          <div className="cm2-wrap">
            <div className="lb-head">
              <div>
                <span className="lb-kicker">♚ ChessMaster Ranking</span>
                <h1 className="cm2-h1 lb-title">
                  Leader<span className="cm2-accent">board</span>
                </h1>
                <p className="cm2-sub lb-sub">
                  Top 10 players by rating in Rapid, Blitz, and Bullet. Play
                  ranked games to climb.
                </p>
              </div>
              <Link to="/play" className="cm2-btn cm2-btn-primary cm2-corners">
                ▶ Play New Match
              </Link>
            </div>
          </div>
        </section>

        <div className="cm2-wrap">
          <div className="cm2-divider"></div>
        </div>

        {/* CONTENT */}
        <section className="cm2-section">
          <div className="cm2-wrap">
            {/* Mode selector */}
            <div className="lb-mode-bar">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`lb-mode-btn ${mode === m.id ? "active" : ""}`}
                  onClick={() => setMode(m.id)}
                >
                  <span>{m.icon}</span> {m.label}
                </button>
              ))}
            </div>

            {/* Loading */}
            {loading && (
              <div className="lb-empty">
                <div className="lb-empty-icon">⏳</div>
                <h2>Loading…</h2>
                <p>Fetching top players…</p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="lb-empty">
                <div className="lb-empty-icon">⚠️</div>
                <h2>Something went wrong</h2>
                <p>{error}</p>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && rows.length === 0 && (
              <div className="lb-empty">
                <div className="lb-empty-icon">🏆</div>
                <h2>No Ranked Players Yet</h2>
                <p>
                  No games have been played in {mode} mode. Play a game to
                  appear here.
                </p>
                <Link
                  to="/play"
                  className="cm2-btn cm2-btn-primary cm2-corners"
                >
                  ▶ Play {MODES.find((m) => m.id === mode)?.label || "Chess"}
                </Link>
              </div>
            )}

            {/* Rankings Data */}
            {!loading && !error && rows.length > 0 && (
              <>
                {/* Mobile ranking cards */}
                <div className="lb-mobile-cards">
                  {rows.map((r) => {
                    const isMe = me && String(r.userId) === String(me.userId);
                    return (
                      <div
                        key={r.userId || r.rank}
                        className={`lb-game-card ${isMe ? "is-me" : ""}`}
                      >
                        <div className="lb-card-head">
                          <div>
                            <div className="lb-match-num">Rank #{r.rank}</div>
                            <h3>
                              <Link
                                to={`/u/${r.username}`}
                                style={{
                                  color: "inherit",
                                  textDecoration: "none",
                                }}
                              >
                                {r.username}
                              </Link>
                              {isMe && <span className="lb-you-tag">YOU</span>}
                            </h3>
                            {r.country && (
                              <div className="lb-player-country">
                                {r.country}
                              </div>
                            )}
                          </div>
                          <div className="lb-rating-val">{r.rating}</div>
                        </div>
                        <div className="lb-card-meta">
                          <div className="lb-meta-item">
                            <span>Peak</span>
                            <strong>{r.peak}</strong>
                          </div>
                          <div className="lb-meta-item">
                            <span>Games</span>
                            <strong>{r.games}</strong>
                          </div>
                          <div className="lb-meta-item">
                            <span>W / L / D</span>
                            <strong>
                              {r.wins} / {r.losses} / {r.draws}
                            </strong>
                          </div>
                          <div className="lb-meta-item">
                            <span>Win %</span>
                            <strong style={{ color: "#b6ff3c" }}>
                              {r.winRate}%
                            </strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {me && !meInRows && (
                    <>
                      <div className="lb-me-divider">▼ Your Position</div>
                      <div className="lb-game-card is-me">
                        <div className="lb-card-head">
                          <div>
                            <div className="lb-match-num">Rank #{me.rank}</div>
                            <h3>
                              <Link to={`/u/${me.username}`} style={{ color: "inherit", textDecoration: "none" }}>
                                {me.username}
                              </Link>
                              <span className="lb-you-tag">YOU</span>
                            </h3>
                            {me.country && (
                              <div className="lb-player-country">
                                {me.country}
                              </div>
                            )}
                          </div>
                          <div className="lb-rating-val">{me.rating}</div>
                        </div>
                        <div className="lb-card-meta">
                          <div className="lb-meta-item">
                            <span>Peak</span>
                            <strong>{me.peak}</strong>
                          </div>
                          <div className="lb-meta-item">
                            <span>Games</span>
                            <strong>{me.games}</strong>
                          </div>
                          <div className="lb-meta-item">
                            <span>W / L / D</span>
                            <strong>
                              {me.wins} / {me.losses} / {me.draws}
                            </strong>
                          </div>
                          <div className="lb-meta-item">
                            <span>Win %</span>
                            <strong style={{ color: "#b6ff3c" }}>
                              {me.winRate}%
                            </strong>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Desktop ranking table */}
                <div className="lb-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Player</th>
                        <th>Rating</th>
                        <th>Peak</th>
                        <th>Games</th>
                        <th>W / L / D</th>
                        <th>Win %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => {
                        const isMe =
                          me && String(r.userId) === String(me.userId);
                        return (
                          <tr
                            key={r.userId || r.rank}
                            className={`lb-rank-row ${r.rank <= 3 ? `top-${r.rank}` : ""} ${isMe ? "is-me" : ""}`}
                          >
                            <td className="lb-td-num">
                              {getRankDisplay(r.rank - 1)}
                            </td>
                            {/* BUG FIXED HERE: Was rendering 'me' instead of 'r' */}
                            <td className="lb-td-player">
                              <Link
                                to={`/u/${r.username}`}
                                style={{ textDecoration: "none" }}
                              >
                                {renderPlayerCell(r, isMe)}
                              </Link>
                            </td>
                            <td className="lb-rating-val">{r.rating}</td>
                            <td className="lb-peak-val">{r.peak}</td>
                            <td>{r.games}</td>
                            <td className="lb-wl-cell">
                              <span className="w">{r.wins}</span>
                              <span style={{ color: "#5a6684" }}> / </span>
                              <span className="l">{r.losses}</span>
                              <span style={{ color: "#5a6684" }}> / </span>
                              <span className="d">{r.draws}</span>
                            </td>
                            <td className="lb-winrate-cell">{r.winRate}%</td>
                          </tr>
                        );
                      })}

                      {me && !meInRows && (
                        <>
                          <tr className="lb-me-divider-row">
                            <td colSpan="7">
                              <div className="lb-me-divider">
                                ▼ Your Position
                              </div>
                            </td>
                          </tr>
                          <tr className="lb-me-row">
                            <td className="lb-td-num">
                              {getRankDisplay(me.rank - 1)}
                            </td>
                            <td className="lb-td-player">
                              <Link
                                to={`/u/${me.username}`}
                                style={{ textDecoration: "none" }}
                              >
                                {renderPlayerCell(me, true)}
                              </Link>
                            </td>
                            <td className="lb-rating-val">{me.rating}</td>
                            <td className="lb-peak-val">{me.peak}</td>
                            <td>{me.games}</td>
                            <td className="lb-wl-cell">
                              <span className="w">{me.wins}</span>
                              <span style={{ color: "#5a6684" }}> / </span>
                              <span className="l">{me.losses}</span>
                              <span style={{ color: "#5a6684" }}> / </span>
                              <span className="d">{me.draws}</span>
                            </td>
                            <td className="lb-winrate-cell">{me.winRate}%</td>
                          </tr>
                        </>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Note: Show ONLY if user is logged in AND has no games in this mode */}
                {user && !me && (
                  <div className="lb-me-note">
                    You haven't played any {mode} games yet. Play a ranked game
                    to appear on this leaderboard.
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </>
  );
};

export default Leaderboard;