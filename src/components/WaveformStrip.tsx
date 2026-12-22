import React, { useMemo } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { VectorGroupState, getPhaseMetrics } from '../data/vectorGroups';

interface WaveformStripProps {
  state: VectorGroupState;
  rotationDeg: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
}

export const WaveformStrip: React.FC<WaveformStripProps> = ({
  state,
  rotationDeg,
  isPlaying,
  onTogglePlay,
  onReset,
}) => {
  const metrics = getPhaseMetrics(state);
  const width = 820;
  const height = 168;
  const padL = 44;
  const padR = 20;
  const padY = 24;
  const plotW = width - padL - padR;
  const plotH = height - padY * 2;
  const midY = height / 2;
  const amp = plotH * 0.44;
  const ampLv = amp * 0.78;

  const lagRad = (state.clock * 30 * Math.PI) / 180;
  const wtRad = (rotationDeg * Math.PI) / 180;

  const { hvPath, lvPath, peakHvX, peakLvX } = useMemo(() => {
    const steps = 160;
    const hvPts: string[] = [];
    const lvPts: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * 2 * Math.PI;
      const x = padL + (i / steps) * plotW;
      const yHv = midY - Math.sin(t + wtRad) * amp;
      const yLv = midY - Math.sin(t + wtRad - lagRad) * ampLv;
      hvPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yHv.toFixed(1)}`);
      lvPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yLv.toFixed(1)}`);
    }

    // Reference static peak positions for 0..360 degree comparison
    const pHv = padL + (90 / 360) * plotW;
    const pLvAngle = ((90 + state.clock * 30) % 360);
    const pLv = padL + (pLvAngle / 360) * plotW;

    return {
      hvPath: hvPts.join(' '),
      lvPath: lvPts.join(' '),
      peakHvX: pHv,
      peakLvX: pLv,
    };
  }, [amp, ampLv, lagRad, midY, plotW, state.clock, wtRad]);

  // Instantaneous values at t = 0 (aligned with vertical cursor line)
  const instHv = Math.sin(wtRad);
  const instLv = Math.sin(wtRad - lagRad);

  return (
    <section
      id="waveforms"
      className="rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            04. راسم الموجات الجيبية المتزامن
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            مقارنة لحظية بين جهد الفاز الابتدائي <span dir="ltr" className="font-mono text-sky-600 dark:text-sky-400">1U</span> والثانوي <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">2U</span> عبر دورة كاملة <span dir="ltr" className="font-mono">360°</span>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-4 text-xs font-mono tabular-nums" dir="ltr">
            <span className="text-sky-600 dark:text-sky-400">
              1U: {instHv >= 0 ? '+' : ''}
              {instHv.toFixed(2)} pu
            </span>
            <span className="text-amber-600 dark:text-amber-400">
              2U: {instLv >= 0 ? '+' : ''}
              {instLv.toFixed(2)} pu
            </span>
            <span className="text-[var(--ink-muted)]">
              ωt: {Math.round(rotationDeg)}°
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTogglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--hairline)] bg-[var(--stage-bg)] text-[var(--ink-primary)] hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'إيقاف الموجة' : 'تشغيل الدوران'}</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              aria-label="إعادة ضبط الزاوية"
              className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] blueprint-grid overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto block select-none"
          direction="ltr"
          role="img"
          aria-label="راسم الموجات الجيبية لفرق الطور بين الابتدائي والثانوي"
        >
          {/* Horizontal grid lines */}
          <line x1={padL} y1={midY - amp} x2={width - padR} y2={midY - amp} className="stroke-slate-300/60 dark:stroke-slate-800" strokeDasharray="3 4" />
          <line x1={padL} y1={midY} x2={width - padR} y2={midY} className="stroke-slate-400/70 dark:stroke-slate-700" strokeWidth="1" />
          <line x1={padL} y1={midY + amp} x2={width - padR} y2={midY + amp} className="stroke-slate-300/60 dark:stroke-slate-800" strokeDasharray="3 4" />

          {/* Vertical degree grid markers */}
          {[0, 90, 180, 270, 360].map((deg) => {
            const x = padL + (deg / 360) * plotW;
            return (
              <g key={deg}>
                <line
                  x1={x}
                  y1={padY - 6}
                  x2={x}
                  y2={height - padY + 4}
                  className="stroke-slate-300/60 dark:stroke-slate-800/80"
                  strokeWidth="1"
                  strokeDasharray={deg === 0 || deg === 360 ? undefined : '2 4'}
                />
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-500 font-mono"
                  fontSize="10"
                >
                  {`${deg}°`}
                </text>
              </g>
            );
          })}

          {/* Y axis labels */}
          <text x={padL - 8} y={midY - amp + 4} textAnchor="end" className="fill-slate-500 font-mono" fontSize="9.5">+1.0</text>
          <text x={padL - 8} y={midY + 3.5} textAnchor="end" className="fill-slate-500 font-mono" fontSize="9.5">0.0</text>
          <text x={padL - 8} y={midY + amp + 4} textAnchor="end" className="fill-slate-500 font-mono" fontSize="9.5">-1.0</text>

          {/* Static peak phase shift indicator when paused at 0° */}
          {rotationDeg === 0 && state.clock !== 0 && (
            <g>
              <line
                x1={peakHvX}
                y1={midY - amp - 10}
                x2={peakLvX}
                y2={midY - amp - 10}
                className="stroke-emerald-600 dark:stroke-emerald-400"
                strokeWidth="1.5"
              />
              <circle cx={peakHvX} cy={midY - amp} r="3" className="fill-sky-600 dark:fill-sky-400" />
              <circle cx={peakLvX} cy={midY - ampLv} r="3" className="fill-amber-600 dark:fill-amber-400" />
              <text
                x={(peakHvX + peakLvX) / 2}
                y={midY - amp - 14}
                textAnchor="middle"
                className="fill-emerald-700 dark:fill-emerald-400 font-mono"
                fontSize="10"
                fontWeight="700"
              >
                {`Δθ = ${metrics.lagDeg}°`}
              </text>
            </g>
          )}

          {/* HV Sine Wave (1U) */}
          <path
            d={hvPath}
            fill="none"
            className="stroke-sky-600 dark:stroke-sky-400"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* LV Sine Wave (2U) */}
          <path
            d={lvPath}
            fill="none"
            className="stroke-amber-600 dark:stroke-amber-400"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Live sampling markers at t=0 */}
          <circle
            cx={padL}
            cy={midY - instHv * amp}
            r="4"
            className="fill-sky-600 dark:fill-sky-400 stroke-white dark:stroke-[#090e16]"
            strokeWidth="1.5"
          />
          <circle
            cx={padL}
            cy={midY - instLv * ampLv}
            r="4"
            className="fill-amber-600 dark:fill-amber-400 stroke-white dark:stroke-[#090e16]"
            strokeWidth="1.5"
          />
        </svg>
      </div>
    </section>
  );
};
