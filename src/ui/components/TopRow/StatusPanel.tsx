import { Panel } from '../Panel/Panel';
import { BadgeInfo, CircleCheckIcon, CircleIcon } from 'lucide-react';
import styles from './TopRow.module.css';
import type { RsaSimulationState } from '../../../core/types';
import { getStatusSteps } from '../../config/simulatorConfig';

/**
 * A StatusPanel komponens propjai.
 */
export type StatusPanelProps = {
  /** Szimulátor állapota */
  simState: RsaSimulationState;
};

/**
 * A 4 fázisú végrehajtási folyamatjelző panel (Stepper).
 */
export default function StatusPanel({ simState }: StatusPanelProps) {
  const { config, keys, status, blocks, crackAttempts } = simState;
  const stepLabels = getStatusSteps(config.mode);

  const step1Done = true;
  const step2Done = keys !== null;
  const step3Done =
    config.mode === 'ENCRYPT_DECRYPT'
      ? blocks.some((b) => b.status === 'ENCRYPTED' || b.status === 'DECRYPTED')
      : crackAttempts.length > 0;
  const step4Done = status === 'COMPLETED';

  const flags = [step1Done, step2Done, step3Done, step4Done];
  const doneCount = flags.filter(Boolean).length;

  return (
    <Panel title="Status" icon={<BadgeInfo size={18} />}>
      <div className={styles.progressHeader}>
        <span className={styles.progressLabel}>Steps</span>
        <span className={styles.progressCount}>
          {doneCount} of {stepLabels.length}
        </span>
      </div>

      <ul className={styles.steps} style={{ gridTemplateRows: 'repeat(4, auto)' }}>
        {stepLabels.map((label, index) => {
          const done = flags[index];
          return (
            <li key={label} className={done ? styles.stepDone : styles.stepPending}>
              {done ? (
                <CircleCheckIcon color="#24B853" size={16} aria-hidden />
              ) : (
                <CircleIcon size={16} aria-hidden />
              )}
              {label}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}