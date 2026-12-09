import { useState } from 'react';
import styles from './App.module.css';

import Header from './ui/components/Header/Header';
import Dashboard from './ui/components/Dashboard/Dashboard';
import LedgerPanel from './ui/components/BottomRow/LedgerPanel';
import ActivityLog from './ui/components/BottomRow/ActivityLog';
import SetupDialog from './ui/components/SetupDialog/SetupDialog';

import { useRsaSimulator } from './hooks/useRsaSimulator';

export default function App() {
  const [setupOpen, setSetupOpen] = useState(false);

  const {
    simState,
    isAutoPlaying,
    metrics,
    applyConfig,
    step,
    start,
    abort,
  } = useRsaSimulator();

  const handleConfigSave = (newConfig: Parameters<typeof applyConfig>[0]) => {
    applyConfig(newConfig);
    setSetupOpen(false);
  };

  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <SetupDialog
          open={setupOpen}
          currentConfig={simState.config}
          onClose={() => setSetupOpen(false)}
          onSave={handleConfigSave}
        />
        <Dashboard
          simState={simState}
          isAutoPlaying={isAutoPlaying}
          metrics={metrics}
          onConfigure={() => setSetupOpen(true)}
          onStep={step}
          onAbort={abort}
          onStart={start}
        />
        <div className={styles.bottom}>
          <LedgerPanel simState={simState} />
          <ActivityLog logs={simState.logs} />
        </div>
      </main>
    </div>
  );
}