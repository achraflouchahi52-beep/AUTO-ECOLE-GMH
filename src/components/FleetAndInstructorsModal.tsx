import React, { useState } from 'react';
import {
  Car,
  CheckCircle2,
  Phone,
  Plus,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { InstructorRecord, LicenseCategory, VehicleRecord } from '../types';

interface FleetAndInstructorsModalProps {
  mode: 'vehicles' | 'instructors' | null;
  vehicles: VehicleRecord[];
  instructors: InstructorRecord[];
  onClose: () => void;
  onAddVehicle: (v: Omit<VehicleRecord, 'id'>) => void;
  onDeleteVehicle: (id: string) => void;
  onAddInstructor: (inst: Omit<InstructorRecord, 'id'>) => void;
  onDeleteInstructor: (id: string) => void;
}

const CATEGORIES: LicenseCategory[] = ['A', 'A1', 'B', 'C', 'D', 'EB', 'EC', 'ED'];

export const FleetAndInstructorsModal: React.FC<FleetAndInstructorsModalProps> = ({
  mode,
  vehicles,
  instructors,
  onClose,
  onAddVehicle,
  onDeleteVehicle,
  onAddInstructor,
  onDeleteInstructor,
}) => {
  // Vehicle draft
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [vehCategory, setVehCategory] = useState<LicenseCategory>('B');
  const [insuranceExpiry, setInsuranceExpiry] = useState('2026-12-31');
  const [inspectionExpiry, setInspectionExpiry] = useState('2026-11-30');

  // Instructor draft
  const [instName, setInstName] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [instPhone, setInstPhone] = useState('');
  const [specialty, setSpecialty] = useState<InstructorRecord['specialty']>('نظري وتطبيقي');

  if (!mode) return null;

  const handleVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim() || !brand.trim()) return;
    onAddVehicle({
      plate: plate.trim(),
      brand: brand.trim(),
      model: model.trim() || '—',
      category: vehCategory,
      insuranceExpiry,
      inspectionExpiry,
      status: 'نشطة',
    });
    setPlate('');
    setBrand('');
    setModel('');
  };

  const handleInstructorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instName.trim() || !badgeNumber.trim()) return;
    onAddInstructor({
      name: instName.trim(),
      badgeNumber: badgeNumber.trim(),
      phone: instPhone.trim() || '0600000000',
      specialty,
      categories: ['B'],
      active: true,
    });
    setInstName('');
    setBadgeNumber('');
    setInstPhone('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 my-auto">
        {/* Header */}
        <div className="bg-gradient-to-l from-[#1d4ed8] to-[#2563eb] px-5 py-3.5 flex items-center justify-between text-white">
          <h3 className="font-extrabold text-base flex items-center gap-2">
            {mode === 'vehicles' ? <Car className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
            {mode === 'vehicles' ? 'إدارة المركبات' : 'إدارة المدربين'}
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto custom-scrollbar">
          {mode === 'vehicles' ? (
            <>
              <form
                onSubmit={handleVehicleSubmit}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="text-xs font-extrabold text-slate-700">إضافة مركبة جديدة للأسطول</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    required
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    dir="ltr"
                    placeholder="رقم الترقيم (5454-H-55)"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="الماركة (مثال: Dacia)"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="الموديل (مثال: Sandero)"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={vehCategory}
                    onChange={(e) => setVehCategory(e.target.value as LicenseCategory)}
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        صنف {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={insuranceExpiry}
                    onChange={(e) => setInsuranceExpiry(e.target.value)}
                    dir="ltr"
                    title="نهاية التأمين"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none"
                  />
                  <input
                    type="date"
                    value={inspectionExpiry}
                    onChange={(e) => setInspectionExpiry(e.target.value)}
                    dir="ltr"
                    title="نهاية الفحص التقني"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة المركبة
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {vehicles.map((v) => (
                  <div
                    key={v.id}
                    className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3 hover:border-blue-200 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 font-black text-sm">
                        {v.category}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-sm text-slate-800 tabular-nums" dir="ltr">
                            {v.plate}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {v.brand} {v.model}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap gap-3 tabular-nums">
                          <span>التأمين: {v.insuranceExpiry}</span>
                          <span>الفحص التقني: {v.inspectionExpiry}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteVehicle(v.id)}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer shrink-0"
                      title="حذف المركبة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <form
                onSubmit={handleInstructorSubmit}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="text-xs font-extrabold text-slate-700">إضافة مدرب جديد</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={instName}
                    onChange={(e) => setInstName(e.target.value)}
                    placeholder="الاسم الكامل للمدرب"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <input
                    type="text"
                    required
                    value={badgeNumber}
                    onChange={(e) => setBadgeNumber(e.target.value)}
                    dir="ltr"
                    placeholder="رقم البطاقة المهنية (مثال: 5421)"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    value={instPhone}
                    onChange={(e) => setInstPhone(e.target.value)}
                    dir="ltr"
                    placeholder="رقم الهاتف"
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <select
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value as InstructorRecord['specialty'])}
                    className="px-3 py-2 text-xs font-bold bg-white border border-slate-300 rounded-lg focus:outline-none"
                  >
                    <option value="نظري وتطبيقي">نظري وتطبيقي</option>
                    <option value="نظري">نظري</option>
                    <option value="تطبيقي">تطبيقي</option>
                  </select>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة المدرب
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {instructors.map((inst) => (
                  <div
                    key={inst.id}
                    className="p-3.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3 hover:border-blue-200 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-slate-800">
                          {inst.name} — <span className="text-blue-700 tabular-nums">{inst.badgeNumber}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 font-bold text-slate-600">
                            {inst.specialty}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
                            <Phone className="w-3 h-3 text-blue-500" />
                            {inst.phone}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteInstructor(inst.id)}
                      className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer shrink-0"
                      title="حذف المدرب"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
