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

const NAV = [
  ['#guide', 'Guide'],
  ['#dashboard', 'Dashboard'],
  ['#checklist', 'Checklist'],
  ['#sos', 'SOS'],
  ['#help', 'Nearby Help'],
  ['#first-aid', 'First-Aid'],
  ['#kit', 'Kit'],
  ['#assistant', 'AI Assistant'],
];

// Subtle 3D tilt + cursor glow. Desktop pointer only; honours
// prefers-reduced-motion. Purely visual — never blocks interaction.
function tiltHandlers(strength = 7) {
  return {
    onMouseMove(e) {
      const el = e.currentTarget;
      if (
        !window.matchMedia('(pointer: fine)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(x - 0.5) * strength}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * strength}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    },
    onMouseLeave(e) {
      const el = e.currentTarget;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    },
  };
}

function Ring({ value, size = 118, stroke = 10, color = '#fb7185', label }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className="ring"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="ring-value"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c - (clamped / 100) * c}
        />
      </svg>
      <div className="ring-centre">
        <strong>{clamped}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [disasterId, setDisasterId] = useState('flood');
  const disaster = DISASTERS.find((d) => d.id === disasterId) || DISASTERS[0];
  const appRef = useRef(null);

  const [clock, setClock] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Scroll-reveal (visual only)
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Ambient parallax behind the hero (visual only)
  function heroParallax(e) {
    const el = appRef.current;
    if (
      !el ||
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    el.style.setProperty('--px', String(e.clientX / window.innerWidth - 0.5));
    el.style.setProperty('--py', String(e.clientY / window.innerHeight - 0.5));
  }

  // Safety checklist state (per disaster, persisted — same keys as v1,
  // so existing users keep their progress after the revamp)
  const [checks, setChecks] = useState(() => loadJSON('dn-checks', {}));
  useEffect(() => saveJSON('dn-checks', checks), [checks]);
  const doneFor = (d) => d.checklist.filter((_, i) => checks[`${d.id}:${i}`]).length;
  const doneCount = doneFor(disaster);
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
  const riskColor = personalRisk >= 70 ? '#f87171' : personalRisk >= 45 ? '#fbbf24' : '#4ade80';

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
        .sort((a, b) => a.dist - b.dist)[0] || { name: '—', dist: 0 },
    [location],
  );

  // AI assistant chat
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Namaste bhai! Main Suraksha Navigator ka AI assistant hu. Baadh, bhukamp, aag, cyclone ya heatwave — jo poochhna hai poochho. Asli emergency hai to sabse pehle 112 par call karo. 🚨',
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
      // Any non-OK (no key / 403 key / busy upstream) falls through to
      // the built-in offline guide below — the chat never dead-ends.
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
    <div className="app" ref={appRef} onMouseMove={heroParallax}>
      <div className="ambient" aria-hidden="true">
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <span className="orb orb-c" />
        <span className="grid-overlay" />
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="ticker-item">
              {item}
            </span>
          ))}
        </div>
      </div>

      <nav className="topbar glass" aria-label="Page sections">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">🛡️</span>
          <span className="brand-text">
            <strong>Suraksha Navigator</strong>
            <small>Disaster Response</small>
          </span>
        </a>
        <div className="topbar-links">
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </div>
        <a className="topbar-sos" href="tel:112">🚨 112</a>
      </nav>

      <header className="hero" id="top">
        <div className="hero-left reveal in">
          <div className="hero-badge">
            <span className="live-dot" aria-hidden="true" /> SAFETY GUIDE — HINGLISH ME
          </div>
          <h1>
            Suraksha <span className="hero-accent">Navigator</span>
            <span className="hero-sub">Disaster Response</span>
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
          <div className="hero-cta">
            <a className="btn-primary btn-link" href="#guide">Aapda chuno ↓</a>
            <a className="btn-ghost" href="#assistant">AI se poochho</a>
          </div>
        </div>

        <div className="hero-panel glass tilt reveal in" {...tiltHandlers(6)}>
          <div className="hero-panel-top">
            <Ring value={preparedness} label="taiyaari" color={disaster.color} />
            <div className="hero-panel-facts">
              <div>
                <small>Chuni hui aapda</small>
                <strong>{disaster.icon} {disaster.name} ({disaster.english})</strong>
              </div>
              <div>
                <small>Sabse paas madad ({location.label} se, andaz)</small>
                <strong>{nearestHelp.name} · {nearestHelp.dist.toFixed(1)} km</strong>
              </div>
              <div>
                <small>Emergency kit</small>
                <strong>{kitDone.length}/{KIT_ITEMS.length} cheezein · ~{kitWeight.toFixed(1)} kg</strong>
              </div>
            </div>
          </div>
          <a className="sos-hero" href="tel:112">
            <span className="sos-hero-icon" aria-hidden="true">🚨</span>
            <span className="sos-hero-number">112</span>
            <span className="sos-hero-label">Emergency — abhi call karo</span>
          </a>
          <p className="hero-panel-note">
            Taiyaari % tumhari apni checklist + kit se banta hai — koi fake live data nahi.
          </p>
        </div>
      </header>

      <main>
        <section className="card glass alert-card reveal" id="guide" style={{ '--accent': disaster.color }}>
          <div className="alert-head">
            <span className="alert-icon" aria-hidden="true">{disaster.icon}</span>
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

        <section className="reveal" aria-labelledby="disaster-heading">
          <p className="eyebrow">Step 01</p>
          <h2 className="section-title" id="disaster-heading">Aapda chuno (Disaster type)</h2>
          <div className="disaster-grid">
            {DISASTERS.map((d) => {
              const done = doneFor(d);
              const pct = Math.round((done / d.checklist.length) * 100);
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={d.id === disasterId}
                  className={`disaster-card glass tilt ${d.id === disasterId ? 'active' : ''}`}
                  style={{ '--accent': d.color }}
                  onClick={() => setDisasterId(d.id)}
                  {...tiltHandlers(9)}
                >
                  <span className="disaster-icon" aria-hidden="true">{d.icon}</span>
                  <span className="disaster-name">{d.name}</span>
                  <span className="disaster-english">{d.english}</span>
                  <span className="disaster-sev">{d.tagline}</span>
                  <span className="mini-progress" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                  <span className="disaster-progress">
                    Checklist {done}/{d.checklist.length} · {pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="reveal" id="dashboard" aria-labelledby="dashboard-heading">
          <p className="eyebrow">Step 02</p>
          <h2 className="section-title" id="dashboard-heading">Tumhari taiyaari ka dashboard</h2>
          <div className="stats-grid">
            <div className="stat-card glass tilt" {...tiltHandlers(6)}>
              <div className="stat-icon" aria-hidden="true">🛡️</div>
              <div className="stat-value">{preparedness}%</div>
              <div className="stat-label">Kul taiyaari (checklist + kit)</div>
            </div>
            <div className="stat-card glass tilt" {...tiltHandlers(6)}>
              <div className="stat-icon" aria-hidden="true">✅</div>
              <div className="stat-value">
                {doneCount}/{disaster.checklist.length}
              </div>
              <div className="stat-label">{disaster.name} checklist ho gayi</div>
            </div>
            <div className="stat-card glass tilt" {...tiltHandlers(6)}>
              <div className="stat-icon" aria-hidden="true">🎒</div>
              <div className="stat-value">
                {kitDone.length}/{KIT_ITEMS.length}
              </div>
              <div className="stat-label">Emergency kit taiyaar ({kitPct}%)</div>
            </div>
            <div className="stat-card glass tilt" {...tiltHandlers(6)}>
              <div className="stat-icon" aria-hidden="true">📍</div>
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
            <div className="card glass">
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

            <div className="card glass">
              <h3>🎯 Apna personal risk check karo</h3>
              <label className="slider-row">
                <span>Ghar kis manzil par hai? <strong>{risk.floor === 0 ? 'Ground' : `${risk.floor} floor`}</strong></span>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={risk.floor}
                  onChange={(e) => setRisk({ ...risk, floor: Number(e.target.value) })}
                />
              </label>
              <label className="slider-row">
                <span>Aas-paas paani/khatra kitna hai? <strong>{risk.water}%</strong></span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={risk.water}
                  onChange={(e) => setRisk({ ...risk, water: Number(e.target.value) })}
                />
              </label>
              <label className="slider-row">
                <span>Surakshit jagah kitni paas hai? <strong>{risk.distance}%</strong></span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={risk.distance}
                  onChange={(e) => setRisk({ ...risk, distance: Number(e.target.value) })}
                />
              </label>
              <label className="slider-row">
                <span>Ghar me bachche/buzurg kitne hain? <strong>{risk.family}%</strong></span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={risk.family}
                  onChange={(e) => setRisk({ ...risk, family: Number(e.target.value) })}
                />
              </label>
              <div className="risk-score" style={{ '--risk': riskColor }}>
                <Ring value={personalRisk} size={92} stroke={9} color={riskColor} label="risk" />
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
              <div
                className="personal-risk"
                role="progressbar"
                aria-valuenow={personalRisk}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Personal risk score"
              >
                <div
                  className="risk-bar"
                  style={{ width: `${personalRisk}%`, background: riskColor }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="reveal" id="checklist" aria-labelledby="checklist-heading">
          <p className="eyebrow">Step 03</p>
          <h2 className="section-title" id="checklist-heading">Safety checklist — {disaster.name}</h2>
          <div className="card glass">
            <div className="progress-head">
              <span>
                Taiyaari: {doneCount}/{disaster.checklist.length} kaam ho gaye
              </span>
              <strong style={{ color: disaster.color }}>{readiness}%</strong>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={readiness}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${disaster.name} checklist progress`}
            >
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
                    <span className="check-box" aria-hidden="true">{done ? '✓' : ''}</span>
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

        <section className="reveal" id="sos" aria-labelledby="sos-heading">
          <p className="eyebrow">Step 04</p>
          <h2 className="section-title" id="sos-heading">SOS — Emergency numbers</h2>
          <div className="sos-grid">
            {EMERGENCY_NUMBERS.map((n) => (
              <a key={n.number} className="sos-card glass tilt" href={`tel:${n.number}`} {...tiltHandlers(8)}>
                <span className="sos-icon" aria-hidden="true">{n.icon}</span>
                <span className="sos-number">{n.number}</span>
                <span className="sos-label">{n.label}</span>
                <span className="sos-hindi">{n.hindi}</span>
                <span className="sos-call">📞 Call karo</span>
              </a>
            ))}
          </div>
        </section>

        <section className="reveal" id="help" aria-labelledby="help-heading">
          <p className="eyebrow">Step 05</p>
          <h2 className="section-title" id="help-heading">Paas ki madad (Nearby Help)</h2>
          <div className="card glass">
            <div className="help-controls">
              <button type="button" className="btn-primary" onClick={useMyLocation} disabled={geoBusy}>
                {geoBusy ? '📡 Location dhoondh rahe…' : '📍 Meri Location use karo'}
              </button>
              <input
                className="search-input"
                type="search"
                aria-label="Hospital ya jagah search karo"
                placeholder="Hospital / jagah search karo…"
                value={helpSearch}
                onChange={(e) => setHelpSearch(e.target.value)}
              />
            </div>
            {geoStatus && <p className="geo-status" role="status">{geoStatus}</p>}
            <div className="filter-row" role="group" aria-label="Help type filter">
              {Object.entries(TYPE_META).map(([type, meta]) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={helpFilter === type}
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
                  <div className="help-icon" aria-hidden="true">{TYPE_META[h.type].icon}</div>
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

        <section className="two-col reveal">
          <div id="first-aid">
            <p className="eyebrow">Step 06</p>
            <h2 className="section-title">First-Aid quick guide</h2>
            <div className="card glass aid-card">
              {FIRST_AID.map((aid) => {
                const open = openAid === aid.id;
                return (
                  <div key={aid.id} className={`aid-item ${open ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="aid-head"
                      aria-expanded={open}
                      onClick={() => setOpenAid(open ? '' : aid.id)}
                    >
                      <span>
                        {aid.icon} {aid.title}
                      </span>
                      <span className="aid-toggle" aria-hidden="true">{open ? '−' : '+'}</span>
                    </button>
                    <div className="aid-body">
                      <div className="aid-body-inner">
                        <ol className="step-list aid-steps">
                          {aid.steps.map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div id="kit">
            <p className="eyebrow">Step 07</p>
            <h2 className="section-title">Emergency Kit Builder</h2>
            <div className="card glass">
              <div className="progress-head">
                <span>
                  Kit taiyaar: {kitDone.length}/{KIT_ITEMS.length} cheezein
                </span>
                <strong>
                  {kitPct}% · ~{kitWeight.toFixed(1)} kg
                </strong>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-valuenow={kitPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Emergency kit progress"
              >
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
                    <span className="check-box" aria-hidden="true">{kit[item.id] ? '✓' : ''}</span>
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

        <section className="reveal" id="assistant" aria-labelledby="assistant-heading">
          <p className="eyebrow">Step 08</p>
          <h2 className="section-title" id="assistant-heading">AI Assistant se poochho</h2>
          <div className="card glass chat-card">
            <div className="chat-head">
              <span className="chat-head-avatar" aria-hidden="true">🤖</span>
              <div>
                <strong>Suraksha AI Assistant</strong>
                <small>
                  {aiMode === 'online'
                    ? 'Online — Gemini se jawab aa raha hai'
                    : aiMode === 'offline'
                      ? 'Offline guide mode — built-in Hinglish jawab'
                      : 'Hinglish me poochho, jawab milega'}
                </small>
              </div>
              <span className={`ai-pill ai-${aiMode}`}>
                {aiMode === 'online' ? '● Online' : aiMode === 'offline' ? '● Offline guide' : '● Taiyaar'}
              </span>
            </div>
            <div className="chat-box" aria-live="polite">
              {messages.map((m, i) => (
                <div key={i} className={`chat-msg ${m.from}`}>
                  <span className="chat-avatar" aria-hidden="true">{m.from === 'user' ? '🧑' : '🤖'}</span>
                  <div className="chat-bubble">{m.text}</div>
                </div>
              ))}
              {thinking && (
                <div className="chat-msg bot">
                  <span className="chat-avatar" aria-hidden="true">🤖</span>
                  <div className="chat-bubble typing" aria-label="Assistant jawab likh raha hai">
                    <span /> <span /> <span />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="suggestion-row">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="suggestion-chip" onClick={() => ask(s)}>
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
                aria-label="Apna sawal likho"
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
      </main>

      <footer className="footer">
        <p className="footer-brand">🛡️ Suraksha Navigator — Disaster Response</p>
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

      <nav className="mobile-bar glass" aria-label="Quick actions">
        <a className="mobile-bar-sos" href="tel:112">🚨 112 Call</a>
        <a href="#help">📍 Nearby Help</a>
        <a href="#assistant">🤖 AI Assistant</a>
      </nav>
    </div>
  );
}
