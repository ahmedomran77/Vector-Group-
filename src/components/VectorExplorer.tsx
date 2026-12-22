import React, { useState } from 'react';
import {
  HvConnection,
  LvConnection,
  NeutralOption,
  VectorGroupState,
  getValidClocks,
  getVectorGroupCode,
  supportsNeutral,
} from '../data/vectorGroups';

interface VectorFamily {
  id: string;
  label: string;
  desc: string;
  hv: HvConnection;
  lv: LvConnection;
  neutral: NeutralOption;
}

const FAMILIES: VectorFamily[] = [
  { id: 'Dyn', label: 'Dyn', desc: 'دلتا → نجمة (بتعادل)', hv: 'D', lv: 'y', neutral: 'n' },
  { id: 'Yd', label: 'Yd', desc: 'نجمة → دلتا', hv: 'Y', lv: 'd', neutral: '' },
  { id: 'Yyn', label: 'Yyn', desc: 'نجمة → نجمة (بتعادل)', hv: 'Y', lv: 'y', neutral: 'n' },
  { id: 'Dd', label: 'Dd', desc: 'دلتا → دلتا', hv: 'D', lv: 'd', neutral: '' },
  { id: 'Dzn', label: 'Dzn', desc: 'دلتا → زجزاج (بتعادل)', hv: 'D', lv: 'z', neutral: 'n' },
  { id: 'Yzn', label: 'Yzn', desc: 'نجمة → زجزاج (بتعادل)', hv: 'Y', lv: 'z', neutral: 'n' },
  { id: 'Zd', label: 'Zd', desc: 'زجزاج → دلتا', hv: 'Z', lv: 'd', neutral: '' },
  { id: 'Zy', label: 'Zyn', desc: 'زجزاج → نجمة (بتعادل)', hv: 'Z', lv: 'y', neutral: 'n' },
];

interface VectorExplorerProps {
  activeCode: string;
  onSelect: (state: VectorGroupState) => void;
}

export const VectorExplorer: React.FC<VectorExplorerProps> = ({ activeCode, onSelect }) => {
  const [selectedFamily, setSelectedFamily] = useState<string>('all');

  const visibleFamilies =
    selectedFamily === 'all'
      ? FAMILIES
      : FAMILIES.filter((f) => f.id === selectedFamily);

  return (
    <section
      id="explorer"
      className="rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--hairline)] pb-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">
            مستكشف جميع التوصيلات والأرقام (IEC 60076-11)
          </h3>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5">
            اضغط على أي توصيلة وأي رقم ساعة لعرض مخططاتها وخصائصها واستخداماتها العملية فوراً
          </p>
        </div>

        {/* Family Filter */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedFamily('all')}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedFamily === 'all'
                ? 'bg-[var(--ink-primary)] text-[var(--panel-bg)] border-[var(--ink-primary)]'
                : 'bg-[var(--stage-bg)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink-primary)]'
            }`}
          >
            الكل (48)
          </button>
          {FAMILIES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFamily(f.id)}
              dir="ltr"
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedFamily === f.id
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-[var(--stage-bg)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-[var(--hairline)]">
        {visibleFamilies.map((family) => {
          const clocks = getValidClocks(family.hv, family.lv);
          return (
            <div
              key={family.id}
              className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="sm:w-44 shrink-0 flex items-baseline justify-between sm:justify-start gap-2">
                <span
                  dir="ltr"
                  className="font-mono font-bold text-sm text-[var(--ink-primary)]"
                >
                  {family.label}
                </span>
                <span className="text-[11px] text-[var(--ink-muted)]">{family.desc}</span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 flex-1">
                {clocks.map((clock) => {
                  const candidate: VectorGroupState = {
                    hv: family.hv,
                    lv: family.lv,
                    neutral: supportsNeutral(family.lv) ? family.neutral : '',
                    clock,
                  };
                  const code = getVectorGroupCode(candidate);
                  const isActive = code === activeCode;
                  const deg = clock * 30;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        onSelect(candidate);
                        document.getElementById('diagrams')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      dir="ltr"
                      className={`px-2.5 py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                          : 'bg-[var(--stage-bg)] border-[var(--hairline)] text-[var(--ink-primary)] hover:border-amber-500/60'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold">{code}</div>
                      <div
                        className={`font-mono text-[10px] mt-0.5 tabular-nums ${
                          isActive ? 'text-slate-950/75' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {`${deg}°`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
