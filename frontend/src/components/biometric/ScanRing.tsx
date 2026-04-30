import { motion } from 'framer-motion';

type ScanStatus = 'idle' | 'scanning' | 'success' | 'fail';

interface ScanRingProps {
  status?: ScanStatus;
  size?: number;
  className?: string;
}

const STATUS_COLOR: Record<ScanStatus, string> = {
  idle: '#7A8097',
  scanning: '#22C5D4',
  success: '#22C5D4',
  fail: '#E05050',
};

const STATUS_LABEL: Record<ScanStatus, string> = {
  idle: 'STANDBY',
  scanning: 'SCANNING',
  success: 'VERIFIED',
  fail: 'DENIED',
};

export function ScanRing({ status = 'idle', size = 260, className = '' }: ScanRingProps) {
  const r = (size / 2) * 0.78;
  const r2 = (size / 2) * 0.62;
  const r3 = (size / 2) * 0.46;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * r;
  const color = STATUS_COLOR[status];

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
        {/* Outer static ring */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="#2A2F45"
          strokeWidth="1"
        />
        {/* Tick marks */}
        {Array.from({ length: 24 }).map((_, i) => {
          const angle = (i / 24) * 2 * Math.PI - Math.PI / 2;
          const inner = r - 6;
          const outer = r + 2;
          return (
            <line
              key={i}
              x1={cx + inner * Math.cos(angle)}
              y1={cy + inner * Math.sin(angle)}
              x2={cx + outer * Math.cos(angle)}
              y2={cy + outer * Math.sin(angle)}
              stroke={i % 6 === 0 ? '#2A2F45' : '#1E2130'}
              strokeWidth={i % 6 === 0 ? 1.5 : 1}
            />
          );
        })}
        {/* Inner ring 2 */}
        <circle cx={cx} cy={cy} r={r2} fill="none" stroke="#1E2130" strokeWidth="1" />
        {/* Inner ring 3 */}
        <circle cx={cx} cy={cy} r={r3} fill="none" stroke="#1E2130" strokeWidth="1" strokeDasharray="4 6" />

        {/* Status glow circle */}
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeOpacity={status === 'idle' ? 0.2 : 0.6}
        />

        {/* Rotating arc */}
        {(status === 'scanning' || status === 'idle') && (
          <motion.circle
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${circumference * 0.25} ${circumference * 0.75}`}
            animate={{ rotate: 360 }}
            transition={{ duration: status === 'scanning' ? 1.2 : 3, repeat: Infinity, ease: 'linear' }}
            style={{ originX: `${cx}px`, originY: `${cy}px`, transformOrigin: `${cx}px ${cy}px` }}
          />
        )}

        {/* Corner brackets */}
        {['tl', 'tr', 'bl', 'br'].map((corner) => {
          const bSize = 16;
          const pad = r * 0.72;
          const x = corner.includes('l') ? cx - pad : cx + pad;
          const y = corner.includes('t') ? cy - pad : cy + pad;
          const dx = corner.includes('l') ? bSize : -bSize;
          const dy = corner.includes('t') ? bSize : -bSize;
          return (
            <g key={corner}>
              <line x1={x} y1={y} x2={x + dx} y2={y} stroke={color} strokeWidth="2" strokeLinecap="round" />
              <line x1={x} y1={y} x2={x} y2={y + dy} stroke={color} strokeWidth="2" strokeLinecap="round" />
            </g>
          );
        })}

        {/* Center face placeholder */}
        <circle cx={cx} cy={cy} r={r3 * 0.75} fill="#0D0F14" />
        {/* Face silhouette */}
        <ellipse cx={cx} cy={cy - 4} rx={r3 * 0.38} ry={r3 * 0.46} fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.6" />
        <ellipse cx={cx} cy={cy + r3 * 0.55} rx={r3 * 0.52} ry={r3 * 0.22} fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.4" />

        {/* Success checkmark */}
        {status === 'success' && (
          <motion.path
            d={`M${cx - 18} ${cy} L${cx - 4} ${cy + 14} L${cx + 20} ${cy - 14}`}
            fill="none"
            stroke="#22C5D4"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5 }}
          />
        )}
        {/* Fail X */}
        {status === 'fail' && (
          <>
            <motion.line x1={cx - 16} y1={cy - 16} x2={cx + 16} y2={cy + 16} stroke="#E05050" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4 }} />
            <motion.line x1={cx + 16} y1={cy - 16} x2={cx - 16} y2={cy + 16} stroke="#E05050" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.1 }} />
          </>
        )}
      </svg>

      {/* Status label */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center">
        <span
          className="text-xs font-mono tracking-[0.25em] uppercase px-3 py-1 rounded-sm"
          style={{ color, borderColor: `${color}40`, border: '1px solid' }}
        >
          {STATUS_LABEL[status]}
        </span>
      </div>

      {/* Scanning pulse */}
      {status === 'scanning' && (
        <motion.div
          className="absolute inset-0 rounded-full border-2"
          style={{ borderColor: '#22C5D4' }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </div>
  );
}
