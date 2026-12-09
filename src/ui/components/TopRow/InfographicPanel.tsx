import { Panel } from '../Panel/Panel';
import { Tile } from '../Tile/Tile';
import type { RsaSimulationState } from '../../../core/types';
import type { useRsaSimulator } from '../../../hooks/useRsaSimulator';
import { ChartColumnBig } from 'lucide-react';

/**
 * Az InfographicPanel komponens propjai.
 */
export type InfographicPanelProps = {
  /** Szimulátor állapota */
  simState: RsaSimulationState;
  /** Számított előrehaladási és fázisadatok */
  metrics: ReturnType<typeof useRsaSimulator>['metrics'];
};

type ColumnDatum = {
  shortLabel: string;
  label: string;
  value: number;
  color: string;
};

/**
 * SVG alapú oszlopdiagram az RSA blokkok vagy a faktorizációs keresési tér vizualizációjához.
 */
function VectorColumnChart({
  data,
  width = 235,
  height = 200,
}: {
  data: ColumnDatum[];
  width?: number;
  height?: number;
}) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);
  const scaleMax = maxVal * 1.18;

  const padTop = 18;
  const padBottom = 26;
  const padLeft = 10;
  const padRight = 10;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const baselineY = padTop + plotHeight;

  const slotWidth = plotWidth / data.length;
  const barWidth = Math.min(34, slotWidth * 0.62);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', overflow: 'visible' }}
    >
      {[0.25, 0.5, 0.75, 1].map((ratio) => {
        const y = baselineY - ((maxVal * ratio) / scaleMax) * plotHeight;
        return (
          <line
            key={ratio}
            x1={padLeft}
            y1={y}
            x2={width - padRight}
            y2={y}
            stroke="#E5E5E5"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        );
      })}

      <line
        x1={padLeft}
        y1={baselineY}
        x2={width - padRight}
        y2={baselineY}
        stroke="#000"
        strokeWidth="2"
      />

      {data.map((item, idx) => {
        const barHeight = Math.max(
          item.value > 0 ? 3 : 0,
          (item.value / scaleMax) * plotHeight
        );
        const x = padLeft + idx * slotWidth + (slotWidth - barWidth) / 2;
        const y = baselineY - barHeight;

        return (
          <g key={item.label}>
            <title>{`${item.label}: ${item.value}`}</title>
            {barHeight > 0 && (
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                fill={item.color}
                stroke="#000"
                strokeWidth="2"
              />
            )}

            <text
              x={x + barWidth / 2}
              y={y - 5}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fill="#111"
            >
              {item.value}
            </text>

            <text
              x={x + barWidth / 2}
              y={baselineY + 15}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#444"
            >
              {item.shortLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Vizuális előrehaladási és kriptográfiai eloszlási infografika panel.
 */
export default function InfographicPanel({ simState, metrics }: InfographicPanelProps) {
  const { config, blocks, crackAttempts, stepCount } = simState;
  const hasStarted = stepCount > 0;

  const colors = {
    c1: '#FBBF77',
    c2: '#F97316',
    c3: '#C2410C',
    c4: '#9A3412',
  };

  const isEncryptMode = config.mode === 'ENCRYPT_DECRYPT';

  const pendingCount = blocks.filter((b) => b.status === 'PENDING').length;
  const encryptedCount = blocks.filter((b) => b.status === 'ENCRYPTED').length;
  const decryptedCount = blocks.filter((b) => b.status === 'DECRYPTED').length;

  const maxDivisor = Math.floor(Math.sqrt(metrics.n));
  const remainingCandidates = Math.max(0, metrics.totalCount - crackAttempts.length);

  const columnData: ColumnDatum[] = isEncryptMode
    ? [
        { shortLabel: 'Total', label: 'Total Blocks', value: blocks.length, color: colors.c1 },
        { shortLabel: 'Pending', label: 'Pending Blocks', value: pendingCount, color: colors.c2 },
        { shortLabel: 'Cipher', label: 'Encrypted Only', value: encryptedCount, color: colors.c3 },
        { shortLabel: 'Verified', label: 'Decrypted', value: decryptedCount, color: colors.c4 },
      ]
    : [
        { shortLabel: '√n Bound', label: 'Max Trial Divisor', value: maxDivisor, color: colors.c1 },
        { shortLabel: 'Space', label: 'Odd Candidates', value: metrics.totalCount, color: colors.c2 },
        { shortLabel: 'Tested', label: 'Tested Divisors', value: crackAttempts.length, color: colors.c3 },
        { shortLabel: 'Left', label: 'Remaining Candidates', value: remainingCandidates, color: colors.c4 },
      ];

  return (
    <Panel
      title="Infographic"
      icon={<ChartColumnBig size={20} />}
      shadow={true}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          marginTop: '0.75rem',
          height: 'calc(100% - 2.5rem)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'var(--sky)',
            border: '2px solid var(--ink, #000)',
            borderRadius: 'var(--radius-tile, 12px)',
            padding: '0.45rem 0.75rem',
            fontSize: '0.8rem',
            marginBottom: '0.5rem',
          }}
        >
          <span
            style={{
              fontWeight: 700,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            }}
          >
            Completion Progress
          </span>

          <span
            style={{
              fontWeight: 700,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            }}
          >
            {metrics.progressPercent}% done
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'stretch',
            gap: '1rem',
            flex: 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              alignItems: 'center',
              flex: 1,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
              }}
            >
              {hasStarted ? (
                <VectorColumnChart data={columnData} width={235} height={200} />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '220px',
                    marginBottom: '1.25rem',
                    borderRadius: '14px',
                    border: '2px dashed #444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#666',
                    fontSize: '0.9rem',
                    textAlign: 'center',
                    padding: '1rem',
                  }}
                >
                  Nothing to show here yet.
                </div>
              )}
            </div>

            <div style={{ position: 'relative', width: '100%' }}>
              <Tile
                label="Security Strength"
                value={`${metrics.bitLength}-bit modulus (n = ${metrics.n})`}
                tone="sky"
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '0.5rem',
              width: '155px',
            }}
          >
            {columnData.map((item) => (
              <Tile
                key={item.label}
                label={item.label}
                value={hasStarted ? String(item.value) : '-'}
                tone="grey"
                swatch={item.color}
              />
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}