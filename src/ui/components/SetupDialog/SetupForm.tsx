import { useState, type FormEvent } from 'react';
import { Bolt, RefreshCw } from 'lucide-react';
import { Button } from '../Button/Button';
import type { RsaConfig, SimulationMode } from '../../../core/types';
import { gcd, isPrime, suggestPublicExponent } from '../../../core/rsaMath';
import { fetchRandomPrimes } from '../../../core/primeService';
import styles from './SetupDialog.module.css';

/**
 * Input properties for the SetupForm component.
 */
export type SetupFormProps = {
  /** Initial configuration used to populate the form fields */
  initialConfig: RsaConfig;
  /** Callback triggered when a valid configuration is saved */
  onSave: (config: RsaConfig) => void;
  /** Callback triggered when closing the modal without saving */
  onClose: () => void;
};

/**
 * Configuration form for setting RSA primes (p, q), public exponent (e),
 * operation mode, and input message with real-time validation.
 */
export default function SetupForm({ initialConfig, onSave, onClose }: SetupFormProps) {
  const [mode, setMode] = useState<SimulationMode>(initialConfig.mode);
  const [pStr, setPStr] = useState(String(initialConfig.p));
  const [qStr, setQStr] = useState(String(initialConfig.q));
  const [eStr, setEStr] = useState(String(initialConfig.e));
  const [message, setMessage] = useState(initialConfig.message);
  const [batchStr, setBatchStr] = useState(String(initialConfig.crackBatchSize));
  const [isFetching, setIsFetching] = useState(false);
  const [primeSourceNote, setPrimeSourceNote] = useState<string | null>(null);

  const p = Number(pStr);
  const q = Number(qStr);
  const e = Number(eStr);
  const batchSize = Number(batchStr);

  const pValid = Number.isInteger(p) && isPrime(p) && p >= 11 && p <= 9973;
  const qValid = Number.isInteger(q) && isPrime(q) && q >= 11 && q <= 9973 && q !== p;
  const n = pValid && qValid ? p * q : 0;
  const nLargeEnough = n > 127;
  const phi = pValid && qValid ? (p - 1) * (q - 1) : 0;
  const eValid =
    phi > 0 && Number.isInteger(e) && e > 1 && e < phi && gcd(e, phi) === 1;
  const batchValid = Number.isInteger(batchSize) && batchSize >= 1 && batchSize <= 100;
  const messageValid = mode === 'CRACK' || (message.trim().length > 0 && message.length <= 32);

  const canSave = pValid && qValid && nLargeEnough && eValid && batchValid && messageValid;

  const handleFetchPrimes = async () => {
    setIsFetching(true);
    setPrimeSourceNote(null);
    const maxBound = mode === 'CRACK' ? 400 : 250;
    const result = await fetchRandomPrimes(29, maxBound);
    const nextPhi = (result.p - 1) * (result.q - 1);
    const nextE = suggestPublicExponent(nextPhi);

    setPStr(String(result.p));
    setQStr(String(result.q));
    setEStr(String(nextE));
    setPrimeSourceNote(
      result.source === 'API'
        ? 'Primes fetched successfully from external random API'
        : 'API unavailable, primes generated locally'
    );
    setIsFetching(false);
  };

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!canSave) return;
    onSave({
      mode,
      p,
      q,
      e,
      message: message.trim() || 'HELLO',
      crackBatchSize: batchSize,
      randomise: false,
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h2 id="setup-title" className={styles.heading}>
        <Bolt size={20} aria-hidden /> RSA Simulation Setup
      </h2>

      <h3 className={styles.sectionTitle}>I. Operation Mode</h3>
      <div className={styles.modeFrame}>
        <label className={styles.modeCard}>
          <span className={styles.modeText}>
            <span className={styles.modeTitle}>
              {mode === 'ENCRYPT_DECRYPT'
                ? 'Encrypt & Decrypt Message'
                : 'Key Cracking (Factorization Attack)'}
            </span>
            <span className={styles.hint}>
              {mode === 'ENCRYPT_DECRYPT'
                ? 'Generate keys and step through block-by-block encryption & decryption'
                : 'Attempt to factor modulus n = p × q and recover private exponent d'}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className={styles.switch}
            checked={mode === 'CRACK'}
            onChange={(ev) => setMode(ev.target.checked ? 'CRACK' : 'ENCRYPT_DECRYPT')}
          />
        </label>
      </div>

      <h3 className={styles.sectionTitle}>II. Key Parameters &amp; Input</h3>
      <div className={styles.configPanel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <span className={styles.hint}>
            {pValid && qValid
              ? `Modulus n = ${n} (${Math.ceil(Math.log2(n))} bits) · φ(n) = ${phi}${!nLargeEnough ? ' — Too small (n > 127 required)' : ''}`
              : 'Enter 2 distinct primes (between 11 and 9973)'}
          </span>
          <Button type="button" onClick={handleFetchPrimes} disabled={isFetching}>
            <RefreshCw size={14} /> {isFetching ? 'Fetching...' : 'Random Primes'}
          </Button>
        </div>

        {primeSourceNote && (
          <div className={styles.hint} style={{ color: 'var(--ok)', fontWeight: 600 }}>
            {primeSourceNote}
          </div>
        )}

        <div className={styles.fields}>
          <Field
            label="Prime p"
            hint={pValid ? 'Valid prime number' : 'Must be a prime number (e.g. 61)'}
            value={pStr}
            onChange={setPStr}
            min={11}
            max={9973}
            step={1}
            invalid={!pValid}
          />
          <Field
            label="Prime q"
            hint={qValid ? 'Valid prime distinct from p' : 'Must be a prime distinct from p (e.g. 53)'}
            value={qStr}
            onChange={setQStr}
            min={11}
            max={9973}
            step={1}
            invalid={!qValid}
          />
          <Field
            label="Public Exponent (e)"
            hint={eValid ? `Coprime to φ(n) = ${phi}` : `1 < e < ${phi || 'φ(n)'} and gcd(e, φ) = 1`}
            value={eStr}
            onChange={setEStr}
            min={3}
            max={65537}
            step={2}
            invalid={!eValid}
          />
          {mode === 'CRACK' ? (
            <Field
              label="Batch Size (Divisors / Step)"
              hint="Number of candidate divisors tested per step"
              value={batchStr}
              onChange={setBatchStr}
              min={1}
              max={100}
              step={1}
              invalid={!batchValid}
            />
          ) : (
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Plaintext Message</span>
              <span className={styles.inputWrap}>
                <input
                  className={styles.input}
                  type="text"
                  maxLength={32}
                  value={message}
                  aria-invalid={!messageValid}
                  onChange={(ev) => setMessage(ev.target.value)}
                  placeholder="e.g. HELLO"
                />
              </span>
              <span className={styles.hint}>
                Max. 32 ASCII characters ({message.length} blocks)
              </span>
            </label>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <Button type="submit" disabled={!canSave}>
          Save
        </Button>
        <Button variant="dangerBg" onClick={onClose}>
          Close
        </Button>
      </div>
    </form>
  );
}

type FieldProps = {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  min: number;
  max: number;
  step: number;
  invalid?: boolean;
};

function Field({ label, hint, value, onChange, min, max, step, invalid }: FieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={styles.inputWrap}>
        <input
          className={styles.input}
          type="number"
          inputMode="numeric"
          value={value}
          min={min}
          max={max}
          step={step}
          aria-invalid={invalid}
          onChange={(ev) => onChange(ev.target.value)}
        />
      </span>
      <span className={styles.hint}>{hint}</span>
    </label>
  );
}