import { type SimulationMode } from '../../core/types';

/**
 * Táblázat oszlopdefiníció a LedgerTable komponenshez.
 */
export interface LedgerColumnConfig {
  /** Adatmező kulcsa */
  key: string;
  /** Megjelenített oszlopfejléc */
  header: string;
}

/**
 * Üzemmód-specifikus táblázatoszlopok visszaadása a LedgerTable számára.
 *
 * @param mode Aktív szimulációs mód
 * @returns Oszlopdefiníciók tömbje
 */
export function getLedgerColumns(mode: SimulationMode): LedgerColumnConfig[] {
  if (mode === 'ENCRYPT_DECRYPT') {
    return [
      { key: 'id', header: 'Block #' },
      { key: 'char', header: 'Char' },
      { key: 'm', header: 'Plain (m)' },
      { key: 'c', header: 'Cipher (c = m^e mod n)' },
      { key: 'decryptedM', header: 'Decrypted (m\')' },
      { key: 'status', header: 'Status' },
    ];
  }

  return [
    { key: 'id', header: 'Attempt #' },
    { key: 'candidate', header: 'Candidate Divisor' },
    { key: 'remainder', header: 'n mod Candidate' },
    { key: 'isFactor', header: 'Result' },
  ];
}

/**
 * A 4 lépéses folyamatjelző (StatusPanel) fázisainak leírásai.
 *
 * @param mode Aktív szimulációs mód
 * @returns Lépések címkéinek listája
 */
export function getStatusSteps(mode: SimulationMode): string[] {
  if (mode === 'ENCRYPT_DECRYPT') {
    return [
      'Primes & Exponent',
      'Key Generation (n, φ, d)',
      'Block Encryption',
      'Decryption & Verify',
    ];
  }

  return [
    'Target Public Key',
    'Search Space Init',
    'Trial Division Attack',
    'Private Key Recovered',
  ];
}