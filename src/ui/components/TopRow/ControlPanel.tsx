import { Panel } from '../Panel/Panel';
import { Joystick, CircleStop, StepForward } from 'lucide-react';
import { Button } from '../Button/Button';
import styles from './TopRow.module.css';
import type { SimulationStatus } from '../../../core/types';

/**
 * A ControlPanel komponens propjai.
 */
export type ControlPanelProps = {
  /** Szimuláció aktuális állapota */
  status: SimulationStatus;
  /** Automatikus lejátszás fut-e */
  isAutoPlaying: boolean;
  /** Manuális léptetés */
  onStep: () => void;
  /** Szimuláció leállítása / alaphelyzetbe állítása */
  onAbort: () => void;
};

/**
 * Lépésenkénti (Step) és leállító (Abort) vezérlőgombokat tartalmazó panel.
 */
export default function ControlPanel({
  status,
  isAutoPlaying,
  onStep,
  onAbort,
}: ControlPanelProps) {
  const canStep =
    !isAutoPlaying && (status === 'READY' || status === 'RUNNING' || status === 'PAUSED');
  const canAbort = status !== 'UNINITIALISED';

  return (
    <Panel title="Controls" icon={<Joystick size={18} />} shadow={true}>
      <div className={styles.controls}>
        <Button disabled={!canStep} icon={<StepForward size={16} />} onClick={onStep}>
          Step
        </Button>
        <Button
          disabled={!canAbort}
          variant="danger"
          icon={<CircleStop size={16} />}
          onClick={onAbort}
        >
          Abort
        </Button>
      </div>
    </Panel>
  );
}