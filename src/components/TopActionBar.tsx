import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  CreditCard,
  FileText,
  Route,
  Settings,
  Trophy,
  Users,
} from 'lucide-react';
import { DocumentModalType, SchoolSettings } from '../types';
import { DefaultSchoolLogo } from './DefaultSchoolLogo';

interface TopActionBarProps {
  view: 'profile' | 'list';
  schoolSettings: SchoolSettings;
  onBackToList: () => void;
  onOpenModal: (type: DocumentModalType) => void;
  onOpenSchoolSettings: () => void;
  traineeCount: number;
}

export const TopActionBar: React.FC<TopActionBarProps> = ({
  view,
  schoolSettings,
  onBackToList,
  onOpenModal,
  onOpenSchoolSettings,
  traineeCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-gradient-to-l from-[#0c1e3a] via-[#112a52] to-[#0f2547] text-white shadow-lg border-b border-white/10">
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand & Page Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          {view === 'profile' ? (
            <button
              onClick={onBackToList}
              className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/10 transition-all cursor-pointer shrink-0"
              title="العودة إلى لائحة المتدربين"
            >
              <ArrowRight className="w-4 h-4 text-sky-300 group-hover:translate-x-0.5 transition-transform" />
              <span className="font-bold text-sm sm:text-base tracking-tight">ملف المتدرب</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 shrink-0">
              <Users className="w-4 h-4 text-sky-300" />
              <span className="font-bold text-sm sm:text-base">لائحة المتدربين</span>
              <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-sky-500/30 text-sky-200 tabular-nums">
                {traineeCount}
              </span>
            </div>
          )}

          {/* Customizable Institution Logo & Name Button */}
          <button
            onClick={onOpenSchoolSettings}
            className="group flex items-center gap-2.5 px-2.5 py-1 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 transition-all cursor-pointer min-w-0 max-w-[260px] sm:max-w-[320px]"
            title="تغيير شعار المؤسسة واسمها"
          >
            <div className="w-8 h-8 rounded-lg bg-white border border-white/30 flex items-center justify-center overflow-hidden shrink-0 p-0.5">
              {schoolSettings.logo ? (
                <img
                  src={schoolSettings.logo}
                  alt={schoolSettings.nameAr}
                  className="w-full h-full object-contain"
                />
              ) : (
                <DefaultSchoolLogo className="w-full h-full" compact />
              )}
            </div>
            <div className="text-right min-w-0 leading-tight">
              <div className="text-xs sm:text-[13px] font-extrabold text-white truncate">
                {schoolSettings.nameAr}
              </div>
              <div
                className="hidden sm:block text-[10px] font-bold text-sky-300/90 truncate"
                dir="ltr"
              >
                {schoolSettings.nameFr}
              </div>
            </div>
            <Settings className="w-3.5 h-3.5 text-sky-300/80 group-hover:rotate-45 transition-transform shrink-0 mr-0.5" />
          </button>
        </div>

        {/* Action Pills */}
        {view === 'profile' ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => onOpenModal('status')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-emerald-950/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>تحديث الحالة</span>
            </button>

            <button
              onClick={() => onOpenModal('success')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-red-950/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>شهادة النجاح</span>
            </button>

            <button
              onClick={() => onOpenModal('completion')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-amber-950/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>شهادة نهاية التكوين</span>
            </button>

            <button
              onClick={() => onOpenModal('contract')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-teal-600 hover:from-cyan-400 hover:to-teal-500 text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-cyan-950/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>استخراج عقد التكوين</span>
            </button>

            <button
              onClick={() => onOpenModal('card')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-blue-950/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span>بطاقة المتدرب</span>
            </button>

            <button
              onClick={() => onOpenModal('tracking')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-xs sm:text-[13px] font-bold shadow-sm shadow-purple-950/30 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Route className="w-3.5 h-3.5 shrink-0" />
              <span>تتبع المتدرب</span>
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenSchoolSettings}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-400 hover:to-sky-400 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer transition-all"
          >
            <Settings className="w-4 h-4" />
            <span>تخصيص شعار واسم المؤسسة</span>
          </button>
        )}
      </div>
    </header>
  );
};
