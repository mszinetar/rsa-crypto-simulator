import { useEffect, useRef } from 'react';
import { Panel } from '../Panel/Panel';
import { Tile } from '../Tile/Tile';
import type { LogEntry } from '../../../core/types';
import { Activity } from 'lucide-react';

/**
 * Az ActivityLog komponens propjai.
 */
export type ActivityLogProps = {
  /** eseménynapló bejegyzések */
  logs: LogEntry[];
};

const SEVERITY_TO_TONE: Record<
  LogEntry['severity'],
  'grey' | 'green' | 'peach' | 'red'
> = {
  info: 'grey',
  success: 'green',
  warning: 'peach',
  error: 'red',
};

/**
 * Valós idejű matematikai és rendszer-eseménynapló panel automatikus görgetéssel.
 */
export default function ActivityLog({ logs }: ActivityLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const start = el.scrollTop;
    const target = el.scrollHeight - el.clientHeight;
    const distance = target - start;
    if (distance <= 0) return;

    const duration = 450;
    let startTime: number | null = null;
    let frameId: number;

    const step = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const ease = 1 - Math.pow(1 - progress, 3);
      el.scrollTop = start + distance * ease;

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [logs.length]);

  return (
    <Panel title="Activity Log" icon={<Activity size={18} />}>
      <div
        ref={containerRef}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          overflowY: 'auto',
          maxHeight: '200px',
          whiteSpace: 'pre-line',
        }}
      >
        {logs.map((entry) => (
          <Tile
            key={entry.id}
            label={`[${entry.timestamp}] ${entry.phase}`}
            value={entry.message}
            tone={SEVERITY_TO_TONE[entry.severity]}
          />
        ))}
      </div>
    </Panel>
  );
}