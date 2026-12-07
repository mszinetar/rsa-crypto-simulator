/**
 * A szimulátor lehetséges működési módjai.
 * - ENCRYPT_DECRYPT: Üzenet blokkonkénti titkosítása és visszafejtése adott prímekkel.
 * - CRACK: Nyilvános kulcs faktorizálása és a titkos kitevő rekonstruálása.
 */
export type SimulationMode = 'ENCRYPT_DECRYPT' | 'CRACK';

/**
 * A szimulációs állapotgép aktuális fázisai.
 */
export type SimulationStatus =
  | 'UNINITIALISED'
  | 'READY'
  | 'RUNNING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'FAILED';

/**
 * Az RSA szimulátor bemeneti konfigurációs paraméterei.
 */
export type RsaConfig = {
  /** Aktív szimulációs üzemmód */
  mode: SimulationMode;
  /** Első prímszám (p) */
  p: number;
  /** Második prímszám (q) */
  q: number;
  /** Nyilvános kitevő (e) */
  e: number;
  /** Titkosítandó nyers üzenet (ENCRYPT_DECRYPT módban) */
  message: string;
  /** Egyszerre vizsgált jelölt osztók száma lépésenként (CRACK módban) */
  crackBatchSize: number;
  /** Automatikus randomizálás engedélyezése konfigurációkor */
  randomise: boolean;
};

/**
 * A kiszámított RSA kulcspár és kapcsolódó számelméleti paraméterek.
 */
export type RsaKeys = {
  /** Modulus: n = p * q */
  n: number;
  /** Euler-féle fí-függvény értéke: phi(n) = (p - 1) * (q - 1) */
  phi: number;
  /** Nyilvános kitevő (e) */
  e: number;
  /** Titkos kitevő: d ≡ e^(-1) (mod phi(n)) */
  d: number;
  /** A modulus bitmérete */
  bitLength: number;
};

/**
 * Egyetlen karakter/szövegblokk állapota a titkosítási és visszafejtési folyamat során.
 */
export type MessageBlock =  {
  /** Sorszám (0-tól indul) */
  id: number;
  /** Eredeti karakter */
  char: string;
  /** Karakter numerikus (ASCII/Unicode) értéke (m) */
  m: number;
  /** Titkosított érték: c = m^e mod n */
  c: number | null;
  /** Visszafejtett érték: m' = c^d mod n */
  decryptedM: number | null;
  /** Visszafejtett karakter */
  decryptedChar: string | null;
  /** A blokk aktuális feldolgozási állapota */
  status: 'PENDING' | 'ENCRYPTED' | 'DECRYPTED' | 'MISMATCH';
};

/**
 * Egy faktorizációs próbálkozás eredménye a kulcstörési módban.
 */
export type CrackAttempt = {
  /** Próbálkozás sorszáma */
  id: number;
  /** Tesztelt osztójelölt */
  candidate: number;
  /** Osztási maradék: n mod candidate */
  remainder: number;
  /** Igaz, ha a jelölt valódi nemtriviális osztója n-nek */
  isFactor: boolean;
};

/**
 * A terminál / eseménynapló egyetlen bejegyzése.
 */
export type LogEntry = {
  /** Egyedi azonosító */
  id: string;
  /** Időbélyeg (HH:MM:SS.ms) */
  timestamp: string;
  /** Folyamat kategória */
  phase: 'SYSTEM' | 'KEYGEN' | 'CRYPTO' | 'CRACK';
  /** Megjelenítendő üzenet */
  message: string;
  /** Üzenet súlyossága / színezése */
  severity: 'info' | 'success' | 'warning' | 'error';
};

/**
 * A szimulátor teljes pillanatnyi állapota a UI panelek számára.
 */
export type RsaSimulationState = {
  /** Aktuális futási státusz */
  status: SimulationStatus;
  /** Aktív konfiguráció */
  config: RsaConfig;
  /** Generált vagy rekonstruált kulcsok (null, amíg nincs kész) */
  keys: RsaKeys | null;
  /** Aktuális lépésszámláló */
  stepCount: number;
  /** Titkosítandó blokkok listája */
  blocks: MessageBlock[];
  /** Aktuálisan feldolgozás alatt álló blokk indexe */
  currentBlockIndex: number;
  /** Kulcstörési próbálkozások listája */
  crackAttempts: CrackAttempt[];
  /** Következő tesztelendő osztójelölt a törés során */
  nextCandidate: number;
  /** Feltört prímek (p, q), ha a támadás sikeres volt */
  crackedFactors: { p: number; q: number } | null;
  /** Eseménynapló bejegyzések */
  logs: LogEntry[];
};