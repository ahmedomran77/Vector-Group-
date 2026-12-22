import React from 'react';
import { VectorGroupState, isLvPolarityInverted } from '../data/vectorGroups';

interface WindingDiagramProps {
  state: VectorGroupState;
}

function helicalCoilPath(cx: number, topY: number, width: number, turns: number, height: number): string {
  const halfW = width / 2;
  const step = height / turns;
  const parts: string[] = [];
  for (let i = 0; i < turns; i++) {
    const y0 = topY + i * step;
    const yMid = y0 + step * 0.5;
    const y1 = y0 + step;
    parts.push(
      `M ${cx - halfW} ${y0 + 1} C ${cx - halfW + 4} ${y0 - 2}, ${cx + halfW - 4} ${yMid - 4}, ${cx + halfW} ${yMid} C ${cx + halfW - 4} ${yMid + 4}, ${cx - halfW + 4} ${y1 + 2}, ${cx - halfW} ${y1 - 1}`
    );
  }
  return parts.join(' ');
}

export const WindingDiagram: React.FC<WindingDiagramProps> = ({ state }) => {
  const c = state.clock;
  const isLvInverted = isLvPolarityInverted(c);
  const cols = [98, 210, 322];
  const hvLabels = ['1U', '1V', '1W'];
  const lvLabels = ['2U', '2V', '2W'];

  const isShiftRight = [1, 2, 7, 8].includes(c);
  const isLag30 = [1, 7].includes(c);

  return (
    <svg
      viewBox="0 0 420 356"
      className="w-full h-auto max-h-[348px] select-none"
      role="img"
      aria-label="مخطط توصيل ملفات المحول على القلب الحديدي ثلاثي الأعمدة"
      direction="ltr"
    >
      <defs>
        <pattern id="steel-laminations" width="6" height="6" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" className="stroke-slate-300/60 dark:stroke-slate-700/50" strokeWidth="1" />
        </pattern>
        <linearGradient id="core-limb-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#334155" stopOpacity="0.22" />
          <stop offset="50%" stopColor="#64748b" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#1e293b" stopOpacity="0.22" />
        </linearGradient>
      </defs>

      {/* Title label */}
      <text
        x="210"
        y="22"
        textAnchor="middle"
        className="fill-slate-500 dark:fill-slate-400"
        fontSize="11"
        fontFamily="IBM Plex Sans Arabic, sans-serif"
      >
        القلب الحديدي ثلاثي الأعمدة · 3-Limb Core
      </text>

      {/* Core frame yokes (Top & Bottom steel bridge) */}
      <rect
        x="82"
        y="52"
        width="256"
        height="14"
        rx="2"
        fill="url(#core-limb-grad)"
        className="stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="1"
      />
      <rect
        x="82"
        y="292"
        width="256"
        height="14"
        rx="2"
        fill="url(#core-limb-grad)"
        className="stroke-slate-300 dark:stroke-slate-700"
        strokeWidth="1"
      />
      <rect
        x="82"
        y="52"
        width="256"
        height="254"
        rx="2"
        fill="url(#steel-laminations)"
        opacity="0.35"
        className="pointer-events-none"
      />

      {/* 3 Core Vertical Limbs + Helical Coils */}
      {cols.map((x, idx) => (
        <g key={x}>
          {/* Steel vertical limb */}
          <rect
            x={x - 10}
            y="52"
            width="20"
            height="254"
            rx="2"
            fill="url(#core-limb-grad)"
            className="stroke-slate-300 dark:stroke-slate-700/80"
            strokeWidth="1"
          />

          {/* Phase Axis Subtle Label */}
          <text
            x={x}
            y="344"
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-500 font-mono"
            fontSize="10"
            fontWeight="600"
          >
            {`PHASE ${['U', 'V', 'W'][idx]}`}
          </text>

          {/* LV Coil Housing (Top) */}
          {state.lv === 'z' ? (
            // Split Zigzag half-coils on each limb
            <g>
              <rect
                x={x - 18}
                y="72"
                width="36"
                height="32"
                rx="3"
                className="fill-white dark:fill-[#0b111b] stroke-amber-500/85 dark:stroke-amber-400/85"
                strokeWidth="1.5"
              />
              <path
                d={helicalCoilPath(x, 76, 26, 2, 24)}
                fill="none"
                className="stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <rect
                x={x - 18}
                y="112"
                width="36"
                height="32"
                rx="3"
                className="fill-white dark:fill-[#0b111b] stroke-amber-500/85 dark:stroke-amber-400/85"
                strokeWidth="1.5"
                strokeDasharray="3 1.5"
              />
              <path
                d={helicalCoilPath(x, 116, 26, 2, 24)}
                fill="none"
                className="stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx={x - 25} cy="79" r="3" className="fill-amber-500 dark:fill-amber-400" />
              <circle cx={x - 25} cy="138" r="3" className="fill-amber-500/65 dark:fill-amber-400/65" />
            </g>
          ) : (
            <g>
              <rect
                x={x - 18}
                y="76"
                width="36"
                height="68"
                rx="3"
                className="fill-white dark:fill-[#0b111b] stroke-amber-500/80 dark:stroke-amber-400/80"
                strokeWidth="1.5"
              />
              <path
                d={helicalCoilPath(x, 82, 26, 4, 56)}
                fill="none"
                className="stroke-amber-600 dark:stroke-amber-400"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx={x - 25} cy="83" r="3.5" className="fill-amber-500 dark:fill-amber-400" />
              <text
                x={x - 25}
                y="95"
                textAnchor="middle"
                className="fill-amber-600/80 dark:fill-amber-400/80 font-mono"
                fontSize="7"
              >
                +
              </text>
            </g>
          )}

          {/* HV Coil Housing (Bottom) */}
          {state.hv === 'Z' ? (
            <g>
              <rect
                x={x - 20}
                y="204"
                width="40"
                height="36"
                rx="3"
                className="fill-white dark:fill-[#0b111b] stroke-sky-500/85 dark:stroke-sky-400/85"
                strokeWidth="1.5"
              />
              <path
                d={helicalCoilPath(x, 209, 30, 2, 26)}
                fill="none"
                className="stroke-sky-600 dark:stroke-sky-400"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <rect
                x={x - 20}
                y="248"
                width="40"
                height="36"
                rx="3"
                className="fill-white dark:fill-[#0b111b] stroke-sky-500/85 dark:stroke-sky-400/85"
                strokeWidth="1.5"
                strokeDasharray="3 1.5"
              />
              <path
                d={helicalCoilPath(x, 253, 30, 2, 26)}
                fill="none"
                className="stroke-sky-600 dark:stroke-sky-400"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <circle cx={x - 27} cy="212" r="3" className="fill-sky-500 dark:fill-sky-400" />
              <circle cx={x - 27} cy="276" r="3" className="fill-sky-500/65 dark:fill-sky-400/65" />
            </g>
          ) : (
            <g>
              <rect
                x={x - 20}
                y="206"
                width="40"
                height="78"
                rx="3"
                className="fill-white dark:fill-[#0b111b] stroke-sky-500/80 dark:stroke-sky-400/80"
                strokeWidth="1.5"
              />
              <path
                d={helicalCoilPath(x, 212, 30, 5, 66)}
                fill="none"
                className="stroke-sky-600 dark:stroke-sky-400"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx={x - 27} cy="214" r="3.5" className="fill-sky-500 dark:fill-sky-400" />
              <text
                x={x - 27}
                y="226"
                textAnchor="middle"
                className="fill-sky-600/80 dark:fill-sky-400/80 font-mono"
                fontSize="7"
              >
                +
              </text>
            </g>
          )}
        </g>
      ))}

      {/* LV Side Wiring (Top Half) */}
      {state.lv === 'y' ? (
        !isLvInverted ? (
          <g>
            {/* Standard Star: Top neutral bus */}
            <line
              x1="46"
              y1="44"
              x2={cols[2]}
              y2="44"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {state.neutral === 'n' && (
              <g>
                <circle
                  cx="46"
                  cy="44"
                  r="5"
                  className="fill-white dark:fill-[#0d131d] stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth="2"
                />
                <text
                  x="35"
                  y="48"
                  textAnchor="end"
                  className="fill-emerald-600 dark:fill-emerald-400 font-mono"
                  fontWeight="700"
                  fontSize="12"
                >
                  2N
                </text>
              </g>
            )}
            {cols.map((x, i) => (
              <g key={lvLabels[i]}>
                <line x1={x} y1="76" x2={x} y2="44" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
                <circle cx={x} cy="44" r="3" className="fill-emerald-600 dark:fill-emerald-400" />
                <line x1={x} y1="144" x2={x} y2="164" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
                <circle cx={x} cy="164" r="4.5" className="fill-white dark:fill-[#0d131d] stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                <text x={x + 12} y="168" className="fill-amber-600 dark:fill-amber-400 font-mono" fontWeight="700" fontSize="12">
                  {lvLabels[i]}
                </text>
              </g>
            ))}
          </g>
        ) : (
          <g>
            {/* Inverted Star (Dyn5 / Yyn6): Bottom neutral bus */}
            <line
              x1="46"
              y1="162"
              x2={cols[2]}
              y2="162"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {state.neutral === 'n' && (
              <g>
                <circle
                  cx="46"
                  cy="162"
                  r="5"
                  className="fill-white dark:fill-[#0d131d] stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth="2"
                />
                <text x="35" y="166" textAnchor="end" className="fill-emerald-600 dark:fill-emerald-400 font-mono" fontWeight="700" fontSize="12">
                  2N
                </text>
              </g>
            )}
            {cols.map((x, i) => (
              <g key={lvLabels[i]}>
                <line x1={x} y1="144" x2={x} y2="162" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
                <circle cx={x} cy="162" r="3" className="fill-emerald-600 dark:fill-emerald-400" />
                <line x1={x} y1="76" x2={x} y2="42" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
                <circle cx={x} cy="42" r="4.5" className="fill-white dark:fill-[#0d131d] stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
                <text x={x + 12} y="46" className="fill-amber-600 dark:fill-amber-400 font-mono" fontWeight="700" fontSize="12">
                  {lvLabels[i]}
                </text>
              </g>
            ))}
          </g>
        )
      ) : state.lv === 'z' ? (
        <g>
          {/* Zigzag Cross-Connections between Top and Bottom half-coils */}
          <g className="stroke-amber-500/80 dark:stroke-amber-400/80" fill="none" strokeWidth="1.6" strokeDasharray="3 2">
            <path d={`M ${cols[0] + 18} 104 L ${cols[1] - 18} 114`} />
            <path d={`M ${cols[1] + 18} 104 L ${cols[2] - 18} 114`} />
            <path d={`M ${cols[2] + 18} 104 L ${cols[2] + 32} 104 L ${cols[2] + 32} 62 L ${cols[0] - 32} 62 L ${cols[0] - 32} 114 L ${cols[0] - 18} 114`} />
          </g>
          {/* Neutral busbar connecting bottom half-coils */}
          <line
            x1="46"
            y1="158"
            x2={cols[2]}
            y2="158"
            className="stroke-emerald-600 dark:stroke-emerald-400"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {state.neutral === 'n' && (
            <g>
              <circle cx="46" cy="158" r="5" className="fill-white dark:fill-[#0d131d] stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
              <text x="35" y="162" textAnchor="end" className="fill-emerald-600 dark:fill-emerald-400 font-mono" fontWeight="700" fontSize="12">
                2N
              </text>
            </g>
          )}
          {cols.map((x, i) => (
            <g key={lvLabels[i]}>
              <line x1={x} y1="144" x2={x} y2="158" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" />
              <circle cx={x} cy="158" r="3" className="fill-emerald-600 dark:fill-emerald-400" />
              <line x1={x} y1="72" x2={x} y2="42" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
              <circle cx={x} cy="42" r="4.5" className="fill-white dark:fill-[#0d131d] stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              <text x={x + 12} y="46" className="fill-amber-600 dark:fill-amber-400 font-mono" fontWeight="700" fontSize="12">
                {lvLabels[i]}
              </text>
            </g>
          ))}
        </g>
      ) : (
        <g>
          {/* LV Delta ('d') */}
          {!isShiftRight ? (
            <g className="stroke-amber-500/85 dark:stroke-amber-400/85" fill="none" strokeWidth="1.8" strokeDasharray="4 2">
              <path d={`M ${cols[0]} 76 L ${cols[0]} 56 L ${cols[1] - 28} 152 L ${cols[1]} 152`} />
              <path d={`M ${cols[1]} 76 L ${cols[1]} 56 L ${cols[2] - 28} 152 L ${cols[2]} 152`} />
              <path d={`M ${cols[2]} 76 L ${cols[2]} 42 L ${cols[0] - 32} 42 L ${cols[0] - 32} 152 L ${cols[0]} 152`} />
            </g>
          ) : (
            <g className="stroke-amber-500/85 dark:stroke-amber-400/85" fill="none" strokeWidth="1.8" strokeDasharray="4 2">
              <path d={`M ${cols[1]} 76 L ${cols[1]} 56 L ${cols[0] + 28} 152 L ${cols[0]} 152`} />
              <path d={`M ${cols[2]} 76 L ${cols[2]} 56 L ${cols[1] + 28} 152 L ${cols[1]} 152`} />
              <path d={`M ${cols[0]} 76 L ${cols[0]} 42 L ${cols[2] + 32} 42 L ${cols[2] + 32} 152 L ${cols[2]} 152`} />
            </g>
          )}
          {cols.map((x, i) => (
            <g key={lvLabels[i]}>
              <line x1={x} y1="144" x2={x} y2="164" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2.2" />
              <circle cx={x} cy="164" r="4.5" className="fill-white dark:fill-[#0d131d] stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
              <text x={x + 12} y="168" className="fill-amber-600 dark:fill-amber-400 font-mono" fontWeight="700" fontSize="12">
                {lvLabels[i]}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Dielectric Divider */}
      <line
        x1="28"
        y1="178"
        x2="392"
        y2="178"
        className="stroke-slate-300 dark:stroke-slate-700/80"
        strokeWidth="1"
        strokeDasharray="6 4"
      />
      <text x="388" y="173" textAnchor="end" className="fill-amber-600/80 dark:fill-amber-400/75 font-mono" fontSize="9" fontWeight="600">
        LV SIDE
      </text>
      <text x="388" y="190" textAnchor="end" className="fill-sky-600/80 dark:fill-sky-400/75 font-mono" fontSize="9" fontWeight="600">
        HV SIDE
      </text>

      {/* HV Side Wiring (Bottom Half) */}
      {state.hv === 'D' ? (
        !isLag30 ? (
          <g className="stroke-sky-500/85 dark:stroke-sky-400/85" fill="none" strokeWidth="1.9">
            <path d={`M ${cols[0]} 284 L ${cols[0]} 308 L ${cols[1] - 28} 197 L ${cols[1]} 197`} />
            <path d={`M ${cols[1]} 284 L ${cols[1]} 308 L ${cols[2] - 28} 197 L ${cols[2]} 197`} />
            <path d={`M ${cols[2]} 284 L ${cols[2]} 324 L ${cols[0] - 34} 324 L ${cols[0] - 34} 197 L ${cols[0]} 197`} />
          </g>
        ) : (
          <g className="stroke-sky-500/85 dark:stroke-sky-400/85" fill="none" strokeWidth="1.9">
            <path d={`M ${cols[1]} 284 L ${cols[1]} 308 L ${cols[0] + 28} 197 L ${cols[0]} 197`} />
            <path d={`M ${cols[2]} 284 L ${cols[2]} 308 L ${cols[1] + 28} 197 L ${cols[1]} 197`} />
            <path d={`M ${cols[0]} 284 L ${cols[0]} 324 L ${cols[2] + 34} 324 L ${cols[2] + 34} 197 L ${cols[2]} 197`} />
          </g>
        )
      ) : state.hv === 'Z' ? (
        <g>
          {/* HV Zigzag Cross-Connections */}
          <g className="stroke-sky-500/85 dark:stroke-sky-400/85" fill="none" strokeWidth="1.7" strokeDasharray="3 2">
            <path d={`M ${cols[0] + 20} 240 L ${cols[1] - 20} 252`} />
            <path d={`M ${cols[1] + 20} 240 L ${cols[2] - 20} 252`} />
            <path d={`M ${cols[2] + 20} 240 L ${cols[2] + 34} 240 L ${cols[2] + 34} 322 L ${cols[0] - 34} 322 L ${cols[0] - 34} 252 L ${cols[0] - 20} 252`} />
          </g>
          <line x1={cols[0]} y1="310" x2={cols[2]} y2="310" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" strokeLinecap="round" />
          {cols.map((x) => (
            <g key={`hv-zn-${x}`}>
              <line x1={x} y1="284" x2={x} y2="310" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
              <circle cx={x} cy="310" r="3" className="fill-sky-600 dark:fill-sky-400" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <line x1={cols[0]} y1="312" x2={cols[2]} y2="312" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.4" strokeLinecap="round" />
          {cols.map((x) => (
            <g key={`hv-n-${x}`}>
              <line x1={x} y1="284" x2={x} y2="312" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
              <circle cx={x} cy="312" r="3" className="fill-sky-600 dark:fill-sky-400" />
            </g>
          ))}
        </g>
      )}

      {/* HV Terminal Bushings */}
      {cols.map((x, i) => (
        <g key={hvLabels[i]}>
          <line x1={x} y1="206" x2={x} y2="191" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="2.2" />
          <circle cx={x} cy="191" r="4.5" className="fill-white dark:fill-[#0d131d] stroke-sky-600 dark:stroke-sky-400" strokeWidth="2" />
          <text x={x - 13} y="194" textAnchor="end" className="fill-sky-600 dark:fill-sky-400 font-mono" fontWeight="700" fontSize="12">
            {hvLabels[i]}
          </text>
        </g>
      ))}
    </svg>
  );
};
