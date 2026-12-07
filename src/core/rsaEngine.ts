import {
  calculateRsaKeys,
  modInverse,
  modPow,
  textToBlocks,
} from './rsaMath';
import {
  type CrackAttempt,
  type LogEntry,
  type RsaConfig,
  type RsaSimulationState,
} from './types';

/**
 * Formázott időbélyeg generálása az eseménynapló bejegyzésekhez.
 *
 * @returns Időbélyeg HH:MM:SS formátumban
 */
export function createTimestamp(): string {
  const now = new Date();
  return now.toTimeString().split(' ')[0];
}

/**
 * Új naplóbejegyzés objektum létrehozása.
 *
 * @param phase Folyamat kategória
 * @param message Üzenet szövege
 * @param severity Súlyossági szint
 * @returns Formázott LogEntry objektum
 */
export function createLogEntry(
  phase: LogEntry['phase'],
  message: string,
  severity: LogEntry['severity'] = 'info'
): LogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: createTimestamp(),
    phase,
    message,
    severity,
  };
}

/**
 * Inicializálja a szimulátor kezdőállapotát a megadott konfiguráció alapján.
 *
 * @param config A felhasználó által beállított RsaConfig
 * @returns Frissen inicializált RsaSimulationState
 */
export function initializeSimulation(config: RsaConfig): RsaSimulationState {
  const blocks = config.mode === 'ENCRYPT_DECRYPT' ? textToBlocks(config.message) : [];

  return {
    status: 'READY',
    config,
    keys: null,
    stepCount: 0,
    blocks,
    currentBlockIndex: 0,
    crackAttempts: [],
    nextCandidate: 3,
    crackedFactors: null,
    logs: [
      createLogEntry(
        'SYSTEM',
        `Szimulátor konfigurálva (${config.mode === 'ENCRYPT_DECRYPT' ? 'Titkosítás / Visszafejtés' : 'Kulcstörés támadás'}).`,
        'success'
      ),
    ],
  };
}

/**
 * Végrehajt egyetlen diszkrét szimulációs lépést a jelenlegi állapot és üzemmód alapján.
 *
 * @param prev A szimulátor aktuális állapota
 * @returns A következő lépés utáni új állapot
 */
export function executeSimulationStep(prev: RsaSimulationState): RsaSimulationState {
  if (prev.status === 'COMPLETED' || prev.status === 'FAILED' || prev.status === 'UNINITIALISED') {
    return prev;
  }

  const nextStepCount = prev.stepCount + 1;
  const logs = [...prev.logs];

  // 1. FÁZIS: Kulcsgenerálás (mindkét módban szükséges az alapértékek felállításához)
  if (prev.keys === null) {
    try {
      const generatedKeys = calculateRsaKeys(prev.config.p, prev.config.q, prev.config.e);

      if (prev.config.mode === 'ENCRYPT_DECRYPT') {
        logs.push(
          createLogEntry(
            'KEYGEN',
            `Kulcspár előállítva: n = ${generatedKeys.n}, φ(n) = ${generatedKeys.phi}, publikus e = ${generatedKeys.e}, titkos d = ${generatedKeys.d}.`,
            'success'
          )
        );
        return {
          ...prev,
          status: prev.blocks.length === 0 ? 'COMPLETED' : 'RUNNING',
          keys: generatedKeys,
          stepCount: nextStepCount,
          logs,
        };
      } else {
        // CRACK módban a támadó csak a nyilvános kulcsot (n, e) ismeri, a d-t elrejtjük előle
        const publicOnlyKeys = { ...generatedKeys, d: -1 };
        logs.push(
          createLogEntry(
            'CRACK',
            `Célpont nyilvános kulcs rögzítve: (e=${publicOnlyKeys.e}, n=${publicOnlyKeys.n}). Faktorizáció indítása...`,
            'warning'
          )
        );
        return {
          ...prev,
          status: 'RUNNING',
          keys: publicOnlyKeys,
          stepCount: nextStepCount,
          logs,
        };
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Ismeretlen kulcsgenerálási hiba.';
      logs.push(createLogEntry('SYSTEM', `Hiba: ${errorMsg}`, 'error'));
      return {
        ...prev,
        status: 'FAILED',
        stepCount: nextStepCount,
        logs,
      };
    }
  }

  // 2/A. FÁZIS: Titkosítás és visszafejtés blokkonként
  if (prev.config.mode === 'ENCRYPT_DECRYPT') {
    const idx = prev.currentBlockIndex;
    if (idx >= prev.blocks.length) {
      logs.push(createLogEntry('CRYPTO', 'Minden üzenetblokk feldolgozása befejeződött.', 'success'));
      return { ...prev, status: 'COMPLETED', stepCount: nextStepCount, logs };
    }

    const updatedBlocks = [...prev.blocks];
    const block = { ...updatedBlocks[idx] };
    const { n, e, d } = prev.keys;

    if (block.status === 'PENDING') {
      // Titkosítási lépés: c = m^e mod n
      if (block.m >= n) {
        block.status = 'MISMATCH';
        updatedBlocks[idx] = block;
        logs.push(
          createLogEntry(
            'CRYPTO',
            `Blokk #${block.id} ('${block.char}' = ${block.m}) >= n (${n}), nem titkosítható!`,
            'error'
          )
        );
        return {
          ...prev,
          status: 'FAILED',
          blocks: updatedBlocks,
          stepCount: nextStepCount,
          logs,
        };
      }

      const cipherValue = modPow(block.m, e, n);
      block.c = cipherValue;
      block.status = 'ENCRYPTED';
      updatedBlocks[idx] = block;

      logs.push(
        createLogEntry(
          'CRYPTO',
          `[Titkosítás] Blokk #${block.id} ('${block.char}'): ${block.m}^${e} mod ${n} = ${cipherValue}`,
          'info'
        )
      );

      return {
        ...prev,
        status: 'RUNNING',
        blocks: updatedBlocks,
        stepCount: nextStepCount,
        logs,
      };
    }

    if (block.status === 'ENCRYPTED' && block.c !== null) {
      // Visszafejtési lépés: m' = c^d mod n
      const decryptedValue = modPow(block.c, d, n);
      const decryptedChar = String.fromCharCode(decryptedValue);
      const isMatch = decryptedValue === block.m;

      block.decryptedM = decryptedValue;
      block.decryptedChar = decryptedChar;
      block.status = isMatch ? 'DECRYPTED' : 'MISMATCH';
      updatedBlocks[idx] = block;

      logs.push(
        createLogEntry(
          'CRYPTO',
          `[Visszafejtés] Blokk #${block.id}: ${block.c}^${d} mod ${n} = ${decryptedValue} ('${decryptedChar}') — ${isMatch ? 'EGYEZIK' : 'ELTÉRÉS'}`,
          isMatch ? 'success' : 'error'
        )
      );

      const nextIndex = idx + 1;
      const isAllDone = nextIndex >= prev.blocks.length;

      if (isAllDone) {
        logs.push(
          createLogEntry('SYSTEM', 'Szimuláció sikeresen lezárult: teljes üzenet visszaállítva.', 'success')
        );
      }

      return {
        ...prev,
        status: isAllDone ? 'COMPLETED' : 'RUNNING',
        blocks: updatedBlocks,
        currentBlockIndex: nextIndex,
        stepCount: nextStepCount,
        logs,
      };
    }
  }

  // 2/B. FÁZIS: Kulcstörés (Próbaosztásos faktorizáció)
  if (prev.config.mode === 'CRACK') {
    const n = prev.keys.n;
    const limit = Math.floor(Math.sqrt(n));
    let candidate = prev.nextCandidate;
    const newAttempts: CrackAttempt[] = [...prev.crackAttempts];

    for (let i = 0; i < prev.config.crackBatchSize; i++) {
      if (candidate > limit) {
        logs.push(
          createLogEntry('CRACK', `Keresési tér (√${n} ≈ ${limit}) kimerítve, nem található osztó.`, 'error')
        );
        return {
          ...prev,
          status: 'FAILED',
          crackAttempts: newAttempts,
          stepCount: nextStepCount,
          logs,
        };
      }

      const remainder = n % candidate;
      const isFactor = remainder === 0;

      newAttempts.push({
        id: newAttempts.length + 1,
        candidate,
        remainder,
        isFactor,
      });

      if (isFactor) {
        const foundP = candidate;
        const foundQ = n / candidate;
        const recoveredPhi = (foundP - 1) * (foundQ - 1);
        const recoveredD = modInverse(prev.keys.e, recoveredPhi) ?? -1;

        logs.push(
          createLogEntry(
            'CRACK',
            `TALÁLAT! Osztó megtalálva: p = ${foundP}, q = ${foundQ} (${newAttempts.length}. próbálkozás).`,
            'success'
          )
        );
        logs.push(
          createLogEntry(
            'KEYGEN',
            `Titkos kulcs rekonstruálva: φ(n) = ${recoveredPhi} -> d = ${recoveredD}!`,
            'success'
          )
        );

        return {
          ...prev,
          status: 'COMPLETED',
          keys: { ...prev.keys, phi: recoveredPhi, d: recoveredD },
          crackAttempts: newAttempts,
          crackedFactors: { p: foundP, q: foundQ },
          stepCount: nextStepCount,
          logs,
        };
      }

      // Csak páratlan számokat vizsgálunk 3-tól felfelé
      candidate += candidate === 2 ? 1 : 2;
    }

    logs.push(
      createLogEntry(
        'CRACK',
        `Vizsgálva ${prev.nextCandidate}..${candidate - 2} között (${newAttempts.length} jelölt tesztelve). Nincs találat.`,
        'info'
      )
    );

    return {
      ...prev,
      status: 'RUNNING',
      crackAttempts: newAttempts,
      nextCandidate: candidate,
      stepCount: nextStepCount,
      logs,
    };
  }

  return prev;
}