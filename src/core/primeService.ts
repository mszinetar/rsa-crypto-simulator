import { findNextPrime, generateRandomPrime } from './rsaMath';

/**
 * Valódi kriptográfiai entrópia-értékeket kér le a Cloudflare / League of Entropy
 * nyilvános drand HTTP API-ról (`fetch` API), majd a visszakapott hexadecimális
 * véletlenszámból két különböző prímszámot képez az RSA kulcsgeneráláshoz.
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

    const response = await fetch('https://drand.cloudflare.com/public/latest', {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP hiba: ${response.status}`);
    }

    const data: unknown = await response.json();
    if (
      typeof data === 'object' &&
      data !== null &&
      'randomness' in data &&
      typeof (data as { randomness: unknown }).randomness === 'string'
    ) {
      const hex = (data as { randomness: string }).randomness;
      const span = max - min + 1;

      const raw1 = parseInt(hex.slice(0, 8), 16);
      const raw2 = parseInt(hex.slice(8, 16), 16);

      const p = findNextPrime(min + (raw1 % span));
      const q = findNextPrime(min + (raw2 % span), p);

      return { p, q, source: 'API' };
    }

    throw new Error('Invalid format.');
  } catch {
    const p = generateRandomPrime(min, max);
    const q = generateRandomPrime(min, max, p);
    return { p, q, source: 'LOCAL' };
  }
}