// Built-in offline knowledge base.
// AI backend (/api/chat) na mile ya busy ho, to ye Hinglish jawab deta hai
// taaki app bina internet/key ke bhi kaam ka rahe.

const RULES = [
  {
    keys: ['112', 'emergency number', 'helpline', 'number kya', 'call karu', 'call karun', 'phone number'],
    reply:
      'Emergency numbers yaad rakho bhai:\n• 112 — National Emergency (sabse pehle yahi)\n• 108 — Ambulance\n• 101 — Fire Brigade\n• 100 — Police\n• 1078 — Disaster Helpline\n• 1930 — Cyber fraud\nUpar SOS panel me ek tap me call lag jayegi.',
  },
  {
    keys: ['baadh', 'flood', 'paani bhar', 'paani aa gaya', 'pani bhar'],
    reply:
      'Baadh me ye karo:\n1. Turant unchi jagah ya upar wali manzil par jao.\n2. Paani ghar me ghus raha ho to bijli ka main switch band karo.\n3. Documents, phone, power bank plastic bag me band karke saath rakho.\n4. Behte paani me paidal/gaadi se bilkul mat ghuso — 15 cm behata paani bhi gira sakta hai, 30 cm gaadi baha sakta hai.\nMadad chahiye to 112 par call karo.',
  },
  {
    keys: ['bhukamp', 'earthquake', 'jhatke', 'jhatka', 'zameen hil'],
    reply:
      'Bhukamp aaye to Drop, Cover, Hold:\n1. Drop — neeche jhuko.\n2. Cover — mazboot table ke neeche chhupo, sir gardan dhako.\n3. Hold — table ko pakad kar raho jab tak jhatke rukein nahi.\nLift bilkul mat lo. Jhatke rukne ke baad seedhiyon se khule maidan me jao, building aur khambon se door.',
  },
  {
    keys: ['aag', 'fire', 'dhuaan', 'dhua', 'jal raha', 'aag lag'],
    reply:
      'Aag lage to:\n1. Turant 101 ya 112 par call karo.\n2. Neeche jhuk kar niklo — dhuaan upar hota hai, saaf hawa neeche milti hai.\n3. Darwaza garam ho to mat kholo, dusra raasta lo.\n4. Lift kabhi mat lo, seedhiyan use karo.\n5. Kapdon me aag lage to Ruko, Leto, Ludko (Stop, Drop, Roll).\nSaaman lene wapas andar mat jana.',
  },
  {
    keys: ['cyclone', 'toofaan', 'toofan', 'tez hawa', 'andhi', 'aandhi'],
    reply:
      'Cyclone/toofaan me:\n1. Ghar ke andar raho, khidkiyon se door wale kamre me.\n2. Balcony ka saaman andar rakho.\n3. Phone/power bank charge rakho, torch paas rakho.\n4. Hawa rukne par bhi turant bahar mat niklo — toofaan ka dusra hissa aa sakta hai.\n5. Ped, khambe, tin-shed ke neeche khade mat ho.',
  },
  {
    keys: ['heatwave', 'loo', 'garmi', 'heat stroke', 'chakkar', 'dehydration', 'paani ki kami'],
    reply:
      'Heatwave/loo me:\n1. Har ghante paani piyo, pyaas lage ya na lage. ORS/nimbu-paani best hai.\n2. Dopahar 12–4 bahar nikalna taal do.\n3. Halke dheele kapde, sir dhak kar niklo.\n4. Chakkar, ulti, tez bukhaar ya behoshi ho to ye heat stroke ho sakta hai — thandi jagah le jao, geela kapda rakho aur turant 108 par call karo.',
  },
  {
    keys: ['cpr', 'dil band', 'saans nahi', 'behosh', 'hosh nahi'],
    reply:
      'Koi behosh hai aur saans nahi le raha to:\n1. Turant 112/108 par call karo, speaker par rakho.\n2. Chhaati ke beech dono haath rakh kar zor se dabao — 100–120 baar per minute.\n3. Har dabav me chhaati 5–6 cm dabni chahiye.\n4. Ambulance aane tak rukna mat.\nNeeche First-Aid section me poora guide hai.',
  },
  {
    keys: ['khoon', 'bleeding', 'ghaav', 'chot', 'kat gaya'],
    reply:
      'Khoon beh raha ho to:\n1. Saaf kapde se ghaav par zor se dabao, 10 minute dabaye rakho.\n2. Ghaav ko dil se upar uthao.\n3. Khoon na ruke to dusra kapda upar rakho, pehla mat hatao.\n4. Turant 108 par call karo ya hospital le jao.',
  },
  {
    keys: ['jal gaya', 'jal gayi', 'burn', 'chhaale', 'chhale'],
    reply:
      'Jal jaye to:\n1. Jale hisse ko 10–20 minute thande behte paani ke neeche rakho (barf nahi).\n2. Chhaale phodo mat. Tel, haldi, toothpaste mat lagao.\n3. Saaf geele kapde se dhako.\n4. Bada jala ho ya chehra/haath jala ho to turant hospital jao.',
  },
  {
    keys: ['haddi', 'fracture', 'toot gayi', 'toot gaya'],
    reply:
      'Haddi tooti lage to:\n1. Toote hisse ko hilao mat, lakdi/gatte ka support bandh do.\n2. Kapde me lapeti barf lagao.\n3. Haddi bahar dikhe to andar mat dhakelo, saaf kapde se dhako.\n4. Hospital le jao — khana-paani mat do, operation ho sakta hai.',
  },
  {
    keys: ['doob', 'drowning', 'paani me gir'],
    reply:
      'Koi doob raha ho to:\n1. Tairna na aata ho to khud mat kudo — rassi, lakdi ya tyre phenko.\n2. Bahar aane par saans check karo, na ho to CPR shuru karo.\n3. Geeli kapde badlo, kambal odhao.\n4. Theek lagne par bhi hospital zaroor dikhao.',
  },
  {
    keys: ['shelter', 'rehne ki jagah', 'kahan jau', 'kahan jaun', 'safe jagah', 'surakshit jagah'],
    reply:
      'Surakshit jagah ke liye neeche "Nearby Help" section dekho — wahan shelter, hospital aur police ki list distance ke saath hai. "Meri Location" button dabao to sabse paas wali madad upar aa jayegi. Asli emergency me 112 par call karo, wo sabse paas ki team bhejte hain.',
  },
  {
    keys: ['hospital', 'doctor', 'ambulance', 'ilaaj', 'ilaj'],
    reply:
      'Hospital/ambulance ke liye 108 par call karo — ambulance muft aati hai. Neeche "Nearby Help" me Greater Noida/Delhi NCR ke hospital distance ke saath diye hain, "Meri Location" se sabse paas wala upar aa jayega.',
  },
  {
    keys: ['kit', 'taiyaari', 'taiyari', 'bag me kya', 'saaman kya rakhu', 'emergency bag'],
    reply:
      'Emergency kit me ye rakho: 3 litre paani, sookha khana, torch + battery, power bank, first-aid box + ORS, 7 din ki dawai, documents ki copy waterproof bag me, cash, ek jodi kapde, seeti (whistle) aur mask. Neeche "Emergency Kit Builder" me tick karke apna kit taiyaar karo.',
  },
  {
    keys: ['bijli', 'current', 'taar gir', 'electric'],
    reply:
      'Gira hua bijli ka taar dikhe to:\n1. Kam se kam 10 meter door raho, paani me khade mat ho.\n2. Kisi ko paas mat jaane do.\n3. 112 par call karke batao.\nBijli ki aag par paani kabhi mat dalo.',
  },
  {
    keys: ['gas leak', 'gas ki boo', 'cylinder'],
    reply:
      'Gas leak ki boo aaye to:\n1. Switch/light bilkul mat chalao — chingari se aag lag sakti hai.\n2. Khidki-darwaze kholo, sabko bahar nikalo.\n3. Bahar jaakar 101/112 par call karo.\n4. Regulator band kar sakte ho to band karo, warna haath mat lagao.',
  },
  {
    keys: ['bachcha', 'bachche', 'baccha', 'baby', 'buzurg', 'buddha'],
    reply:
      'Bachchon aur buzurgon ka khaas dhyaan rakho: unhe sabse pehle surakshit jagah le jao, unki dawai aur paani saath rakho, aur unhe akela mat chhodo. Bachchon ko pehle se Drop-Cover-Hold aur ghar se nikalne ka raasta sikha do. Garmi me band gaadi me bachcha/pet kabhi mat chhodo.',
  },
  {
    keys: ['pet', 'kutta', 'billi', 'janwar'],
    reply:
      'Pet ko bhi saath le jao — uska khana-paani aur rassi/pinjra kit me rakho. Band gaadi me pet ko akela kabhi mat chhodo, garmi me kuch minute me jaan ja sakti hai. Shelter jaate time pet ki jaankari pehle 1078 par poochh lo.',
  },
  {
    keys: ['hello', 'hi', 'namaste', 'hey', 'kaun ho'],
    reply:
      'Namaste bhai! Main Suraksha Navigator ka AI assistant hu. Baadh, bhukamp, aag, cyclone, heatwave — kisi bhi aapda me kya karna hai, first-aid, emergency number ya paas ki madad, jo poochhna hai poochho. Asli emergency ho to sabse pehle 112 par call karo.',
  },
];

const DEFAULT_REPLY =
  'Bhai, is sawal ka pakka jawab mere offline guide me nahi hai, aur main galat jaankari nahi dunga. Ye try karo:\n• Upar disaster chun kar uski checklist aur "Abhi kya karein" dekho\n• First-Aid section me aam chot-bimari ke guide hain\n• Paas ki madad ke liye Nearby Help dekho\nAsli emergency hai to turant 112 par call karo.';

export function answerOffline(question) {
  const q = String(question || '').toLowerCase();
  if (!q.trim()) return DEFAULT_REPLY;
  let best = null;
  let bestScore = 0;
  for (const rule of RULES) {
    let score = 0;
    for (const key of rule.keys) {
      if (q.includes(key)) score += key.length;
    }
    if (score > bestScore) {
      bestScore = score;
      best = rule;
    }
  }
  return best ? best.reply : DEFAULT_REPLY;
}
