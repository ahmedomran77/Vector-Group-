import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Info, Moon, Sun, X } from 'lucide-react';
import {
  ALL_CLOCK_HOURS,
  HvConnection,
  LvConnection,
  NeutralOption,
  VECTOR_PRESETS,
  VectorGroupState,
  getEngineeringNote,
  getParallelCheck,
  getPhaseMetrics,
  getValidClocks,
  getVectorGroupCode,
  resolveClockSelection,
  supportsNeutral,
} from './data/vectorGroups';
import { WindingDiagram } from './components/WindingDiagram';
import { PhasorDiagram } from './components/PhasorDiagram';
import { ClockDiagram } from './components/ClockDiagram';
import { WaveformStrip } from './components/WaveformStrip';
import { ParallelChecker } from './components/ParallelChecker';
import { VectorExplorer } from './components/VectorExplorer';

function parseVectorCode(code: string): VectorGroupState | null {
  const match = code.match(/^([DYZ])([ydz])(n?)(\d+)$/);
  if (!match) return null;
  return {
    hv: match[1] as HvConnection,
    lv: match[2] as LvConnection,
    neutral: match[3] as NeutralOption,
    clock: parseInt(match[4], 10),
  };
}

export default function App() {
  const [vg, setVg] = useState<VectorGroupState>({
    hv: 'D',
    lv: 'y',
    neutral: 'n',
    clock: 11,
  });
  const [showGuides, setShowGuides] = useState(true);
  const [parTr2, setParTr2] = useState('Dyn5');
  const [isDark, setIsDark] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [switchNotice, setSwitchNotice] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Synchronized AC rotation loop driving both PhasorDiagram and WaveformStrip
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dtSec = (now - lastTimeRef.current) / 1000;
        setRotationDeg((prev) => (prev + dtSec * 45) % 360);
      }
      lastTimeRef.current = now;
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const validClocksForCurrent = getValidClocks(vg.hv, vg.lv);
  const activeCode = getVectorGroupCode(vg);
  const metrics = getPhaseMetrics(vg);
  const note = getEngineeringNote(vg);
  const parallelResult = getParallelCheck(vg, parTr2);
  const hasNeutralControl = supportsNeutral(vg.lv);

  const handleHvChange = useCallback((hv: HvConnection) => {
    setSwitchNotice(null);
    setVg((prev) => {
      const valid = getValidClocks(hv, prev.lv);
      const nextClock = valid.includes(prev.clock)
        ? prev.clock
        : valid.includes(11)
          ? 11
          : 0;
      return { ...prev, hv, clock: nextClock };
    });
  }, []);

  const handleLvChange = useCallback((lv: LvConnection) => {
    setSwitchNotice(null);
    setVg((prev) => {
      const valid = getValidClocks(prev.hv, lv);
      const nextClock = valid.includes(prev.clock)
        ? prev.clock
        : valid.includes(11)
          ? 11
          : 0;
      const nextNeutral: NeutralOption = supportsNeutral(lv)
        ? prev.neutral || 'n'
        : '';
      return { ...prev, lv, neutral: nextNeutral, clock: nextClock };
    });
  }, []);

  const handleNeutralChange = useCallback((neutral: NeutralOption) => {
    setSwitchNotice(null);
    setVg((prev) => ({ ...prev, neutral }));
  }, []);

  const handleClockChange = useCallback((targetClock: number) => {
    setVg((prev) => {
      const { nextState, switchedMessage } = resolveClockSelection(prev, targetClock);
      setSwitchNotice(switchedMessage);
      return nextState;
    });
  }, []);

  const handleApplyPreset = useCallback((preset: VectorGroupState) => {
    setSwitchNotice(null);
    setVg({
      hv: preset.hv,
      lv: preset.lv,
      neutral: preset.neutral,
      clock: preset.clock,
    });
  }, []);

  const handleSelectTwin = useCallback((code: string) => {
    const parsed = parseVectorCode(code);
    if (parsed) {
      setSwitchNotice(null);
      setVg(parsed);
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const handleResetWave = useCallback(() => {
    setIsPlaying(false);
    setRotationDeg(0);
  }, []);

  const leadLagColorClass =
    metrics.leadLagTone === 'emerald'
      ? 'text-emerald-700 dark:text-emerald-400'
      : metrics.leadLagTone === 'rose'
        ? 'text-rose-700 dark:text-rose-400'
        : metrics.leadLagTone === 'cyan'
          ? 'text-sky-700 dark:text-sky-400'
          : 'text-amber-700 dark:text-amber-400';

  const levelTone = (level: 'high' | 'mid' | 'low') =>
    level === 'high'
      ? 'text-emerald-700 dark:text-emerald-400'
      : level === 'mid'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-rose-700 dark:text-rose-400';

  return (
    <div className="min-h-screen flex flex-col bg-[var(--canvas-bg)] text-[var(--ink-primary)] transition-colors duration-200">
      {/* Top Bar Contract: 3 zones, single-line controls */}
      <header className="sticky top-0 z-30 border-b border-[var(--hairline)] bg-[var(--canvas-bg)]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0"
          >
            محاكي مجموعات التوصيل
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--ink-muted)]">
            <a
              href="#diagrams"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              المخططات
            </a>
            <a
              href="#analysis"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              الاستخدامات
            </a>
            <a
              href="#explorer"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              المستكشف
            </a>
            <a
              href="#parallel"
              className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0"
            >
              التوازي
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--hairline)] bg-[var(--panel-bg)] text-xs font-medium text-[var(--ink-primary)] hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'ورقة فاتحة' : 'مخطط داكن'}</span>
          </button>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
      >
        {/* Hero Header + Active Vector Readout */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-[var(--hairline)]">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] font-mono">
              <span>IEC 60076-11</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">{note.rarityLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans">{note.applicationTag}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink-primary)] [text-wrap:balance]">
              محاكي مجموعات التوصيل الاتجاهية للمحولات
            </h1>
          </div>

          <div className="flex items-baseline gap-3 shrink-0" dir="ltr">
            <span className="text-xs text-[var(--ink-muted)] font-sans">المجموعة</span>
            <span className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {activeCode}
            </span>
          </div>
        </section>

        {/* Control Deck: Presets + Custom Builder + Summary Strip */}
        <section className="rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] overflow-hidden">
          <div className="p-4 sm:p-5 flex flex-col xl:flex-row xl:items-end justify-between gap-5 border-b border-[var(--hairline)]">
            {/* Industrial Presets */}
            <div className="space-y-2.5 flex-1">
              <h2 className="text-xs font-semibold text-[var(--ink-muted)]">
                توصيلات صناعية شائعة
              </h2>
              <div className="flex flex-wrap gap-2">
                {VECTOR_PRESETS.map((p) => {
                  const isActive = p.label === activeCode;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handleApplyPreset(p)}
                      className={`px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-amber-500 text-slate-950 border-amber-500 font-bold'
                          : 'bg-[var(--stage-bg)] text-[var(--ink-primary)] border-[var(--hairline)] hover:border-amber-500/60'
                      }`}
                    >
                      <span dir="ltr" className="font-mono font-bold text-xs">
                        {p.label}
                      </span>
                      <span
                        className={`hidden sm:inline text-[11px] ${
                          isActive ? 'text-slate-950/75' : 'text-[var(--ink-muted)]'
                        }`}
                      >
                        {p.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Builder Controls: ALL HV/LV (D,Y,Z) + ALL 12 Clock Hours (0-11) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
              <div className="flex flex-col gap-1">
                <label htmlFor="sel-hv" className="text-[11px] text-[var(--ink-muted)]">
                  الجهد العالي (HV)
                </label>
                <select
                  id="sel-hv"
                  value={vg.hv}
                  onChange={(e) => handleHvChange(e.target.value as HvConnection)}
                  className="bg-[var(--stage-bg)] border border-[var(--hairline)] text-sky-700 dark:text-sky-400 font-mono font-semibold text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-sky-500 cursor-pointer"
                >
                  <option value="D">D · دلتا</option>
                  <option value="Y">Y · نجمة</option>
                  <option value="Z">Z · زجزاج</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="sel-lv" className="text-[11px] text-[var(--ink-muted)]">
                  الجهد المنخفض (LV)
                </label>
                <select
                  id="sel-lv"
                  value={vg.lv}
                  onChange={(e) => handleLvChange(e.target.value as LvConnection)}
                  className="bg-[var(--stage-bg)] border border-[var(--hairline)] text-amber-700 dark:text-amber-400 font-mono font-semibold text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  <option value="y">y · نجمة</option>
                  <option value="d">d · دلتا</option>
                  <option value="z">z · زجزاج</option>
                </select>
              </div>

              <div
                className={`flex flex-col gap-1 transition-opacity ${
                  hasNeutralControl ? 'opacity-100' : 'opacity-40 pointer-events-none'
                }`}
              >
                <label htmlFor="sel-neutral" className="text-[11px] text-[var(--ink-muted)]">
                  نقطة التعادل (LV)
                </label>
                <select
                  id="sel-neutral"
                  value={vg.neutral}
                  onChange={(e) => handleNeutralChange(e.target.value as NeutralOption)}
                  disabled={!hasNeutralControl}
                  className="bg-[var(--stage-bg)] border border-[var(--hairline)] text-emerald-700 dark:text-emerald-400 font-mono font-semibold text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="n">n · مُخرجة</option>
                  <option value="">بدون تعادل</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="sel-clock" className="text-[11px] text-[var(--ink-muted)]">
                  رقم الساعة (0–11)
                </label>
                <select
                  id="sel-clock"
                  dir="ltr"
                  value={vg.clock}
                  onChange={(e) => handleClockChange(parseInt(e.target.value, 10))}
                  className="bg-[var(--stage-bg)] border border-[var(--hairline)] text-[var(--ink-primary)] font-mono font-semibold text-xs rounded-lg px-2.5 py-2 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {ALL_CLOCK_HOURS.map((h) => {
                    const deg = h * 30;
                    const sameParity = validClocksForCurrent.includes(h);
                    const label =
                      h === 0
                        ? `0 (0°)${sameParity ? '' : ' •'}`
                        : h === 11
                          ? `11 (-30° / 330°)${sameParity ? '' : ' •'}`
                          : `${h} (${deg}°)${sameParity ? '' : ' •'}`;
                    return (
                      <option key={h} value={h}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          {/* Inline Educational Notice when auto-switching winding parity */}
          {switchNotice && (
            <div className="px-4 sm:px-5 py-2.5 bg-sky-500/[0.08] border-b border-[var(--hairline)] flex items-center justify-between gap-3 text-xs text-sky-800 dark:text-sky-300">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>{switchNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setSwitchNotice(null)}
                aria-label="إغلاق الملاحظة"
                className="p-1 rounded hover:bg-sky-500/15 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Flat Summary Strip separated by hairlines */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-x-reverse divide-[var(--hairline)] bg-[var(--stage-bg)]/50">
            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)]">زاوية فرق الطور</div>
              <div className="flex items-baseline gap-2 mt-1" dir="ltr">
                <span className="font-mono tabular-nums text-xl font-bold text-amber-600 dark:text-amber-400">
                  {metrics.angleDisplay}
                </span>
                <span className="font-mono text-xs text-[var(--ink-muted)]">
                  {metrics.angleSub}
                </span>
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)]">حالة الثانوي بالنسبة للابتدائي</div>
              <div className={`text-sm sm:text-base font-semibold mt-1.5 ${leadLagColorClass}`}>
                {metrics.leadLagText}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)]">
                نسبة جهد الخط (<span dir="ltr" className="font-mono">V<sub>LL2</sub> / V<sub>LL1</sub></span>)
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  dir="ltr"
                  className="font-mono tabular-nums text-lg font-bold text-sky-700 dark:text-sky-400"
                >
                  {metrics.ratioDisplay}
                </span>
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] text-[var(--ink-muted)]">قطبية الملفات</div>
              <div
                className={`text-sm sm:text-base font-semibold mt-1.5 ${
                  metrics.inverted
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-[var(--ink-primary)]'
                }`}
              >
                {metrics.polarityText}
              </div>
            </div>
          </div>
        </section>

        {/* Main 3-Panel Visual Simulation Grid */}
        <section id="diagrams" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch scroll-mt-20">
          {/* Panel 1: Winding Diagram (5 cols) */}
          <div className="lg:col-span-5 rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  01. توصيل الملفات على القلب الحديدي
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  مخطط اللوحة الاسمية الداخلي · Nameplate Wiring
                </p>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono shrink-0" dir="ltr">
                <span className="text-sky-600 dark:text-sky-400 font-semibold">HV</span>
                <span className="text-[var(--hairline)]">/</span>
                <span className="text-amber-600 dark:text-amber-400 font-semibold">LV</span>
              </div>
            </div>

            <div className="flex-1 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] blueprint-grid p-2 flex items-center justify-center">
              <WindingDiagram state={vg} />
            </div>

            <p className="text-xs leading-relaxed text-[var(--ink-muted)] pt-1 border-t border-[var(--hairline)]">
              {note.wiringNote}
            </p>
          </div>

          {/* Panel 2: Phasor Diagram (4 cols) */}
          <div className="lg:col-span-4 rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  02. مخطط المتجهات
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  توازي الملفات على نفس العمود
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuides((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] text-[var(--ink-primary)] hover:border-amber-500/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {showGuides ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showGuides ? 'إخفاء الزاوية' : 'إظهار الزاوية'}</span>
              </button>
            </div>

            <div className="flex-1 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] blueprint-grid p-2 flex items-center justify-center">
              <PhasorDiagram state={vg} showGuides={showGuides} rotationDeg={rotationDeg} />
            </div>

            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] pt-1 border-t border-[var(--hairline)]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-0.5 bg-sky-600 dark:bg-sky-400 inline-block" />
                <span>الابتدائي (HV)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-0.5 bg-amber-600 dark:bg-amber-400 inline-block" />
                <span>الثانوي (LV)</span>
              </span>
            </div>
          </div>

          {/* Panel 3: Interactive Clock Face (3 cols) */}
          <div className="lg:col-span-3 rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-4 sm:p-5 flex flex-col gap-3">
            <div>
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                03. تمثيل الساعة
              </h3>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                انقر على أي رقم (1–12) لمعاينته فوراً
              </p>
            </div>

            <div className="flex-1 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] p-2 flex items-center justify-center">
              <ClockDiagram state={vg} onSelectClock={handleClockChange} />
            </div>

            <div className="space-y-1.5 text-xs pt-1 border-t border-[var(--hairline)]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-muted)]">عقرب الدقائق (ثابت):</span>
                <span dir="ltr" className="font-mono font-semibold text-sky-600 dark:text-sky-400">
                  1U → 12
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-muted)]">عقرب الساعات (متحرك):</span>
                <span dir="ltr" className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                  {`2U → ${vg.clock}`}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Synchronized AC Waveform Oscilloscope */}
        <WaveformStrip
          state={vg}
          rotationDeg={rotationDeg}
          isPlaying={isPlaying}
          onTogglePlay={handleTogglePlay}
          onReset={handleResetWave}
        />

        {/* Comprehensive Profile: Uses + Technical Specs + Details + Parallel Check */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch scroll-mt-20" id="analysis">
          {/* Complete Engineering Profile & "بنستخدمها في إيه؟" (7 cols) */}
          <div className="lg:col-span-7 rounded-xl border border-[var(--hairline)] bg-[var(--panel-bg)] p-5 space-y-5">
            <div className="border-b border-[var(--hairline)] pb-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                  كل ما تحتاج معرفته عن <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{activeCode}</span>
                </h3>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">{note.headline}</p>
              </div>
              <span className="text-xs text-[var(--ink-muted)]">{note.rarityLabel}</span>
            </div>

            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">{note.summary}</p>

            {/* Dedicated "بنستخدمها في إيه؟" Section */}
            <div className="rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)] p-4 space-y-2.5">
              <h4 className="text-sm font-semibold text-[var(--ink-primary)]">
                بنستخدم التوصيلة دي في إيه؟ (الاستخدامات العملية)
              </h4>
              <ul className="space-y-2">
                {note.uses.map((useItem) => (
                  <li key={useItem} className="flex items-start gap-2.5 text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{useItem}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Caution Note if applicable */}
            {note.caution && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/[0.06] p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-300 leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{note.caution}</span>
              </div>
            )}

            {/* Quick Technical Properties Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)]/60">
                <div className="text-[11px] text-[var(--ink-muted)]">التوافقيات الثالثة (3rd Harmonics)</div>
                <div className={`text-xs sm:text-sm font-semibold mt-1 ${levelTone(note.specs.harmonics.level)}`}>
                  {note.specs.harmonics.label}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)]/60">
                <div className="text-[11px] text-[var(--ink-muted)]">تحمّل الأحمال غير المتزنة</div>
                <div className={`text-xs sm:text-sm font-semibold mt-1 ${levelTone(note.specs.unbalanced.level)}`}>
                  {note.specs.unbalanced.label}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)]/60">
                <div className="text-[11px] text-[var(--ink-muted)]">حالة نقطة التعادل (2N)</div>
                <div className="text-xs sm:text-sm font-semibold mt-1 text-[var(--ink-primary)]">
                  {note.specs.neutralAvailable}
                </div>
              </div>
              <div className="p-3 rounded-lg border border-[var(--hairline)] bg-[var(--stage-bg)]/60">
                <div className="text-[11px] text-[var(--ink-muted)]">تكلفة العزل واللفات</div>
                <div className="text-xs sm:text-sm font-semibold mt-1 text-[var(--ink-primary)]">
                  {note.specs.insulationCost}
                </div>
              </div>
            </div>

            {/* Key Engineering Points */}
            <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
              {note.points.map((pt, idx) => (
                <div key={pt.title} className="py-3 flex gap-3">
                  <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)] pt-0.5 shrink-0">
                    {`0${idx + 1}`}
                  </span>
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[var(--ink-primary)]">
                      {pt.title}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                      {pt.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Clickable Compatible Parallel Twins */}
            <div className="pt-2 border-t border-[var(--hairline)] flex flex-wrap items-center gap-2">
              <span className="text-xs text-[var(--ink-muted)]">مجموعات متوافقة زاويةً للربط بالتوازي:</span>
              {note.specs.compatibleTwins.map((twin) => (
                <button
                  key={twin}
                  type="button"
                  onClick={() => handleSelectTwin(twin)}
                  dir="ltr"
                  className="px-2.5 py-1 rounded-md border border-[var(--hairline)] bg-[var(--stage-bg)] text-xs font-mono font-semibold text-sky-700 dark:text-sky-400 hover:border-amber-500/60 cursor-pointer transition-colors"
                >
                  {twin}
                </button>
              ))}
            </div>
          </div>

          {/* Parallel Checker (5 cols) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 flex flex-col [&>*]:flex-1">
              <ParallelChecker
                result={parallelResult}
                tr2Code={parTr2}
                onChangeTr2={setParTr2}
              />
            </div>
          </div>
        </section>

        {/* Full 48-Combination Vector Group Explorer */}
        <VectorExplorer
          activeCode={activeCode}
          onSelect={(next) => {
            setSwitchNotice(null);
            setVg(next);
          }}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--hairline)] py-4 mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span>أداة تفاعلية لهندسة القوى الكهربائية</span>
          <span dir="ltr" className="font-mono">
            IEC 60076-11 · Transformer Vector Groups
          </span>
        </div>
      </footer>
    </div>
  );
}
