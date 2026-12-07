import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { executeSimulationStep, initializeSimulation } from '../core/rsaEngine';
import { type RsaConfig, type RsaSimulationState } from '../core/types';
import { useLocalStorage } from './useLocalStorage';
import { useAudioFeedback } from './useAudioFeedback';

/**
 * Alapértelmezett RSA konfiguráció első indításhoz.
 */
export const DEFAULT_RSA_CONFIG: RsaConfig = {
  mode: 'ENCRYPT_DECRYPT',
  p: 61,
  q: 53,
  e: 17,
  message: 'HELLO',
  crackBatchSize: 5,
  randomise: false,
};

/**
 * Központi egyedi hook az RSA szimulátor vezérléséhez.
 * Összefogja az állapotgépet, a LocalStorage perzisztenciát, a requestAnimationFrame
 * alapú időzítést és a számított metrikákat.
 *
 * @returns A szimulátor állapota, vezérlőfüggvényei és számított statisztikái
 */
export function useRsaSimulator() {
  const [savedConfig, setSavedConfig] = useLocalStorage<RsaConfig>(
    'rsa_simulator_config_v1',
    DEFAULT_RSA_CONFIG
  );

  const [simState, setSimState] = useState<RsaSimulationState>(() =>
    initializeSimulation(savedConfig)
  );
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  const rafIdRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number>(0);
  const { playStepSound, playSuccessSound, playErrorSound } = useAudioFeedback();

  /**
   * Új konfiguráció mentése és a szimulátor alaphelyzetbe állítása.
   */
  const applyConfig = useCallback(
    (newConfig: RsaConfig) => {
      setIsAutoPlaying(false);
      setSavedConfig(newConfig);
      setSimState(initializeSimulation(newConfig));
    },
    [setSavedConfig]
  );

  /**
   * Egyetlen szimulációs lépés végrehajtása.
   */
  const step = useCallback(() => {
    setSimState((prev) => {
      const next = executeSimulationStep(prev);
      if (next.status === 'COMPLETED' && prev.status !== 'COMPLETED') {
        playSuccessSound();
      } else if (next.status === 'FAILED' && prev.status !== 'FAILED') {
        playErrorSound();
      } else if (next.stepCount > prev.stepCount) {
        playStepSound();
      }
      return next;
    });
  }, [playErrorSound, playStepSound, playSuccessSound]);

  /**
   * Automatikus lejátszás indítása.
   */
  const start = useCallback(() => {
    if (simState.status === 'COMPLETED' || simState.status === 'FAILED') {
      setSimState(initializeSimulation(savedConfig));
    }
    setIsAutoPlaying(true);
  }, [savedConfig, simState.status]);

  /**
   * Szimuláció megszakítása és alaphelyzetbe állítása.
   */
  const abort = useCallback(() => {
    setIsAutoPlaying(false);
    setSimState(initializeSimulation(savedConfig));
  }, [savedConfig]);

  // Automatikus lejátszási ciklus requestAnimationFrame segítségével
  useEffect(() => {
    if (!isAutoPlaying) {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    if (simState.status === 'COMPLETED' || simState.status === 'FAILED') {
      setIsAutoPlaying(false);
      return;
    }

    const stepIntervalMs = simState.config.mode === 'CRACK' ? 120 : 350;

    const loop = (timestamp: number) => {
      if (timestamp - lastTickTimeRef.current >= stepIntervalMs) {
        lastTickTimeRef.current = timestamp;
        step();
      }
      rafIdRef.current = requestAnimationFrame(loop);
    };

    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isAutoPlaying, simState.config.mode, simState.status, step]);

  /**
   * Számított teljesítmény- és előrehaladási metrikák a kártyákhoz és a kördiagramhoz.
   */
  const metrics = useMemo(() => {
    const { keys, blocks, crackAttempts, config, status } = simState;

    if (config.mode === 'ENCRYPT_DECRYPT') {
      const totalSteps = blocks.length * 2;
      const doneSteps = blocks.reduce((acc, b) => {
        if (b.status === 'DECRYPTED') return acc + 2;
        if (b.status === 'ENCRYPTED') return acc + 1;
        return acc;
      }, 0);

      const progressPercent = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

      return {
        n: keys?.n ?? config.p * config.q,
        phi: keys?.phi ?? (config.p - 1) * (config.q - 1),
        e: config.e,
        d: keys?.d ?? '-',
        bitLength: keys?.bitLength ?? Math.ceil(Math.log2(config.p * config.q)),
        progressPercent,
        processedCount: blocks.filter((b) => b.status === 'DECRYPTED').length,
        totalCount: blocks.length,
        statusLabel: status,
      };
    } else {
      const targetN = config.p * config.q;
      const maxDivisor = Math.floor(Math.sqrt(targetN));
      const totalCandidates = Math.max(1, Math.floor((maxDivisor - 1) / 2));
      const progressPercent =
        status === 'COMPLETED'
          ? 100
          : Math.min(99, Math.round((crackAttempts.length / totalCandidates) * 100));

      return {
        n: targetN,
        phi: keys && keys.d !== -1 ? keys.phi : 'Ismeretlen',
        e: config.e,
        d: keys && keys.d !== -1 ? keys.d : 'Rejtett',
        bitLength: Math.ceil(Math.log2(targetN)),
        progressPercent,
        processedCount: crackAttempts.length,
        totalCount: totalCandidates,
        statusLabel: status,
      };
    }
  }, [simState]);

  return {
    simState,
    isAutoPlaying,
    metrics,
    applyConfig,
    step,
    start,
    abort,
  };
}