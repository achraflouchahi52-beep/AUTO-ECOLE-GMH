import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Car,
  Plus,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
  Users,
  Wallet,
} from 'lucide-react';
import { FinanceEntry, PaymentMethod, Trainee } from '../types';

interface FinanceAndStatsViewProps {
  mode: 'income' | 'expenses' | 'stats';
  trainees: Trainee[];
  financeEntries: FinanceEntry[];
  onAddFinanceEntry: (entry: Omit<FinanceEntry, 'id'>) => void;
  onDeleteFinanceEntry: (id: string) => void;
  onBack: () => void;
  onSelectTrainee: (id: string) => void;
}

const METHODS: PaymentMethod[] = ['نقدي', 'تحويل بنكي', 'شيك', 'بطاقة بنكية'];

export const FinanceAndStatsView: React.FC<FinanceAndStatsViewProps> = ({
  mode,
  trainees,
  financeEntries,
  onAddFinanceEntry,
  onDeleteFinanceEntry,
  onBack,
  onSelectTrainee,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(mode === 'expenses' ? 'وقود وصيانة' : 'حصص إضافية');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState<PaymentMethod>('نقدي');

  const traineePayments = useMemo(() => {
    return trainees
      .flatMap((t) =>
        t.payments.map((p) => ({
          ...p,
          traineeId: t.id,
          traineeName: t.arabicName,
          licenseType: t.licenseType,
        }))
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [trainees]);

  const extraIncome = useMemo(
    () => financeEntries.filter((e) => e.type === 'income'),
    [financeEntries]
  );
  const expenses = useMemo(
    () => financeEntries.filter((e) => e.type === 'expense'),
    [financeEntries]
  );

  const totalPaymentsIncome = traineePayments.reduce((s, p) => s + p.amount, 0);
  const totalExtraIncome = extraIncome.reduce((s, e) => s + e.amount, 0);
  const totalIncome = totalPaymentsIncome + totalExtraIncome;
  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const netBalance = totalIncome - totalExpenses;

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    trainees.forEach((t) => {
      counts[t.licenseType] = (counts[t.licenseType] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [trainees]);

  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (!title.trim() || isNaN(numeric) || numeric <= 0) return;

    onAddFinanceEntry({
      type: mode === 'expenses' ? 'expense' : 'income',
      title: title.trim(),
      category,
      amount: numeric,
      date,
      method,
      addedBy: 'admin',
    });
    setTitle('');
    setAmount('');
  };

  const pageMeta = {
    income: {
      title: 'سجل المداخيل',
      subtitle: 'متابعة جميع دفعات المتدربين والمداخيل الإضافية للمؤسسة',
      gradient: 'from-emerald-700 via-emerald-600 to-teal-600',
      icon: <TrendingUp className="w-5 h-5" />,
    },
    expenses: {
      title: 'سجل المصاريف',
      subtitle: 'تتبع مصاريف الوقود، الصيانة، الكراء، والفواتير اليومية',
      gradient: 'from-rose-700 via-rose-600 to-red-600',
      icon: <TrendingDown className="w-5 h-5" />,
    },
    stats: {
      title: 'الإحصائيات ولوحة المؤشرات',
      subtitle: 'نظرة شاملة على الأداء المالي ونسب التكوين والنجاح',
      gradient: 'from-indigo-800 via-purple-700 to-violet-700',
      icon: <BarChart3 className="w-5 h-5" />,
    },
  }[mode];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#072d78] via-[#0c4ec2] to-[#08307c] py-5 px-3 sm:px-6">
      <div className="max-w-[1360px] mx-auto space-y-5">
        {/* Top Bar */}
        <div
          className={`rounded-3xl bg-gradient-to-l ${pageMeta.gradient} text-white p-5 shadow-xl flex flex-wrap items-center justify-between gap-3 border border-white/15`}
        >
          <div className="flex items-center gap-3.5">
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
              title="العودة إلى الرئيسية"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-black flex items-center gap-2">
                {pageMeta.icon}
                {pageMeta.title}
              </h1>
              <p className="text-xs text-white/85 font-semibold mt-0.5">{pageMeta.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-white/15 border border-white/20 text-left">
              <div className="text-[11px] text-white/80 font-bold">
                {mode === 'income'
                  ? 'إجمالي المداخيل'
                  : mode === 'expenses'
                  ? 'إجمالي المصاريف'
                  : 'الرصيد الصافي'}
              </div>
              <div className="text-lg font-black tabular-nums" dir="ltr">
                {(mode === 'income'
                  ? totalIncome
                  : mode === 'expenses'
                  ? totalExpenses
                  : netBalance
                ).toFixed(2)}{' '}
                DH
              </div>
            </div>
          </div>
        </div>

        {/* Income & Expenses Page Content */}
        {(mode === 'income' || mode === 'expenses') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Add New Entry Card */}
            <div className="lg:col-span-4 bg-white rounded-3xl shadow-xl p-5 space-y-4">
              <h2 className="text-base font-black text-slate-800 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600" />
                {mode === 'income' ? 'إضافة مدخول إضافي' : 'إضافة مصروف جديد'}
              </h2>

              <form onSubmit={handleSubmitEntry} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">الوصف / البيان *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      mode === 'income'
                        ? 'مثال: حصص سياقة إضافية'
                        : 'مثال: تعبئة الوقود لمركبة التدريب'
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">المبلغ (DH) *</label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      dir="ltr"
                      placeholder="300.00"
                      className="w-full px-3 py-2 text-sm font-black bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">التاريخ</label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      dir="ltr"
                      className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">الفئة</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                    >
                      {mode === 'expenses' ? (
                        <>
                          <option value="وقود وصيانة">وقود وصيانة</option>
                          <option value="كراء وفواتير">كراء وفواتير</option>
                          <option value="رواتب المدربين">رواتب المدربين</option>
                          <option value="تأمين وضرائب">تأمين وضرائب</option>
                          <option value="مصاريف أخرى">مصاريف أخرى</option>
                        </>
                      ) : (
                        <>
                          <option value="حصص إضافية">حصص إضافية</option>
                          <option value="واجبات ملفات">واجبات ملفات</option>
                          <option value="مداخيل متنوعة">مداخيل متنوعة</option>
                        </>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">طريقة الأداء</label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                      className="w-full px-3 py-2 text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                    >
                      {METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`w-full py-2.5 rounded-xl text-white font-extrabold text-sm shadow-sm cursor-pointer ${
                    mode === 'income'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {mode === 'income' ? '+ تسجيل المدخول' : '+ تسجيل المصروف'}
                </button>
              </form>
            </div>

            {/* Records Table Card */}
            <div className="lg:col-span-8 bg-white rounded-3xl shadow-xl p-5 space-y-4">
              {mode === 'income' ? (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-slate-800">
                      دفعات المتدربين والمداخيل ({traineePayments.length + extraIncome.length})
                    </h2>
                    <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full tabular-nums" dir="ltr">
                      {totalIncome.toFixed(2)} DH
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-[540px] overflow-y-auto custom-scrollbar">
                    {extraIncome.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-extrabold text-slate-800">{entry.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2.5">
                            <span className="px-2 py-0.5 rounded bg-white text-emerald-700 font-bold text-[11px]">
                              {entry.category}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
                              <Calendar className="w-3 h-3" />
                              {entry.date}
                            </span>
                            <span>{entry.method}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-base font-black text-emerald-700 tabular-nums" dir="ltr">
                            +{entry.amount.toFixed(2)} DH
                          </span>
                          <button
                            onClick={() => onDeleteFinanceEntry(entry.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {traineePayments.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => onSelectTrainee(p.traineeId)}
                        className="p-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/80 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="text-sm font-extrabold text-[#0f2547]">
                            دفعة المتدرب: {p.traineeName}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2.5">
                            <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-extrabold text-[11px]">
                              صنف {p.licenseType}
                            </span>
                            <span className="tabular-nums" dir="ltr">
                              {p.date}
                            </span>
                            <span>{p.method}</span>
                          </div>
                        </div>
                        <span className="text-base font-black text-emerald-600 tabular-nums" dir="ltr">
                          +{p.amount.toFixed(2)} DH
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-slate-800">
                      سجل المصاريف المسجلة ({expenses.length})
                    </h2>
                    <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-3 py-1 rounded-full tabular-nums" dir="ltr">
                      {totalExpenses.toFixed(2)} DH
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-[540px] overflow-y-auto custom-scrollbar">
                    {expenses.length === 0 ? (
                      <div className="py-12 text-center text-slate-400 font-bold text-sm">
                        لا توجد مصاريف مسجلة حالياً
                      </div>
                    ) : (
                      expenses.map((entry) => (
                        <div
                          key={entry.id}
                          className="p-3.5 rounded-2xl bg-rose-50/60 border border-rose-100 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="text-sm font-extrabold text-slate-800">{entry.title}</div>
                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2.5">
                              <span className="px-2 py-0.5 rounded bg-white text-rose-700 font-bold text-[11px]">
                                {entry.category}
                              </span>
                              <span className="tabular-nums" dir="ltr">
                                {entry.date}
                              </span>
                              <span>{entry.method}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="text-base font-black text-rose-600 tabular-nums" dir="ltr">
                              -{entry.amount.toFixed(2)} DH
                            </span>
                            <button
                              onClick={() => onDeleteFinanceEntry(entry.id)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-100 cursor-pointer"
                              title="حذف المصروف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Statistics Page Content */}
        {mode === 'stats' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 shadow-xl flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">إجمالي المتدربين</div>
                  <div className="text-2xl font-black text-slate-800 tabular-nums">
                    {trainees.length}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 shadow-xl flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <Wallet className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">مجموع المداخيل</div>
                  <div className="text-xl font-black text-emerald-600 tabular-nums" dir="ltr">
                    {totalIncome.toFixed(2)} DH
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 shadow-xl flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <TrendingDown className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">مجموع المصاريف</div>
                  <div className="text-xl font-black text-rose-600 tabular-nums" dir="ltr">
                    {totalExpenses.toFixed(2)} DH
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-5 shadow-xl flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">المتدربون الناجحون</div>
                  <div className="text-2xl font-black text-amber-600 tabular-nums">
                    {trainees.filter((t) => t.examStatus === 'passed').length}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-xl space-y-4">
              <h2 className="text-base font-black text-slate-800 flex items-center gap-2">
                <Car className="w-5 h-5 text-blue-600" />
                توزيع المتدربين حسب أصناف الرخص
              </h2>
              <div className="space-y-3">
                {categoryBreakdown.map(([cat, count]) => {
                  const pct = Math.round((count / Math.max(1, trainees.length)) * 100);
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="text-slate-700">رخصة السياقة صنف {cat}</span>
                        <span className="text-blue-700 tabular-nums">
                          {count} متدرب ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-l from-blue-600 to-sky-400 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
