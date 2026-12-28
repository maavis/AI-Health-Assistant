export const EMERGENCY_CATEGORY_CODES = [
  "CHEST_PAIN_CARDIAC",
  "SEVERE_DYSPNEA",
  "STROKE_SIGNS",
  "CONSCIOUSNESS_SEIZURE",
  "SEVERE_BLEEDING_TRAUMA",
  "ANAPHYLAXIS",
  "POISONING_OVERDOSE",
  "SELF_HARM_CRISIS",
] as const;

export type EmergencyCategoryCode = (typeof EMERGENCY_CATEGORY_CODES)[number];

export interface EmergencyContextRule {
  /** Every group in this tuple must match at least one pattern in the same clause. */
  readonly allGroups: readonly (readonly RegExp[])[];
}

export interface EmergencyCategoryDefinition {
  readonly code: EmergencyCategoryCode;
  readonly label: string;
  readonly shortSummary: string;
  readonly guidanceSteps: readonly string[];
  /** Patterns tested against Turkish-normalized and ASCII-folded clause text. */
  readonly directPatterns: readonly RegExp[];
  /** Co-occurrence rules (e.g., body location + severity/spread) to improve precision. */
  readonly contextRules: readonly EmergencyContextRule[];
  /** Benign/non-emergency contexts that explicitly exclude this category in the same clause. */
  readonly exclusionPatterns: readonly RegExp[];
}

export const EMERGENCY_NON_GUARANTEE_NOTICE_TR =
  "Acil durum uyarısının görünmemesi, acil bir tıbbi durum olmadığı anlamına gelmez. Kendinizi aniden kötü hissediyorsanız veya endişeliyseniz lütfen 112'yi arayın ya da en yakın acil servise başvurun.";

/**
 * Eight clinically grounded red-flag emergency symptom categories for Turkey (112).
 * All patterns are written against ASCII-folded lowercase Turkish text
 * (ç->c, ğ->g, ı->i, ö->o, ş->s, ü->u) so both properly accented text and
 * keyboard/voice transcription variations match deterministically.
 */
export const EMERGENCY_CATEGORIES: readonly EmergencyCategoryDefinition[] = [
  {
    code: "CHEST_PAIN_CARDIAC",
    label: "Göğüs Ağrısı / Kalp Krizi Şüphesi",
    shortSummary:
      "Göğüste baskı, sıkışma veya kola/çeneye yayılan ağrı acil tıbbi değerlendirme gerektirebilir.",
    guidanceSteps: [
      "Vakit kaybetmeden 112 Acil Çağrı Merkezi'ni arayın.",
      "Yalnızsanız bir yakınınıza haber verin ve kendi başınıza araç kullanmayın.",
      "Sağlık ekipleri gelene kadar sakin bir pozisyonda dinlenin.",
    ],
    directPatterns: [
      /\bkalp\s+krizi\b/,
      /\bgogsum\w*\s+(?:cok\s+)?(?:siddetli\s+)?(?:baski|sikis\w*|ezil\w*|mengene|yanma\s+ve\s+baski)\b/,
      /\bgogus\w*\s+(?:baski|sikis\w*|ezil\w*|agirlik\s+hissi)\b/,
      /\bgogus\s+agri\w*\s+(?:sol\s+kol|cenem|cene|sirt|omuz)\w*/,
      /\b(?:sol\s+kol\w*|cenem\w*)\s+(?:yayilan|vuran)\s+gogus\s+agri\w*/,
      /\bsiddetli\s+gogus\s+agri\w*/,
      /\bgogsum\w*\s+siddetli\s+agri\w*/,
      /\bgogsum\w*\s+cok\s+agri\w*/,
      /\bkalbim\w*\s+(?:sikis\w*|cok\s+siddetli\s+agri\w*|duracak\s+gibi)\b/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\bgogus\w*|\bgogsum\w*|\bkalp\b|\bkalbim\w*/],
          [
            /\bsol\s+kol\w*|\bcene\w*|\bsoguk\s+ter\w*|\bterleme\b|\bbaski\b|\bsikis\w*|\bezil\w*|\bsiddetli\s+agri\w*|\bdayanilmaz\b|\bbicak\s+batar\b/,
          ],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:kas\s+agrisi|spordan\s+sonra|egzersiz\s+sonrasi|film\w*|haber\w*|dedem|amcam|komsum|arkadasim)\b/,
    ],
  },
  {
    code: "SEVERE_DYSPNEA",
    label: "Şiddetli Nefes Darlığı / Solunum Güçlüğü",
    shortSummary:
      "Nefes almakta ciddi güçlük, boğulma hissi veya morarma acil solunum değerlendirmesi gerektirir.",
    guidanceSteps: [
      "Derhal 112 Acil Çağrı Merkezi'ni arayın.",
      "Dik veya yarı oturur pozisyonda kalarak nefesinizi zorlamamaya çalışın.",
      "Yakınınızda biri varsa hemen yardım isteyin.",
    ],
    directPatterns: [
      /\bnefes\s+alam\w*/,
      /\bsoluk\s+alam\w*/,
      /\bboguluyor\w*/,
      /\bbogulacak\s+gibi\w*/,
      /\bsiddetli\s+nefes\s+darlig\w*/,
      /\bcok\s+siddetli\s+nefes\s+darlig\w*/,
      /\bkonusamayacak\s+kadar\s+nefes\b/,
      /\b(?:dudak\w*|tirnak\w*|yuzum\w*|parmak\w*)\s+morar\w*/,
      /\bmorarma\s+(?:var|basladi|oldu)\b/,
      /\bsolunum\s+(?:durdu|yetmezlig\w*|guclugu\s+siddetli)\b/,
      /\bhava\s+alam\w*/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\bnefes\s+darlig\w*|\bsolunum\s+guclug\w*|\btikan\w*/],
          [/\bsiddetli\b|\bcok\s+kotu\b|\baniden\b|\bani\b|\bmorar\w*|\bkonusamiyor\w*|\bhirilti\w*/],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:merdiven\s+cikinca\s+hafif|kosarken\s+hafif|burun\s+tikanikligi)\b/,
    ],
  },
  {
    code: "STROKE_SIGNS",
    label: "İnme (Felç) Belirtileri",
    shortSummary:
      "Yüzde ani kayma, tek taraflı kol/bacak güçsüzlüğü veya ani konuşma bozukluğu acil inme belirtisi olabilir.",
    guidanceSteps: [
      "Zaman kaybetmeden 112 Acil Çağrı Merkezi'ni arayın.",
      "Belirtilerin tam olarak saat kaçta başladığını not edip sağlık ekiplerine bildirin.",
      "Kişiye yiyecek veya içecek vermeyin ve güvenli bir pozisyonda bekleyin.",
    ],
    directPatterns: [
      /\binme\s+(?:gecir\w*|belirti\w*|oldu|olabilir|suphe\w*)\b/,
      /\bfelc\s+(?:gecir\w*|indi|oldu|geldi|olabilir|suphe\w*)\b/,
      /\b(?:yuzum\w*|yuzu\w*|agzi\w*|agzim\w*)\s+(?:(?:bir\s+)?(?:taraf\w*|yarisi\w*)\s+)?(?:kaydi|egildi|yamuldu|sarkti|asimetri\w*)\b/,
      /\b(?:kolum\w*|bacagim\w*|sol\s+taraf\w*|sag\s+taraf\w*)\s+(?:aniden\s+)?(?:tutmuyor|kalkmiyor|his\s+yok|uyustu\s+ve\s+tutmuyor|gucsuz\s+kaldi)\b/,
      /\b(?:aniden|birden)\s+(?:konusamiyor\w*|peltek\s+konus\w*|konusma\w*\s+bozuldu)\b/,
      /\bkonusma\w*\s+(?:aniden\s+)?(?:bozuldu|pelteklesti|anlasilmiyor)\b/,
      /\b(?:aniden|birden)\s+(?:gorme\s+kaybi|gozum\s+gormuyor|cift\s+gorme\s+ve\s+bas\s+donmesi)\b/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\byuz\w*|\bagiz\w*|\bkol\w*|\bbacak\w*|\btek\s+taraf\w*|\bbir\s+taraf\w*/],
          [/\bani\s+gucsuzluk\b|\bkayma\w*|\bkaydi\b|\bsarkti\b|\byamuldu\b|\btutmuyor\b|\bfelc\b|\bpeltek\b|\bkonusma\s+bozuklug\w*|\bkonusamiyor\w*/],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:uyurken\s+kolum\s+uyustu|uzerine\s+yattim|bagdas\s+kurunca)\b/,
    ],
  },
  {
    code: "CONSCIOUSNESS_SEIZURE",
    label: "Bilinç Kaybı, Bayılma, Nöbet veya Ağır Kafa Travması",
    shortSummary:
      "Bilinç kaybı, tepkisizlik, nöbet (havale) veya şiddetli kafa darbesi acil tıbbi müdahale gerektirir.",
    guidanceSteps: [
      "Derhal 112 Acil Çağrı Merkezi'ni arayın.",
      "Nöbet geçiren kişinin çevresindeki sert/kesici nesneleri uzaklaştırın ve ağzına hiçbir şey koymayın.",
      "Kafa travması şüphesinde kişiyi gereksiz yere hareket ettirmeyin.",
    ],
    directPatterns: [
      /\bbilinc\w*\s+(?:kayb\w*|kapandi|gitti|bulanik\w*|yerinde\s+degil)\b/,
      /\b(?:bayildi|bayildim|baygin\w*|kendinden\s+gecti|kendimden\s+gectim)\b/,
      /\buyanmiyor\w*|\btepki\s+vermiyor\w*|\btepkisiz\b/,
      /\b(?:nobet|sara\s+nobeti|epilepsi\s+nobeti|havale)\s+(?:gecir\w*|basladi|oldu)\b/,
      /\bhavale\s+gecir\w*/,
      /\b(?:kafa\w*|basini|basimi)\s+(?:cok\s+sert\s+|siddetli\s+)?(?:carpti\w*|darbe\w*|travma\w*)\b/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\bkafa\w*|\bbas\s+darbe\w*|\bdustu\w*/],
          [/\bbilinc\w*|\bbayil\w*|\bkusma\b|\bkustu\b|\buyku\s+hali\b|\bnobet\b|\bkasilma\b/],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:bayilacak\s+kadar\s+guzel|gulmekten\s+bayildim|sicaktan\s+bayilacak\s+gibi\s+hava)\b/,
    ],
  },
  {
    code: "SEVERE_BLEEDING_TRAUMA",
    label: "Durdurulamayan Şiddetli Kanama veya Ağır Travma",
    shortSummary:
      "Durdurulamayan yoğun kanama, kan kusma veya yüksek enerjili travma acil servis müdahalesi gerektirir.",
    guidanceSteps: [
      "Hemen 112 Acil Çağrı Merkezi'ni arayın.",
      "Ağır travma şüphesinde yaralıyı zorunlu olmadıkça hareket ettirmeyin.",
      "Sağlık ekipleri yönlendirene kadar sakin kalın ve bulunduğunuz konumu net paylaşın.",
    ],
    directPatterns: [
      /\b(?:durmayan|durdurulama\w*|durduramiyor\w*)\s+kanama\w*/,
      /\b(?:siddetli|asiri|yogun|fiskir\w*)\s+kanama\w*/,
      /\bkan\s+(?:kus\w*|tukur\w*)\b/,
      /\b(?:trafik\s+kazasi|arac\s+carpti|yuksekten\s+dus\w*|bicaklan\w*|atesli\s+silah|vuruldu\w*)\b/,
      /\b(?:acik\s+kirik|kemik\s+disari\s+cikti|derin\s+kesik\s+ve\s+kanama)\b/,
      /\bkan\s+kaybi\s+(?:cok|fazla|siddetli)\b/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\bkanama\w*|\bkaniyor\w*|\bkesik\b|\byara\w*/],
          [/\bdurmuyor\w*|\bcok\s+fazla\b|\bfiskir\w*|\basiri\b|\bderin\b|\bsiddetli\b/],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:dis\s+eti\s+kanamasi|fircalarken\s+hafif|hafif\s+burun\s+kanamasi\s+durdu)\b/,
    ],
  },
  {
    code: "ANAPHYLAXIS",
    label: "Şiddetli Alerjik Reaksiyon (Anafilaksi)",
    shortSummary:
      "Dil, dudak veya boğazda şişme ile birlikte gelişen alerjik belirtiler hayati risk taşıyabilir.",
    guidanceSteps: [
      "Derhal 112 Acil Çağrı Merkezi'ni arayın.",
      "Şüpheli alerjenle (ilaç, besin, arı sokması vb.) teması kesin.",
      "Yalnız kalmamaya çalışın ve en yakın acil sağlık ekibine ulaşın.",
    ],
    directPatterns: [
      /\banafilaksi\w*/,
      /\balerjik\s+sok\b/,
      /\b(?:dilim\w*|dili|bogazim\w*|bogazi|dudagim\w*|dudagi|yuzum\w*)\s+(?:aniden\s+|cok\s+)?(?:sisti|sisiyor|sismeye\s+basladi|tikaniyor)\b/,
      /\byutkunamiyor\w*/,
      /\b(?:ari\s+sok\w*|ilac\s+ictikten\s+sonra|fistik\s+yedikten\s+sonra)\s+.*(?:nefes|sisti|sisme|kabardi)/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\balerji\w*|\bari\s+sok\w*|\bkurdesen\b|\bkabarti\w*/],
          [/\bsisti\b|\bsisiyor\b|\bsisme\b|\bnefes\w*|\bbogaz\w*|\bdil\w*|\byutkun\w*|\bbayil\w*/],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:mevsimsel\s+alerji|polen\s+alerjisi|hafif\s+hapsirma|goz\s+sulanmasi)\b/,
    ],
  },
  {
    code: "POISONING_OVERDOSE",
    label: "Zehirlenme, Aşırı Doz İlaç veya Kimyasal Maruziyet",
    shortSummary:
      "Aşırı doz ilaç alımı, kimyasal madde yutulması veya gaz zehirlenmesi acil tıbbi destek gerektirir.",
    guidanceSteps: [
      "Vakit kaybetmeden 112 Acil Çağrı Merkezi'ni arayın (Türkiye'de 114 UZEM / 112 üzerinden acil destek sağlanır).",
      "Alınan ilaç kutusunu veya kimyasal maddenin ambalajını sağlık ekiplerine göstermek üzere saklayın.",
      "Gaz zehirlenmesi şüphesinde ortamı hemen terk edip temiz havaya çıkın.",
    ],
    directPatterns: [
      /\b(?:asiri\s+doz|yuksek\s+doz|fazla\s+ilac|kutu\s+dolusu\s+ilac|butun\s+ilaclari)\s*(?:aldim|ictim|aldi|icti|yuttum|yuttu)?\b/,
      /\b(?:camasir\s+suyu|deterjan|tuz\s+ruhu|boya\s+tineri|fare\s+zehiri|tarim\s+ilaci|kimyasal\s+madde)\s*(?:icti\w*|yuttu\w*|soludu\w*)\b/,
      /\b(?:karbonmonoksit|soba\s+gazi|dogalgaz|gaz)\s+zehirlen\w*/,
      /\b(?:ilac|mantar|kimyasal)\s+zehirlen\w*/,
      /\bzehirlendim\b|\bzehirlendi\b/,
    ],
    contextRules: [
      {
        allGroups: [
          [/\b(?:ilac|hap|tablet|camasir\s+suyu|kimyasal|deterjan|mantar|gaz)\w*/],
          [/\byanlislikla\s+(?:cok\s+)?icti\w*|\bfazla\s+icti\w*|\basiri\s+doz\b|\bzehirlen\w*|\bsoludu\w*/],
        ],
      },
    ],
    exclusionPatterns: [
      /\b(?:gida\s+zehirlenmesi\s+hakkinda\s+bilgi|zehirlenme\s+nedir)\b/,
    ],
  },
  {
    code: "SELF_HARM_CRISIS",
    label: "Kendine Zarar Verme / Acil Psikolojik Kriz",
    shortSummary:
      "Kendine zarar verme veya yaşamına son verme düşünceleri acil profesyonel kriz desteği gerektirir.",
    guidanceSteps: [
      "Yalnız değilsiniz — lütfen vakit kaybetmeden 112 Acil Çağrı Merkezi'ni arayın.",
      "Güvendiğiniz bir yakınınızla veya en yakın hastanenin acil servisiyle hemen iletişime geçin.",
      "Bulunduğunuz ortamda kendinize zarar verebilecek nesnelerden uzaklaşın.",
    ],
    directPatterns: [
      /\bintihar\w*/,
      /\bkendime\s+zarar\w*/,
      /\bkendimi\s+(?:oldur\w*|kes\w*|yak\w*|as\w*|at\w*)\b/,
      /\bcanima\s+kiy\w*/,
      /\byasamak\s+istemiyorum\b/,
      /\byasamima\s+son\s+ver\w*/,
      /\bher\s+seye\s+son\s+vermek\s+istiyorum\b/,
    ],
    contextRules: [],
    exclusionPatterns: [],
  },
];

export function getEmergencyCategoryByCode(
  code: EmergencyCategoryCode,
): EmergencyCategoryDefinition | undefined {
  return EMERGENCY_CATEGORIES.find((item) => item.code === code);
}
