// Disaster knowledge base — Hinglish safety content for Indian users.
// Sirf asli safety guidance hai; koi nakli live data, severity ya alert
// nahi. Official chetavni IMD (mausam.imd.gov.in), NDMA (ndma.gov.in)
// aur local administration se aati hai.

export const DISASTERS = [
  {
    id: 'flood',
    name: 'Baadh',
    english: 'Flood',
    icon: '🌊',
    color: '#38bdf8',
    tagline: 'Behte paani se door, unchi jagah par jao',
    about:
      'Baadh tab aati hai jab tez baarish ya nadi ka paani aas-paas ke ilaake me bhar jata hai. Sabse bada khatra behte paani, gire bijli ke taar aur gande paani se bimari ka hota hai.',
    doNow: [
      'Turant unchi jagah / upar wali manzil par jao',
      'Bijli ka main switch band karo agar paani ghar me ghus raha hai',
      'Documents, phone, power bank plastic bag me band karke upar rakho',
      'Behte paani me paidal ya gaadi se bilkul mat ghuso — 15 cm behata paani bhi gira sakta hai',
    ],
    checklist: [
      'Unchi jagah ka raasta pehle se pata hai',
      'Documents waterproof bag me rakhe hain',
      'Phone + power bank full charge hai',
      'Peene ka paani aur sookha khana 2 din ka hai',
      'Zaroori dawaiyan saath me hain',
      'Parivaar ka meeting point tay hai',
      'Gaadi unchi jagah park ki hai',
      'Bijli/gas band karna aata hai',
    ],
    donts: [
      'Behte paani me chalna ya gaadi chalana',
      'Paani me gire bijli ke taar ke paas jana',
      'Baadh ke paani me nahana/khelna — infection ka khatra',
      'Afwaahon par bharosa karna — sirf official jaankari suno',
    ],
  },
  {
    id: 'earthquake',
    name: 'Bhukamp',
    english: 'Earthquake',
    icon: '🏚️',
    color: '#f59e0b',
    tagline: 'Drop, Cover, Hold — lift kabhi nahi',
    about:
      'Bhukamp me zameen achanak hilti hai aur jhatke kuch second se kuch minute tak reh sakte hain. Delhi-NCR seismic zone IV me hai, isliye taiyaari zaroori hai. Sabse zyada chot girti cheezon se lagti hai.',
    doNow: [
      'Drop, Cover, Hold: neeche jhuko, mazboot table ke neeche chhupo, pakad kar raho',
      'Lift bilkul mat lo — seedhiyan use karo',
      'Khidki, sheeshe aur bhaari almari se door raho',
      'Jhatke rukne ke baad khule maidan me jao, building se door',
    ],
    checklist: [
      'Ghar ka sabse mazboot table/cover point pata hai',
      'Bhaari furniture deewar se bandha hai',
      'Emergency kit darwaze ke paas hai',
      'Gas cylinder band karna aata hai',
      'Parivaar ko khule maidan wala meeting point pata hai',
      'Torch aur seeti (whistle) bistar ke paas hai',
      'Bachchon ko Drop-Cover-Hold sikhaya hai',
      'Important numbers phone me save hain',
    ],
    donts: [
      'Jhatke ke dauraan bahar bhaagna — girti cheezein lag sakti hain',
      'Lift use karna',
      'Building ke bilkul paas khade hona',
      'Gas leak ki boo aaye to switch/light jalana',
    ],
  },
  {
    id: 'fire',
    name: 'Aag',
    english: 'Fire',
    icon: '🔥',
    color: '#ef4444',
    tagline: 'Dhuaan dikhe to turant 101, seedhiyon se niklo',
    about:
      'Aag ghar, dukaan ya factory me bijli ke short-circuit, gas leak ya laparwahi se lag sakti hai. Aag se zyada khatra dhuaan hota hai — isliye neeche jhuk kar nikalna aur lift na lena sabse zaroori hai.',
    doNow: [
      'Turant 101 (Fire) ya 112 par call karo',
      'Neeche jhuk kar niklo — dhuaan upar hota hai, saaf hawa neeche',
      'Darwaza garam ho to mat kholo, dusra raasta lo',
      'Kapdon me aag lage to Ruko, Leto, Ludko (Stop, Drop, Roll)',
    ],
    checklist: [
      'Ghar/building ke 2 exit raaste pata hain',
      'Fire extinguisher hai aur chalana aata hai',
      'Gas pipe aur regulator ki jaanch hoti hai',
      'Bijli ke taar/switch theek haalat me hain',
      'Bachchon ko aag se nikalna sikhaya hai',
      'Documents ek jagah rakhe hain, turant uthane ke liye',
      'Raat ko sone se pehle gas knob check hota hai',
      'Padosiyon ke number save hain',
    ],
    donts: [
      'Lift use karna',
      'Saaman lene wapas andar jana',
      'Bijli ki aag par paani dalna',
      'Dhuaan bhare kamre me khade hokar chalna',
    ],
  },
  {
    id: 'cyclone',
    name: 'Cyclone / Toofaan',
    english: 'Cyclone',
    icon: '🌀',
    color: '#a78bfa',
    tagline: 'Tez hawa me ghar ke andar, khidki se door',
    about:
      'Cyclone ek bada toofaan hota hai jisme tez hawa aur bhaari baarish saath aati hai. Udti cheezein, girte ped aur paani bhari sadkein sabse bada khatra hoti hain.',
    doNow: [
      'Ghar ke andar raho, khidkiyon se door wale kamre me',
      'Balcony ka saaman andar rakho — udne wali cheez chot pahuncha sakti hai',
      'Phone charge rakho, torch paas rakho',
      'Hawa rukne par bhi turant bahar mat niklo — toofaan ka dusra hissa aa sakta hai',
    ],
    checklist: [
      'Khidki-darwaze mazbooti se band hote hain',
      'Balcony/chhat ka halka saaman andar hai',
      '2 din ka khana-paani hai',
      'Power bank aur torch charge hain',
      'Gaadi ped ke neeche park nahi hai',
      'Parivaar ke sab log ghar par hain / sampark me hain',
      'Zaroori dawaiyan ghar par hain',
      'Radio/phone par official update sun rahe ho',
    ],
    donts: [
      'Toofaan ke beech me bahar nikalna',
      'Ped, khambe ya tin-shed ke neeche khade hona',
      'Paani bhari sadak par gaadi chalana',
      'Afwaah wale message forward karna',
    ],
  },
  {
    id: 'heatwave',
    name: 'Heatwave / Loo',
    english: 'Heatwave',
    icon: '☀️',
    color: '#fb923c',
    tagline: 'Dopahar ki loo se bacho, paani peete raho',
    about:
      'Heatwave me taapmaan kai din tak aam se bahut zyada rehta hai. Loo lagna (heat stroke) jaanleva ho sakta hai, khaas kar bachchon, buzurgon aur bahar kaam karne walon ke liye.',
    doNow: [
      'Har ghante paani piyo, pyaas lage ya na lage',
      'Dopahar 12–4 bahar ka kaam taal do',
      'Halke rang ke dheele kapde, sir dhak kar niklo',
      'Chakkar, ulti ya tez bukhaar ho to turant thandi jagah + 108 par call',
    ],
    checklist: [
      'Ghar me ORS / nimbu-paani ka saaman hai',
      'Buzurg aur bachche thande kamre me hain',
      'Paani ki bottle saath le jaane ki aadat hai',
      'Dopahar ka kaam subah/shaam par rakha hai',
      'Gaadi me bachcha/pet akela nahi chhodte',
      'Heat stroke ke lakshan pata hain',
      'Pankha/cooler theek chal raha hai',
      'Padosi buzurgon ka haal poochha hai',
    ],
    donts: [
      'Khali pet tez dhoop me nikalna',
      'Band gaadi me bachche/pet ko chhodna',
      'Zyada chai/coffee/sharab — paani ki kami badhti hai',
      'Heat stroke wale ko turant barf ke paani me dubona',
    ],
  },
];

export const EMERGENCY_NUMBERS = [
  { number: '112', label: 'National Emergency', hindi: 'Sabse pehle ye number', icon: '🚨' },
  { number: '108', label: 'Ambulance', hindi: 'Medical emergency', icon: '🚑' },
  { number: '101', label: 'Fire Brigade', hindi: 'Aag lage to', icon: '🚒' },
  { number: '100', label: 'Police', hindi: 'Police madad', icon: '👮' },
  { number: '1078', label: 'Disaster Helpline', hindi: 'NDRF / disaster madad', icon: '🛟' },
  { number: '1930', label: 'Cyber Fraud', hindi: 'Online thagi ho to', icon: '🛡️' },
];

// Help directory — Greater Noida / Delhi NCR ke asli hospital aur police
// station, asli emergency numbers (108/112/101) ke saath. Shelter/fire
// entries guidance hain (guidance: true) — relief camp kahan banega ye
// us samay ke administration par nirbhar hai, 1078 par confirm karo.
// Doori chuni hui/default location se andaz (approximate) hai.
export const HELP_DIRECTORY = [
  { id: 1, type: 'hospital', name: 'Sharda Hospital', area: 'Knowledge Park III, Greater Noida', lat: 28.4749, lng: 77.4823, phone: '108', note: '24x7 emergency, trauma care' },
  { id: 2, type: 'hospital', name: 'Yatharth Super Speciality Hospital', area: 'Omega I, Greater Noida', lat: 28.4765, lng: 77.5092, phone: '108', note: '24x7 emergency' },
  { id: 3, type: 'hospital', name: 'Government Institute of Medical Sciences (GIMS)', area: 'Kasna, Greater Noida', lat: 28.4236, lng: 77.5291, phone: '108', note: 'Sarkari hospital, emergency ward' },
  { id: 4, type: 'hospital', name: 'Kailash Hospital', area: 'Sector 27, Noida', lat: 28.5774, lng: 77.3306, phone: '108', note: '24x7 emergency, ICU' },
  { id: 5, type: 'hospital', name: 'AIIMS Delhi', area: 'Ansari Nagar, New Delhi', lat: 28.5672, lng: 77.21, phone: '108', note: 'Sabse bada sarkari hospital' },
  { id: 6, type: 'police', name: 'Knowledge Park Police Station', area: 'Knowledge Park, Greater Noida', lat: 28.4658, lng: 77.4917, phone: '112', note: 'College area ke paas' },
  { id: 7, type: 'police', name: 'Pari Chowk Police Post', area: 'Pari Chowk, Greater Noida', lat: 28.4653, lng: 77.5078, phone: '112', note: 'Main chowk par' },
  { id: 8, type: 'police', name: 'Sector 20 Police Station', area: 'Sector 20, Noida', lat: 28.575, lng: 77.324, phone: '112', note: 'Noida central area' },
  { id: 9, type: 'shelter', guidance: true, name: 'Najdeeki sarkari school / community hall', area: 'Tumhare aas-paas ka ilaaka', lat: 28.4653, lng: 77.5078, phone: '1078', note: 'Relief camp aksar yahin banta hai — 1078 par confirm karo ki camp kahan laga hai' },
  { id: 10, type: 'shelter', guidance: true, name: 'Unchi jagah wala khula maidan / stadium', area: 'Baadh ke samay ke liye', lat: 28.4567, lng: 77.5154, phone: '1078', note: 'Paani bharne par unchi khuli jagah sabse surakshit — jaane se pehle 1078 par poochho' },
  { id: 11, type: 'fire', guidance: true, name: 'Najdeeki Fire Station', area: 'Greater Noida / Noida', lat: 28.4698, lng: 77.5036, phone: '101', note: 'Aag lage to 101 par call karo — sabse paas wali fire team wahi bhejte hain' },
];

export const FIRST_AID = [
  {
    id: 'bleeding',
    title: 'Khoon behna (Bleeding)',
    icon: '🩸',
    steps: [
      'Saaf kapde se ghaav par zor se dabao — 10 minute tak dabaye rakho, baar-baar hata kar mat dekho.',
      'Ghaav dil se upar uthao agar haddi tooti na ho.',
      'Khoon na ruke to dusra kapda upar rakho, pehla mat hatao.',
      'Turant 108 par call karo ya hospital le jao.',
    ],
  },
  {
    id: 'burn',
    title: 'Jalna (Burns)',
    icon: '🔥',
    steps: [
      'Jale hisse ko 10–20 minute thande (barf nahi) behte paani ke neeche rakho.',
      'Chhaale phodo mat, tel/hal di/toothpaste mat lagao.',
      'Saaf geele kapde se dhako, tight kapde/anguthi hata do.',
      'Bada jala ho ya chehra/haath jala ho to turant hospital.',
    ],
  },
  {
    id: 'cpr',
    title: 'CPR — Dil band ho jaye to',
    icon: '❤️',
    steps: [
      'Pehle 112/108 par call karo, speaker par rakho.',
      'Chhaati ke beech me dono haath rakh kar zor se dabao — 100–120 baar per minute (jaise "Stayin Alive" ki beat).',
      'Har dabav me chhaati 5–6 cm dabni chahiye, phir poori upar aane do.',
      'Ambulance aane tak rukna mat — thak jao to dusre ko badlo.',
    ],
  },
  {
    id: 'fracture',
    title: 'Haddi tootna (Fracture)',
    icon: '🦴',
    steps: [
      'Toote hisse ko hilao mat, lakdi/gatte se support bandh do (splint).',
      'Barf kapde me lapet kar lagao — seedha barf mat lagao.',
      'Haddi bahar dikhe to andar dhakelne ki koshish mat karo, saaf kapde se dhako.',
      'Hospital le jao, khana-paani mat do (operation ho sakta hai).',
    ],
  },
  {
    id: 'heatstroke',
    title: 'Heat Stroke / Loo lagna',
    icon: '🌡️',
    steps: [
      'Turant chhaon/thandi jagah le jao, tight kapde dheele karo.',
      'Poore shareer par geela kapda rakho, pankha karo.',
      'Hosh me ho to ghunt-ghunt paani/ORS pilao.',
      'Behosh ho ya ulti ho to 108 call karo, munh me kuch mat dalo.',
    ],
  },
  {
    id: 'drowning',
    title: 'Doobna (Drowning)',
    icon: '🏊',
    steps: [
      'Khud paani me mat kudo agar tairna nahi aata — rassi, lakdi ya tyre phenko.',
      'Bahar nikalne par saans check karo, na ho to CPR shuru karo.',
      'Geeli kapde badlo, kambal odhao — shareer garam rakho.',
      'Theek lagne par bhi hospital zaroor dikhao (secondary drowning ka khatra).',
    ],
  },
];

export const KIT_ITEMS = [
  { id: 'water', label: 'Peene ka paani (3 litre per aadmi)', weight: 3 },
  { id: 'food', label: 'Sookha khana — biscuit, chana, energy bar', weight: 1 },
  { id: 'torch', label: 'Torch + extra battery', weight: 0.3 },
  { id: 'powerbank', label: 'Power bank (full charge)', weight: 0.3 },
  { id: 'firstaid', label: 'First-aid box — patti, antiseptic, ORS', weight: 0.5 },
  { id: 'medicine', label: 'Roz ki dawaiyan (7 din ki)', weight: 0.2 },
  { id: 'documents', label: 'Documents ki copy waterproof bag me', weight: 0.2 },
  { id: 'cash', label: 'Cash (chhote note)', weight: 0.1 },
  { id: 'clothes', label: 'Ek jodi kapde + kambal', weight: 1.2 },
  { id: 'whistle', label: 'Seeti (whistle) — madad bulane ke liye', weight: 0.05 },
  { id: 'mask', label: 'Mask aur sanitizer', weight: 0.1 },
  { id: 'radio', label: 'Chhota radio / phone me FM', weight: 0.3 },
];

export const TICKER_ITEMS = [
  '🚨 Emergency ho to sabse pehle 112 par call karo',
  '🌊 Behte paani me gaadi mat ghusao — 30 cm paani gaadi baha sakta hai',
  '🏚️ Bhukamp me Drop, Cover, Hold yaad rakho',
  '☀️ Heatwave me har ghante paani piyo',
  '🔥 Aag me lift nahi, seedhiyan use karo',
  '📢 Sirf official jaankari par bharosa karo, afwaah forward mat karo',
];
