import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { PARALLEL_OPTIONS, ParallelCheckResult } from '../data/vectorGroups';

interface ParallelCheckerProps {
  result: ParallelCheckResult;
  tr2Code: string;
  onChangeTr2: (code: string) => void;
}

function pt(cx: number, cy: number, r: number, clock: number) {
  const rad = ((clock * 30 - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

export const ParallelChecker: React.FC<ParallelCheckerProps> = ({
  result,
  tr2Code,
  onChangeTr2,
}) => {
  const cx = 64;
  const cy = 64;
  const r = 46;
  const p1 = pt(cx, cy, r, result.tr1Clock);
  const p2 = pt(cx, cy, r, result.tr2Clock);

  return (
    <div
      id="parallel"
      className="rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-5 flex flex-col justify-between gap-5"
    >
      <div className="space-y-4">
        <div className="border-b border-[var(--hairline)] pb-3">
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            فاحص التوصيل على التوازي
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            تحقق من تطابق الزاوية وجهد الدوران <span dir="ltr" className="font-mono">ΔV</span> قبل غلق القاطع على نفس القضبان
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] p-3">
            <div className="text-[11px] text-[var(--ink-muted)]">المحول الأول (الحالي)</div>
            <div
              dir="ltr"
              className="font-mono tabular-nums text-lg font-bold text-amber-600 dark:text-amber-400 mt-1 text-right sm:text-left"
            >
              {result.tr1Code}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] p-3">
            <label
              htmlFor="sel-par-tr2"
              className="text-[11px] text-[var(--ink-muted)] block"
            >
              المحول الثاني (المراد ربطه)
            </label>
            <select
              id="sel-par-tr2"
              dir="ltr"
              value={tr2Code}
              onChange={(e) => onChangeTr2(e.target.value)}
              className="mt-1 w-full bg-transparent text-sky-600 dark:text-sky-400 font-mono text-base font-bold focus:outline-none cursor-pointer"
            >
              {Array.from(new Set(PARALLEL_OPTIONS.map((o) => o.group))).map((groupName) => (
                <optgroup
                  key={groupName}
                  label={groupName}
                  className="bg-white dark:bg-[#0d131d] text-slate-500 dark:text-slate-400"
                >
                  {PARALLEL_OPTIONS.filter((o) => o.group === groupName).map((opt) => (
                    <option
                      key={opt.code}
                      value={opt.code}
                      className="bg-white dark:bg-[#0d131d] text-slate-900 dark:text-slate-100"
                    >
                      {`${opt.code} (${opt.note})`}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Live Result + Vector Difference Visual */}
      <div
        className={`rounded-lg border p-4 transition-colors ${
          result.isSafe
            ? 'bg-emerald-500/[0.06] border-emerald-500/40'
            : 'bg-rose-500/[0.07] border-rose-500/45'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Mini Phasor Difference Scope */}
          <svg
            viewBox="0 0 128 128"
            className="w-28 h-28 shrink-0 select-none"
            direction="ltr"
            role="img"
            aria-label="فرق المتجه بين المحول الأول والثاني"
          >
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            <line
              x1={cx}
              y1={cy}
              x2={p1.x}
              y2={p1.y}
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1={cx}
              y1={cy}
              x2={p2.x}
              y2={p2.y}
              className="stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {!result.isSafe && (
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                className="stroke-rose-600 dark:stroke-rose-400"
                strokeWidth="2"
                strokeDasharray="3 2"
              />
            )}
            <circle cx={p1.x} cy={p1.y} r="3.5" className="fill-amber-600 dark:fill-amber-400" />
            <circle cx={p2.x} cy={p2.y} r="3.5" className="fill-sky-600 dark:fill-sky-400" />
            <circle cx={cx} cy={cy} r="3" className="fill-slate-400 dark:fill-slate-500" />
          </svg>

          <div className="space-y-2 flex-1 text-center sm:text-right">
            <div
              className={`flex flex-wrap items-center justify-center sm:justify-between gap-2 text-sm font-semibold ${
                result.isSafe
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                {result.isSafe ? (
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                )}
                <span>
                  {result.isSafe
                    ? 'التوصيل على التوازي آمن'
                    : 'خطر قصر كهربائي — ممنوع الربط'}
                </span>
              </span>
              <span dir="ltr" className="font-mono tabular-nums text-xs font-bold">
                {`Δθ = ${result.angleDiff}°`}
              </span>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-mono tabular-nums text-[var(--ink-muted)]" dir="ltr">
              <span>
                ΔV:{' '}
                <strong
                  className={
                    result.isSafe
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }
                >
                  {result.circulatingVoltagePct}%
                </strong>{' '}
                V<sub>n</sub>
              </span>
              <span>·</span>
              <span>{`${result.tr1Code} ∥ ${result.tr2Code}`}</span>
            </div>

            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
              {result.isSafe
                ? `كلا المحولين متطابقان في زاوية الطور.${
                    !result.sameWindingType
                      ? ' (ملاحظة: يختلف نوع الملف لكن الزاوية متطابقة، فتأكد من مطابقة نسبة الجهد ومعاوقة القصر Z% وتتابع الفازات).'
                      : ' تأكد قبل الغلق من تساوي نسبة التحويل ومعاوقة القصر Z% وتتابع الفازات.'
                  }`
                : `يوجد فرق طور قدره ${result.angleDiff}° يولّد جهد دوران لحظي يساوي ${result.circulatingVoltagePct}% من الجهد الاسمي وتيارات مدمرة للملفات عند الغلق.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
