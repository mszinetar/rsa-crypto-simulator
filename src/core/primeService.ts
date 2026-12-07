import { findNextPrime, generateRandomPrime } from './rsaMath';

/**
 * Valódi véletlenszámokat kér le egy nyilvános HTTP API-ról (`fetch` API),
 * majd a visszakapott értékekből érvényes prímszámokat képez az RSA kulcsgeneráláshoz.
 * Hálózati hiba esetén helyi prímgenerátorra esik vissza.
 *
 * @param min Alsó határérték
 * @param max Felső határérték
 * @returns Két különböző prímszámot tartalmazó objektum és a forrás megjelölése
 */
export async function fetchRandomPrimes(
  min = 53,
  max = 350
): Promise<{ p: number; q: number; source: 'API' | 'LOCAL' }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(
      `https://www.randomnumberapi.com/api/v1.0/random?min=${min}&max=${max}&count=2`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP hiba: ${response.status}`);
    }

    const data: unknown = await response.json();
    if (Array.isArray(data) && data.length >= 2 && typeof data[0] === 'number' && typeof data[1] === 'number') {
      const p = findNextPrime(data[0]);
      const q = findNextPrime(data[1], p);
      return { p, q, source: 'API' };
    }
    throw new Error('Érvénytelen válaszformátum az API-tól.');
  } catch {
    const p = generateRandomPrime(min, max);
    const q = generateRandomPrime(min, max, p);
    return { p, q, source: 'LOCAL' };
  }
}