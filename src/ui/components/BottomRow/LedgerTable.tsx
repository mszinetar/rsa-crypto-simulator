import styles from './BottomRow.module.css';
import type { RsaSimulationState } from '../../../core/types';
import { getLedgerColumns } from '../../config/simulatorConfig';

/**
 * A LedgerTable komponens propjai.
 */
export type LedgerTableProps = {
  /** Szimulátor állapota */
  simState: RsaSimulationState;
};

/**
 * Táblázat:
 * - ENCRYPT_DECRYPT módban a szövegblokkok m -> c -> m' átalakulását mutatja.
 * - CRACK módban a kipróbált osztójelölteket és maradékokat listázza.
 */
export default function LedgerTable({ simState }: LedgerTableProps) {
  const { config, blocks, crackAttempts } = simState;
  const columns = getLedgerColumns(config.mode);

  const visibleAttempts = crackAttempts.slice(-50).reverse();

  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {config.mode === 'ENCRYPT_DECRYPT' ? (
            blocks.length === 0 ? (
              <tr>
                <td className={styles.empty} colSpan={columns.length}>
                  No message blocks configured
                </td>
              </tr>
            ) : (
              blocks.map((block) => (
                <tr key={block.id}>
                  <td className={styles.seq}>#{block.id}</td>
                  <td>
                    <span className={styles.ket}>{block.char}</span>
                  </td>
                  <td className={styles.ref}>{block.m}</td>
                  <td className={styles.ref}>{block.c !== null ? block.c : '-'}</td>
                  <td className={styles.ref}>
                    {block.decryptedM !== null
                      ? `${block.decryptedM} ('${block.decryptedChar}')`
                      : '-'}
                  </td>
                  <td>
                    {block.status === 'PENDING' && (
                      <span className={styles.badgeOff}>Pending</span>
                    )}
                    {block.status === 'ENCRYPTED' && (
                      <span className={styles.badgeWarn}>Encrypted</span>
                    )}
                    {block.status === 'DECRYPTED' && (
                      <span className={styles.badgeOk}>Match ✓</span>
                    )}
                    {block.status === 'MISMATCH' && (
                      <span className={styles.badgeDanger}>Error ✗</span>
                    )}
                  </td>
                </tr>
              ))
            )
          ) : visibleAttempts.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length}>
                No factorization attempts yet
              </td>
            </tr>
          ) : (
            visibleAttempts.map((attempt) => (
              <tr key={attempt.id}>
                <td className={styles.seq}>#{attempt.id}</td>
                <td className={styles.ref}>{attempt.candidate}</td>
                <td className={styles.ref}>{attempt.remainder}</td>
                <td>
                  {attempt.isFactor ? (
                    <span className={styles.badgeOk}>Factor Found!</span>
                  ) : (
                    <span className={styles.badgeDanger}>Not a factor</span>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}