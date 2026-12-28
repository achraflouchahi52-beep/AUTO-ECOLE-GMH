import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarClock,
  Car,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Hash,
  Image as ImageIcon,
  ImagePlus,
  Lock,
  Mail,
  MapPin,
  Phone,
  Printer,
  Shield,
  Sparkles,
  Tag,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  InstructorRecord,
  LicenseCategory,
  ManagerAccount,
  PERMISSIONS_LIST,
  SchoolSettings,
  VehicleRecord,
} from '../types';
import { AddManagerModal } from './AddManagerModal';
import { DefaultSchoolLogo } from './DefaultSchoolLogo';
import { FleetAndInstructorsModal } from './FleetAndInstructorsModal';

interface SettingsPageProps {
  settings: SchoolSettings;
  managers: ManagerAccount[];
  vehicles: VehicleRecord[];
  instructors: InstructorRecord[];
  onSaveSettings: (updated: SchoolSettings) => void;
  onSaveManager: (manager: Omit<ManagerAccount, 'id'>, existingId?: string) => void;
  onDeleteManager: (id: string) => void;
  onAddVehicle: (v: Omit<VehicleRecord, 'id'>) => void;
  onDeleteVehicle: (id: string) => void;
  onAddInstructor: (inst: Omit<InstructorRecord, 'id'>) => void;
  onDeleteInstructor: (id: string) => void;
  onBack: () => void;
}

const FEE_CATEGORIES: { key: LicenseCategory; label: string }[] = [
  { key: 'B', label: 'رخصة B' },
  { key: 'A1', label: 'رخصة A1' },
  { key: 'A', label: 'رخصة A' },
  { key: 'C', label: 'رخصة C' },
  { key: 'D', label: 'رخصة D' },
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  managers,
  vehicles,
  instructors,
  onSaveSettings,
  onSaveManager,
  onDeleteManager,
  onAddVehicle,
  onDeleteVehicle,
  onAddInstructor,
  onDeleteInstructor,
  onBack,
}) => {
  const [draft, setDraft] = useState<SchoolSettings>(settings);
  const [managerModalOpen, setManagerModalOpen] = useState(false);
  const [editingManager, setEditingManager] = useState<ManagerAccount | null>(null);
  const [fleetModalMode, setFleetModalMode] = useState<'vehicles' | 'instructors' | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, logo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = () => {
    onSaveSettings({
      ...draft,
      nameAr: draft.nameAr.trim() || settings.nameAr,
      nameFr: draft.nameAr.trim() || draft.nameFr,
      authorizationNo: `رخصة رقم: ${draft.registrationNo || '6369'} - ${draft.city || 'TANTAN'}`,
    });
    onBack();
  };

  const summarizePermissions = (mgr: ManagerAccount) => {
    if (mgr.isSuperAdmin || mgr.permissions.length === PERMISSIONS_LIST.length) {
      return 'مفعل - كل الصلاحيات';
    }
    if (mgr.permissions.length === 0) {
      return 'مفعل - بدون صلاحيات خاصة';
    }
    const labels = mgr.permissions
      .slice(0, 3)
      .map((k) => PERMISSIONS_LIST.find((p) => p.key === k)?.title)
      .filter(Boolean);
    const suffix = mgr.permissions.length > 3 ? ` (+${mgr.permissions.length - 3})` : '';
    return `مفعل - ${labels.join('، ')}${suffix}`;
  };

  const renderField = ({
    label,
    value,
    onChange,
    icon,
    dirLtr = false,
    placeholder = '',
  }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    icon: React.ReactNode;
    dirLtr?: boolean;
    placeholder?: string;
  }) => (
    <div className="relative pt-2">
      <span className="absolute -top-0.5 right-3.5 px-1.5 bg-white text-[11px] font-bold text-slate-500 z-10">
        {label}
      </span>
      <div className="relative flex items-center">
        <span className="absolute right-3.5 text-[#1d64b8] pointer-events-none">{icon}</span>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          dir={dirLtr ? 'ltr' : 'rtl'}
          placeholder={placeholder}
          className={`w-full pr-10 pl-3.5 py-2.5 text-[13.5px] font-bold text-slate-800 bg-white border border-slate-300/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 transition-all ${
            dirLtr ? 'text-right' : ''
          }`}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#072d78] via-[#0c4ec2] to-[#08307c] py-5 px-3 sm:px-6">
      <div className="max-w-[1320px] mx-auto">
        {/* Top Return Navigation Bar */}
        <div className="flex items-center justify-between mb-3.5 text-white">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/14 hover:bg-white/22 border border-white/20 text-sm font-extrabold backdrop-blur-xs transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة إلى الرئيسية</span>
          </button>
          <div className="text-sm font-extrabold text-sky-100 hidden sm:block">
            إعدادات المؤسسة والصلاحيات
          </div>
        </div>

        {/* Main White Settings Sheet matching Screenshot 2 */}
        <div className="bg-white rounded-3xl shadow-2xl border border-white/60 p-5 sm:p-7 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* RIGHT COLUMN (Primary Info + Security) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Section 1: معلومات المؤسسة */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#115293]">
                  <Building2 className="w-5 h-5" />
                  <h2 className="text-base font-black">معلومات المؤسسة</h2>
                </div>

                {renderField({
                  label: 'اسم المؤسسة',
                  value: draft.nameAr,
                  onChange: (v) => setDraft({ ...draft, nameAr: v, nameFr: v }),
                  icon: <GraduationCap className="w-4 h-4" />,
                  placeholder: 'AUTO ECOLE ALI LAKOUIDSSI',
                })}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-4">
                    {renderField({
                      label: 'المدينة',
                      value: draft.city,
                      onChange: (v) => setDraft({ ...draft, city: v }),
                      icon: <Building2 className="w-4 h-4" />,
                    })}
                  </div>
                  <div className="sm:col-span-8">
                    {renderField({
                      label: 'العنوان',
                      value: draft.address,
                      onChange: (v) => setDraft({ ...draft, address: v }),
                      icon: <MapPin className="w-4 h-4" />,
                    })}
                  </div>
                </div>

                {renderField({
                  label: 'رقم القيد',
                  value: draft.registrationNo,
                  onChange: (v) => setDraft({ ...draft, registrationNo: v }),
                  icon: <Hash className="w-4 h-4" />,
                  dirLtr: true,
                })}

                {renderField({
                  label: 'رقم السجل التجاري',
                  value: draft.commercialRegister,
                  onChange: (v) => setDraft({ ...draft, commercialRegister: v }),
                  icon: <Briefcase className="w-4 h-4" />,
                  dirLtr: true,
                })}

                {renderField({
                  label: 'رقم التعريف الضريبي',
                  value: draft.taxId,
                  onChange: (v) => setDraft({ ...draft, taxId: v }),
                  icon: <FileSpreadsheet className="w-4 h-4" />,
                  dirLtr: true,
                })}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {renderField({
                    label: 'الفاكس',
                    value: draft.fax,
                    onChange: (v) => setDraft({ ...draft, fax: v }),
                    icon: <Printer className="w-4 h-4" />,
                    dirLtr: true,
                  })}
                  {renderField({
                    label: 'الهاتف',
                    value: draft.phone,
                    onChange: (v) => setDraft({ ...draft, phone: v }),
                    icon: <Phone className="w-4 h-4" />,
                    dirLtr: true,
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {renderField({
                    label: 'الممثل القانوني',
                    value: draft.legalRep,
                    onChange: (v) => setDraft({ ...draft, legalRep: v }),
                    icon: <User className="w-4 h-4" />,
                  })}
                  {renderField({
                    label: 'البريد الإلكتروني',
                    value: draft.email,
                    onChange: (v) => setDraft({ ...draft, email: v }),
                    icon: <Mail className="w-4 h-4" />,
                    dirLtr: true,
                  })}
                </div>
              </div>

              {/* Section 2: حماية البرنامج */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-[#115293]">
                  <Shield className="w-5 h-5" />
                  <h2 className="text-base font-black">حماية البرنامج</h2>
                </div>

                <div>
                  {renderField({
                    label: 'تغيير الرمز السري',
                    value: draft.adminPassword,
                    onChange: (v) => setDraft({ ...draft, adminPassword: v }),
                    icon: <Lock className="w-4 h-4" />,
                    dirLtr: true,
                  })}
                  <p className="text-[11px] font-semibold text-slate-500 mt-1.5 pr-1">
                    اسم المستخدم يبقى <span className="font-extrabold text-slate-700">admin</span>
                  </p>
                </div>
              </div>
            </div>

            {/* LEFT COLUMN (Logo + Action Buttons matching Screenshot 2) */}
            <div className="lg:col-span-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-600">
                  <ImageIcon className="w-5 h-5" />
                  <h2 className="text-base font-black">الشعار</h2>
                </div>
                {draft.logo && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, logo: '' })}
                    className="text-xs font-bold text-rose-500 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    حذف الشعار
                  </button>
                )}
              </div>

              {/* Logo Display Box */}
              <div className="aspect-square max-h-[270px] w-full mx-auto rounded-2xl bg-white border-2 border-slate-200/90 shadow-xs p-5 flex items-center justify-center overflow-hidden">
                {draft.logo ? (
                  <img
                    src={draft.logo}
                    alt={draft.nameAr}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <DefaultSchoolLogo className="w-full h-full max-w-[210px]" />
                )}
              </div>

              {/* Amber Choose Logo Button */}
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-l from-[#e69b00] to-[#f5ab00] hover:from-[#d48e00] hover:to-[#e69f00] text-white font-extrabold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" />
                <span>اختيار شعار</span>
              </button>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />

              {/* Blue Manage Vehicles Button */}
              <button
                type="button"
                onClick={() => setFleetModalMode('vehicles')}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-l from-[#1d5fd1] to-[#2b74e8] hover:from-[#1751b8] hover:to-[#2264cf] text-white font-extrabold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
              >
                <Car className="w-4 h-4" />
                <span>إدارة المركبات</span>
                <span className="px-2 py-0.2 rounded-full bg-white/20 text-[11px] tabular-nums">
                  {vehicles.length}
                </span>
              </button>

              {/* Blue Manage Instructors Button */}
              <button
                type="button"
                onClick={() => setFleetModalMode('instructors')}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-l from-[#1d5fd1] to-[#2b74e8] hover:from-[#1751b8] hover:to-[#2264cf] text-white font-extrabold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>إدارة المدربين</span>
                <span className="px-2 py-0.2 rounded-full bg-white/20 text-[11px] tabular-nums">
                  {instructors.length}
                </span>
              </button>

              {/* Language Selector */}
              <div className="relative flex items-center">
                <Globe className="w-4 h-4 text-[#1d64b8] absolute left-3.5 pointer-events-none" />
                <select
                  value={draft.language}
                  onChange={(e) =>
                    setDraft({ ...draft, language: e.target.value as 'العربية' | 'Français' })
                  }
                  className="w-full py-2.5 px-4 pl-10 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                >
                  <option value="العربية">العربية</option>
                  <option value="Français">Français</option>
                </select>
              </div>

              {/* Save (Green) & Cancel (White) Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSave}
                  className="py-2.5 px-4 rounded-xl bg-gradient-to-l from-[#16a34a] to-[#22c55e] hover:from-[#15803d] hover:to-[#16a34a] text-white font-extrabold text-sm shadow-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.75]" />
                  <span>حفظ</span>
                </button>

                <button
                  type="button"
                  onClick={onBack}
                  className="py-2.5 px-4 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-extrabold text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>إلغاء</span>
                </button>
              </div>
            </div>
          </div>

          {/* BOTTOM 3-CARD SECTION matching Screenshots 1 & 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 pt-4 border-t border-slate-200">
            {/* Card 1: الاستخدام المتعدد (Multi-User + Add Manager) */}
            <div className="rounded-2xl bg-[#f4f7fc] border border-slate-200/90 p-4 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#115293]">
                    <Users className="w-4 h-4" />
                    <h3 className="text-sm font-black">الاستخدام المتعدد</h3>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, multiUserEnabled: !draft.multiUserEnabled })
                    }
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                      draft.multiUserEnabled ? 'bg-[#1d5fd1]' : 'bg-slate-300'
                    }`}
                    aria-label="تفعيل الاستخدام المتعدد"
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                        draft.multiUserEnabled ? '-translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <p className="text-[11px] font-semibold text-slate-500 leading-relaxed">
                  {draft.multiUserEnabled
                    ? 'الميزة مفعلة: كل مسير يدخل باسمه ورمزه، والبرنامج يسجل العمليات باسمه.'
                    : 'الميزة غير مفعلة: الدخول يتم بحساب المدير الرئيسي admin فقط.'}
                </p>

                {/* Managers List (admin, khok, etc.) */}
                <div className="space-y-2 pt-1">
                  {managers.map((mgr) => (
                    <button
                      key={mgr.id}
                      type="button"
                      onClick={() => {
                        setEditingManager(mgr);
                        setManagerModalOpen(true);
                      }}
                      className="w-full text-right p-2.5 rounded-xl bg-white hover:bg-blue-50/70 border border-slate-200/80 hover:border-blue-300 flex items-start gap-2.5 transition-all cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black text-slate-800">{mgr.username}</div>
                        <div className="text-[10.5px] font-medium text-slate-500 leading-snug mt-0.5">
                          {summarizePermissions(mgr)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingManager(null);
                  setManagerModalOpen(true);
                }}
                className="w-full py-2 px-3 rounded-xl bg-white hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 hover:border-blue-600 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>إضافة مسير</span>
              </button>
            </div>

            {/* Card 2: تعريفة رخص السياقة */}
            <div className="rounded-2xl bg-[#f4f7fc] border border-slate-200/90 p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#115293]">
                <Tag className="w-4 h-4" />
                <h3 className="text-sm font-black">تعريفة رخص السياقة</h3>
              </div>
              <p className="text-[11px] font-semibold text-slate-500">
                حدد ثمن تعليم كل صنف من أصناف رخص السياقة:
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {FEE_CATEGORIES.map(({ key, label }) => (
                  <div
                    key={key}
                    className="p-2.5 rounded-xl bg-white border border-slate-200/90 space-y-1"
                  >
                    <label className="block text-[11px] font-extrabold text-slate-600">
                      {label}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        step="50"
                        value={draft.licenseFees[key] ?? 0}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            licenseFees: {
                              ...draft.licenseFees,
                              [key]: parseFloat(e.target.value) || 0,
                            },
                          })
                        }
                        dir="ltr"
                        className="w-full px-2 py-1 text-xs font-black text-blue-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 tabular-nums"
                      />
                      <span className="text-[10px] font-extrabold text-slate-400">DH</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 3: مميزات إضافية */}
            <div className="rounded-2xl bg-[#f4f7fc] border border-slate-200/90 p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#115293]">
                <Sparkles className="w-4 h-4" />
                <h3 className="text-sm font-black">مميزات إضافية</h3>
              </div>

              <div className="space-y-2.5">
                {/* Feature 1 */}
                <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2 min-w-0">
                    <CalendarClock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-extrabold text-slate-800">
                        أخذ مواعيد حصص السياقة
                      </div>
                      <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                        لتنظيم المواعيد وإرسال جدول كل أستاذ إلى هاتفه
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        features: {
                          ...draft.features,
                          drivingAppointments: !draft.features.drivingAppointments,
                        },
                      })
                    }
                    className={`w-10 h-5.5 rounded-full p-0.5 shrink-0 transition-colors cursor-pointer ${
                      draft.features.drivingAppointments ? 'bg-[#1d5fd1]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
                        draft.features.drivingAppointments ? '-translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Feature 2 */}
                <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-800">
                      ترقيم الوصولات تلقائياً
                    </div>
                    <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                      إضافة رقم خاص بكل دفعة وإظهاره في الوصل
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        features: {
                          ...draft.features,
                          autoReceiptNumbering: !draft.features.autoReceiptNumbering,
                        },
                      })
                    }
                    className={`w-10 h-5.5 rounded-full p-0.5 shrink-0 transition-colors cursor-pointer ${
                      draft.features.autoReceiptNumbering ? 'bg-[#1d5fd1]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
                        draft.features.autoReceiptNumbering ? '-translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Feature 3 */}
                <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-800">
                      ترك عدد ساعات التكوين فارغاً
                    </div>
                    <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">
                      إظهار نقط بدل عدد الساعات في عقد التكوين
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        features: {
                          ...draft.features,
                          blankHoursInContract: !draft.features.blankHoursInContract,
                        },
                      })
                    }
                    className={`w-10 h-5.5 rounded-full p-0.5 shrink-0 transition-colors cursor-pointer ${
                      draft.features.blankHoursInContract ? 'bg-[#1d5fd1]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`block w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
                        draft.features.blankHoursInContract ? '-translate-x-4.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit Manager Modal (Screenshot 1) */}
      <AddManagerModal
        key={managerModalOpen ? editingManager?.id || 'new-manager' : 'closed'}
        open={managerModalOpen}
        editingManager={editingManager}
        onClose={() => {
          setManagerModalOpen(false);
          setEditingManager(null);
        }}
        onSave={onSaveManager}
        onDelete={onDeleteManager}
      />

      {/* Manage Vehicles / Instructors Modal */}
      <FleetAndInstructorsModal
        mode={fleetModalMode}
        vehicles={vehicles}
        instructors={instructors}
        onClose={() => setFleetModalMode(null)}
        onAddVehicle={onAddVehicle}
        onDeleteVehicle={onDeleteVehicle}
        onAddInstructor={onAddInstructor}
        onDeleteInstructor={onDeleteInstructor}
      />
    </div>
  );
};
