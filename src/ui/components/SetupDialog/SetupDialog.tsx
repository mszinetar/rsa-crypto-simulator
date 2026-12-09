import { useEffect, useRef } from 'react';
import type { RsaConfig } from '../../../core/types';
import SetupForm from './SetupForm';
import styles from './SetupDialog.module.css';

/**
 * A SetupDialog komponens propjai.
 */
export type SetupDialogProps = {
  /** Nyitva van-e a modális ablak */
  open: boolean;
  /** Jelenleg aktív konfiguráció */
  currentConfig: RsaConfig;
  /** Mentés eseménykezelő */
  onSave: (config: RsaConfig) => void;
  /** Bezárás eseménykezelő */
  onClose: () => void;
};

/**
 * Natív HTML dialog elemre épülő modális ablak az RSA paraméterek konfigurálásához.
 */
export default function SetupDialog({ open, currentConfig, onSave, onClose }: SetupDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="setup-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && <SetupForm initialConfig={currentConfig} onSave={onSave} onClose={onClose} />}
    </dialog>
  );
}