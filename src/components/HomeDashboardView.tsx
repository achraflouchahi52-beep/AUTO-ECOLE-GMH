import React, { useMemo, useState } from 'react';
import {
  Archive,
  BarChart3,
  Bell,
  Calendar,
  CalendarDays,
  CreditCard,
  DollarSign,
  FileSearch,
  ListFilter,
  MapPin,
  Phone,
  PiggyBank,
  RefreshCw,
  Search,
  Settings,
  TrendingDown,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import { buildSessions } from '../data/initialData';
import {
  AppView,
  EXAM_STATUS_META,
  FinanceEntry,
  LicenseCategory,
  SchoolSettings,
  Trainee,
  VehicleRecord,
} from '../types';
import { DefaultSchoolLogo } from './DefaultSchoolLogo';

interface HomeDashboardViewProps {
  trainees: Trainee[];
  schoolSettings: SchoolSettings;
  financeEntries: FinanceEntry[];
  vehicles: VehicleRecord[];
  onSelectTrainee: (id: string) => void;
  onAddTrainee: (newTrainee: Trainee) => void;
  onNavigate: (view: AppView) => void;
  onNotify: (msg: string) => void;
}

const LICENSE_TYPES: LicenseCategory[] = ['B', 'A', 'A1', 'C', 'D', 'EB', 'EC', 'ED'];

export const HomeDashboardView: React.FC<HomeDashboardViewProps> = ({
  trainees,
  schoolSettings,
  financeEntries,
  vehicles,
  onSelectTrainee,
  onAddTrainee,
  onNavigate,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [summaryScope, setSummaryScope] = useState<'today' | 'all'>('today');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add Trainee Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [arabicName, setArabicName] = useState('');
  const [cin, setCin] = useState('');
  const [phone, setPhone] = useState('');
  const [licenseType, setLicenseType] = useState<LicenseCategory>('B');
  const [birthDate, setBirthDate] = useState('01/01/2001');
  const [birthPlace, setBirthPlace] = useState(schoolSettings.city || 'TANTAN');
  const [licensePrice, setLicensePrice] = useState(
    String(schoolSettings.licenseFees.B ?? 2500)
  );
  const [initialPayment, setInitialPayment] = useState('500');

  const todayIso = new Date().toISOString().slice(0, 10);

  const summary = useMemo(() => {
    const paymentsList = trainees.flatMap((t) => t.payments);
    const filteredPayments =
      summaryScope === 'today'
        ? paymentsList.filter((p) => p.date === todayIso)
        : paymentsList;

    const filteredExtraIncome = financeEntries.filter(
      (e) => e.type === 'income' && (summaryScope === 'all' || e.date === todayIso)
    );
    const filteredExpenses = financeEntries.filter(
      (e) => e.type === 'expense' && (summaryScope === 'all' || e.date === todayIso)
    );

    const income =
      filteredPayments.reduce((s, p) => s + p.amount, 0) +
      filteredExtraIncome.reduce((s, e) => s + e.amount, 0);
    const expenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
    return {
      income,
      expenses,
      net: income - expenses,
    };
  }, [trainees, financeEntries, summaryScope, todayIso]);

  const weeklyExams = useMemo(() => {
    return trainees.filter(
      (t) =>
        t.examStatus === 'waiting_appointment' ||
        t.examStatus === 'theory_passed'
    );
  }, [trainees]);

  const notifications = useMemo(() => {
    const list: { id: string; title: string; detail: string; tone: 'blue' | 'amber' | 'rose' }[] = [];
    const unpaidTrainees = trainees.filter((t) => {
      const paid = t.payments.reduce((s, p) => s + p.amount, 0);
      return t.licensePrice - paid > 0;
    });
    if (unpaidTrainees.length > 0) {
      list.push({
        id: 'n-unpaid',
        title: `${unpaidTrainees.length} متدرب لديهم مستحقات متبقية`,
        detail: 'يمكنك مراجعة الأقساط من صفحة المداخيل أو ملف كل متدرب.',
        tone: 'amber',
      });
    }
    if (weeklyExams.length > 0) {
      list.push({
        id: 'n-exams',
        title: `${weeklyExams.length} مترشح في انتظار الامتحان`,
        detail: weeklyExams
          .slice(0, 2)
          .map((t) => t.arabicName)
          .join('، '),
        tone: 'blue',
      });
    }
    if (vehicles.length > 0) {
      list.push({
        id: 'n-veh',
        title: `تذكير الفحص التقني (${vehicles[0].plate})`,
        detail: `تاريخ الانتهاء المسجل: ${vehicles[0].inspectionExpiry}`,
        tone: 'rose',
      });
    }
    list.push({
      id: 'n-backup',
      title: 'حفظ البيانات التلقائي مفعل',
      detail: 'تُحفظ جميع التعديلات والملفات والدفعات تلقائياً.',
      tone: 'blue',
    });
    return list;
  }, [trainees, weeklyExams, vehicles]);

  const filteredTrainees = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trainees.filter((t) => {
      if (categoryFilter !== 'ALL' && t.licenseType !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && t.examStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        t.arabicName.toLowerCase().includes(q) ||
        t.latinName.toLowerCase().includes(q) ||
        (t.firstName || '').toLowerCase().includes(q) ||
        (t.lastName || '').toLowerCase().includes(q) ||
        t.cin.toLowerCase().includes(q) ||
        t.phone.includes(q) ||
        t.referenceWeb.includes(q)
      );
    });
  }, [trainees, query, categoryFilter, statusFilter]);

  const getFirstAndLastName = (t: Trainee) => {
    if (t.firstName && t.lastName) {
      return { first: t.firstName, last: t.lastName };
    }
    const parts = (t.latinName || t.arabicName).trim().split(/\s+/);
    return {
      first: parts[0] || t.arabicName,
      last: parts.slice(1).join(' ') || '—',
    };
  };

  const handleOpenAddModal = () => {
    setLicenseType('B');
    setLicensePrice(String(schoolSettings.licenseFees.B ?? 2500));
    setBirthPlace(schoolSettings.city || 'TANTAN');
    setAddModalOpen(true);
  };

  const handleLicenseTypeChange = (cat: LicenseCategory) => {
    setLicenseType(cat);
    const configuredFee = schoolSettings.licenseFees[cat];
    if (configuredFee) {
      setLicensePrice(String(configuredFee));
    }
  };

  const handleCreateTrainee = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!firstName.trim() && !arabicName.trim()) || !cin.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const price = parseFloat(licensePrice) || 2500;
    const firstPay = parseFloat(initialPayment) || 0;
    const refNum = String(2050 + trainees.length * 3);
    const fullLatin = `${firstName.trim()} ${lastName.trim()}`.trim() || arabicName.trim();
    const fullArabic = arabicName.trim() || fullLatin;

    const newTrainee: Trainee = {
      id: `tr-${Date.now()}`,
      arabicName: fullArabic,
      latinName: fullLatin,
      firstName: firstName.trim() || fullArabic.split(' ')[0],
      lastName: lastName.trim() || fullArabic.split(' ').slice(1).join(' ') || '—',
      avatar: '',
      cin: cin.trim().toUpperCase(),
      phone: phone.trim() || '0600000000',
      licenseType,
      registrationDate: today,
      birthDate: birthDate.trim() || '01/01/2001',
      birthPlace: birthPlace.trim() || schoolSettings.city,
      referenceWeb: refNum,
      theoryInstructor: 'محمد لامين - 5421',
      practicalInstructor: 'محمد لامين - 5421',
      examCenter: schoolSettings.city || 'TANTAN',
      examCenterType: 'كامل',
      vehiclePlate: vehicles[0]?.plate || '5454-H-55',
      licensePrice: price,
      examStatus: 'in_training',
      examAppointment: 'قيد البرمجة',
      active: true,
      payments:
        firstPay > 0
          ? [
              {
                id: `pay-${Date.now()}`,
                amount: firstPay,
                date: today,
                method: 'نقدي',
                receiptNumber: `REC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
                note: 'دفعة أولى عند التسجيل',
              },
            ]
          : [],
      archive: [],
      theorySessions: buildSessions(0),
      practicalSessions: buildSessions(0),
      trackingLogs: [
        {
          id: `log-${Date.now()}`,
          date: `${today} ${new Date().toTimeString().slice(0, 5)}`,
          title: 'إنشاء ملف المتدرب',
          description: `تم تسجيل المتدرب الجديد بصنف ${licenseType} بالمرجع #${refNum}.`,
          type: 'info',
        },
      ],
    };

    onAddTrainee(newTrainee);
    setAddModalOpen(false);
    setFirstName('');
    setLastName('');
    setArabicName('');
    setCin('');
    setPhone('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#063188] via-[#0d54c8] to-[#063188] flex flex-col">
      {/* Scenic Coastal Highway Header matching Screenshot 3 */}
      <header className="relative border-b border-white/20 shadow-lg">
        {/* Background Highway Photo + Crisp Blue Overlay */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/images/highway-banner.jpg"
            alt="Auto-Ecole Highway Banner"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07368e]/90 via-[#0d4cb5]/65 to-[#07368e]/85" />
        </div>

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          {/* Action Toolbar Icons (Right side in RTL / matching Screenshot 3) */}
          <div className="flex flex-wrap items-center gap-2 order-2 lg:order-1">
            <button
              onClick={() => onNavigate('settings')}
              className="w-10 h-10 rounded-xl bg-white hover:bg-sky-50 text-slate-700 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
              title="إعدادات المؤسسة والصلاحيات"
            >
              <Settings className="w-5 h-5" />
            </button>

            <div className="relative">
              <button
                onClick={() => setNotificationsOpen((o) => !o)}
                className="w-10 h-10 rounded-xl bg-white hover:bg-amber-50 text-amber-500 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer relative"
                title="التنبيهات"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white tabular-nums">
                  {notifications.length}
                </span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-40">
                  <div className="px-4 py-2.5 bg-[#093275] text-white flex items-center justify-between">
                    <span className="text-xs font-extrabold">التنبيهات والإشعارات ({notifications.length})</span>
                    <button
                      onClick={() => setNotificationsOpen(false)}
                      className="p-0.5 rounded hover:bg-white/20 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="p-3 hover:bg-slate-50">
                        <div className="text-xs font-extrabold text-slate-800">{n.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{n.detail}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => onNavigate('income')}
              className="w-10 h-10 rounded-xl bg-white hover:bg-emerald-50 text-emerald-600 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
              title="صفحة المداخيل"
            >
              <DollarSign className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              onClick={() => onNavigate('expenses')}
              className="w-10 h-10 rounded-xl bg-white hover:bg-rose-50 text-rose-500 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
              title="صفحة المصاريف"
            >
              <TrendingDown className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              onClick={() => onNavigate('stats')}
              className="w-10 h-10 rounded-xl bg-white hover:bg-purple-50 text-purple-600 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
              title="صفحة الإحصائيات"
            >
              <BarChart3 className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setStatusFilter(statusFilter === 'passed' ? 'ALL' : 'passed');
                onNotify(
                  statusFilter === 'passed'
                    ? 'تم عرض جميع المتدربين'
                    : 'تمت التصفية: المتدربون الناجحون (الأرشيف)'
                );
              }}
              className={`w-10 h-10 rounded-xl shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer ${
                statusFilter === 'passed'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white hover:bg-blue-50 text-blue-600'
              }`}
              title="أرشيف الناجحين"
            >
              <Archive className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setStatusFilter(
                  statusFilter === 'waiting_appointment' ? 'ALL' : 'waiting_appointment'
                );
                onNotify(
                  statusFilter === 'waiting_appointment'
                    ? 'تم عرض جميع المتدربين'
                    : 'تمت التصفية: في انتظار موعد الامتحان'
                );
              }}
              className={`w-10 h-10 rounded-xl shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer ${
                statusFilter === 'waiting_appointment'
                  ? 'bg-teal-600 text-white'
                  : 'bg-white hover:bg-teal-50 text-teal-600'
              }`}
              title="البحث في مواعيد الامتحانات"
            >
              <FileSearch className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setSummaryScope((s) => (s === 'today' ? 'all' : 'today'));
                onNotify(
                  summaryScope === 'today'
                    ? 'عرض الملخص المالي الإجمالي'
                    : 'عرض ملخص اليوم فقط'
                );
              }}
              className="w-10 h-10 rounded-xl bg-white hover:bg-amber-50 text-amber-600 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
              title="تبديل ملخص اليوم / الملخص الإجمالي"
            >
              <Calendar className="w-5 h-5" />
            </button>

            <button
              onClick={() => {
                setQuery('');
                setCategoryFilter('ALL');
                setStatusFilter('ALL');
                onNotify('تم تحديث لائحة المتدربين');
              }}
              className="w-10 h-10 rounded-xl bg-white hover:bg-blue-50 text-blue-700 shadow-md flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
              title="تحديث الصفحة"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          {/* Institution Logo + Name + Pills (Left side matching Screenshot 3) */}
          <div className="flex items-center gap-3.5 order-1 lg:order-2">
            <div className="text-left sm:text-right">
              <button
                onClick={() => onNavigate('settings')}
                className="text-xl sm:text-2xl md:text-[28px] font-black text-white tracking-wide drop-shadow-sm hover:text-sky-200 transition-colors cursor-pointer block leading-tight"
                title="تعديل معلومات المؤسسة"
              >
                {schoolSettings.nameAr}
              </button>

              <div className="flex flex-wrap items-center gap-2 mt-2 justify-start">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-200/85 text-[#08307a] text-xs font-extrabold shadow-xs">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{schoolSettings.city}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-200/85 text-[#08307a] text-xs font-extrabold shadow-xs tabular-nums">
                  <Phone className="w-3.5 h-3.5" />
                  <span dir="ltr">{schoolSettings.phone}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-200/85 text-[#08307a] text-xs font-extrabold shadow-xs tabular-nums">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span dir="ltr">{schoolSettings.registrationNo}</span>
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('settings')}
              className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-white p-1.5 shadow-xl border-2 border-white/80 flex items-center justify-center overflow-hidden shrink-0 hover:scale-103 transition-transform cursor-pointer"
              title="تغيير شعار المؤسسة"
            >
              {schoolSettings.logo ? (
                <img
                  src={schoolSettings.logo}
                  alt={schoolSettings.nameAr}
                  className="w-full h-full object-contain"
                />
              ) : (
                <DefaultSchoolLogo className="w-full h-full" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area: Right Sidebar + Trainees Table */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* RIGHT SIDEBAR: Today's Summary & Weekly Exams (Screenshot 3) */}
          <aside className="lg:col-span-3 xl:col-span-3 flex flex-col gap-4 order-2 lg:order-1">
            <div className="bg-white rounded-3xl shadow-xl p-5 space-y-5 border border-white/80">
              {/* Today's Summary Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-800">
                  <CalendarDays className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base font-black">
                    {summaryScope === 'today' ? 'ملخص اليوم' : 'الملخص الإجمالي'}
                  </h2>
                </div>
                <button
                  onClick={() =>
                    setSummaryScope((s) => (s === 'today' ? 'all' : 'today'))
                  }
                  className="text-[11px] font-extrabold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  {summaryScope === 'today' ? 'عرض الإجمالي' : 'عرض اليوم'}
                </button>
              </div>

              {/* 3 Soft Pastel Financial KPI Cards */}
              <div className="space-y-2.5">
                <button
                  onClick={() => onNavigate('income')}
                  className="w-full px-4 py-3 rounded-2xl bg-[#eefbf3] hover:bg-[#dff7e9] border border-emerald-100 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-700">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    المداخيل
                  </span>
                  <span className="text-sm font-black text-emerald-600 tabular-nums" dir="ltr">
                    DH {summary.income.toFixed(2)}
                  </span>
                </button>

                <button
                  onClick={() => onNavigate('expenses')}
                  className="w-full px-4 py-3 rounded-2xl bg-[#fef2f2] hover:bg-[#fee2e2] border border-rose-100 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-700">
                    <TrendingDown className="w-4 h-4 text-rose-500" />
                    المصاريف
                  </span>
                  <span className="text-sm font-black text-rose-600 tabular-nums" dir="ltr">
                    DH {summary.expenses.toFixed(2)}
                  </span>
                </button>

                <button
                  onClick={() => onNavigate('stats')}
                  className="w-full px-4 py-3 rounded-2xl bg-[#edf9f5] hover:bg-[#dcf5ec] border border-teal-100 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-700">
                    <PiggyBank className="w-4 h-4 text-emerald-600" />
                    الصافي
                  </span>
                  <span
                    className={`text-sm font-black tabular-nums ${
                      summary.net >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                    dir="ltr"
                  >
                    DH {summary.net.toFixed(2)}
                  </span>
                </button>
              </div>

              {/* Weekly Exams Box */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center gap-2 text-slate-800">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  <h3 className="text-[13px] font-black">
                    امتحانات الأسبوع (الاثنين — الجمعة)
                  </h3>
                </div>

                {weeklyExams.length === 0 ? (
                  <div className="py-5 px-3 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs font-semibold text-slate-400">
                    لا توجد امتحانات في الانتظار هذا الأسبوع
                  </div>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar">
                    {weeklyExams.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => onSelectTrainee(t.id)}
                        className="w-full text-right p-2.5 rounded-xl bg-purple-50/70 hover:bg-purple-100/70 border border-purple-100 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-800 truncate">
                            {t.arabicName}
                          </div>
                          <div className="text-[10.5px] font-semibold text-purple-700 mt-0.5 tabular-nums">
                            {t.examAppointment}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-black shrink-0">
                          {t.licenseType}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Vibrant Green Add New Trainee CTA Button (Screenshot 3) */}
            <button
              onClick={handleOpenAddModal}
              className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-l from-[#10b981] to-[#16a34a] hover:from-[#059669] hover:to-[#15803d] text-white font-black text-base shadow-xl shadow-emerald-950/25 inline-flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] cursor-pointer"
            >
              <UserPlus className="w-5 h-5" />
              <span>إضافة متدرب جديد</span>
            </button>
          </aside>

          {/* MAIN WORKSPACE: Search Bar + Zebra Striped Trainees Table (Screenshot 3) */}
          <section className="lg:col-span-9 xl:col-span-9 space-y-4 order-1 lg:order-2">
            {/* Search Bar & Filter Trigger */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setFilterOpen((o) => !o)}
                className={`w-12 h-12 rounded-2xl shadow-lg flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                  filterOpen || categoryFilter !== 'ALL' || statusFilter !== 'ALL'
                    ? 'bg-amber-500 text-white'
                    : 'bg-white hover:bg-amber-50 text-amber-500'
                }`}
                title="تصفية المتدربين"
              >
                <ListFilter className="w-5 h-5" />
              </button>

              <div className="flex-1 bg-white rounded-2xl shadow-lg p-1.5 flex items-center gap-2 border border-white/80">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="البحث عن متدرب بالاسم، النسب، البطاقة الوطنية أو الهاتف..."
                  className="flex-1 px-3.5 py-2 text-sm font-bold text-slate-800 placeholder:text-slate-400 bg-transparent focus:outline-none"
                />
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1d64d8] to-[#0f4bb8] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Search className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Expandable Filter Pills */}
            {filterOpen && (
              <div className="bg-white/95 backdrop-blur-xs rounded-2xl p-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-500 ml-1">صنف الرخصة:</span>
                  {['ALL', 'B', 'C', 'D', 'A', 'A1'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                        categoryFilter === cat
                          ? 'bg-[#093275] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat === 'ALL' ? 'الكل' : `صنف ${cat}`}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-extrabold text-slate-500 ml-1">الحالة:</span>
                  {[
                    { key: 'ALL', label: 'الكل' },
                    { key: 'in_training', label: 'نشط / في التكوين' },
                    { key: 'waiting_appointment', label: 'ينتظر موعد' },
                    { key: 'passed', label: 'ناجح' },
                  ].map((st) => (
                    <button
                      key={st.key}
                      onClick={() => setStatusFilter(st.key)}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                        statusFilter === st.key
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* White Rounded Trainees Table Card matching Screenshot 3 */}
            <div className="bg-white rounded-3xl shadow-2xl p-3 sm:p-4 border border-white/80 overflow-hidden">
              <div className="overflow-x-auto rounded-2xl border border-slate-200/70">
                <table className="w-full text-center border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-[#08357d] text-white text-xs sm:text-[13px] font-black">
                      <th className="py-3.5 px-4 border-l border-white/10">الحالة</th>
                      <th className="py-3.5 px-4 border-l border-white/10">صنف الرخصة</th>
                      <th className="py-3.5 px-4 border-l border-white/10">البطاقة الوطنية</th>
                      <th className="py-3.5 px-4 border-l border-white/10">تاريخ التسجيل</th>
                      <th className="py-3.5 px-4 border-l border-white/10">النسب</th>
                      <th className="py-3.5 px-4">الاسم</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTrainees.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-slate-400 font-bold text-sm">
                          لا توجد نتائج مطابقة للبحث الحالي
                        </td>
                      </tr>
                    ) : (
                      filteredTrainees.map((t, index) => {
                        const { first, last } = getFirstAndLastName(t);
                        const isZebra = index % 2 === 1;
                        const statusLabel =
                          t.examStatus === 'in_training'
                            ? 'نشط'
                            : EXAM_STATUS_META[t.examStatus].label;

                        return (
                          <tr
                            key={t.id}
                            onClick={() => onSelectTrainee(t.id)}
                            className={`transition-colors cursor-pointer border-b border-slate-200/60 last:border-b-0 ${
                              isZebra
                                ? 'bg-[#eef0ff] hover:bg-[#dfe5ff]'
                                : 'bg-white hover:bg-[#f1f6ff]'
                            }`}
                            title={`اضغط لفتح ملف المتدرب: ${t.arabicName}`}
                          >
                            <td className="py-3.5 px-4 border-l border-slate-200/60">
                              <span
                                className={`inline-flex items-center justify-center px-3.5 py-1 rounded-full text-xs font-extrabold border ${
                                  t.examStatus === 'passed'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : t.examStatus === 'waiting_appointment'
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                    : 'bg-sky-50 text-sky-700 border-sky-200'
                                }`}
                              >
                                {statusLabel}
                              </span>
                            </td>

                            <td className="py-3.5 px-4 border-l border-slate-200/60">
                              <span className="inline-flex items-center justify-center min-w-[34px] px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-black">
                                {t.licenseType}
                              </span>
                            </td>

                            <td
                              className="py-3.5 px-4 border-l border-slate-200/60 text-[13px] font-black text-[#0f2547] tabular-nums"
                              dir="ltr"
                            >
                              {t.cin}
                            </td>

                            <td
                              className="py-3.5 px-4 border-l border-slate-200/60 text-[13px] font-extrabold text-slate-700 tabular-nums"
                              dir="ltr"
                            >
                              {t.registrationDate}
                            </td>

                            <td className="py-3.5 px-4 border-l border-slate-200/60 text-[13px] font-black text-[#0f2547]">
                              {last}
                            </td>

                            <td className="py-3.5 px-4 text-[13px] font-black text-[#0f2547]">
                              <div>{first}</div>
                              {t.arabicName !== `${first} ${last}` && (
                                <div className="text-[11px] font-semibold text-slate-500">
                                  {t.arabicName}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-3 px-2 flex flex-wrap items-center justify-between text-xs font-bold text-slate-500">
                <span>
                  إجمالي المتدربين المعروضين:{' '}
                  <strong className="text-[#093275] tabular-nums">{filteredTrainees.length}</strong>
                </span>
                <span>اضغط على أي سطر لفتح ملف المتدرب الكامل</span>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Add New Trainee Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 my-auto">
            <div className="bg-gradient-to-l from-[#10b981] to-[#16a34a] px-5 py-3.5 flex items-center justify-between text-white">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                إضافة متدرب جديد
              </h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTrainee} className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    الاسم (Prénom) *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="مثال: Hicham"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    النسب (Nom) *
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="مثال: Okachi"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  الاسم الكامل بالعربية
                </label>
                <input
                  type="text"
                  value={arabicName}
                  onChange={(e) => setArabicName(e.target.value)}
                  placeholder="مثال: هشام عكاشي"
                  className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    رقم البطاقة الوطنية (CIN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={cin}
                    onChange={(e) => setCin(e.target.value)}
                    dir="ltr"
                    placeholder="QA169239"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">رقم الهاتف</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    dir="ltr"
                    placeholder="0661234567"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">صنف الرخصة</label>
                  <select
                    value={licenseType}
                    onChange={(e) => handleLicenseTypeChange(e.target.value as LicenseCategory)}
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                  >
                    {LICENSE_TYPES.map((lt) => (
                      <option key={lt} value={lt}>
                        صنف {lt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">تاريخ الازدياد</label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">مكان الازدياد</label>
                  <input
                    type="text"
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    مبلغ الرخصة (DH)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={licensePrice}
                    onChange={(e) => setLicensePrice(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 text-sm font-extrabold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    الدفعة الأولى (DH)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={initialPayment}
                    onChange={(e) => setInitialPayment(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 text-sm font-extrabold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                >
                  تسجيل وفتح الملف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
