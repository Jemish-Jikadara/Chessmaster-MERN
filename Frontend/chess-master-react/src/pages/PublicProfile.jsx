import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';

const pageStyles = `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Orbitron:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');

.h-page {
  position:relative; background:#050510; color:#e8f4ff; font-family:'Inter', system-ui, sans-serif;
  min-height:100vh; overflow-x:hidden;
}
.h-page::before {
  content:''; position:fixed; inset:0;
  background-image:
    linear-gradient(rgba(0,229,255,0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,229,255,0.045) 1px, transparent 1px);
  background-size:52px 52px;
  mask-image:radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 80%);
  -webkit-mask-image:radial-gradient(ellipse 80% 60% at 50% 40%, #000 20%, transparent 80%);
  pointer-events:none; z-index:0;
}
.h-page::after {
  content:''; position:fixed; inset:0;
  background:
    radial-gradient(700px 400px at 12% 8%, rgba(0,229,255,0.14), transparent 60%),
    radial-gradient(600px 400px at 92% 20%, rgba(255,45,149,0.10), transparent 60%),
    radial-gradient(800px 500px at 50% 110%, rgba(139,92,246,0.12), transparent 60%);
  pointer-events:none; z-index:0;
}
.h-page > * { position:relative; z-index:1; }

.pp-wrap { max-width:1000px; margin:0 auto; padding:60px 24px 80px; }
.pp-back { display:inline-flex; align-items:center; gap:8px; color:#7d8ba8; font-family:'Chakra Petch', sans-serif; font-size:12px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; text-decoration:none; margin-bottom:24px; transition:color .2s; }
.pp-back:hover { color:#00e5ff; text-shadow:0 0 12px rgba(0,229,255,.6); }

.pp-header { display:flex; align-items:center; gap:24px; padding-bottom:32px; border-bottom:1px solid rgba(0,229,255,.2); margin-bottom:32px; flex-wrap:wrap; }
.pp-avatar { width:100px; height:100px; border-radius:12px; background:linear-gradient(135deg, #00e5ff, #8b5cf6); display:flex; align-items:center; justify-content:center; font-family:'Orbitron', sans-serif; font-size:36px; font-weight:800; color:#050510; box-shadow:0 0 30px rgba(0,229,255,.4); overflow:hidden; flex-shrink:0; }
.pp-avatar img { width:100%; height:100%; object-fit:cover; }
.pp-name-box { flex:1; min-width:250px; }
.pp-name { margin:0 0 6px; font-family:'Orbitron', sans-serif; font-size:clamp(1.8rem, 4vw, 2.4rem); font-weight:800; color:#fff; text-transform:uppercase; letter-spacing:.02em; text-shadow:0 0 20px rgba(0,229,255,.35); }
.pp-meta { display:flex; align-items:center; gap:16px; font-family:'Chakra Petch', sans-serif; font-size:12px; color:#7d8ba8; letter-spacing:.1em; text-transform:uppercase; font-weight:700; }
.pp-bio { margin-top:14px; color:#b8c6dd; font-size:14px; line-height:1.6; max-width:600px; }

.pp-section-title { font-family:'Orbitron', sans-serif; font-size:16px; font-weight:800; color:#00e5ff; letter-spacing:.1em; text-transform:uppercase; margin-bottom:20px; text-shadow:0 0 12px rgba(0,229,255,.5); }

.pp-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:16px; margin-bottom:32px; }
@media (max-width:800px) { .pp-grid { grid-template-columns:1fr; } }

.pp-card { background:rgba(5,5,16,.75); border:1px solid rgba(0,229,255,.25); border-radius:8px; padding:24px; box-shadow:0 0 30px rgba(0,229,255,.1); }
.pp-card-head { font-family:'Chakra Petch', sans-serif; font-size:11px; font-weight:700; letter-spacing:.2em; text-transform:uppercase; color:#7d8ba8; margin-bottom:12px; display:flex; justify-content:space-between; }
.pp-rating { font-family:'Orbitron', sans-serif; font-size:36px; font-weight:800; color:#00e5ff; text-shadow:0 0 16px rgba(0,229,255,.6); line-height:1; margin-bottom:16px; }
.pp-stats-row { display:flex; justify-content:space-between; font-family:'Chakra Petch', sans-serif; font-size:12px; font-weight:700; padding-top:12px; border-top:1px solid rgba(255,255,255,.08); }
.pp-wl { color:#fff; }
.pp-wl span.w { color:#b6ff3c; }
.pp-wl span.l { color:#ff6bb0; }
.pp-wl span.d { color:#7d8ba8; }

.pp-empty { text-align:center; padding:60px 20px; }
.pp-empty h2 { font-family:'Orbitron', sans-serif; font-size:24px; font-weight:800; color:#ff6bb0; text-transform:uppercase; }
.pp-empty p { color:#7d8ba8; font-size:14px; margin-top:10px; }
`;

const PublicProfile = () => {
  const { username } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.get(`/api/users/${username}`)
      .then((res) => {
        if (!cancelled) setData(res.data.user);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'User not found.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [username]);

  if (loading) {
    return (
      <main className="h-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
        <p style={{ color: '#00e5ff', fontFamily: "'Chakra Petch'", letterSpacing: '0.2em', textTransform: 'uppercase' }}>Loading profile...</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="h-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
        <div className="pp-empty">
          <h2>Profile Not Found</h2>
          <p>{error}</p>
          <Link to="/leaderboard" className="pp-back" style={{ marginTop: '20px' }}>← Back to Leaderboard</Link>
        </div>
      </main>
    );
  }

  const formatDate = (isoString) => {
    if (!isoString) return 'Unknown';
    return new Date(isoString).toLocaleDateString(undefined, { year: 'numeric', month: 'short' });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageStyles }} />
      <main className="h-page">
        <div className="pp-wrap">
          <Link to="/leaderboard" className="pp-back">← Back to Leaderboard</Link>

          {/* HEADER */}
          <div className="pp-header">
            <div className="pp-avatar">
              {data.profileImage ? (
                <img src={data.profileImage} alt={data.username} />
              ) : (
                (data.username?.[0] || '?').toUpperCase()
              )}
            </div>
            <div className="pp-name-box">
              <h1 className="pp-name">{data.username}</h1>
              <div className="pp-meta">
                {data.country && <span>🌍 {data.country}</span>}
                <span>📅 Joined {formatDate(data.createdAt)}</span>
              </div>
              {data.bio && <p className="pp-bio">{data.bio}</p>}
            </div>
          </div>

          {/* RATINGS */}
          <div className="pp-section-title">Combat Ratings</div>
          <div className="pp-grid">
            {/* RAPID */}
            <div className="pp-card">
              <div className="pp-card-head"><span>⚡ Rapid</span><span>Peak: {data.rapidPeak || 1200}</span></div>
              <div className="pp-rating">{data.rapidRating || 1200}</div>
              <div className="pp-stats-row">
                <span className="pp-wl">
                  <span className="w">{data.rapidWins || 0}</span>W / <span className="l">{data.rapidLosses || 0}</span>L / <span className="d">{data.rapidDraws || 0}</span>D
                </span>
                <span style={{ color: '#00e5ff' }}>{data.rapidGames || 0} Games</span>
              </div>
            </div>

            {/* BLITZ */}
            <div className="pp-card">
              <div className="pp-card-head"><span>🔥 Blitz</span><span>Peak: {data.blitzPeak || 1200}</span></div>
              <div className="pp-rating">{data.blitzRating || 1200}</div>
              <div className="pp-stats-row">
                <span className="pp-wl">
                  <span className="w">{data.blitzWins || 0}</span>W / <span className="l">{data.blitzLosses || 0}</span>L / <span className="d">{data.blitzDraws || 0}</span>D
                </span>
                <span style={{ color: '#00e5ff' }}>{data.blitzGames || 0} Games</span>
              </div>
            </div>

            {/* BULLET */}
            <div className="pp-card">
              <div className="pp-card-head"><span>💥 Bullet</span><span>Peak: {data.bulletPeak || 1200}</span></div>
              <div className="pp-rating">{data.bulletRating || 1200}</div>
              <div className="pp-stats-row">
                <span className="pp-wl">
                  <span className="w">{data.bulletWins || 0}</span>W / <span className="l">{data.bulletLosses || 0}</span>L / <span className="d">{data.bulletDraws || 0}</span>D
                </span>
                <span style={{ color: '#00e5ff' }}>{data.bulletGames || 0} Games</span>
              </div>
            </div>
          </div>

          {/* TOTAL STATS */}
          <div className="pp-section-title">Overall Statistics</div>
          <div className="pp-card" style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Orbitron', color: '#b6ff3c' }}>{data.wins || 0}</div>
              <div style={{ fontSize: '11px', color: '#7d8ba8', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Chakra Petch' }}>Wins</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Orbitron', color: '#ff6bb0' }}>{data.losses || 0}</div>
              <div style={{ fontSize: '11px', color: '#7d8ba8', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Chakra Petch' }}>Losses</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Orbitron', color: '#7d8ba8' }}>{data.draws || 0}</div>
              <div style={{ fontSize: '11px', color: '#7d8ba8', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Chakra Petch' }}>Draws</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'Orbitron', color: '#00e5ff' }}>{data.gamesPlayed || 0}</div>
              <div style={{ fontSize: '11px', color: '#7d8ba8', letterSpacing: '0.1em', textTransform: 'uppercase', fontFamily: 'Chakra Petch' }}>Total Games</div>
            </div>
          </div>

        </div>
      </main>
    </>
  );
};

export default PublicProfile;