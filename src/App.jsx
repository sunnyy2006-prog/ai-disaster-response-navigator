import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DISASTERS,
  EMERGENCY_NUMBERS,
  HELP_DIRECTORY,
  FIRST_AID,
  KIT_ITEMS,
  TICKER_ITEMS,
} from './data/disasters.js';
import { answerOffline } from './fallback.js';

const BASE_LOCATION = { lat: 28.4744, lng: 77.504, label: 'Greater Noida (default)' };

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full/blocked — app still works without persistence
  }
}

// Haversine distance in km
function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

const TYPE_META = {
  all: { label: 'Sab', icon: '📍' },
  hospital: { label: 'Hospital', icon: '🏥' },
  police: { label: 'Police', icon: '👮' },
  shelter: { label: 'Shelter', icon: '🏠' },
  fire: { label: 'Fire Station', icon: '🚒' },
};

const SUGGESTIONS = [
  'Baadh aa jaye to kya karu?',
  'Bhukamp me kya karna chahiye?',
  'Emergency number kya hai?',
  'Heat stroke ho jaye to?',
  'Emergency kit me kya rakhu?',
  'Paas me shelter kahan hai?',
];

export default function App() {
  const [disasterId, setDisasterId] = useState('flood');
  const disaster = DISASTERS.find((d) => d.id === disasterId) || DISASTERS[0];

  const [clock, setClock] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Safety checklist state (per disaster, persisted)
  const [checks, setChecks] = useState(() => loadJSON('dn-checks', {}));
  useEffect(() => saveJSON('dn-checks', checks), [checks]);
  const doneCount = disaster.checklist.filter(
    (_, i) => checks[`${disaster.id}:${i}`],
  ).length;
  const readiness = Math.round((doneCount / disaster.checklist.length) * 100);

  // Personal risk sliders
  const [risk, setRisk] = useState({ floor: 1, water: 40, distance: 50, family: 50 });
  const personalRisk = useMemo(() => {
    const floorFactor = Math.max(0, 30 - risk.floor * 6); // ground floor = zyada risk
    const raw =
      floorFactor +
      risk.water * 0.3 +
      (100 - risk.distance) * 0.22 +
      risk.family * 0.13 -
      readiness * 0.25;
    return Math.max(2, Math.min(98, Math.round(raw)));
  }, [risk, readiness]);

  // Help directory + geolocation
  const [helpFilter, setHelpFilter] = useState('all');
  const [helpSearch, setHelpSearch] = useState('');
  const [location, setLocation] = useState(BASE_LOCATION);
  const [geoStatus, setGeoStatus] = useState('');
  const [geoBusy, setGeoBusy] = useState(false);

  const helpList = useMemo(() => {
    return HELP_DIRECTORY.map((h) => ({ ...h, dist: distanceKm(location, h) }))
      .filter((h) => helpFilter === 'all' || h.type === helpFilter)
      .filter(
        (h) =>
          !helpSearch ||
          `${h.name} ${h.area}`.toLowerCase().includes(helpSearch.toLowerCase()),
      )
      .sort((a, b) => a.dist - b.dist);
  }, [location, helpFilter, helpSearch]);

  function useMyLocation() {
    if (!navigator.geolocation) {
      setGeoStatus('Is browser me location support nahi hai — default Greater Noida se distance dikha rahe hain.');
      return;
    }
    setGeoBusy(true);
    setGeoStatus('Location dhoondh rahe hain…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'Tumhari location',
        });
        setGeoStatus(
          `Location mil gayi (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) — sabse paas ki madad upar hai.`,
        );
      },
      () => {
        setGeoBusy(false);
        setGeoStatus(
          'Location ki permission nahi mili — koi baat nahi, Greater Noida se distance dikha rahe hain. Browser settings me location allow karke phir try karo.',
        );
      },
      { timeout: 10000 },
    );
  }

  // First-aid accordion
  const [openAid, setOpenAid] = useState('bleeding');

  // Kit builder (persisted)
  const [kit, setKit] = useState(() => loadJSON('dn-kit', {}));
  useEffect(() => saveJSON('dn-kit', kit), [kit]);
  const kitDone = KIT_ITEMS.filter((k) => kit[k.id]);
  const kitWeight = kitDone.reduce((sum, k) => sum + k.weight, 0);
  const kitPct = Math.round((kitDone.length / KIT_ITEMS.length) * 100);

  // Dashboard ke asli number — sab tumhari apni taiyaari/location se
  const preparedness = Math.round((readiness + kitPct) / 2);
  const nearestHelp = useMemo(
    () =>
      HELP_DIRECTORY.filter((h) => !h.guidance)
        .map((h) => ({ ...h, dist: distanceKm(location, h) }))
        .sort((a, b) => a.dist - b.dist)[0],
    [location],
  );

  // AI assistant chat
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Namaste bhai! Main Disaster Navigator ka AI assistant hu. Baadh, bhukamp, aag, cyclone ya heatwave — jo poochhna hai poochho. Asli emergency hai to sabse pehle 112 par call karo. 🚨',
    },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [aiMode, setAiMode] = useState('checking');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, thinking]);

  async function ask(question) {
    const q = question.trim();
    if (!q || thinking) return;
    setInput('');
    setMessages((m) => [...m, { from: 'user', text: q }]);
    setThinking(true);

    let reply = null;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 40000);
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question: q,
          disaster: `${disaster.name} (${disaster.english})`,
          history: messages.slice(-4).map((m) => ({
            from: m.from === 'user' ? 'user' : 'bot',
            text: m.text.slice(0, 800),
          })),
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data.reply) reply = data.reply;
      }
    } catch {
      // backend unavailable — offline fallback below
    }

    if (reply) {
      setAiMode('online');
    } else {
      setAiMode('offline');
      reply = answerOffline(q);
    }
    setMessages((m) => [...m, { from: 'bot', text: reply }]);
    setThinking(false);
  }

  return (
    <div className="app">
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="ticker-item">
              {item}
            </span>
          ))}
        </div>
      </div>

      <header className="hero">
        <div className="hero-left">
          <div className="hero-badge">🛟 SAFETY GUIDE — HINGLISH ME</div>
          <h1>
            AI Disaster Response <span className="hero-accent">Navigator</span>
          </h1>
          <p>
            Baadh, bhukamp, aag, cyclone ya heatwave — mushkil ghadi me sahi
            kadam, Hinglish me. Checklist, paas ki madad, first-aid aur AI
            assistant, sab ek jagah.
          </p>
          <div className="hero-meta">
            <span>🕐 {clock.toLocaleTimeString('en-IN')}</span>
            <span>📍 {location.label}</span>
            <span className={`ai-pill ai-${aiMode}`}>
              {aiMode === 'online'
                ? '🤖 AI online'
                : aiMode === 'offline'
                  ? '📴 Offline guide mode'
                  : '🤖 AI taiyaar hai'}
            </span>
          </div>
        </div>
        <a className="sos-hero" href="tel:112">
          <span className="sos-hero-icon">🚨</span>
          <span className="sos-hero-number">112</span>
          <span className="sos-hero-label">Emergency — abhi call karo</span>
        </a>
      </header>

      <section className="card alert-card" style={{ borderColor: disaster.color }}>
        <div className="alert-head">
          <span className="alert-icon">{disaster.icon}</span>
          <div>
            <div className="alert-level" style={{ color: disaster.color }}>
              Safety Guide · {disaster.name} ({disaster.english})
            </div>
            <p className="alert-text">{disaster.about}</p>
            <p className="alert-first">
              <strong>Sabse pehle:</strong> {disaster.doNow[0]}. {disaster.doNow[1]}.
            </p>
          </div>
        </div>
        <p className="info-note">
          Official chetavni (warning) IMD, NDMA aur local administration se
          aati hai —{' '}
          <a href="https://mausam.imd.gov.in" target="_blank" rel="noreferrer">
            mausam.imd.gov.in
          </a>{' '}
          ·{' '}
          <a href="https://ndma.gov.in" target="_blank" rel="noreferrer">
            ndma.gov.in
          </a>
          . Ye app taiyaari aur sahi kadam ke liye guide hai.
        </p>
      </section>

      <section>
        <h2 className="section-title">1. Aapda chuno (Disaster type)</h2>
        <div className="disaster-grid">
          {DISASTERS.map((d) => (
            <button
              key={d.id}
              className={`disaster-card ${d.id === disasterId ? 'active' : ''}`}
              style={{ '--accent': d.color }}
              onClick={() => setDisasterId(d.id)}
            >
              <span className="disaster-icon">{d.icon}</span>
              <span className="disaster-name">{d.name}</span>
              <span className="disaster-english">{d.english}</span>
              <span className="disaster-sev">{d.tagline}</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">2. Tumhari taiyaari ka dashboard</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🛡️</div>
            <div className="stat-value">{preparedness}%</div>
            <div className="stat-label">Kul taiyaari (checklist + kit)</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">
              {doneCount}/{disaster.checklist.length}
            </div>
            <div className="stat-label">{disaster.name} checklist ho gayi</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎒</div>
            <div className="stat-value">
              {kitDone.length}/{KIT_ITEMS.length}
            </div>
            <div className="stat-label">Emergency kit taiyaar ({kitPct}%)</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📍</div>
            <div className="stat-value">{nearestHelp.dist.toFixed(1)} km</div>
            <div className="stat-label">
              Sabse paas madad: {nearestHelp.name} ({location.label} se, andaz)
            </div>
          </div>
        </div>
        <p className="info-note dashboard-note">
          Ye number tumhari apni checklist, kit aur location se bante hain —
          neeche tick karte jao, dashboard khud badlega.
        </p>

        <div className="two-col">
          <div className="card">
            <h3>⚡ Abhi kya karein</h3>
            <ol className="step-list">
              {disaster.doNow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <h3 className="donts-title">🚫 Ye bilkul mat karo</h3>
            <ul className="dont-list">
              {disaster.donts.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3>🎯 Apna personal risk check karo</h3>
            <label className="slider-row">
              <span>Ghar kis manzil par hai? ({risk.floor === 0 ? 'Ground' : `${risk.floor} floor`})</span>
              <input
                type="range"
                min="0"
                max="5"
                value={risk.floor}
                onChange={(e) => setRisk({ ...risk, floor: Number(e.target.value) })}
              />
            </label>
            <label className="slider-row">
              <span>Aas-paas paani/khatra kitna hai? ({risk.water}%)</span>
              <input
                type="range"
                min="0"
                max="100"
                value={risk.water}
                onChange={(e) => setRisk({ ...risk, water: Number(e.target.value) })}
              />
            </label>
            <label className="slider-row">
              <span>Surakshit jagah kitni paas hai? ({risk.distance}%)</span>
              <input
                type="range"
                min="0"
                max="100"
                value={risk.distance}
                onChange={(e) => setRisk({ ...risk, distance: Number(e.target.value) })}
              />
            </label>
            <label className="slider-row">
              <span>Ghar me bachche/buzurg kitne hain? ({risk.family}%)</span>
              <input
                type="range"
                min="0"
                max="100"
                value={risk.family}
                onChange={(e) => setRisk({ ...risk, family: Number(e.target.value) })}
              />
            </label>
            <div className="personal-risk">
              <div
                className="risk-bar"
                style={{
                  width: `${personalRisk}%`,
                  background:
                    personalRisk >= 70
                      ? '#ef4444'
                      : personalRisk >= 45
                        ? '#f59e0b'
                        : '#22c55e',
                }}
              />
            </div>
            <p className="risk-text">
              Tumhara risk score: <strong>{personalRisk}/100</strong> —{' '}
              {personalRisk >= 70
                ? 'khatra zyada hai, abhi surakshit jagah ki taiyaari karo aur 112 ko jaankari do.'
                : personalRisk >= 45
                  ? 'beech ka khatra hai, checklist poori karo aur satark raho.'
                  : 'khatra kam hai, phir bhi taiyaari banaye rakho.'}{' '}
              Checklist poori karne se score ghatta hai.
            </p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-title">3. Safety checklist — {disaster.name}</h2>
        <div className="card">
          <div className="progress-head">
            <span>
              Taiyaari: {doneCount}/{disaster.checklist.length} kaam ho gaye
            </span>
            <strong style={{ color: disaster.color }}>{readiness}%</strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${readiness}%`, background: disaster.color }}
            />
          </div>
          <div className="check-grid">
            {disaster.checklist.map((item, i) => {
              const key = `${disaster.id}:${i}`;
              const done = !!checks[key];
              return (
                <label key={key} className={`check-item ${done ? 'done' : ''}`}>
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() =>
                      setChecks((c) => ({ ...c, [key]: !c[key] }))
                    }
                  />
                  <span>{item}</span>
                </label>
              );
            })}
          </div>
          {readiness === 100 && (
            <p className="all-done">✅ Shabash bhai! {disaster.name} ke liye taiyaari poori hai.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="section-title">4. SOS — Emergency numbers</h2>
        <div className="sos-grid">
          {EMERGENCY_NUMBERS.map((n) => (
            <a key={n.number} className="sos-card" href={`tel:${n.number}`}>
              <span className="sos-icon">{n.icon}</span>
              <span className="sos-number">{n.number}</span>
              <span className="sos-label">{n.label}</span>
              <span className="sos-hindi">{n.hindi}</span>
              <span className="sos-call">📞 Call karo</span>
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="section-title">5. Paas ki madad (Nearby Help)</h2>
        <div className="card">
          <div className="help-controls">
            <button className="btn-primary" onClick={useMyLocation} disabled={geoBusy}>
              {geoBusy ? '📡 Location dhoondh rahe…' : '📍 Meri Location use karo'}
            </button>
            <input
              className="search-input"
              placeholder="Hospital / jagah search karo…"
              value={helpSearch}
              onChange={(e) => setHelpSearch(e.target.value)}
            />
          </div>
          {geoStatus && <p className="geo-status">{geoStatus}</p>}
          <div className="filter-row">
            {Object.entries(TYPE_META).map(([type, meta]) => (
              <button
                key={type}
                className={`filter-chip ${helpFilter === type ? 'active' : ''}`}
                onClick={() => setHelpFilter(type)}
              >
                {meta.icon} {meta.label}
              </button>
            ))}
          </div>
          <div className="help-list">
            {helpList.length === 0 && (
              <p className="empty-note">Kuch nahi mila — search badal kar dekho.</p>
            )}
            {helpList.map((h, i) => (
              <div key={h.id} className={`help-item ${i === 0 ? 'nearest' : ''}`}>
                <div className="help-icon">{TYPE_META[h.type].icon}</div>
                <div className="help-info">
                  <div className="help-name">
                    {h.name}
                    {i === 0 && <span className="nearest-badge">Sabse paas</span>}
                    {h.guidance && <span className="guidance-badge">Guidance</span>}
                  </div>
                  <div className="help-area">
                    {h.area} · {h.note}
                  </div>
                </div>
                <div className="help-dist">{h.dist.toFixed(1)} km</div>
                <a className="btn-call" href={`tel:${h.phone}`}>
                  📞 {h.phone}
                </a>
                <a
                  className="btn-maps"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    h.guidance ? `${h.name} near ${location.label}` : `${h.name} ${h.area}`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  🗺️ Maps
                </a>
              </div>
            ))}
          </div>
          <p className="info-note">
            Hospital aur police station asli jagah hain (Greater Noida / Delhi
            NCR), number asli emergency number hain. Shelter/fire wali
            entries guidance hain — relief camp kahan lagega ye us samay ke
            administration par hai, 1078 par confirm karo. Doori{' '}
            {location.label} se andaz (approximate) hai; Maps button se jagah
            khud check kar sakte ho.
          </p>
        </div>
      </section>

      <section className="two-col">
        <div>
          <h2 className="section-title">6. First-Aid quick guide</h2>
          <div className="card aid-card">
            {FIRST_AID.map((aid) => (
              <div key={aid.id} className="aid-item">
                <button
                  className="aid-head"
                  onClick={() => setOpenAid(openAid === aid.id ? '' : aid.id)}
                >
                  <span>
                    {aid.icon} {aid.title}
                  </span>
                  <span>{openAid === aid.id ? '−' : '+'}</span>
                </button>
                {openAid === aid.id && (
                  <ol className="step-list aid-steps">
                    {aid.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="section-title">7. Emergency Kit Builder</h2>
          <div className="card">
            <div className="progress-head">
              <span>
                Kit taiyaar: {kitDone.length}/{KIT_ITEMS.length} cheezein
              </span>
              <strong>
                {kitPct}% · ~{kitWeight.toFixed(1)} kg
              </strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill kit-fill" style={{ width: `${kitPct}%` }} />
            </div>
            <div className="check-grid one-col">
              {KIT_ITEMS.map((item) => (
                <label
                  key={item.id}
                  className={`check-item ${kit[item.id] ? 'done' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={!!kit[item.id]}
                    onChange={() =>
                      setKit((k) => ({ ...k, [item.id]: !k[item.id] }))
                    }
                  />
                  <span>{item.label}</span>
                  <small className="kit-weight">{item.weight} kg</small>
                </label>
              ))}
            </div>
            {kitPct === 100 && (
              <p className="all-done">🎒 Kit poora taiyaar hai! Darwaze ke paas rakho.</p>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-title">8. AI Assistant se poochho</h2>
        <div className="card chat-card">
          <div className="chat-box">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>
                <span className="chat-avatar">{m.from === 'user' ? '🧑' : '🤖'}</span>
                <div className="chat-bubble">{m.text}</div>
              </div>
            ))}
            {thinking && (
              <div className="chat-msg bot">
                <span className="chat-avatar">🤖</span>
                <div className="chat-bubble typing">
                  <span /> <span /> <span />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="suggestion-row">
            {SUGGESTIONS.map((s) => (
              <button key={s} className="suggestion-chip" onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          </div>
          <form
            className="chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Apna sawal likho… jaise: baadh me gaadi chalau kya?"
              maxLength={2000}
            />
            <button type="submit" className="btn-primary" disabled={thinking || !input.trim()}>
              Bhejo ➤
            </button>
          </form>
          <p className="info-note">
            AI busy ho ya net na ho to built-in offline guide jawab deta hai.
            Jaan ka khatra ho to pehle 112, phir chat.
          </p>
        </div>
      </section>

      <footer className="footer">
        <p>
          Built by <strong>Sudhanshu Tomar</strong> ·{' '}
          <a href="https://github.com/sunnyy2006-prog" target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          ·{' '}
          <a href="https://www.sudhanshu.engineer" target="_blank" rel="noreferrer">
            Portfolio
          </a>
        </p>
        <p className="footer-note">
          Ye safety guide hai, official alert system nahi. Asli chetavni ke
          liye{' '}
          <a href="https://ndma.gov.in" target="_blank" rel="noreferrer">
            NDMA
          </a>{' '}
          aur local administration ki jaankari hi maano.
        </p>
      </footer>
    </div>
  );
}
