import { type MessageBlock, type RsaKeys } from './types';

/**
 * Eldönti egy pozitív egész számról, hogy prímszám-e.
 * Optimalizált 6k ± 1 próbaosztásos algoritmust alkalmaz.
 *
 * @param num A vizsgálandó egész szám
 * @returns Igaz, ha a szám prím, különben hamis
 */
export function isPrime(num: number): boolean {
  if (!Number.isInteger(num) || num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;

  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) {
      return false;
    }
  }
  return true;
}

/**
 * Megkeresi a megadott számhoz legközelebb eső prímszámot felfelé keresve.
 *
 * @param start Kiinduló egész szám
 * @param exclude Opcionálisan kizárandó prímszám (hogy p !== q teljesüljön)
 * @returns A talált prímszám
 */
export function findNextPrime(start: number, exclude?: number): number {
  let candidate = Math.max(3, Math.floor(start));
  if (candidate % 2 === 0) candidate += 1;

  while (!isPrime(candidate) || candidate === exclude) {
    candidate += 2;
  }
  return candidate;
}

/**
 * Véletlenszerű prímszámot generál a megadott intervallumban.
 *
 * @param min Alsó korlát (inkluzív)
 * @param max Felső korlát (inkluzív)
 * @param exclude Kizárandó érték (pl. a már kiválasztott másik prím)
 * @returns Véletlenszerűen választott prímszám
 */
export function generateRandomPrime(min: number, max: number, exclude?: number): number {
  const primes: number[] = [];
  for (let n = Math.max(3, min); n <= max; n++) {
    if (isPrime(n) && n !== exclude) {
      primes.push(n);
    }
  }
  if (primes.length === 0) {
    return findNextPrime(min, exclude);
  }
  const idx = Math.floor(Math.random() * primes.length);
  return primes[idx];
}

/**
 * Kiszámítja két egész szám legnagyobb közös osztóját (Euklideszi algoritmus).
 *
 * @param a Első egész szám
 * @param b Második egész szám
 * @returns A legnagyobb közös osztó értéke
 */
export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x;
}

/**
 * Kiterjesztett euklideszi algoritmus: megoldja az ax + by = gcd(a, b) egyenletet.
 *
 * @param a Első együttható
 * @param b Második együttható
 * @returns Objektum a legnagyobb közös osztóval és a Bézout-együtthatókkal (x, y)
 */
export function extendedGcd(a: number, b: number): { gcd: number; x: number; y: number } {
  if (b === 0) {
    return { gcd: a, x: 1, y: 0 };
  }
  const next = extendedGcd(b, a % b);
  return {
    gcd: next.gcd,
    x: next.y,
    y: next.x - Math.floor(a / b) * next.y,
  };
}

/**
 * Kiszámítja az e szám moduláris multiplikatív inverzét modulo phi szerint.
 * Olyan d számot keres, amelyre (e * d) mod phi === 1.
 *
 * @param e Nyilvános kitevő
 * @param phi Euler-féle fí-függvény értéke
 * @returns A kiszámított titkos kitevő (d), vagy null, ha nem létezik inverz
 */
export function modInverse(e: number, phi: number): number | null {
  const { gcd: commonDivisor, x } = extendedGcd(e, phi);
  if (commonDivisor !== 1) {
    return null;
  }
  return ((x % phi) + phi) % phi;
}

/**
 * Gyors moduláris hatványozás (bináris hatványozás / square-and-multiply).
 * Kiszámítja a (base^exp) mod mod értéket túlcsordulás nélkül.
 *
 * @param base Alap
 * @param exp Kitevő
 * @param mod Modulus
 * @returns A moduláris hatványozás eredménye
 */
export function modPow(base: number, exp: number, mod: number): number {
  if (mod === 1) return 0;
  let result = 1;
  let b = base % mod;
  let e = exp;

  while (e > 0) {
    if (e % 2 === 1) {
      result = (result * b) % mod;
    }
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
}

/**
 * Validálja a bemeneti prímszámokat és a kitevőt, majd előállítja az RSA kulcspárt.
 *
 * @param p Első prímszám
 * @param q Második prímszám
 * @param e Nyilvános kitevő
 * @returns A teljes RsaKeys struktúra
 * @throws Error, ha a paraméterek matematikailag érvénytelenek
 */
export function calculateRsaKeys(p: number, q: number, e: number): RsaKeys {
  if (!isPrime(p) || !isPrime(q)) {
    throw new Error(`Mindkét paraméternek prímszámnak kell lennie (p=${p}, q=${q}).`);
  }
  if (p === q) {
    throw new Error('A két prímszám (p és q) nem egyezhet meg.');
  }

  const n = p * q;
  if (n <= 127) {
    throw new Error(`A modulus (n=${n}) túl kicsi az ASCII karakterek kódolásához (min. 128 szükséges).`);
  }

  const phi = (p - 1) * (q - 1);
  if (e <= 1 || e >= phi || gcd(e, phi) !== 1) {
    throw new Error(`A nyilvános kitevő (e=${e}) nem relatív prím phi(n)=${phi} értékhez.`);
  }

  const d = modInverse(e, phi);
  if (d === null) {
    throw new Error('Nem sikerült moduláris inverzt számítani a titkos kitevőhöz.');
  }

  return {
    n,
    phi,
    e,
    d,
    bitLength: Math.ceil(Math.log2(n)),
  };
}

/**
 * Automatikusan keres egy érvényes, kis méretű nyilvános kitevőt adott phi(n) értékhez.
 *
 * @param phi Euler-féle fí-függvény értéke
 * @returns Érvényes nyilvános kitevő (pl. 3, 5, 17, 65537 vagy legkisebb relatív prím)
 */
export function suggestPublicExponent(phi: number): number {
  const commonExponents = [17, 3, 5, 257, 65537];
  for (const candidate of commonExponents) {
    if (candidate < phi && gcd(candidate, phi) === 1) {
      return candidate;
    }
  }
  for (let candidate = 3; candidate < phi; candidate += 2) {
    if (gcd(candidate, phi) === 1) {
      return candidate;
    }
  }
  return 3;
}

/**
 * A nyers szöveget karakterenkénti numerikus blokkokká alakítja a táblázatos feldolgozáshoz.
 *
 * @param text Bemeneti üzenet
 * @returns Kezdeti állapotú MessageBlock tömb
 */
export function textToBlocks(text: string): MessageBlock[] {
  return Array.from(text).map((char, index) => ({
    id: index + 1,
    char,
    m: char.charCodeAt(0),
    c: null,
    decryptedM: null,
    decryptedChar: null,
    status: 'PENDING',
  }));
}