import React from 'react';
import { VectorGroupState, getValidClocks } from '../data/vectorGroups';

interface ClockDiagramProps {
  state: VectorGroupState;
  onSelectClock: (hour: number) => void;
}

export const ClockDiagram: React.FC<ClockDiagramProps> = ({ state, onSelectClock }) => {
  const cx = 150;
  const cy = 150;
  const r = 118;
  const hourAngle = state.clock * 30;
  const validClocks = getValidClocks(state.hv, state.lv);

  // Wedge path between 12 o'clock and selected hour
  const wedgeR = 86;
  const rad = ((hourAngle - 90) * Math.PI) / 180;
  const wx = cx + wedgeR * Math.cos(rad);
  const wy = cy + wedgeR * Math.sin(rad);
  const largeArc = hourAngle > 180 ? 1 : 0;

  return (
    <svg
      viewBox="0 0 300 300"
      className="w-full h-auto max-h-[300px] select-none"
      role="img"
      aria-label="تمثيل الساعة لمجموعة التوصيل الاتجاهية، يمكنك النقر على أي رقم من 1 إلى 12"
      direction="ltr"
    >
      {/* Outer machined ring */}
      <circle
        cx={cx}
        cy={cy}
        r={r + 12}
        className="fill-slate-100/70 dark:fill-[#0c121c] stroke-slate-300 dark:stroke-slate-700/80"
        strokeWidth="1.5"
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        className="fill-white dark:fill-[#070b11] stroke-slate-200 dark:stroke-slate-800"
        strokeWidth="1.2"
      />

      {/* 60 fine minute calibration ticks */}
      {Array.from({ length: 60 }).map((_, m) => {
        if (m % 5 === 0) return null;
        const mRad = ((m * 6 - 90) * Math.PI) / 180;
        const x1 = cx + (r - 5) * Math.cos(mRad);
        const y1 = cy + (r - 5) * Math.sin(mRad);
        const x2 = cx + (r - 1) * Math.cos(mRad);
        const y2 = cy + (r - 1) * Math.sin(mRad);
        return (
          <line
            key={m}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="stroke-slate-300/80 dark:stroke-slate-700/70"
            strokeWidth="0.9"
          />
        );
      })}

      {/* Angle Sector Wedge */}
      {state.clock !== 0 && (
        <path
          d={`M ${cx} ${cy} L ${cx} ${cy - wedgeR} A ${wedgeR} ${wedgeR} 0 ${largeArc} 1 ${wx} ${wy} Z`}
          className="fill-amber-500/12 stroke-amber-500/35"
          strokeWidth="1"
        />
      )}

      {/* Hour Ticks & ALL 12 Interactive Hour Numbers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const h = i + 1;
        const clockVal = h % 12; // 12 maps to 0
        const deg = h * 30;
        const hRad = ((deg - 90) * Math.PI) / 180;

        const x1 = cx + (r - 10) * Math.cos(hRad);
        const y1 = cy + (r - 10) * Math.sin(hRad);
        const x2 = cx + (r - 1) * Math.cos(hRad);
        const y2 = cy + (r - 1) * Math.sin(hRad);

        const tx = cx + (r - 25) * Math.cos(hRad);
        const ty = cy + (r - 25) * Math.sin(hRad);

        const isSelected = clockVal === state.clock;
        const isTwelve = h === 12;
        const isSameParity = validClocks.includes(clockVal);

        return (
          <g
            key={h}
            onClick={() => onSelectClock(clockVal)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectClock(clockVal);
              }
            }}
            tabIndex={0}
            className="cursor-pointer group focus:outline-none"
            role="button"
            aria-label={`اختيار رقم الساعة ${clockVal}${isSameParity ? '' : ' (يُعدّل نوع الثانوي تلقائياً)'}`}
          >
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className={
                isSelected
                  ? 'stroke-amber-500 dark:stroke-amber-400'
                  : isTwelve
                    ? 'stroke-sky-600 dark:stroke-sky-400'
                    : isSameParity
                      ? 'stroke-slate-400 dark:stroke-slate-500'
                      : 'stroke-slate-300 dark:stroke-slate-700'
              }
              strokeWidth={isSelected ? '2.8' : isSameParity ? '1.7' : '1.1'}
            />
            {/* Clickable hit target ring for EVERY hour */}
            <circle
              cx={tx}
              cy={ty}
              r="14"
              className={
                isSelected
                  ? 'fill-amber-500/20 stroke-amber-500/60'
                  : isSameParity
                    ? 'fill-transparent stroke-transparent group-hover:fill-amber-500/10 group-hover:stroke-amber-500/40 group-focus-visible:stroke-sky-500 transition-colors'
                    : 'fill-transparent stroke-transparent group-hover:fill-sky-500/10 group-hover:stroke-sky-500/40 group-focus-visible:stroke-sky-500 transition-colors'
              }
              strokeWidth="1"
              strokeDasharray={isSameParity || isSelected ? undefined : '2 2'}
            />
            <text
              x={tx}
              y={ty + 4.5}
              textAnchor="middle"
              className={
                isSelected
                  ? 'fill-amber-600 dark:fill-amber-400 font-mono'
                  : isTwelve
                    ? 'fill-sky-600 dark:fill-sky-400 font-mono'
                    : isSameParity
                      ? 'fill-slate-700 dark:fill-slate-200 font-mono'
                      : 'fill-slate-400 dark:fill-slate-500 font-mono group-hover:fill-sky-500 dark:group-hover:fill-sky-400 transition-colors'
              }
              fontWeight={isSelected || isTwelve || isSameParity ? '700' : '500'}
              fontSize={isSelected ? '15' : '12.5'}
            >
              {h}
            </text>
          </g>
        );
      })}

      {/* Degree label at center bottom */}
      <text
        x={cx}
        y={cy + 58}
        textAnchor="middle"
        className="fill-slate-500 dark:fill-slate-400 font-mono"
        fontSize="10"
        fontWeight="600"
      >
        {`${hourAngle}°`}
      </text>

      {/* Minute Hand (Fixed 12 o'clock = HV 1U reference) */}
      <g className="pointer-events-none">
        <line
          x1={cx}
          y1={cy + 14}
          x2={cx}
          y2={cy - 78}
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <polygon
          points={`${cx},${cy - 86} ${cx - 4.5},${cy - 73} ${cx + 4.5},${cy - 73}`}
          className="fill-sky-600 dark:fill-sky-400"
        />
      </g>

      {/* Hour Hand (Smoothly rotates to LV 2U clock hour) */}
      <g
        style={{
          transformOrigin: `${cx}px ${cy}px`,
          transform: `rotate(${hourAngle}deg)`,
        }}
        className="clock-hand-transition pointer-events-none"
      >
        <line
          x1={cx}
          y1={cy + 10}
          x2={cx}
          y2={cy - 54}
          className="stroke-amber-600 dark:stroke-amber-400"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <polygon
          points={`${cx},${cy - 63} ${cx - 5.5},${cy - 49} ${cx + 5.5},${cy - 49}`}
          className="fill-amber-600 dark:fill-amber-400"
        />
      </g>

      {/* Center Cap */}
      <circle
        cx={cx}
        cy={cy}
        r="6.5"
        className="fill-white dark:fill-[#0d131d] stroke-amber-600 dark:stroke-amber-400 pointer-events-none"
        strokeWidth="2.4"
      />
      <circle
        cx={cx}
        cy={cy}
        r="2.2"
        className="fill-sky-600 dark:fill-sky-400 pointer-events-none"
      />
    </svg>
  );
};
