import { Panel } from '../Panel/Panel';
import {
  Cpu,
  KeyRound,
  Lock,
  Unlock,
  ShieldAlert,
  CircleCheck,
  OctagonX,
  Play,
  Settings,
  RotateCcw,
} from 'lucide-react';
import { Button } from '../Button/Button';
import type { RsaSimulationState } from '../../../core/types';

export type TransmissionPanelProps = {
  /** Szimulátor állapota */
  simState: RsaSimulationState;
  /** Automatikus lejátszás állapota */
  isAutoPlaying: boolean;
  /** Konfigurációs ablak megnyitása */
  onConfigure: () => void;
  /** Automatikus lejátszás indítása */
  onStart: () => void;
  /** Szimuláció alaphelyzetbe állítása */
  onRestart: () => void;
};

/**
 * Az RSA kriptográfiai motor pillanatnyi állapotát, az aktív blokk- vagy törési
 * műveletet, valamint a fő vezérlőgombokat megjelenítő panel.
 */
export default function TransmissionPanel({
  simState,
  isAutoPlaying,
  onConfigure,
  onStart,
  onRestart,
}: TransmissionPanelProps) {
  const { status, config, keys, blocks, currentBlockIndex, crackAttempts, crackedFactors } =
    simState;

  const isCompleted = status === 'COMPLETED';
  const isFailed = status === 'FAILED';
  const activeBlock = blocks[currentBlockIndex];

  return (
    <Panel
      title="Simulation"
      icon={<Cpu size={18} />}
      shadow={true}
      action={
        <Button onClick={onConfigure} disabled={isAutoPlaying}>
          <Settings size={14} /> Configure
        </Button>
      }
    >
      {isCompleted ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CircleCheck size={32} strokeWidth={1.75} style={{ color: 'var(--ok)' }} />
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                  {config.mode === 'ENCRYPT_DECRYPT'
                    ? 'Message Verified & Decrypted'
                    : 'Private Key Reconstructed!'}
                </h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--muted, #666)' }}>
                  {config.mode === 'ENCRYPT_DECRYPT'
                    ? `${blocks.length} blocks processed with n = ${keys?.n}`
                    : `Factors found: p = ${crackedFactors?.p}, q = ${crackedFactors?.q}`}
                </p>
              </div>
            </div>

            <Button variant="primary" onClick={onRestart}>
              <RotateCcw size={14} /> Reset
            </Button>
          </div>

          <div
            style={{
              background: 'var(--ok-light)',
              border: '1px solid var(--ok)',
              borderRadius: '8px',
              padding: '0.5rem 0.75rem',
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: '0.8rem',
              wordBreak: 'break-all',
            }}
          >
            {config.mode === 'ENCRYPT_DECRYPT' ? (
              <>
                <div style={{ fontWeight: 700, color: 'var(--ok)', marginBottom: '0.2rem' }}>
                  RECOVERED PLAINTEXT
                </div>
                <div>{blocks.map((b) => b.decryptedChar ?? '?').join('')}</div>
              </>
            ) : (
              <>
                <div style={{ fontWeight: 700, color: 'var(--ok)', marginBottom: '0.2rem' }}>
                  CRACKED PRIVATE KEY (d, n)
                </div>
                <div>
                  d = {keys?.d} · n = {keys?.n} (after {crackAttempts.length} tests)
                </div>
              </>
            )}
          </div>
        </div>
      ) : isFailed ? (
        <div
          style={{
            marginTop: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            width: '100%',
          }}
        >
          <div>
            <OctagonX size={42} strokeWidth={1.5} style={{ color: 'var(--danger)' }} />
            <h3 style={{ margin: '0.5rem 0 0.25rem', fontSize: '1.15rem', fontWeight: 700 }}>
              Execution Halted
            </h3>
            <p style={{ margin: 0, color: 'var(--muted, #666)', fontSize: '0.85rem' }}>
              Check Activity Log for mathematical validation details
            </p>
          </div>

          <Button variant="primary" onClick={onRestart}>
            <RotateCcw size={14} /> Reset
          </Button>
        </div>
      ) : (
        <div
          style={{
            marginTop: '1.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            width: '100%',
            gap: '1rem',
          }}
        >
          <div>
            {config.mode === 'CRACK' ? (
              <ShieldAlert size={42} strokeWidth={1.5} style={{ color: 'var(--darkorange)' }} />
            ) : keys ? (
              activeBlock?.status === 'ENCRYPTED' ? (
                <Unlock size={42} strokeWidth={1.5} style={{ color: 'var(--ok)' }} />
              ) : (
                <Lock size={42} strokeWidth={1.5} style={{ color: 'var(--ink)' }} />
              )
            ) : (
              <KeyRound size={42} strokeWidth={1.5} style={{ color: 'var(--muted, #666)' }} />
            )}

            <h3
              style={{
                margin: '0.6rem 0 0.2rem',
                fontSize: '1.15rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <span
                style={{
                  background: 'var(--ok-light)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '99px',
                  width: '18px',
                  height: '18px',
                }}
              >
                <span
                  style={{
                    background: isAutoPlaying ? 'var(--darkorange)' : 'var(--ok)',
                    borderRadius: '99px',
                    width: '9px',
                    height: '9px',
                  }}
                />
              </span>
              {status === 'READY'
                ? 'Ready'
                : config.mode === 'CRACK'
                ? `Factoring n = ${keys?.n}`
                : activeBlock
                ? `Block #${activeBlock.id} ('${activeBlock.char}')`
                : 'Processing'}
            </h3>

            <p style={{ margin: 0, color: 'var(--muted, #666)', fontSize: '0.85rem' }}>
              {status === 'READY'
                ? `Mode: ${config.mode === 'ENCRYPT_DECRYPT' ? 'Encrypt & Decrypt' : 'Brute-Force Attack'} — Click Start or Step`
                : config.mode === 'CRACK'
                ? `Tested ${crackAttempts.length} candidate divisors so far...`
                : activeBlock?.status === 'ENCRYPTED'
                ? `Cipher c = ${activeBlock.c} computed, awaiting decryption`
                : `Awaiting modular exponentiation m^${config.e} mod ${keys?.n}`}
            </p>
          </div>

          <Button variant="primary" onClick={onStart} disabled={isAutoPlaying}>
            <Play size={14} /> {isAutoPlaying ? '' : 'Start'}
          </Button>
        </div>
      )}
    </Panel>
  );
}