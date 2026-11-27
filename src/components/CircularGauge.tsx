interface CircularGaugeProps {
  percent: number;
  label: string;
}

export function CircularGauge({ percent, label }: CircularGaugeProps) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: 158,
      }}
    >
      <div style={{ position: 'relative', width: 136, height: 136 }}>
        <svg width="136" height="136" viewBox="0 0 136 136" aria-hidden="true">
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="rgba(24, 40, 74, 0.55)"
            stroke="rgba(184, 194, 214, 0.2)"
            strokeWidth="10"
          />
          <circle
            cx="68"
            cy="68"
            r={radius}
            fill="none"
            stroke="#D4AF4A"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 68 68)"
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            textAlign: 'center',
          }}
        >
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              lineHeight: 1,
              color: '#FFFFFF',
            }}
          >
            {clamped}%
          </span>
        </div>
      </div>
      <p
        style={{
          marginTop: 10,
          marginBottom: 0,
          fontSize: 13.5,
          fontWeight: 700,
          color: '#B8C2D6',
          textAlign: 'center',
          lineHeight: 1.35,
        }}
      >
        {label}
      </p>
    </div>
  );
}
