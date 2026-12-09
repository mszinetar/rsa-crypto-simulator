import { Panel } from '../Panel/Panel';
import { Gauge } from 'lucide-react';
import { Tile } from '../Tile/Tile';
import styles from './TopRow.module.css';
import type { RsaSimulationState } from '../../../core/types';
import type { useRsaSimulator } from '../../../hooks/useRsaSimulator';

/**
 * A MetricsPanel komponens propjai.
 */
export type MetricsPanelProps = {
  /** Szimulátor állapota */
  simState: RsaSimulationState;
  /** Számított kulcs- és folyamatmetrikák */
  metrics: ReturnType<typeof useRsaSimulator>['metrics'];
};

/**
 * Az RSA kulcsparamétereket (n, φ(n), e, d, bitméret) és a végrehajtási
 * statisztikákat 8 kártyán összegző panel.
 */
export default function MetricsPanel({ simState, metrics }: MetricsPanelProps) {
  const { config, keys, stepCount, status } = simState;

  return (
    <Panel title="Metrics" icon={<Gauge size={18} />} shadow={true}>
      <div className={styles.metricsGrid}>
        <Tile label="Modulus (n)" value={String(metrics.n)} tone="peach-blackborder" />
        <Tile
          label="Totient φ(n)"
          value={keys ? String(metrics.phi) : '-'}
          tone="peach-blackborder"
        />
        <Tile label="Pub. Key (e)" value={String(config.e)} tone="peach-blackborder" />
        <Tile
          label="Priv. Key (d)"
          value={keys ? String(metrics.d) : '-'}
          tone={
            config.mode === 'CRACK' && status === 'COMPLETED'
              ? 'green'
              : 'peach-blackborder'
          }
        />
        <Tile label="Key Size" value={`${metrics.bitLength} bits`} tone="peach-blackborder" />
        <Tile
          label={config.mode === 'ENCRYPT_DECRYPT' ? 'Primes (p, q)' : 'Batch Size'}
          value={
            config.mode === 'ENCRYPT_DECRYPT'
              ? `${config.p}, ${config.q}`
              : `${config.crackBatchSize} / step`
          }
          tone="peach-blackborder"
        />
        <Tile
          label={config.mode === 'ENCRYPT_DECRYPT' ? 'Blocks Done' : 'Divisors Tried'}
          value={`${metrics.processedCount} / ${metrics.totalCount}`}
          tone="peach-blackborder"
        />
        <Tile
          label="Total Steps"
          value={String(stepCount)}
          tone={status === 'FAILED' ? 'red' : 'peach-blackborder'}
        />
      </div>
    </Panel>
  );
}