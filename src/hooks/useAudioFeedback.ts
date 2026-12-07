import { useCallback, useRef } from 'react';

/**
 * Web Audio API alapú hangjelzéseket biztosító egyedi hook.
 * Külső hangfájlok nélkül, oszcillátorral szintetizál visszajelzéseket.
 *
 * @returns Hangjelzés lejátszó függvények (playStepSound, playSuccessSound, playErrorSound)
 */
export function useAudioFeedback() {
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playTone = useCallback((frequency: number, durationSec: number, type: OscillatorType = 'sine') => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch {
      // Böngésző autoplay korlátozás esetén csendben marad
    }
  }, []);

  const playStepSound = useCallback(() => playTone(520, 0.06, 'triangle'), [playTone]);
  const playSuccessSound = useCallback(() => {
    playTone(587.33, 0.1, 'sine');
    setTimeout(() => playTone(880, 0.18, 'sine'), 100);
  }, [playTone]);
  const playErrorSound = useCallback(() => playTone(180, 0.25, 'sawtooth'), [playTone]);

  return { playStepSound, playSuccessSound, playErrorSound };
}