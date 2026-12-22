export type HvConnection = 'D' | 'Y' | 'Z';
export type LvConnection = 'y' | 'd' | 'z';
export type NeutralOption = 'n' | '';

export interface VectorGroupState {
  hv: HvConnection;
  lv: LvConnection;
  neutral: NeutralOption;
  clock: number;
}

export interface VectorGroupPreset extends VectorGroupState {
  label: string;
  tag: string;
}

export const VECTOR_PRESETS: VectorGroupPreset[] = [
  { label: 'Dyn11', tag: 'القياسي · ABB 1600', hv: 'D', lv: 'y', neutral: 'n', clock: 11 },
  { label: 'Dyn1', tag: 'تأخر 30°', hv: 'D', lv: 'y', neutral: 'n', clock: 1 },
  { label: 'Dyn5', tag: 'ABB 1000 · معكوس', hv: 'D', lv: 'y', neutral: 'n', clock: 5 },
  { label: 'Yyn0', tag: 'نجمة-نجمة 0°', hv: 'Y', lv: 'y', neutral: 'n', clock: 0 },
  { label: 'Yyn6', tag: 'معكوس 180°', hv: 'Y', lv: 'y', neutral: 'n', clock: 6 },
  { label: 'Yd11', tag: 'محطات الرفع', hv: 'Y', lv: 'd', neutral: '', clock: 11 },
  { label: 'Yd1', tag: 'رفع 30°', hv: 'Y', lv: 'd', neutral: '', clock: 1 },
  { label: 'Dd0', tag: 'دلتا-دلتا', hv: 'D', lv: 'd', neutral: '', clock: 0 },
  { label: 'Dzn0', tag: 'زجزاج 0°', hv: 'D', lv: 'z', neutral: 'n', clock: 0 },
  { label: 'Yzn11', tag: 'نجمة-زجزاج', hv: 'Y', lv: 'z', neutral: 'n', clock: 11 },
];

export const ALL_CLOCK_HOURS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const PARALLEL_OPTIONS: { code: string; note: string; group: string }[] = [
  { code: 'Dyn11', note: 'ABB 1600kVA · -30°', group: 'Dyn' },
  { code: 'Dyn1', note: 'قياسي أمريكي · +30°', group: 'Dyn' },
  { code: 'Dyn5', note: 'ABB 1000kVA · +150°', group: 'Dyn' },
  { code: 'Dyn3', note: '+90°', group: 'Dyn' },
  { code: 'Dyn7', note: '-150°', group: 'Dyn' },
  { code: 'Dyn9', note: '-90°', group: 'Dyn' },
  { code: 'Yyn0', note: 'نجمة-نجمة · 0°', group: 'Yyn' },
  { code: 'Yyn2', note: '+60°', group: 'Yyn' },
  { code: 'Yyn4', note: '+120°', group: 'Yyn' },
  { code: 'Yyn6', note: 'معكوس · 180°', group: 'Yyn' },
  { code: 'Yyn8', note: '-120°', group: 'Yyn' },
  { code: 'Yyn10', note: '-60°', group: 'Yyn' },
  { code: 'Yd11', note: 'محطات رفع · -30°', group: 'Yd' },
  { code: 'Yd1', note: 'محطات رفع · +30°', group: 'Yd' },
  { code: 'Yd5', note: '+150°', group: 'Yd' },
  { code: 'Dd0', note: 'دلتا-دلتا · 0°', group: 'Dd' },
  { code: 'Dd2', note: '+60°', group: 'Dd' },
  { code: 'Dd4', note: '+120°', group: 'Dd' },
  { code: 'Dd6', note: 'معكوس · 180°', group: 'Dd' },
  { code: 'Dd8', note: '-120°', group: 'Dd' },
  { code: 'Dd10', note: '-60°', group: 'Dd' },
  { code: 'Dzn0', note: 'دلتا-زجزاج · 0°', group: 'Dzn' },
  { code: 'Dzn6', note: 'دلتا-زجزاج · 180°', group: 'Dzn' },
  { code: 'Yzn11', note: 'نجمة-زجزاج · -30°', group: 'Yzn' },
  { code: 'Yzn5', note: 'نجمة-زجزاج · +150°', group: 'Yzn' },
];

/**
 * IEC 60076-11 parity rule:
 * - Same group (Yy, Dd, Dz, Zd) -> Even clock hours (0, 2, 4, 6, 8, 10)
 * - Mixed group (Dy, Yd, Yz, Zy, Zz*) -> Odd clock hours (1, 3, 5, 7, 9, 11)
 *   Wait: Let's verify exact IEC 60076-11 parity!
 *   - Y/y: 0° base -> EVEN (0,2,4,6,8,10)
 *   - D/d: 0° base -> EVEN (0,2,4,6,8,10)
 *   - Z/z: 0° base (each z shifts ±30° relative to same limb, two z cancel out to even!) -> EVEN
 *   - D/y & Y/d: ±30° base -> ODD (1,3,5,7,9,11)
 *   - D/z & Z/d: D shifts ±30°, z shifts ±30° -> sum is 0° or ±60° -> EVEN (0,2,4,6,8,10)
 *   - Y/z & Z/y: Y is 0°, z shifts ±30° -> ODD (1,3,5,7,9,11)
 */
function parityClass(conn: string): 'A' | 'B' {
  const lower = conn.toLowerCase();
  // D and z both shift phase by ±30° relative to Y/y; Y/y is reference 'A'
  return lower === 'y' ? 'A' : 'B';
}

export function getValidClocks(hv: HvConnection, lv: LvConnection): number[] {
  const isEven = parityClass(hv) === parityClass(lv);
  return isEven ? [0, 2, 4, 6, 8, 10] : [1, 3, 5, 7, 9, 11];
}

export function supportsNeutral(lv: LvConnection): boolean {
  return lv === 'y' || lv === 'z';
}

export function getVectorGroupCode(state: VectorGroupState): string {
  const nPart = supportsNeutral(state.lv) ? state.neutral : '';
  return `${state.hv}${state.lv}${nPart}${state.clock}`;
}

export function isLvPolarityInverted(clock: number): boolean {
  return [4, 5, 6, 7, 8].includes(clock);
}

/**
 * When a user clicks ANY clock hour (0..11) even if it has the opposite parity
 * from the current HV/LV combination, automatically adjust LV winding type
 * to preserve physical IEC 60076-11 accuracy and explain the change clearly.
 */
export function resolveClockSelection(
  current: VectorGroupState,
  targetClock: number
): { nextState: VectorGroupState; switchedMessage: string | null } {
  const validNow = getValidClocks(current.hv, current.lv);
  if (validNow.includes(targetClock)) {
    return {
      nextState: { ...current, clock: targetClock },
      switchedMessage: null,
    };
  }

  // Need opposite parity on LV winding
  let nextLv: LvConnection;
  if (current.lv === 'y') {
    nextLv = 'd';
  } else if (current.lv === 'd') {
    nextLv = 'y';
  } else {
    // current.lv === 'z' (parity B), flip to 'y' (parity A)
    nextLv = 'y';
  }

  const nextNeutral: NeutralOption = supportsNeutral(nextLv)
    ? current.neutral || 'n'
    : '';
  const nextState: VectorGroupState = {
    ...current,
    lv: nextLv,
    neutral: nextNeutral,
    clock: targetClock,
  };
  const nextCode = getVectorGroupCode(nextState);
  const isEvenTarget = targetClock % 2 === 0;
  const lvLabel = nextLv === 'y' ? 'نجمة (y)' : nextLv === 'd' ? 'دلتا (d)' : 'زجزاج (z)';

  return {
    nextState,
    switchedMessage: `الساعة ${targetClock} (${isEvenTarget ? 'رقم زوجي' : 'رقم فردي'}) تتطلب توصيلة مختلفة في الثانوي؛ تم التبديل تلقائياً إلى ${lvLabel} لإظهار المجموعة ${nextCode} بدقة هندسية.`,
  };
}

export function getPhaseMetrics(state: VectorGroupState) {
  const c = state.clock;
  const lagDeg = c * 30;
  const leadDeg = (360 - lagDeg) % 360;

  let angleDisplay = '';
  let angleSub = '';
  let leadLagText = '';
  let leadLagTone: 'cyan' | 'rose' | 'emerald' | 'amber' = 'emerald';

  if (c === 0) {
    angleDisplay = '0°';
    angleSub = 'In-Phase';
    leadLagText = 'متطابق في الطور تماماً (0°)';
    leadLagTone = 'cyan';
  } else if (c === 6) {
    angleDisplay = '180°';
    angleSub = 'Out-of-Phase';
    leadLagText = 'معكوس الطور تماماً (180°)';
    leadLagTone = 'rose';
  } else if (c > 6) {
    angleDisplay = `-${leadDeg}°`;
    angleSub = `أو +${lagDeg}° Lag`;
    leadLagText = `يتقدم على الابتدائي بـ ${leadDeg}° (Lead)`;
    leadLagTone = 'emerald';
  } else {
    angleDisplay = `+${lagDeg}°`;
    angleSub = 'Lag';
    leadLagText = `يتأخر عن الابتدائي بـ ${lagDeg}° (Lag)`;
    leadLagTone = 'amber';
  }

  let ratioDisplay = '1 / a';
  let ratioFormulaNote = 'نسبة لفات الملف الواحد a = N₁ / N₂';
  if (state.hv === 'D' && state.lv === 'y') {
    ratioDisplay = '√3 / a';
    ratioFormulaNote = 'رفع جهد الخط بعامل √3 مقارنة بنسبة اللفات';
  } else if (state.hv === 'Y' && state.lv === 'd') {
    ratioDisplay = '1 / (√3 · a)';
    ratioFormulaNote = 'خفض جهد الخط بعامل √3 مقارنة بنسبة اللفات';
  } else if (state.hv === 'Y' && state.lv === 'z') {
    ratioDisplay = '√3 / (2 · a)';
    ratioFormulaNote = 'ملف الزجزاج يضيف عامل √3/2 لكل فاز';
  } else if (state.hv === 'D' && state.lv === 'z') {
    ratioDisplay = '3 / (2 · a)';
    ratioFormulaNote = 'دمج دلتا الابتدائي مع زجزاج الثانوي';
  } else if (state.hv === 'Z' && state.lv === 'y') {
    ratioDisplay = '2 / (√3 · a)';
    ratioFormulaNote = 'نسبة لفات الزجزاج في الابتدائي إلى نجمة الثانوي';
  } else if (state.hv === 'Z' && state.lv === 'd') {
    ratioDisplay = '2 / (3 · a)';
    ratioFormulaNote = 'نسبة لفات الزجزاج في الابتدائي إلى دلتا الثانوي';
  }

  const inverted = isLvPolarityInverted(c);
  const polarityText = inverted ? 'قطبية معكوسة (عكس 180°)' : 'قطبية قياسية (Standard)';

  return {
    lagDeg,
    leadDeg,
    angleDisplay,
    angleSub,
    leadLagText,
    leadLagTone,
    ratioDisplay,
    ratioFormulaNote,
    inverted,
    polarityText,
  };
}

export interface TechnicalSpecs {
  harmonics: { label: string; level: 'high' | 'mid' | 'low' };
  unbalanced: { label: string; level: 'high' | 'mid' | 'low' };
  neutralAvailable: string;
  popularity: string;
  insulationCost: string;
  compatibleTwins: string[];
}

export interface EngineeringNote {
  headline: string;
  summary: string;
  rarityLabel: string;
  tone: 'amber' | 'rose' | 'cyan' | 'emerald' | 'slate';
  wiringNote: string;
  applicationTag: string;
  uses: string[];
  points: { title: string; body: string }[];
  specs: TechnicalSpecs;
  caution?: string;
}

function getConnNameAr(conn: HvConnection | LvConnection): string {
  const lower = conn.toLowerCase();
  if (lower === 'd') return 'دلتا (Delta)';
  if (lower === 'y') return 'نجمة (Star)';
  return 'زجزاج (Zigzag)';
}

function buildCompatibleTwins(clock: number): string[] {
  const families =
    clock % 2 === 0 ? ['Dd', 'Yyn', 'Dzn', 'Zyn'] : ['Dyn', 'Yd', 'Yzn', 'Zd'];
  return families.map((f) => `${f}${clock}`);
}

export function getEngineeringNote(state: VectorGroupState): EngineeringNote {
  const code = getVectorGroupCode(state);
  const hvName = getConnNameAr(state.hv);
  const lvName = getConnNameAr(state.lv);
  const hasDelta = state.hv === 'D' || state.lv === 'd';
  const hasZigzag = state.hv === 'Z' || state.lv === 'z';
  const hasNeutral = supportsNeutral(state.lv) && state.neutral === 'n';
  const lagDeg = state.clock * 30;
  const leadDeg = (360 - lagDeg) % 360;
  const twins = buildCompatibleTwins(state.clock).filter((t) => t !== code);

  // Curated exact overrides for the most critical real-world groups
  const exactMap: Record<string, Partial<EngineeringNote>> = {
    Dyn11: {
      headline: 'المعيار القياسي لمحولات التوزيع الصناعية',
      summary:
        'أكثر توصيلات المحولات انتشاراً في مصر وأوروبا والعالم لمحولات خفض الجهد (مثل محول ABB 1600kVA بجهد 11kV / 400V).',
      rarityLabel: 'شائع جداً · المعيار القياسي',
      tone: 'amber',
      applicationTag: 'شبكات التوزيع · 11kV / 400V',
      wiringNote:
        'توصيل Dyn11 (مطابق للوحة ABB 1600kVA): في الثانوي النجمة، قُصرت الأطراف العلوية معاً لتكوين نقطة التعادل 2N، بينما قُفلت دلتا الابتدائي بربط نهاية كل ملف ببداية الملف التالي لليمين.',
      uses: [
        'توزيع الكهرباء في المصانع والمستشفيات والأبراج السكنية (11kV أو 22kV إلى 400V).',
        'تغذية أحمال مختلطة ثلاثية الطور (محركات 400V) وأحادية الطور (إنارة وأجهزة 230V) معاً.',
        'مشاركة القدرة على التوازي في غرف المحولات القياسية الموحدة.',
        'الشبكات ذات الأحمال الإلكترونية غير الخطية (مغيرات السرعة VFDs وأجهزة UPS) لحبس التوافقيات الثالثة.',
      ],
      points: [
        {
          title: 'حبس التوافقيات الثالثة (3rd Harmonics)',
          body: 'توصيلة الدلتا في الابتدائي توفر مساراً مغلقاً لدوران تيارات التوافقيات الثالثة، مما يمنع تشوه موجة الجهد في الشبكة.',
        },
        {
          title: 'تغذية الأحمال غير المتزنة بكفاءة',
          body: 'نقطة التعادل المؤرضة (n) في الثانوي تحافظ على ثبات جهد الفازات حتى مع اختلاف الأحمال بين U وV وW.',
        },
        {
          title: 'إزاحة الطور القياسية',
          body: 'يتقدم جهد الثانوي على الابتدائي بزاوية 30° (الساعة 11) وفق العرف القياسي في شبكات IEC.',
        },
      ],
    },
    Dyn5: {
      headline: 'توصيل معكوس القطبية بزاوية 150° تأخراً',
      summary:
        'مطابق تماماً لـ Dyn11 كهربائياً (مثل محول ABB 1000kVA)، لكن تم قصر الأطراف السفلية للنجمة بدلاً من العلوية مما يقلبه 180°.',
      rarityLabel: 'مستخدم بمصانع محددة · قطبية معكوسة',
      tone: 'rose',
      applicationTag: 'تشغيل منفرد · معكوس Dyn11',
      wiringNote:
        'توصيل Dyn5 (مطابق للوحة ABB 1000kVA): نزل خط التعادل 2N لقصر الأطراف السفلية بدلاً من العلوية، ما يقلب قطبية الثانوي بزاوية 180° (11 - 6 = 5).',
      uses: [
        'تغذية لوحات ومصانع قائمة منفردة تماماً بنفس كفاءة Dyn11 (محركات 400V وأحمال إنارة 230V).',
        'الربط على التوازي مع محولات قديمة بنفس اللوحة الاسمية Dyn5 فقط.',
        'تطبيقات خاصة في شبكات ألمانيا وأوروبا الشرقية القديمة وبعض محولات التصدير.',
      ],
      points: [
        {
          title: 'لماذا الرقم 5 تحديداً؟',
          body: 'عكس أطراف النجمة يضيف إزاحة قدرها 180° (6 ساعات)، وبما أن 11 - 6 = 5، يشير عقرب الساعات إلى الرقم 5 (150° Lag).',
        },
        {
          title: 'تشغيل طبيعي منفرداً',
          body: 'الأحمال العادية والمحركات لا تتأثر بقيمة الزاوية المطلقة بين الابتدائي والثانوي طالما تتابع الفازات صحيح.',
        },
      ],
      caution:
        'تحذير حرج: يستحيل ربط محول Dyn5 على التوازي مع محول Dyn11 لأن فرق الزاوية 180° يولّد جهد قصر 200% من الجهد الاسمي.',
    },
    Dyn1: {
      headline: 'المعيار الأمريكي وتطبيقات التقويم 12 نبضة',
      summary:
        'شائع في شبكات أمريكا الشمالية ويُستخدم عالمياً بجانب محولات Dyn11 لتغذية مقومات القدرة الكبيرة.',
      rarityLabel: 'شائع عالمياً · ANSI/IEEE',
      tone: 'cyan',
      applicationTag: '12-Pulse Rectifiers · توزيع أمريكي',
      wiringNote:
        'توصيل Dyn1: النجمة في الثانوي قياسية (التعادل بالأعلى)، لكن عُكس اتجاه قفل حلقة الدلتا في الابتدائي، ما يجعل جهد الثانوي يتأخر بزاوية 30° (الساعة 1).',
      uses: [
        'محولات التوزيع القياسية في شبكات أمريكا الشمالية وبعض المنشآت النفطية.',
        'تغذية مقومات القدرة 12 نبضة (12-Pulse Drives / Rectifiers) بالتكامل مع محول Dyn11 لإلغاء التوافقيات من الرتبة 5 و7.',
        'أنظمة الجر الكهربائي ومحطات التحليل الكهربائي والأفران الصناعية عالية التيار.',
      ],
      points: [
        {
          title: 'الفرق الجوهري عن Dyn11',
          body: 'عُكس ترتيب قفل أضلاع الدلتا في الابتدائي، فيتأخر جهد الثانوي بـ 30° (الساعة 1) بدلاً من التقدم بـ 30°.',
        },
        {
          title: 'خفض التشوه التوافقي',
          body: 'تشغيل محول Dyn1 بجانب Dyn11 أو Yyn0 يولّد فرقاً طورياً ينقسم به الحمل بين مجموعتين من المقومات فتُحذف توافقيات خطيرة.',
        },
      ],
    },
    Yyn0: {
      headline: 'توصيل نجمة-نجمة متطابق الطور',
      summary:
        'بسيط التكلفة ومنخفض العزل، يُستخدم في القدرات الصغيرة والمتوسطة عندما تكون الأحمال متزنة غالباً.',
      rarityLabel: 'شائع للقدرات الصغيرة',
      tone: 'cyan',
      applicationTag: 'أحمال متزنة · قدرات صغيرة',
      wiringNote:
        'توصيل Yyn0: كلا ملفي الابتدائي والثانوي موصلان بنجمة قياسية متفقة القطبية، فتقع جميع متجهات الفاز على نفس المحاور دون إزاحة زاوية.',
      uses: [
        'محولات التوزيع الصغيرة في الشبكات الريفية أو الأحمال المتزنة (حتى 500kVA غالباً).',
        'محولات الربط البيني عند الحاجة إلى تأريض كلا الجانبين بدون إزاحة زاوية.',
        'دوائر القياس والاختبار التي تتطلب تطابق الطور تماماً (0°) بين الدخل والخرج.',
      ],
      caution:
        'تجنّبه في المصانع ذات الأحمال غير المتزنة العالية أو التوافقيات الثالثة القوية لعدم وجود ملف دلتا.',
    },
    Yd11: {
      headline: 'الخيار الأول لمحطات التوليد والرفع',
      summary:
        'التوصيل الأشهر في محولات الرفع (Step-Up) لنقل طاقة المولدات إلى شبكات الجهد العالي والفائق.',
      rarityLabel: 'قياسي في محطات التوليد',
      tone: 'emerald',
      applicationTag: 'محطات التوليد · Step-Up',
      wiringNote:
        'توصيل Yd11: ملفات الجهد العالي موصلة نجمة لتأريض التعادل وتخفيف جهد العزل، بينما يشكل الثانوي دلتا تعطي تقدماً طورياً بزاوية 30°.',
      uses: [
        'محولات رفع الجهد في محطات التوليد الحرارية والغازية والمائية (GSU Transformers).',
        'ربط محطات الطاقة الشمسية وطاقة الرياح بشبكات النقل العالية (66kV / 220kV / 500kV).',
        'محطات خفض الجهد العالي التي لا تحتاج سلك تعادل في جانب الثانوي.',
      ],
    },
    Yd1: {
      headline: 'محولات رفع بإزاحة متأخرة 30°',
      summary:
        'يمتلك نفس مزايا العزل والتأريض في Yd11 مع عكس اتجاه حلقة الدلتا ليتأخر الثانوي بزاوية 30°.',
      rarityLabel: 'شائع بمحطات النقل',
      tone: 'cyan',
      applicationTag: 'شبكات النقل · 30° Lag',
      wiringNote:
        'توصيل Yd1: النجمة في الجهد العالي قياسية، وعُكس اتجاه إغلاق دلتا الجهد المنخفض ليشير المتجه 2U إلى الساعة 1.',
      uses: [
        'محطات الرفع والنقل التي تتطلب تطابقاً طورياً مع شبكة قائمة تعمل بالزاوية +30°.',
        'مشاريع الربط الكهربائي الإقليمي والمقومات الصناعية متعددة النبضات.',
      ],
    },
    Dd0: {
      headline: 'توصيل دلتا-دلتا متطابق الطور',
      summary:
        'توصيل صناعي متين للأحمال ثلاثية الطور النقية التي لا تحتاج إلى سلك تعادل، ويسمح بالتشغيل في الطوارئ بنظام V-V.',
      rarityLabel: 'شائع للأحمال الصناعية 3 فاز',
      tone: 'cyan',
      applicationTag: 'أحمال 3 فاز · Open-Delta',
      wiringNote:
        'توصيل Dd0: كلا ملفي الجهد العالي والمنخفض مقفلان بدلتا بنفس الاتجاه، لذا تتطابق جميع المتجهات دون فرق زاوية.',
      uses: [
        'تغذية المحركات الحثية الكبيرة والضواغط والأفران الصناعية (3 فاز بدون نيوترال).',
        'الأنظمة الحرجة التي تحتاج ميزة الدلتا المفتوحة (Open-Delta V-V) للعمل بـ 57.7% من القدرة عند عطل أحد الملفات.',
        'محولات العزل المتماثلة في المصانع التي تتطلب تطابق الطور 0°.',
      ],
    },
    Dzn0: {
      headline: 'دلتا-زجزاج لمكافحة عدم الاتزان والتوافقيات',
      summary:
        'يجمع قوة دلتا الابتدائي مع قدرة الزجزاج الفائقة في موازنة التيارات غير المتزنة وتقليل انحراف التعادل.',
      rarityLabel: 'متخصص للأحمال غير المتزنة',
      tone: 'emerald',
      applicationTag: 'تأريض وموازنة · 0°',
      wiringNote:
        'توصيل Dzn0: ينقسم كل ملف في الثانوي إلى نصفين متعاكسين موصلين بين عمودين مختلفين (زجزاج)، ما يُلغي تأثير عدم الاتزان ويطابق الطور 0°.',
      uses: [
        'تغذية الشبكات ذات عدم الاتزان الشديد جداً (الأحياء السكنية، الإنارة العامة، محولات اللحام).',
        'توفير نقطة تعادل صناعية قوية لتأريض أنظمة الجهد المتوسط والمنخفض.',
        'المرافق الصناعية التي تطلب توافق طور 0° مع كفاءة عالية ضد التوافقيات الثلاثية.',
      ],
    },
    Yzn11: {
      headline: 'نجمة-زجزاج للأحمال غير المتزنة الصغيرة',
      summary:
        'الأفضل لمحولات التوزيع الصغيرة (أقل من 250kVA) لتقليل إزاحة نقطة التعادل ومنع مشاكل التوافقيات الثلاثية.',
      rarityLabel: 'ممتاز للقدرات الصغيرة',
      tone: 'emerald',
      applicationTag: 'قدرات صغيرة · أحمال غير متزنة',
      wiringNote:
        'توصيل Yzn11: الابتدائي نجمة والثانوي زجزاج مقسم على الأعمدة، ما يلغي تشوه التوافقيات الثالثة ويُقدم جهد الثانوي بزاوية 30°.',
      uses: [
        'محولات توزيع الشبكات الريفية والقرى ذات الأحمال أحادية الطور غير المتزنة (عادةً 50–250kVA).',
        'محولات الخدمة المساعدة في المحطات الفرعية ومحطات الضخ الصغيرة.',
        'تشغيلها على التوازي مع محولات Dyn11 عند تطابق الجهد والمعاوقة (Z%).',
      ],
    },
  };

  // Dynamic comprehensive fallback for ANY of the 36+ remaining valid combinations!
  const dynamicUses: string[] = [];
  if (state.hv === 'D' && state.lv === 'y') {
    dynamicUses.push('توزيع الجهد المتوسط إلى المنخفض مع إمكانية تأريض التعادل وحبس التوافقيات الثالثة في الابتدائي.');
    dynamicUses.push(
      `مناسبة لتطبيقات مقومات القدرة متعددة النبضات (12/18/24 Pulse) عند دمجها مع محول بإزاحة ${((state.clock + 1) % 12) * 30}° أو ${((state.clock + 11) % 12) * 30}°.`
    );
    dynamicUses.push(
      `تُستخدم للربط على التوازي مع محولات قائمة أو شبكات مصانع مصممة خصيصاً على رقم الساعة ${state.clock}.`
    );
  } else if (state.hv === 'Y' && state.lv === 'd') {
    dynamicUses.push('محولات رفع الجهد في محطات التوليد والطاقة المتجددة لتخفيض تكلفة عزل جانب الجهد العالي.');
    dynamicUses.push('ربط شبكات النقل العالية بأحمال صناعية ثلاثية الطور لا تحتاج إلى سلك تعادل.');
    dynamicUses.push(
      `مطابقة زاوية ربط محولات قائمة تعمل بنفس رقم الساعة ${state.clock} (أو فرق 120°/60° في تطبيقات المقومات).`
    );
  } else if (state.hv === 'Y' && state.lv === 'y') {
    dynamicUses.push('محولات الربط البيني (Interconnecting) عند الحاجة إلى نقاط تعادل في الجانبين بأقل تكلفة عزل.');
    dynamicUses.push('أحمال متزنة قليلة التوافقيات الثالثة عندما يكون رقم الساعة ' + state.clock + ' مطلوباً من الشبكة.');
    if (state.clock === 6) {
      dynamicUses.push('تطبيقات اختبار وعكس القطبية الكامل 180° دون تبديل الأسلاك الخارجية.');
    }
  } else if (state.hv === 'D' && state.lv === 'd') {
    dynamicUses.push('تغذية المحركات الكبيرة والأفران الصناعية وأحمال 3 فاز النقية بدون تعادل.');
    dynamicUses.push('دوائر الطوارئ التي قد تحتاج لتشغيل المحول بنظام الدلتا المفتوحة (Open-Delta V-V).');
    if (state.clock === 2 || state.clock === 4 || state.clock === 8 || state.clock === 10) {
      dynamicUses.push('إحداث إزاحة طور خاصة (60° أو 120°) لمقومات القدرة الصناعية أو تزامن شبكتين.');
    }
  } else if (hasZigzag) {
    dynamicUses.push('معالجة الأحمال شديدة عدم الاتزان دون انحراف جهد الفازات أو ارتفاع حرارة القلب الحديدي.');
    dynamicUses.push('إنشاء نقطة تعادل مؤرضة (Earthing / Neutral Transformer) في الشبكات الصناعية غير المؤرضة.');
    dynamicUses.push('تخفيض التوافقيات الثالثة في محولات القدرات الصغيرة والمتوسطة وتغذية أجهزة القياس والتحكم.');
  }

  let rarityLabel = 'توصيل غير قياسي · استخدام متخصص';
  if (['Dyn11', 'Dyn1', 'Yd11', 'Yd1', 'Yyn0', 'Dd0'].includes(code)) {
    rarityLabel = 'توصيل قياسي شائع';
  } else if (['Dyn5', 'Yyn6', 'Dd6', 'Dzn0', 'Yzn11', 'Yzn5'].includes(code)) {
    rarityLabel = 'مستخدم في تطبيقات محددة';
  } else if (state.clock === 3 || state.clock === 9) {
    rarityLabel = 'توصيل نادر · فرق 90° (مقومات/تحكم)';
  } else if (state.clock === 2 || state.clock === 4 || state.clock === 8 || state.clock === 10) {
    rarityLabel = 'إزاحة طور خاصة (مضاعفات 60°)';
  }

  const baseNote: EngineeringNote = {
    headline: `توصيل ${hvName} إلى ${lvName} عند الساعة ${state.clock}`,
    summary:
      state.clock === 0
        ? `تتطابق جميع متجهات الجهد الابتدائي والثانوي تماماً (0°) مع توصيل ${hvName} في الجهد العالي و${lvName} في الجهد المنخفض.`
        : state.clock === 6
          ? `يعكس هذا التوصيل اتجاه جهد الثانوي بمقدار 180° كاملة عن الابتدائي (قطبية معكوسة) مع توصيل ${hvName} إلى ${lvName}.`
          : `يُحدث هذا التوصيل فرق طور قدره ${state.clock > 6 ? `-${leadDeg}° (تقدم)` : `+${lagDeg}° (تأخر)`} بين الجهد الثانوي (${lvName}) والابتدائي (${hvName}).`,
    rarityLabel,
    tone: state.clock === 6 || state.clock === 5 || state.clock === 7 ? 'rose' : hasZigzag ? 'emerald' : 'slate',
    wiringNote: `الابتدائي موصل ${hvName} والثانوي موصل ${lvName}${hasNeutral ? ' مع إخراج نقطة التعادل 2N' : ' بدون تعادل مُخرج'}. ${
      isLvPolarityInverted(state.clock)
        ? 'تم عكس أطراف الثانوي (قطبية معكوسة 180° مقارنة بالتوصيل القياسي).'
        : 'القطبية القياسية: النقطة (•) في أعلى الملفات تحدد نفس اتجاه الجهد اللحظي.'
    }${
      hasZigzag
        ? ' في ملف الزجزاج ينقسم كل ملف إلى نصفين متعاكسين مربوطين بين عمودين متجاورين لموازنة التيار.'
        : ''
    }`,
    applicationTag:
      state.clock === 3 || state.clock === 9
        ? 'إزاحة 90° · مقومات وتطبيقات خاصة'
        : hasZigzag
          ? 'موازنة الأحمال غير المتزنة'
          : `${hvName} → ${lvName} · ${lagDeg}°`,
    uses: dynamicUses,
    points: [
      {
        title: 'دوران الزاوية حسب رقم الساعة',
        body: `كل ساعة تمثل 30° في اتجاه عقارب الساعة. رقم الساعة ${state.clock} يعني إزاحة قدرها ${lagDeg}° تأخراً عن 1U (أو ${leadDeg}° تقدماً).`,
      },
      {
        title: 'معالجة التوافقيات الثالثة',
        body: hasDelta
          ? 'وجود ملف دلتا يوفر مساراً مغلقاً لدوران التوافقيات الثالثة ويمنع تشوه موجة الجهد.'
          : hasZigzag
            ? 'تقسيم لفات الزجزاج يلغي الفيض المغناطيسي الناتج عن التوافقيات الثالثة داخل كل عمود.'
            : 'غياب الدلتا أو الزجزاج يجعل هذا التوصيل أكثر عرضة لمرور التوافقيات الثالثة عند تغذية أحمال غير خطية.',
      },
      {
        title: 'البدائل المتوافقة على التوازي',
        body: `تتطابق هذه المجموعة زاويةً مع: ${twins.join('، ')} (شريطة تساوي نسبة التحويل ومعاوقة القصر Z% وتتابع الفازات).`,
      },
    ],
    specs: {
      harmonics: hasDelta
        ? { label: 'ممتاز (حبس بالدلتا)', level: 'high' }
        : hasZigzag
          ? { label: 'جيد جداً (إلغاء بالزجزاج)', level: 'high' }
          : { label: 'ضعيف (بدون دلتا)', level: 'low' },
      unbalanced: hasZigzag
        ? { label: 'فائق (الأفضل عالمياً)', level: 'high' }
        : hasDelta && hasNeutral
          ? { label: 'ممتاز (دلتا + نيوترال)', level: 'high' }
          : hasNeutral
            ? { label: 'محدود (انحراف التعادل)', level: 'mid' }
            : { label: 'غير مخصص للأحمال الأحادية', level: 'low' },
      neutralAvailable: hasNeutral
        ? 'متاح ومؤرض (2N)'
        : supportsNeutral(state.lv)
          ? 'مغلق داخلياً (غير مُخرج)'
          : 'غير متاح (ملف دلتا)',
      popularity: rarityLabel,
      insulationCost:
        state.hv === 'Y'
          ? 'اقتصادي (جهد الملف = VLL / √3)'
          : state.hv === 'Z'
            ? 'أعلى (+15% لفات نحاس إضافية)'
            : 'أعلى (جهد الملف = VLL الكامل)',
      compatibleTwins: twins,
    },
    caution:
      isLvPolarityInverted(state.clock)
        ? `انتبه: رقم الساعة ${state.clock} يمثّل قطبية معكوسة؛ تأكد من عدم ربطه على التوازي مع التوصيلات القياسية (0 أو 1 أو 11).`
        : state.clock === 3 || state.clock === 9
          ? `انتبه: إزاحة 90° غير متوافقة إطلاقاً مع المحولات القياسية 0° أو ±30° وتحتاج لتنسيق خاص مع الشبكة.`
          : undefined,
  };

  const override = exactMap[code];
  if (!override) return baseNote;

  return {
    ...baseNote,
    ...override,
    specs: baseNote.specs,
  };
}

export interface ParallelCheckResult {
  tr1Code: string;
  tr2Code: string;
  tr1Clock: number;
  tr2Clock: number;
  angleDiff: number;
  circulatingVoltagePct: number;
  isSafe: boolean;
  sameWindingType: boolean;
}

export function getParallelCheck(state: VectorGroupState, tr2Code: string): ParallelCheckResult {
  const tr1Code = getVectorGroupCode(state);
  const tr1Clock = state.clock;
  const match = tr2Code.match(/(\d+)$/);
  const tr2Clock = match ? parseInt(match[1], 10) : 0;

  const hourDiff = Math.abs(tr1Clock - tr2Clock);
  const minHourDiff = Math.min(hourDiff, 12 - hourDiff);
  const angleDiff = minHourDiff * 30;
  const circulatingVoltagePct = Math.round(200 * Math.sin(((angleDiff * Math.PI) / 180) / 2));

  const tr1Family = tr1Code.replace(/n?\d+$/, '');
  const tr2Family = tr2Code.replace(/n?\d+$/, '');

  return {
    tr1Code,
    tr2Code,
    tr1Clock,
    tr2Clock,
    angleDiff,
    circulatingVoltagePct,
    isSafe: angleDiff === 0,
    sameWindingType: tr1Family === tr2Family,
  };
}
