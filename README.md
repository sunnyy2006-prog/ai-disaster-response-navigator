# AI Disaster Response Navigator 🚨

**Mushkil ghadi me sahi raasta** — a Hinglish-first disaster guidance web app for Indian users. Baadh (flood), bhukamp (earthquake), aag (fire), cyclone aur heatwave ke liye safety checklists, taiyaari dashboard, paas ki madad (nearby help), first-aid guides, emergency kit builder aur ek AI assistant — sab ek hi jagah, dark emergency theme me.

Built by **Sudhanshu Tomar** · [GitHub](https://github.com/sunnyy2006-prog) · [Portfolio](https://www.sudhanshu.engineer)

## Features

- **Disaster selector** — Flood, Earthquake, Fire, Cyclone, Heatwave; har card par asli guidance tagline (koi nakli severity/alert nahi)
- **Safety guide card** — disaster kya hai, sabse pehle kya karna hai, aur official chetavni ke liye IMD (mausam.imd.gov.in) / NDMA (ndma.gov.in) ke asli links. Upar scrolling safety-tips ticker, ghadi aur 112 SOS button
- **Taiyaari dashboard** — saare number asli aur tumhare apne state se: kul taiyaari % (checklist + kit), checklist progress, kit progress, aur sabse paas ki madad ki doori. Koi fake live data nahi. Saath me "Abhi kya karein" steps aur "Ye bilkul mat karo" list
- **Personal risk calculator** — sliders (manzil, aas-paas ka khatra, surakshit jagah ki doori, bachche/buzurg) se apna risk score; checklist poori karne par score ghatta hai
- **Safety checklists** — har disaster ke liye tickable checklist, progress bar, `localStorage` me save (refresh ke baad bhi rehta hai)
- **SOS panel** — 112, 108, 101, 100, 1078, 1930 one-tap `tel:` call buttons
- **Nearby Help directory** — Greater Noida / Delhi NCR ke asli hospital aur police station asli emergency numbers (108/112) ke saath; shelter/fire entries saaf "Guidance" label ke saath (relief camp 1078 par confirm karna hota hai). Type filter, search, distance sorting, call button aur har entry par Google Maps search link taaki jagah khud verify/navigate kar sako. Doori chuni hui/default location se andaz (approximate) hai
- **Geolocation** — "Meri Location" button (`navigator.geolocation`) se coordinates aur sabse paas ki madad; permission na mile to graceful fallback to Greater Noida
- **First-Aid quick guides** — bleeding, burns, CPR, fracture, heat stroke, drowning (accordion)
- **Emergency Kit Builder** — tickable kit checklist with progress % aur estimated bag weight, `localStorage` me save
- **AI Assistant** — Hinglish chat jo `/api/chat` (Vercel serverless + Google Gemini) se jawab deta hai; AI busy/offline ho to **built-in offline knowledge base** common disaster sawalon ka jawab deta hai, taaki app bina net/key ke bhi kaam ka rahe

## Architecture

```
index.html                  Entry page
src/
  main.jsx                  React entry point
  App.jsx                   Poora UI (dashboard, checklists, directory, chat)
  styles.css                Dark emergency theme, animations, responsive layout
  data/disasters.js         Disaster content, help directory, first-aid, kit items
  fallback.js               Offline Hinglish knowledge base (keyword matching)
api/
  chat.js                   Vercel serverless function — Gemini API call
```

- **Frontend:** React 18 + Vite, koi UI library nahi — dashboard ke number user ke checklist/kit/location state se live compute hote hain
- **Backend:** ek Vercel serverless function (`api/chat.js`) jo Google Gemini ko call karta hai. Model race: `gemini-3.5-flash-lite` pehle, 4 second me jawab na aaye to `gemini-3.8-flash` bhi shuru — jo pehle jawab de wahi jeet-ta hai. `thinkingLevel: low` (400 error par bina thinking ke retry), busy (503/429) par backoff retry, 25s upstream timeout
- **API key sirf server par:** `GEMINI_API_KEY` environment variable me rehta hai, browser me kabhi nahi jaata
- **Offline-first fallback:** backend na mile ya key set na ho to frontend `src/fallback.js` ke built-in Hinglish jawab deta hai

## Local run

```bash
npm install
npm run dev
```

Local dev me `/api/chat` nahi chalega (wo Vercel serverless hai), isliye AI chat offline guide mode me jawab dega — baaki sab features poori tarah chalte hain.

Production build check karne ke liye:

```bash
npm run build
```

## Vercel deploy

1. Is repo ko GitHub par push karo
2. [vercel.com/new](https://vercel.com/new) par repo **Import** karo
3. Deploy se pehle **Environment Variables** me ye add karo:
   - Key: `GEMINI_API_KEY`
   - Value: apni Gemini API key ([aistudio.google.com/apikey](https://aistudio.google.com/apikey) se free milti hai) — key sirf Vercel ke box me paste karo, chat/code me kabhi mat dalo
4. **Deploy** dabao. Production link khulne par AI chat live ho jayega

Agar key add karna bhool gaye ya baad me add ki, to ek **Redeploy** karna padega taaki nayi key live ho. Key ke bina bhi app chalta hai — chat offline guide se jawab deta hai.

## Honest limitations

- **Ye official alert system nahi hai aur isme koi fake live data nahi hai.** App me severity, affected-people ya alert level jaise nakli number bilkul nahi dikhte. Asli chetavni ke liye IMD (mausam.imd.gov.in), NDMA (ndma.gov.in) aur local administration ki ghoshna hi maano
- **Help directory** me hospital/police asli jagah hain; shelter/fire entries guidance hain kyunki relief camp ki jagah us samay ke administration par nirbhar hai — 1078 par confirm karo. Doori approximate hai. Asli emergency me hamesha **112** par call karo
- **AI jawab guide hai, guarantee nahi** — jaan ka khatra ho to pehle 112, phir chat. Medical salah basic first-aid tak seemit hai
- Free-tier Gemini kabhi-kabhi busy (503) ho sakta hai; us samay offline guide jawab deta hai
- Checklist/kit progress sirf usi browser ke `localStorage` me rehta hai, koi account/sync nahi hai

## License

MIT — see [LICENSE](LICENSE).
