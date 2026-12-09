import { ClipboardPen } from 'lucide-react';
import { Panel } from '../Panel/Panel';
import LedgerTable from './LedgerTable';
import type { RsaSimulationState } from '../../../core/types';

/**
 * A LedgerPanel komponens propjai.
 */
export type LedgerPanelProps = {
  /** Szimulátor állapota */
  simState: RsaSimulationState;
};

/**
 * A tételes adat-táblázatot keretező alsó panel.
 */
export default function LedgerPanel({ simState }: LedgerPanelProps) {
  const title =
    simState.config.mode === 'ENCRYPT_DECRYPT'
      ? 'Ciphertext & Block Ledger'
      : 'Factorization Search Ledger';

  return (
    <Panel title={title} icon={<ClipboardPen size={18} />}>
      <LedgerTable simState={simState} />
    </Panel>
  );
}