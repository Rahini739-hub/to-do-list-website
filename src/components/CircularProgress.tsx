import { animate, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useId, useState } from 'react';

interface CircularProgressProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  caption?: string;
}

/**
 * 7. Liquid Progress Indicator:
 * Circular Chrome Silver metallic chronometer ring housing dual flowing
 * Acid Lime liquid waves, outer radial progress arc, and high-contrast center lens.
 */
export function CircularProgress({
  percentage,
  size = 152,
  strokeWidth = 10,
  caption = 'Complete',
}: CircularProgressProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const innerRadius = Math.max(24, radius - strokeWidth * 0.78);
  const liquidTopY =
    size / 2 + innerRadius - (clamped / 100) * (innerRadius * 2);

  const [displayValue, setDisplayValue] = useState(clamped);

  useEffect(() => {
    const controls = animate(displayValue, clamped, {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clamped]);

  // Build 12 subtle radial chrome calibration ticks around the outer perimeter
  const ticks = Array.from({ length: 12 }, (_, idx) => {
    const angle = (idx * 30 * Math.PI) / 180;
    const rOuter = radius + strokeWidth * 0.42;
    const rInner = radius + strokeWidth * 0.14;
    return {
      x1: size / 2 + Math.cos(angle) * rInner,
      y1: size / 2 + Math.sin(angle) * rInner,
      x2: size / 2 + Math.cos(angle) * rOuter,
      y2: size / 2 + Math.sin(angle) * rOuter,
    };
  });

  const clipId = `liquid-chamber-${uid}`;
  const metalGradId = `chrome-bezel-${uid}`;
  const limeGradId = `lime-liquid-${uid}`;

  return (
    <div
      className="progress-ring-shell"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Completion progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <svg
        className="progress-ring-svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx={size / 2} cy={size / 2} r={innerRadius} />
          </clipPath>

          <linearGradient id={metalGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DDE2EB" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#2457FF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#DDE2EB" stopOpacity="0.32" />
          </linearGradient>

          <linearGradient id={limeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#C6FF3D" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#2457FF" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* Metallic Chrome Outer Calibration Ticks */}
        <g aria-hidden="true">
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="rgba(221, 226, 235, 0.28)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Recessed Liquid Containment Chamber */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={innerRadius}
          fill="rgba(8, 9, 13, 0.85)"
          stroke={`url(#${metalGradId})`}
          strokeWidth="1.5"
        />

        {/* Animated Flowing Acid Lime Liquid Waves inside Chamber */}
        <g clipPath={`url(#${clipId})`} aria-hidden="true">
          <motion.g
            initial={false}
            animate={{ y: liquidTopY }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Secondary Cobalt-tinted Wave */}
            <motion.path
              d={`M -${size} 4 Q -${size * 0.75} -5 -${size * 0.5} 4 T 0 4 T ${size * 0.5} 4 T ${size} 4 T ${size * 1.5} 4 L ${size * 1.5} ${size} L -${size} ${size} Z`}
              fill="rgba(36, 87, 255, 0.42)"
              animate={prefersReducedMotion ? undefined : { x: [0, size * 0.5] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
            />
            {/* Primary Flowing Acid Lime Liquid Wave */}
            <motion.path
              d={`M -${size} 0 Q -${size * 0.75} 7 -${size * 0.5} 0 T 0 0 T ${size * 0.5} 0 T ${size} 0 T ${size * 1.5} 0 L ${size * 1.5} ${size} L -${size} ${size} Z`}
              fill={`url(#${limeGradId})`}
              animate={prefersReducedMotion ? undefined : { x: [-size * 0.5, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
            />
          </motion.g>
        </g>

        {/* Metallic Chrome Track Ring */}
        <circle
          className="progress-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
        />

        {/* Outer Acid Lime Progress Arc */}
        <motion.circle
          className="progress-ring-indicator"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>

      {/* Center Midnight Frosted Lens ensuring high-contrast tabular readout */}
      <div
        className="progress-ring-lens"
        style={{
          width: Math.round(innerRadius * 1.24),
          height: Math.round(innerRadius * 1.24),
        }}
      >
        <span className="ring-pct-number">{displayValue}%</span>
        <span className="ring-pct-label">{caption}</span>
      </div>
    </div>
  );
}
