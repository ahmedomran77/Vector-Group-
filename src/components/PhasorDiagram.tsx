import React from 'react';
import { VectorGroupState } from '../data/vectorGroups';

interface PhasorDiagramProps {
  state: VectorGroupState;
  showGuides: boolean;
  /** Live synchronous AC rotation angle in degrees (counter-clockwise). 0 when paused. */
  rotationDeg: number;
}

function polarToCartesian(cx: number, cy: number, radius: number, degClockwiseFromTop: number) {
  const rad = ((degClockwiseFromTop - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function arrowHeadPoints(x1: number, y1: number, x2: number, y2: number, headLen = 9) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const ax1 = x2 - headLen * Math.cos(angle - Math.PI / 6.2);
  const ay1 = y2 - headLen * Math.sin(angle - Math.PI / 6.2);
  const ax2 = x2 - headLen * Math.cos(angle + Math.PI / 6.2);
  const ay2 = y2 - headLen * Math.sin(angle + Math.PI / 6.2);
  return `${x2},${y2} ${ax1},${ay1} ${ax2},${ay2}`;
}

function renderZigzagLeg(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
  colorClass: string,
  headLen = 8.5
) {
  // Two equal half-vectors meeting at a 120° interior bend (30° elbow offset)
  const halfR = radius * 0.577;
  const knee = polarToCartesian(cx, cy, halfR, angleDeg + 30);
  const tip = polarToCartesian(cx, cy, radius, angleDeg);
  return (
    <g key={angleDeg} className={colorClass}>
      <polyline
        points={`${cx},${cy} ${knee.x},${knee.y} ${tip.x},${tip.y}`}
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={knee.x} cy={knee.y} r="2.2" className="stroke-none" />
      <polygon points={arrowHeadPoints(knee.x, knee.y, tip.x, tip.y, headLen)} />
    </g>
  );
}

export const PhasorDiagram: React.FC<PhasorDiagramProps> = ({
  state,
  showGuides,
  rotationDeg,
}) => {
  const cx = 180;
  const cy = 180;
  const rHv = 114;
  const rLv = 76;
  const shiftDeg = state.clock * 30;
  const baseAngle = -rotationDeg;

  const hvU = polarToCartesian(cx, cy, rHv, baseAngle + 0);
  const hvV = polarToCartesian(cx, cy, rHv, baseAngle + 120);
  const hvW = polarToCartesian(cx, cy, rHv, baseAngle + 240);

  const lblHvU = polarToCartesian(cx, cy, rHv + 20, baseAngle + 0);
  const lblHvV = polarToCartesian(cx, cy, rHv + 20, baseAngle + 120);
  const lblHvW = polarToCartesian(cx, cy, rHv + 20, baseAngle + 240);

  const lvU = polarToCartesian(cx, cy, rLv, baseAngle + shiftDeg);
  const lvV = polarToCartesian(cx, cy, rLv, baseAngle + shiftDeg + 120);
  const lvW = polarToCartesian(cx, cy, rLv, baseAngle + shiftDeg + 240);

  const lblLvU = polarToCartesian(cx, cy, rLv + 17, baseAngle + shiftDeg);
  const lblLvV = polarToCartesian(cx, cy, rLv + 17, baseAngle + shiftDeg + 120);
  const lblLvW = polarToCartesian(cx, cy, rLv + 17, baseAngle + shiftDeg + 240);

  const extHv = polarToCartesian(cx, cy, rHv + 5, baseAngle);
  const extLv = polarToCartesian(cx, cy, rHv + 5, baseAngle + shiftDeg);

  const arcR = 39;
  const arcStart = polarToCartesian(cx, cy, arcR, baseAngle);
  const arcEnd = polarToCartesian(cx, cy, arcR, baseAngle + shiftDeg);
  const largeArc = shiftDeg > 180 ? 1 : 0;
  const arcLabelPt = polarToCartesian(cx, cy, arcR + 16, baseAngle + shiftDeg / 2);

  return (
    <svg
      viewBox="0 0 360 360"
      className="w-full h-auto max-h-[348px] select-none"
      role="img"
      aria-label="مخطط المتجهات الطورية للجهد العالي والمنخفض"
      direction="ltr"
    >
      {/* Polar Grid Circles */}
      <circle
        cx={cx}
        cy={cy}
        r={rHv}
        fill="none"
        className="stroke-slate-300 dark:stroke-slate-700/70"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <circle
        cx={cx}
        cy={cy}
        r={rLv}
        fill="none"
        className="stroke-slate-300/80 dark:stroke-slate-800"
        strokeWidth="1"
        strokeDasharray="2 3"
      />
      <circle
        cx={cx}
        cy={cy}
        r={arcR}
        fill="none"
        className="stroke-slate-200 dark:stroke-slate-800/80"
        strokeWidth="0.75"
      />

      {/* 30-degree Compass Ticks */}
      {Array.from({ length: 12 }).map((_, i) => {
        const p1 = polarToCartesian(cx, cy, rHv + 34, i * 30);
        const p2 = polarToCartesian(cx, cy, rHv + 28, i * 30);
        return (
          <line
            key={i}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            className="stroke-slate-300 dark:stroke-slate-700"
            strokeWidth={i % 3 === 0 ? '1.6' : '0.9'}
          />
        );
      })}

      {/* Crosshair axes */}
      <line x1={cx} y1="26" x2={cx} y2="334" className="stroke-slate-200 dark:stroke-slate-800/90" strokeWidth="1" />
      <line x1="26" y1={cy} x2="334" y2={cy} className="stroke-slate-200 dark:stroke-slate-800/90" strokeWidth="1" />

      {/* Alignment Guides & Angle Arc */}
      {showGuides && (
        <g>
          <line
            x1={cx}
            y1={cy}
            x2={extHv.x}
            y2={extHv.y}
            className="stroke-sky-500/55 dark:stroke-sky-400/55"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <line
            x1={cx}
            y1={cy}
            x2={extLv.x}
            y2={extLv.y}
            className="stroke-amber-500/70 dark:stroke-amber-400/75"
            strokeWidth="1.25"
            strokeDasharray="4 3"
          />
          {state.clock !== 0 && (
            <g>
              <path
                d={`M ${arcStart.x} ${arcStart.y} A ${arcR} ${arcR} 0 ${largeArc} 1 ${arcEnd.x} ${arcEnd.y}`}
                fill="none"
                className="stroke-emerald-600 dark:stroke-emerald-400"
                strokeWidth="2.2"
              />
              <text
                x={arcLabelPt.x}
                y={arcLabelPt.y + 4}
                textAnchor="middle"
                className="fill-emerald-700 dark:fill-emerald-400 font-mono"
                fontWeight="700"
                fontSize="11"
              >
                {shiftDeg}°
              </text>
            </g>
          )}
        </g>
      )}

      {/* HV Phasors (Sky/Cyan) */}
      {state.hv === 'D' ? (
        <g>
          <polygon
            points={`${hvU.x},${hvU.y} ${hvV.x},${hvV.y} ${hvW.x},${hvW.y}`}
            className="fill-sky-500/[0.06] stroke-sky-600 dark:stroke-sky-400"
            strokeWidth="2.1"
          />
          <polygon points={arrowHeadPoints(hvV.x, hvV.y, hvU.x, hvU.y)} className="fill-sky-600 dark:fill-sky-400" />
          <polygon points={arrowHeadPoints(hvW.x, hvW.y, hvV.x, hvV.y)} className="fill-sky-600 dark:fill-sky-400" />
          <polygon points={arrowHeadPoints(hvU.x, hvU.y, hvW.x, hvW.y)} className="fill-sky-600 dark:fill-sky-400" />
        </g>
      ) : state.hv === 'Z' ? (
        <g>
          {[0, 120, 240].map((a) =>
            renderZigzagLeg(cx, cy, rHv, baseAngle + a, 'stroke-sky-600 dark:stroke-sky-400 fill-sky-600 dark:fill-sky-400', 9)
          )}
        </g>
      ) : (
        <g className="stroke-sky-600 dark:stroke-sky-400 fill-sky-600 dark:fill-sky-400">
          <line x1={cx} y1={cy} x2={hvU.x} y2={hvU.y} strokeWidth="2.3" strokeLinecap="round" />
          <polygon points={arrowHeadPoints(cx, cy, hvU.x, hvU.y)} />
          <line x1={cx} y1={cy} x2={hvV.x} y2={hvV.y} strokeWidth="2.3" strokeLinecap="round" />
          <polygon points={arrowHeadPoints(cx, cy, hvV.x, hvV.y)} />
          <line x1={cx} y1={cy} x2={hvW.x} y2={hvW.y} strokeWidth="2.3" strokeLinecap="round" />
          <polygon points={arrowHeadPoints(cx, cy, hvW.x, hvW.y)} />
        </g>
      )}

      {/* HV Labels */}
      <g className="fill-sky-700 dark:fill-sky-400 font-mono" fontSize="12.5" fontWeight="700">
        <text x={lblHvU.x} y={lblHvU.y + 4} textAnchor="middle">1U</text>
        <text x={lblHvV.x} y={lblHvV.y + 4} textAnchor="middle">1V</text>
        <text x={lblHvW.x} y={lblHvW.y + 4} textAnchor="middle">1W</text>
      </g>

      {/* LV Phasors (Amber) */}
      {state.lv === 'y' ? (
        <g className="stroke-amber-600 dark:stroke-amber-400 fill-amber-600 dark:fill-amber-400">
          <line x1={cx} y1={cy} x2={lvU.x} y2={lvU.y} strokeWidth="2.5" strokeLinecap="round" />
          <polygon points={arrowHeadPoints(cx, cy, lvU.x, lvU.y, 9)} />
          <line x1={cx} y1={cy} x2={lvV.x} y2={lvV.y} strokeWidth="2.5" strokeLinecap="round" />
          <polygon points={arrowHeadPoints(cx, cy, lvV.x, lvV.y, 9)} />
          <line x1={cx} y1={cy} x2={lvW.x} y2={lvW.y} strokeWidth="2.5" strokeLinecap="round" />
          <polygon points={arrowHeadPoints(cx, cy, lvW.x, lvW.y, 9)} />
        </g>
      ) : state.lv === 'z' ? (
        <g>
          {[0, 120, 240].map((a) =>
            renderZigzagLeg(
              cx,
              cy,
              rLv,
              baseAngle + shiftDeg + a,
              'stroke-amber-600 dark:stroke-amber-400 fill-amber-600 dark:fill-amber-400',
              8.5
            )
          )}
        </g>
      ) : (
        <g>
          <polygon
            points={`${lvU.x},${lvU.y} ${lvV.x},${lvV.y} ${lvW.x},${lvW.y}`}
            className="fill-amber-500/[0.08] stroke-amber-600 dark:stroke-amber-400"
            strokeWidth="2.1"
          />
          <polygon points={arrowHeadPoints(lvV.x, lvV.y, lvU.x, lvU.y, 8.5)} className="fill-amber-600 dark:fill-amber-400" />
          <polygon points={arrowHeadPoints(lvW.x, lvW.y, lvV.x, lvV.y, 8.5)} className="fill-amber-600 dark:fill-amber-400" />
          <polygon points={arrowHeadPoints(lvU.x, lvU.y, lvW.x, lvW.y, 8.5)} className="fill-amber-600 dark:fill-amber-400" />
        </g>
      )}

      {/* LV Labels */}
      <g className="fill-amber-700 dark:fill-amber-400 font-mono" fontSize="11.5" fontWeight="700">
        <text x={lblLvU.x} y={lblLvU.y + 4} textAnchor="middle">2U</text>
        <text x={lblLvV.x} y={lblLvV.y + 4} textAnchor="middle">2V</text>
        <text x={lblLvW.x} y={lblLvW.y + 4} textAnchor="middle">2W</text>
      </g>

      {/* Center Neutral Pivot */}
      <circle
        cx={cx}
        cy={cy}
        r="4.5"
        className="fill-emerald-600 dark:fill-emerald-400 stroke-white dark:stroke-[#090e16]"
        strokeWidth="1.8"
      />
      {(state.lv === 'y' || state.lv === 'z') && state.neutral === 'n' && (
        <text
          x={cx - 14}
          y={cy + 16}
          className="fill-emerald-700 dark:fill-emerald-400 font-mono"
          fontWeight="700"
          fontSize="10.5"
        >
          2N
        </text>
      )}
    </svg>
  );
};
