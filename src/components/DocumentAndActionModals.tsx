import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  CreditCard,
  FilePlus2,
  FileText,
  Printer,
  Route,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import {
  ArchiveFile,
  DocumentModalType,
  EXAM_STATUS_META,
  ExamStatusKey,
  PaymentRecord,
  SchoolSettings,
  Trainee,
} from '../types';

interface DocumentAndActionModalsProps {
  activeModal: DocumentModalType;
  receiptPayment: PaymentRecord | null;
  trainee: Trainee;
  schoolSettings: SchoolSettings;
  onClose: () => void;
  onUpdateStatus: (
    status: ExamStatusKey,
    appointment: string,
    examCenter: string,
    vehiclePlate: string
  ) => void;
  onAddTrackingNote: (title: string, description: string) => void;
  onSaveToArchive: (file: Omit<ArchiveFile, 'id'>) => void;
}

export const DocumentAndActionModals: React.FC<DocumentAndActionModalsProps> = ({
  activeModal,
  receiptPayment,
  trainee,
  schoolSettings,
  onClose,
  onUpdateStatus,
  onAddTrackingNote,
  onSaveToArchive,
}) => {
  const [statusDraft, setStatusDraft] = useState<ExamStatusKey>(trainee.examStatus);
  const [appointmentDraft, setAppointmentDraft] = useState(trainee.examAppointment);
  const [centerDraft, setCenterDraft] = useState(trainee.examCenter);
  const [plateDraft, setPlateDraft] = useState(trainee.vehiclePlate);

  const [noteTitle, setNoteTitle] = useState('');
  const [noteDesc, setNoteDesc] = useState('');

  if (!activeModal && !receiptPayment) return null;

  const totalPaid = trainee.payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = Math.max(0, trainee.licensePrice - totalPaid);
  const theoryCount = trainee.theorySessions.filter((s) => s.completed).length;
  const practicalCount = trainee.practicalSessions.filter((s) => s.completed).length;
  const todayFormatted = new Date().toISOString().slice(0, 10);

  const handlePrint = () => {
    window.print();
  };

  const handleArchiveDoc = (
    prefix: string,
    docKind: 'card' | 'contract' | 'completion' | 'success'
  ) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateStamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const cleanName = trainee.arabicName.replace(/\s+/g, '_');
    onSaveToArchive({
      name: `${prefix}_${cleanName}_${dateStamp}.pdf`,
      timestamp,
      type: 'pdf',
      docKind,
      size: '435 KB',
    });
  };

  // Payment Receipt Modal
  if (receiptPayment) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 my-auto">
          <div className="no-print bg-gradient-to-l from-blue-700 to-sky-600 px-5 py-3.5 flex items-center justify-between text-white">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <Printer className="w-4 h-4" />
              وصل أداء مالي ({receiptPayment.receiptNumber})
            </h3>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div id="printable-document" className="p-6 bg-white text-slate-800">
            <div className="border-2 border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-start gap-3">
                  {schoolSettings.logo && (
                    <img
                      src={schoolSettings.logo}
                      alt={schoolSettings.nameAr}
                      className="w-12 h-12 rounded-xl object-contain border border-slate-200 p-1 bg-white shrink-0"
                    />
                  )}
                  <div>
                    <h2 className="text-base font-black text-[#0f2547]">{schoolSettings.nameAr}</h2>
                    <p className="text-[11px] font-bold text-slate-500" dir="ltr">
                      {schoolSettings.nameFr}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{schoolSettings.authorizationNo}</p>
                    <p className="text-[11px] text-slate-500">{schoolSettings.address}</p>
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <div className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs font-black">
                    وصل أداء
                  </div>
                  <div className="text-xs font-bold text-slate-600 mt-1.5 tabular-nums" dir="ltr">
                    {receiptPayment.receiptNumber}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums" dir="ltr">
                    {receiptPayment.date}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                <div>
                  <span className="text-slate-500 font-semibold block">المتدرب(ة):</span>
                  <span className="font-extrabold text-slate-900 text-sm">{trainee.arabicName}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">رقم البطاقة الوطنية:</span>
                  <span className="font-extrabold text-slate-900 tabular-nums" dir="ltr">
                    {trainee.cin}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">صنف الرخصة:</span>
                  <span className="font-extrabold text-blue-700">صنف {trainee.licenseType}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">طريقة الأداء:</span>
                  <span className="font-extrabold text-slate-900">{receiptPayment.method}</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <div>
                  <div className="text-xs font-bold text-emerald-700">المبلغ المؤدى</div>
                  {receiptPayment.note && (
                    <div className="text-[11px] text-emerald-800/80 mt-0.5">{receiptPayment.note}</div>
                  )}
                </div>
                <div className="text-2xl font-black text-emerald-700 tabular-nums" dir="ltr">
                  {receiptPayment.amount.toFixed(2)} DH
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="text-slate-500 text-[10px] font-bold">مبلغ الرخصة</div>
                  <div className="font-black text-slate-800 tabular-nums mt-0.5" dir="ltr">
                    {trainee.licensePrice.toFixed(2)} DH
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-blue-50 border border-blue-100">
                  <div className="text-blue-600 text-[10px] font-bold">المجموع المدفوع</div>
                  <div className="font-black text-blue-700 tabular-nums mt-0.5" dir="ltr">
                    {totalPaid.toFixed(2)} DH
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-amber-50 border border-amber-100">
                  <div className="text-amber-700 text-[10px] font-bold">الباقي</div>
                  <div className="font-black text-amber-700 tabular-nums mt-0.5" dir="ltr">
                    {remaining.toFixed(2)} DH
                  </div>
                </div>
              </div>

              <div className="flex items-end justify-between pt-6 text-xs text-slate-600">
                <div className="text-center">
                  <div className="font-bold">توقيع المتدرب</div>
                  <div className="h-10" />
                </div>
                <div className="text-center">
                  <div className="font-bold">خاتم وتوقيع المؤسسة</div>
                  <div className="mt-1 inline-block px-3 py-1 rounded-full border-2 border-dashed border-blue-400 text-[10px] font-black text-blue-700 rotate-[-6deg]">
                    {schoolSettings.nameFr} - مصادق
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="no-print px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
            >
              إغلاق
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl text-sm font-extrabold text-white bg-blue-600 hover:bg-blue-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              طباعة الوصل
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 1. Update Status Modal
  if (activeModal === 'status') {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
          <div className="bg-gradient-to-l from-emerald-600 to-green-500 px-5 py-3.5 flex items-center justify-between text-white">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              تحديث حالة المتدرب وموعد الامتحان
            </h3>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateStatus(statusDraft, appointmentDraft, centerDraft, plateDraft);
              onClose();
            }}
            className="p-5 space-y-4"
          >
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-2">الحالة الحالية للملف</label>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(EXAM_STATUS_META) as ExamStatusKey[]).map((key) => {
                  const meta = EXAM_STATUS_META[key];
                  const active = statusDraft === key;
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setStatusDraft(key)}
                      className={`px-3.5 py-2.5 rounded-xl border text-right text-sm font-bold flex items-center justify-between transition-all cursor-pointer ${
                        active
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span>{meta.label}</span>
                      {active && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                موعد الامتحان (التاريخ والساعة)
              </label>
              <input
                type="text"
                value={appointmentDraft}
                onChange={(e) => setAppointmentDraft(e.target.value)}
                dir="ltr"
                placeholder="27/08/2026 - 09:00"
                className="w-full px-3.5 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">مركز الامتحان</label>
                <input
                  type="text"
                  value={centerDraft}
                  onChange={(e) => setCenterDraft(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">ترقيم المركبة</label>
                <input
                  type="text"
                  value={plateDraft}
                  onChange={(e) => setPlateDraft(e.target.value)}
                  dir="ltr"
                  className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
              >
                حفظ التحديث
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 2. Trainee Tracking Modal
  if (activeModal === 'tracking') {
    const paymentPercent =
      trainee.licensePrice > 0
        ? Math.min(100, Math.round((totalPaid / trainee.licensePrice) * 100))
        : 0;
    const theoryPercent = Math.round((theoryCount / 20) * 100);
    const practicalPercent = Math.round((practicalCount / 20) * 100);

    return (
      <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 my-auto">
          <div className="bg-gradient-to-l from-violet-700 to-purple-600 px-5 py-3.5 flex items-center justify-between text-white">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <Route className="w-4 h-4" />
              تتبع مسار المتدرب — {trainee.arabicName}
            </h3>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto custom-scrollbar">
            {/* Progress KPIs */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-100">
                <div className="text-xs font-bold text-blue-700">التكوين النظري</div>
                <div className="text-xl font-black text-blue-800 mt-1 tabular-nums">
                  {theoryCount}/20 ({theoryPercent}%)
                </div>
                <div className="h-1.5 bg-blue-200 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: `${theoryPercent}%` }} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100">
                <div className="text-xs font-bold text-amber-800">التكوين التطبيقي</div>
                <div className="text-xl font-black text-amber-700 mt-1 tabular-nums">
                  {practicalCount}/20 ({practicalPercent}%)
                </div>
                <div className="h-1.5 bg-amber-200 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${practicalPercent}%` }} />
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="text-xs font-bold text-emerald-700">الاستخلاص المالي</div>
                <div className="text-xl font-black text-emerald-700 mt-1 tabular-nums">
                  {paymentPercent}%
                </div>
                <div className="h-1.5 bg-emerald-200 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${paymentPercent}%` }} />
                </div>
              </div>
            </div>

            {/* Add Quick Note */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteTitle.trim()) return;
                onAddTrackingNote(noteTitle.trim(), noteDesc.trim() || 'ملاحظة إدارية مسجلة على الملف.');
                setNoteTitle('');
                setNoteDesc('');
              }}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
            >
              <div className="text-xs font-extrabold text-slate-700">إضافة ملاحظة أو مرحلة جديدة في التتبع</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="عنوان المرحلة (مثال: تسليم الشهادة الطبية)"
                  className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                />
                <input
                  type="text"
                  value={noteDesc}
                  onChange={(e) => setNoteDesc(e.target.value)}
                  placeholder="تفاصيل مختصرة..."
                  className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  + إضافة إلى السجل
                </button>
              </div>
            </form>

            {/* Timeline */}
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-slate-500">سجل التتبع الزمني</div>
              <div className="relative pr-5 space-y-3.5 before:content-[''] before:absolute before:top-2 before:bottom-2 before:right-1.5 before:w-0.5 before:bg-slate-200">
                {trainee.trackingLogs.map((log) => (
                  <div key={log.id} className="relative bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                    <span className="absolute -right-[21px] top-4 w-3 h-3 rounded-full bg-violet-600 ring-4 ring-violet-100" />
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-slate-800">{log.title}</h4>
                      <span
                        className="text-[11px] font-bold text-slate-400 inline-flex items-center gap-1 tabular-nums"
                        dir="ltr"
                      >
                        <Clock className="w-3 h-3" />
                        {log.date}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{log.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3-6. Printable Official Documents: Card, Contract, Completion Certificate, Success Certificate
  const modalMeta = {
    card: {
      title: 'بطاقة المتدرب الرسمية',
      headerBg: 'from-blue-700 to-blue-500',
      icon: <CreditCard className="w-4 h-4" />,
      archivePrefix: 'بطاقة',
      docKind: 'card' as const,
    },
    contract: {
      title: 'استخراج عقد التكوين',
      headerBg: 'from-teal-700 to-cyan-600',
      icon: <FileText className="w-4 h-4" />,
      archivePrefix: 'عقد',
      docKind: 'contract' as const,
    },
    completion: {
      title: 'شهادة نهاية التكوين',
      headerBg: 'from-amber-600 to-orange-500',
      icon: <Award className="w-4 h-4" />,
      archivePrefix: 'شهادة_نهاية_التكوين',
      docKind: 'completion' as const,
    },
    success: {
      title: 'شهادة النجاح في امتحان السياقة',
      headerBg: 'from-rose-600 to-red-600',
      icon: <Trophy className="w-4 h-4" />,
      archivePrefix: 'شهادة_النجاح',
      docKind: 'success' as const,
    },
  }[activeModal!];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 my-auto">
        <div
          className={`no-print bg-gradient-to-l ${modalMeta.headerBg} px-5 py-3.5 flex items-center justify-between text-white`}
        >
          <h3 className="font-extrabold text-base flex items-center gap-2">
            {modalMeta.icon}
            {modalMeta.title}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Printable Document Content */}
        <div className="p-6 max-h-[75vh] overflow-y-auto custom-scrollbar bg-slate-100/70">
          <div id="printable-document" className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sm:p-8">
            {/* A. Trainee ID Card */}
            {activeModal === 'card' && (
              <div className="max-w-md mx-auto rounded-2xl overflow-hidden border-2 border-[#123061] shadow-lg bg-white">
                <div className="bg-gradient-to-l from-[#0f2547] to-[#1d4ed8] text-white px-5 py-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {schoolSettings.logo && (
                      <img
                        src={schoolSettings.logo}
                        alt={schoolSettings.nameAr}
                        className="w-10 h-10 rounded-lg object-contain bg-white p-0.5 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-black truncate">{schoolSettings.nameAr}</div>
                      <div className="text-[10px] text-sky-200 font-bold truncate" dir="ltr">
                        CARTE DE CANDIDAT • {schoolSettings.nameFr}
                      </div>
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center font-black text-lg shrink-0">
                    {trainee.licenseType}
                  </div>
                </div>

                <div className="p-5 flex items-center gap-4">
                  <div className="w-24 h-28 rounded-xl overflow-hidden border-2 border-blue-100 bg-slate-100 shrink-0 flex items-center justify-center">
                    {trainee.avatar ? (
                      <img
                        src={trainee.avatar}
                        alt={trainee.arabicName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-black text-blue-700">
                        {trainee.arabicName.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5 text-xs flex-1">
                    <div className="text-base font-black text-[#0f2547]">{trainee.arabicName}</div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase" dir="ltr">
                      {trainee.latinName}
                    </div>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-1">
                      <div>
                        <span className="text-slate-400 block text-[10px]">رقم البطاقة (CIN)</span>
                        <span className="font-extrabold text-slate-800 tabular-nums" dir="ltr">
                          {trainee.cin}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">المرجع (Réf. Web)</span>
                        <span className="font-extrabold text-blue-700 tabular-nums" dir="ltr">
                          #{trainee.referenceWeb}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">تاريخ التسجيل</span>
                        <span className="font-bold text-slate-700 tabular-nums" dir="ltr">
                          {trainee.registrationDate}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">الهاتف</span>
                        <span className="font-bold text-slate-700 tabular-nums" dir="ltr">
                          {trainee.phone}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-600">
                  <span>المدرب: {trainee.practicalInstructor}</span>
                  <span className="text-blue-700" dir="ltr">
                    {trainee.vehiclePlate}
                  </span>
                </div>
              </div>
            )}

            {/* B. Training Contract */}
            {activeModal === 'contract' && (
              <div className="space-y-5 text-slate-800 leading-relaxed">
                <div className="flex items-start justify-between gap-3 border-b-2 border-slate-800 pb-4">
                  <div className="flex items-start gap-3">
                    {schoolSettings.logo && (
                      <img
                        src={schoolSettings.logo}
                        alt={schoolSettings.nameAr}
                        className="w-14 h-14 rounded-xl object-contain border border-slate-200 p-1 bg-white shrink-0"
                      />
                    )}
                    <div>
                      <div className="text-xs font-bold text-slate-500">المملكة المغربية • الوكالة الوطنية للسلامة الطرقية</div>
                      <h2 className="text-lg font-black text-[#0f2547] mt-1">{schoolSettings.nameAr}</h2>
                      <div className="text-xs text-slate-600">{schoolSettings.authorizationNo}</div>
                    </div>
                  </div>
                  <div className="text-left text-xs shrink-0">
                    <div className="font-extrabold text-teal-700">رقم المرجع: {trainee.referenceWeb}</div>
                    <div className="text-slate-500 mt-0.5 tabular-nums">التاريخ: {todayFormatted}</div>
                  </div>
                </div>

                <div className="text-center py-2 bg-teal-50 rounded-xl border border-teal-200">
                  <h1 className="text-xl font-black text-teal-900">عقد التكوين في تعليم السياقة</h1>
                  <p className="text-xs font-bold text-teal-700 mt-0.5">
                    CONTRAT DE FORMATION À LA CONDUITE — CATÉGORIE {trainee.licenseType}
                  </p>
                </div>

                <div className="text-xs sm:text-sm space-y-3">
                  <p>
                    تم الاتفاق والتعاقد بين <strong>{schoolSettings.nameAr}</strong> الكائن مقرها بـ{' '}
                    <strong>{schoolSettings.address}</strong>، وبين السيد(ة) <strong>{trainee.arabicName}</strong>{' '}
                    ({trainee.latinName})، الحامل(ة) للبطاقة الوطنية رقم{' '}
                    <strong dir="ltr">{trainee.cin}</strong>، المزداد(ة) بتاريخ{' '}
                    <strong dir="ltr">{trainee.birthDate}</strong> بمدينة <strong>{trainee.birthPlace}</strong>{' '}
                    والقاطن(ة) بالهاتف <strong dir="ltr">{trainee.phone}</strong>.
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                    <div>
                      <span className="text-slate-500 block">صنف الرخصة</span>
                      <strong className="text-blue-700 text-sm">صنف {trainee.licenseType}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">التكوين النظري</span>
                      <strong>20 ساعة</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">التكوين التطبيقي</span>
                      <strong>20 ساعة</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">التعريفة الإجمالية</span>
                      <strong className="text-rose-600 tabular-nums" dir="ltr">
                        {trainee.licensePrice.toFixed(2)} DH
                      </strong>
                    </div>
                  </div>

                  <ul className="list-disc pr-5 space-y-1.5 text-xs text-slate-700">
                    <li>
                      تلتزم المؤسسة بتلقين المتدرب(ة) برنامج التكوين النظري والتطبيقي المطابق للمعايير القانونية
                      تحت إشراف المدرب المعتمد <strong>{trainee.practicalInstructor}</strong>.
                    </li>
                    <li>
                      يلتزم المتدرب(ة) باحترام مواعيد الحصص النظرية والتطبيقية وبأداء المستحقات المالية المتفق
                      عليها ({trainee.licensePrice.toFixed(2)} درهم، تم أداء {totalPaid.toFixed(2)} درهم والباقي{' '}
                      {remaining.toFixed(2)} درهم).
                    </li>
                    <li>حرر هذا العقد في نظيرين أصليين بمدينة {trainee.examCenter} بتاريخ {trainee.registrationDate}.</li>
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-200 text-xs text-center">
                  <div>
                    <div className="font-extrabold text-slate-800">توقيع المتدرب(ة)</div>
                    <div className="text-[11px] text-slate-400 mt-1">(مسبوق بعبارة قرئ وصودق عليه)</div>
                    <div className="h-12" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-800">توقيع وخاتم مدير المؤسسة</div>
                    <div className="mt-2 inline-block px-4 py-1.5 rounded-full border-2 border-dashed border-teal-500 text-teal-700 font-black text-[11px]">
                      {schoolSettings.nameFr}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* C. Certificate of Completion */}
            {activeModal === 'completion' && (
              <div className="border-4 border-double border-amber-500 rounded-2xl p-6 sm:p-8 text-center space-y-5 bg-gradient-to-b from-amber-50/30 to-white">
                <div className="flex items-center justify-center gap-3">
                  {schoolSettings.logo ? (
                    <img
                      src={schoolSettings.logo}
                      alt={schoolSettings.nameAr}
                      className="w-16 h-16 rounded-2xl object-contain bg-white p-1.5 border-2 border-amber-300 shadow-xs"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center border-2 border-amber-300">
                      <Award className="w-9 h-9" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">{schoolSettings.nameAr}</div>
                  <h1 className="text-2xl font-black text-amber-900 mt-1">شهادة نهاية التكوين</h1>
                  <p className="text-xs font-bold text-amber-700 tracking-wide mt-0.5" dir="ltr">
                    ATTESTATION DE FIN DE FORMATION
                  </p>
                </div>

                <p className="text-sm text-slate-700 leading-8 max-w-xl mx-auto">
                  يشهد مدير <strong>{schoolSettings.nameAr}</strong> أن السيد(ة){' '}
                  <strong className="text-[#0f2547] text-base">{trainee.arabicName}</strong>، الحامل(ة) للبطاقة
                  الوطنية رقم <strong dir="ltr">{trainee.cin}</strong> ورقم المرجع الإلكتروني{' '}
                  <strong dir="ltr">{trainee.referenceWeb}</strong>، قد تابع(ت) حصص التكوين النظري ({theoryCount}
                  /20 حصة) وحصص التكوين التطبيقي ({practicalCount}/20 حصة) لنيل رخصة السياقة{' '}
                  <strong className="text-amber-700">صنف {trainee.licenseType}</strong>.
                </p>

                <div className="inline-flex flex-wrap items-center justify-center gap-4 px-5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                  <span>المدرب المشرف: {trainee.practicalInstructor}</span>
                  <span>•</span>
                  <span>المركبة: {trainee.vehiclePlate}</span>
                  <span>•</span>
                  <span>حرر بتاريخ: {todayFormatted}</span>
                </div>

                <div className="flex items-center justify-between pt-8 px-4 text-xs">
                  <div className="text-right">
                    <div className="font-bold text-slate-700">حرر بـ: {trainee.examCenter}</div>
                    <div className="text-slate-500 mt-0.5">التاريخ: {todayFormatted}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-extrabold text-slate-800">خاتم وتوقيع المؤسسة</div>
                    <div className="mt-2 px-4 py-1 rounded-full border-2 border-dashed border-amber-500 text-amber-700 font-black text-[11px]">
                      {schoolSettings.nameFr}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* D. Success Certificate */}
            {activeModal === 'success' && (
              <div className="border-4 border-double border-rose-500 rounded-2xl p-6 sm:p-8 text-center space-y-5 bg-gradient-to-b from-rose-50/35 to-white">
                <div className="flex items-center justify-center gap-3">
                  {schoolSettings.logo ? (
                    <img
                      src={schoolSettings.logo}
                      alt={schoolSettings.nameAr}
                      className="w-16 h-16 rounded-2xl object-contain bg-white p-1.5 border-2 border-rose-300 shadow-sm"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center border-2 border-rose-300 shadow-sm">
                      <Trophy className="w-9 h-9" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">{schoolSettings.nameAr}</div>
                  <h1 className="text-2xl font-black text-rose-800 mt-1">شهادة النجاح والتميز</h1>
                  <p className="text-xs font-bold text-rose-600 mt-0.5" dir="ltr">
                    CERTIFICAT DE RÉUSSITE À L&apos;EXAMEN DU PERMIS DE CONDUIRE
                  </p>
                </div>

                <p className="text-sm text-slate-700 leading-8 max-w-xl mx-auto">
                  تتشرف إدارة <strong>{schoolSettings.nameAr}</strong> بتهنئة المتدرب(ة){' '}
                  <strong className="text-[#0f2547] text-base">{trainee.arabicName}</strong> (CIN:{' '}
                  <strong dir="ltr">{trainee.cin}</strong>) بمناسبة النجاح المستحق في امتحان نيل رخصة السياقة{' '}
                  <strong className="text-rose-700">صنف {trainee.licenseType}</strong> بمركز الامتحان{' '}
                  <strong>{trainee.examCenter}</strong>، متمنين له(ا) سياقة آمنة ومسيرة موفقة.
                </p>

                <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-2 px-4 max-w-sm mx-auto">
                  <ShieldCheck className="w-4 h-4" />
                  <span>رقم المرجع: #{trainee.referenceWeb} • الحالة: {EXAM_STATUS_META[trainee.examStatus].label}</span>
                </div>

                <div className="flex items-center justify-between pt-8 px-4 text-xs">
                  <div className="text-right">
                    <div className="font-bold text-slate-700">{schoolSettings.city}</div>
                    <div className="text-slate-500 mt-0.5 tabular-nums">{todayFormatted}</div>
                  </div>
                  <div className="text-center">
                    <div className="font-extrabold text-slate-800">إدارة {schoolSettings.nameAr}</div>
                    <div className="mt-2 px-4 py-1 rounded-full border-2 border-dashed border-rose-500 text-rose-700 font-black text-[11px]">
                      مبروك النجاح • {schoolSettings.nameFr}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="no-print px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => handleArchiveDoc(modalMeta.archivePrefix, modalMeta.docKind)}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            حفظ نسخة في الأرشيف
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
            >
              إغلاق
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              طباعة الوثيقة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
