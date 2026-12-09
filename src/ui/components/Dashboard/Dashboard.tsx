import styles from './Dashboard.module.css';

import TransmissionPanel from '../TopRow/TransmissionPanel';
import MetricsPanel from '../TopRow/MetricsPanel';
import InfographicPanel from '../TopRow/InfographicPanel';
import StatusPanel from '../TopRow/StatusPanel';
import ControlPanel from '../TopRow/ControlPanel';

import type { RsaSimulationState } from '../../../core/types';
import type { useRsaSimulator } from '../../../hooks/useRsaSimulator';

/**
 * A Dashboard komponens propjai.
 */
export type DashboardProps = {
  /** A szimulátor aktuális állapota */
  simState: RsaSimulationState;
  /** Automatikus lejátszás aktív-e */
  isAutoPlaying: boolean;
  /** Számított metrikák és előrehaladási értékek */
  metrics: ReturnType<typeof useRsaSimulator>['metrics'];
  /** Konfigurációs modál megnyitása */
  onConfigure: () => void;
  /** Egyetlen szimulációs lépés végrehajtása */
  onStep: () => void;
  /** Szimuláció megszakítása / alaphelyzetbe állítása */
  onAbort: () => void;
  /** Automatikus lejátszás indítása */
  onStart: () => void;
};

export default function Dashboard({
  simState,
  isAutoPlaying,
  metrics,
  onConfigure,
  onStep,
  onAbort,
  onStart,
}: DashboardProps) {
  return (
    <div className={styles.frame}>
      <div className={styles.column}>
        <TransmissionPanel
          simState={simState}
          isAutoPlaying={isAutoPlaying}
          onConfigure={onConfigure}
          onStart={onStart}
          onRestart={onAbort}
        />
        <MetricsPanel simState={simState} metrics={metrics} />
      </div>

      <InfographicPanel simState={simState} metrics={metrics} />

      <div className={styles.column}>
        <StatusPanel simState={simState} />
        <ControlPanel
          status={simState.status}
          isAutoPlaying={isAutoPlaying}
          onStep={onStep}
          onAbort={onAbort}
        />
      </div>
    </div>
  );
}