import React, { useRef, useState } from 'react';
import {
  Building2,
  Cake,
  Calendar,
  Camera,
  Car,
  Check,
  Copy,
  CreditCard,
  Globe,
  GraduationCap,
  IdCard,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Tag,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { EXAM_STATUS_META, LicenseCategory, Trainee } from '../types';

interface TraineeProfileCardProps {
  trainee: Trainee;
  onUpdateField: <K extends keyof Trainee>(field: K, value: Trainee[K]) => void;
  onOpenStatusModal: () => void;
  onNotify: (message: string) => void;
}

const LICENSE_CATEGORIES: LicenseCategory[] = ['A', 'A1', 'B', 'C', 'D', 'EB', 'EC', 'ED'];

export const TraineeProfileCard: React.FC<TraineeProfileCardProps> = ({
  trainee,
  onUpdateField,
  onOpenStatusModal,
  onNotify,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState<string>('');
  const [draftSecondary, setDraftSecondary] = useState<string>('');

  const totalPaid = trainee.payments.reduce((acc, p) => acc + p.amount, 0);
  const remaining = Math.max(0, trainee.licensePrice - totalPaid);
  const paidPercent =
    trainee.licensePrice > 0
      ? Math.min(100, Number(((totalPaid / trainee.licensePrice) * 100).toFixed(1)))
      : 0;
  const remainingPercent = Math.max(0, Number((100 - paidPercent).toFixed(1)));
  const statusMeta = EXAM_STATUS_META[trainee.examStatus];

  const startEdit = (field: string, currentVal: string, secondaryVal = '') => {
    setEditingField(field);
    setDraftValue(currentVal);
    setDraftSecondary(secondaryVal);
  };

  const cancelEdit = () => {
    setEditingField(null);
    setDraftValue('');
    setDraftSecondary('');
  };

  const saveField = (field: keyof Trainee) => {
    if (field === 'licensePrice') {
      const parsed = parseFloat(draftValue);
      if (!isNaN(parsed) && parsed >= 0) {
        onUpdateField('licensePrice', parsed);
        onNotify('تم تحديث مبلغ الرخصة بنجاح');
      }
    } else if (field === 'arabicName') {
      if (draftValue.trim()) {
        onUpdateField('arabicName', draftValue.trim());
        if (draftSecondary.trim()) {
          onUpdateField('latinName', draftSecondary.trim());
        }
        onNotify('تم تحديث اسم المتدرب بنجاح');
      }
    } else if (field === 'examCenter') {
      onUpdateField('examCenter', draftValue.trim() || trainee.examCenter);
      onUpdateField('vehiclePlate', draftSecondary.trim() || trainee.vehiclePlate);
      onNotify('تم تحديث مركز الامتحان والمركبة');
    } else {
      onUpdateField(field, draftValue.trim() as never);
      onNotify('تم حفظ التعديل بنجاح');
    }
    cancelEdit();
  };

  const handleCopyPhone = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(trainee.phone).catch(() => {});
    }
    onNotify(`تم نسخ رقم الهاتف: ${trainee.phone}`);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateField('avatar', reader.result);
        onNotify('تم تحديث صورة المتدرب بنجاح');
      }
    };
    reader.readAsDataURL(file);
  };

  const renderInfoPill = ({
    field,
    label,
    value,
    icon,
    inputType = 'text',
    isSelect = false,
    extraAction,
    dirLtr = false,
  }: {
    field: keyof Trainee;
    label: string;
    value: string;
    icon: React.ReactNode;
    inputType?: string;
    isSelect?: boolean;
    extraAction?: React.ReactNode;
    dirLtr?: boolean;
  }) => {
    const isEditing = editingField === field;

    return (
      <div className="group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#f1f5fb] hover:bg-[#e8f0fa] border border-slate-200/70 transition-colors">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg bg-white text-blue-600 shadow-xs border border-slate-100 flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-slate-500 leading-tight truncate">
              {label}
            </div>
            {isEditing ? (
              <div className="flex items-center gap-1 mt-1">
                {isSelect ? (
                  <select
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full px-2 py-0.5 text-xs font-bold bg-white border border-blue-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    autoFocus
                  >
                    {LICENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={inputType}
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveField(field);
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    className="w-full px-2 py-0.5 text-xs font-bold bg-white border border-blue-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    dir={dirLtr ? 'ltr' : 'rtl'}
                    autoFocus
                  />
                )}
                <button
                  onClick={() => saveField(field)}
                  className="p-1 rounded-md bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer"
                  title="حفظ"
                >
                  <Check className="w-3 h-3" />
                </button>
                <button
                  onClick={cancelEdit}
                  className="p-1 rounded-md bg-slate-200 text-slate-600 hover:bg-slate-300 cursor-pointer"
                  title="إلغاء"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div
                className={`text-[13px] font-bold text-slate-800 mt-0.5 truncate tabular-nums ${
                  dirLtr ? 'text-right' : ''
                }`}
                dir={dirLtr ? 'ltr' : undefined}
              >
                {value || '—'}
              </div>
            )}
          </div>
        </div>

        {!isEditing && (
          <div className="flex items-center gap-1 shrink-0">
            {extraAction}
            <button
              onClick={() => startEdit(field, value)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/90 transition-colors cursor-pointer"
              title={`تعديل ${label}`}
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const initials = trainee.arabicName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('');

  return (
    <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col">
      {/* Avatar & Name Header */}
      <div className="pt-5 pb-4 px-5 flex flex-col items-center text-center bg-gradient-to-b from-slate-50/90 to-white border-b border-slate-100">
        <div className="relative">
          <div className="w-24 h-24 rounded-full p-1 bg-white shadow-md ring-2 ring-blue-100 overflow-hidden flex items-center justify-center">
            {trainee.avatar ? (
              <img
                src={trainee.avatar}
                alt={trainee.arabicName}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-black text-2xl flex items-center justify-center">
                {initials}
              </div>
            )}
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md ring-2 ring-white flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
            title="تغيير صورة المتدرب"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
          />
        </div>

        {/* Editable Name Block */}
        {editingField === 'arabicName' ? (
          <div className="mt-3 w-full max-w-xs space-y-1.5">
            <input
              type="text"
              value={draftValue}
              onChange={(e) => setDraftValue(e.target.value)}
              placeholder="الاسم بالعربية"
              className="w-full px-3 py-1.5 text-center text-sm font-bold bg-slate-50 border border-blue-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              autoFocus
            />
            <input
              type="text"
              value={draftSecondary}
              onChange={(e) => setDraftSecondary(e.target.value)}
              placeholder="Nom en français"
              dir="ltr"
              className="w-full px-3 py-1 text-center text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                onClick={() => saveField('arabicName')}
                className="px-3 py-1 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              >
                حفظ
              </button>
              <button
                onClick={cancelEdit}
                className="px-3 py-1 text-xs font-bold rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3">
            <div className="inline-flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-[#123061] tracking-tight">
                {trainee.arabicName}
              </h1>
              <button
                onClick={() => startEdit('arabicName', trainee.arabicName, trainee.latinName)}
                className="p-1 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                title="تعديل الاسم"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs font-medium text-slate-400 tracking-wide mt-0.5" dir="ltr">
              {trainee.latinName}
            </p>
          </div>
        )}
      </div>

      {/* Info Pills 2-Column Grid */}
      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
        {renderInfoPill({
          field: 'cin',
          label: 'رقم البطاقة الوطنية',
          value: trainee.cin,
          icon: <IdCard className="w-4 h-4" />,
          dirLtr: true,
        })}

        {renderInfoPill({
          field: 'phone',
          label: 'الهاتف',
          value: trainee.phone,
          icon: <Phone className="w-4 h-4" />,
          dirLtr: true,
          extraAction: (
            <button
              onClick={handleCopyPhone}
              className="p-1.5 rounded-lg text-blue-500 hover:text-blue-700 hover:bg-white/90 transition-colors cursor-pointer"
              title="نسخ رقم الهاتف"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          ),
        })}

        {renderInfoPill({
          field: 'registrationDate',
          label: 'تاريخ التسجيل',
          value: trainee.registrationDate,
          icon: <Calendar className="w-4 h-4" />,
          inputType: 'date',
          dirLtr: true,
        })}

        {renderInfoPill({
          field: 'licenseType',
          label: 'نوع الرخصة',
          value: trainee.licenseType,
          icon: <Car className="w-4 h-4" />,
          isSelect: true,
        })}

        {renderInfoPill({
          field: 'birthPlace',
          label: 'مكان الازدياد',
          value: trainee.birthPlace,
          icon: <MapPin className="w-4 h-4" />,
        })}

        {renderInfoPill({
          field: 'birthDate',
          label: 'تاريخ الازدياد',
          value: trainee.birthDate,
          icon: <Cake className="w-4 h-4" />,
          dirLtr: true,
        })}

        {renderInfoPill({
          field: 'theoryInstructor',
          label: 'المدرب النظري',
          value: trainee.theoryInstructor,
          icon: <GraduationCap className="w-4 h-4" />,
        })}

        {renderInfoPill({
          field: 'referenceWeb',
          label: 'رقم تسجيل المرجع (Réf. web)',
          value: trainee.referenceWeb,
          icon: <Globe className="w-4 h-4" />,
          dirLtr: true,
        })}

        {/* Exam Center + Vehicle Plate Custom Pill */}
        <div className="group relative flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#f1f5fb] hover:bg-[#e8f0fa] border border-slate-200/70 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-lg bg-white text-blue-600 shadow-xs border border-slate-100 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold text-slate-500 leading-tight">
                مركز الامتحان والمركبة
              </div>
              {editingField === 'examCenter' ? (
                <div className="space-y-1 mt-1">
                  <input
                    type="text"
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    placeholder="مركز الامتحان"
                    className="w-full px-2 py-0.5 text-xs font-bold bg-white border border-blue-400 rounded-md focus:outline-none"
                    autoFocus
                  />
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={draftSecondary}
                      onChange={(e) => setDraftSecondary(e.target.value)}
                      placeholder="ترقيم المركبة"
                      dir="ltr"
                      className="w-full px-2 py-0.5 text-xs font-bold bg-white border border-blue-400 rounded-md focus:outline-none"
                    />
                    <button
                      onClick={() => saveField('examCenter')}
                      className="p-1 rounded-md bg-emerald-500 text-white cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="p-1 rounded-md bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-extrabold">
                    {trainee.examCenterType}
                  </span>
                  <span
                    className="text-xs font-bold text-slate-800 tabular-nums"
                    dir="ltr"
                  >
                    {trainee.vehiclePlate}
                  </span>
                </div>
              )}
            </div>
          </div>
          {editingField !== 'examCenter' && (
            <button
              onClick={() => startEdit('examCenter', trainee.examCenter, trainee.vehiclePlate)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white/90 transition-colors cursor-pointer shrink-0"
              title="تعديل مركز الامتحان والمركبة"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {renderInfoPill({
          field: 'practicalInstructor',
          label: 'المدرب التطبيقي',
          value: trainee.practicalInstructor,
          icon: <UserCheck className="w-4 h-4" />,
        })}
      </div>

      {/* Bottom 2x2 Financial & Exam Summary Strip */}
      <div className="px-4 pb-4 pt-1 grid grid-cols-2 gap-2.5">
        {/* 1. License Fee */}
        <div className="p-3 rounded-xl bg-rose-50/75 border border-rose-100 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
              <Tag className="w-3.5 h-3.5" />
              مبلغ الرخصة
            </span>
            {editingField !== 'licensePrice' && (
              <button
                onClick={() => startEdit('licensePrice', String(trainee.licensePrice))}
                className="p-1 rounded hover:bg-rose-100 text-rose-500 cursor-pointer"
                title="تعديل مبلغ الرخصة"
              >
                <Pencil className="w-3 h-3" />
              </button>
            )}
          </div>

          {editingField === 'licensePrice' ? (
            <div className="flex items-center gap-1 mt-1.5">
              <input
                type="number"
                min="0"
                step="50"
                value={draftValue}
                onChange={(e) => setDraftValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') saveField('licensePrice');
                  if (e.key === 'Escape') cancelEdit();
                }}
                dir="ltr"
                className="w-full px-2 py-0.5 text-sm font-extrabold bg-white border border-rose-400 rounded-md focus:outline-none"
                autoFocus
              />
              <button
                onClick={() => saveField('licensePrice')}
                className="p-1 rounded bg-emerald-500 text-white cursor-pointer"
              >
                <Check className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div
              className="text-base sm:text-lg font-black text-rose-600 mt-1 tabular-nums text-right"
              dir="ltr"
            >
              {trainee.licensePrice.toFixed(2)} DH
            </div>
          )}
          <div className="h-1.5 w-full rounded-full bg-rose-200/70 mt-2 overflow-hidden">
            <div className="h-full w-full bg-gradient-to-l from-rose-500 to-red-500 rounded-full" />
          </div>
        </div>

        {/* 2. Total Paid */}
        <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-100 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700">
              <Wallet className="w-3.5 h-3.5" />
              المجموع المدفوع
            </span>
            <span className="text-[11px] font-extrabold text-blue-700 bg-blue-100 px-1.5 py-0.5 rounded-md tabular-nums">
              {paidPercent}%
            </span>
          </div>
          <div
            className="text-base sm:text-lg font-black text-blue-700 mt-1 tabular-nums text-right"
            dir="ltr"
          >
            {totalPaid.toFixed(2)} DH
          </div>
          <div className="h-1.5 w-full rounded-full bg-blue-200/70 mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-blue-600 to-sky-500 rounded-full transition-all duration-500"
              style={{ width: `${paidPercent}%` }}
            />
          </div>
        </div>

        {/* 3. Remaining Amount */}
        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-100 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
              <CreditCard className="w-3.5 h-3.5" />
              المبلغ المتبقي
            </span>
            <span className="text-[10px] font-bold text-amber-700 tabular-nums">
              {remainingPercent}%
            </span>
          </div>
          <div
            className="text-base sm:text-lg font-black text-amber-600 mt-1 tabular-nums text-right"
            dir="ltr"
          >
            {remaining.toFixed(2)} DH
          </div>
          <div className="h-1.5 w-full rounded-full bg-amber-200/70 mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-amber-500 to-orange-500 rounded-full transition-all duration-500"
              style={{ width: `${remainingPercent}%` }}
            />
          </div>
        </div>

        {/* 4. Exam Status & Appointment */}
        <button
          onClick={onOpenStatusModal}
          className={`p-3 rounded-xl border text-right flex flex-col justify-between hover:shadow-sm transition-all cursor-pointer ${statusMeta.bgClass}`}
          title="اضغط لتحديث الحالة أو موعد الامتحان"
        >
          <div className="flex items-center justify-between gap-1">
            <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${statusMeta.textClass}`}>
              <ShieldCheck className="w-3.5 h-3.5" />
              حالة الامتحان
            </span>
            <Pencil className={`w-3 h-3 opacity-60 ${statusMeta.textClass}`} />
          </div>
          <div className={`text-sm sm:text-[15px] font-black mt-1 ${statusMeta.textClass}`}>
            {statusMeta.label}
          </div>
          <div className="text-[11px] font-semibold text-slate-600 mt-1.5 truncate tabular-nums">
            الموعد: <span dir="ltr">{trainee.examAppointment || 'غير محدد'}</span>
          </div>
        </button>
      </div>
    </section>
  );
};
