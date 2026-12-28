import React, { useState } from 'react';
import { Calendar, CheckCircle2, Plus, X } from 'lucide-react';
import { SessionSlot } from '../types';

interface SessionsCardProps {
  theorySessions: SessionSlot[];
  practicalSessions: SessionSlot[];
  onToggleSession: (kind: 'theory' | 'practical', sessionNumber: number, customDate?: string) => void;
  onBatchComplete: (kind: 'theory' | 'practical', count: number, date: string) => void;
}

export const SessionsCard: React.FC<SessionsCardProps> = ({
  theorySessions,
  practicalSessions,
  onToggleSession,
  onBatchComplete,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [sessionKind, setSessionKind] = useState<'theory' | 'practical'>('theory');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().slice(0, 10));
  const [sessionsToAdd, setSessionsToAdd] = useState('1');

  const theoryCompleted = theorySessions.filter((s) => s.completed).length;
  const practicalCompleted = practicalSessions.filter((s) => s.completed).length;

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const count = Math.max(1, Math.min(20, parseInt(sessionsToAdd, 10) || 1));
    onBatchComplete(sessionKind, count, sessionDate);
    setModalOpen(false);
  };

  return (
    <>
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* Vibrant Amber/Orange Header */}
        <div className="bg-gradient-to-l from-[#ea580c] via-[#f59e0b] to-[#f59e0b] px-4 py-3 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <h2 className="font-extrabold text-[15px] tracking-tight">
              الحصص النظرية و التطبيقية
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold rounded-full bg-white/20">
              اضغط على أي حصة للتأشير
            </span>
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer"
            title="تسجيل حصص بتاريخ محدد"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
          </button>
        </div>

        {/* 2 Side-by-Side 20-Session Grids */}
        <div className="p-4 grid grid-cols-1 xl:grid-cols-2 gap-4">
          {/* Theoretical Sessions Panel */}
          <div className="rounded-xl border border-blue-100 bg-gradient-to-b from-blue-50/40 to-white p-3.5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <h3 className="text-sm font-extrabold text-slate-800">الحصص النظرية</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-black tabular-nums">
                {theoryCompleted}/{theorySessions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {theorySessions.map((slot) => (
                <button
                  key={slot.number}
                  onClick={() => onToggleSession('theory', slot.number)}
                  title={
                    slot.completed
                      ? `حصة نظرية رقم ${slot.number} — منجزة بتاريخ ${slot.date} (اضغط لإلغاء)`
                      : `حصة نظرية رقم ${slot.number} — اضغط لتأكيد الحضور`
                  }
                  className={`group relative rounded-xl py-2 px-1 flex flex-col items-center justify-center min-h-[54px] transition-all cursor-pointer active:scale-95 ${
                    slot.completed
                      ? 'bg-gradient-to-b from-blue-500 to-blue-600 text-white shadow-sm shadow-blue-600/25 hover:from-blue-600 hover:to-blue-700'
                      : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/70'
                  }`}
                >
                  <span className="text-sm font-black leading-none tabular-nums">
                    {slot.number}
                  </span>
                  {slot.completed && slot.date ? (
                    <span
                      className="text-[9.5px] font-semibold text-blue-100 mt-1 tabular-nums leading-none"
                      dir="ltr"
                    >
                      {slot.date}
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold text-slate-400 group-hover:text-blue-500 mt-1 leading-none">
                      غير منجزة
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Practical Sessions Panel */}
          <div className="rounded-xl border border-amber-100 bg-gradient-to-b from-amber-50/40 to-white p-3.5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <h3 className="text-sm font-extrabold text-slate-800">الحصص التطبيقية</h3>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black tabular-nums">
                {practicalCompleted}/{practicalSessions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {practicalSessions.map((slot) => (
                <button
                  key={slot.number}
                  onClick={() => onToggleSession('practical', slot.number)}
                  title={
                    slot.completed
                      ? `حصة تطبيقية رقم ${slot.number} — منجزة بتاريخ ${slot.date} (اضغط لإلغاء)`
                      : `حصة تطبيقية رقم ${slot.number} — اضغط لتأكيد الحضور`
                  }
                  className={`group relative rounded-xl py-2 px-1 flex flex-col items-center justify-center min-h-[54px] transition-all cursor-pointer active:scale-95 ${
                    slot.completed
                      ? 'bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-sm shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600'
                      : 'bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700 border border-slate-200/70'
                  }`}
                >
                  <span className="text-sm font-black leading-none tabular-nums">
                    {slot.number}
                  </span>
                  {slot.completed && slot.date ? (
                    <span
                      className="text-[9.5px] font-semibold text-amber-50 mt-1 tabular-nums leading-none"
                      dir="ltr"
                    >
                      {slot.date}
                    </span>
                  ) : (
                    <span className="text-[9px] font-semibold text-slate-400 group-hover:text-amber-600 mt-1 leading-none">
                      غير منجزة
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Batch Session Registration Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="bg-gradient-to-l from-orange-600 to-amber-500 px-5 py-3.5 flex items-center justify-between text-white">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                تسجيل حصص تكوين جديدة
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBatchSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  نوع الحصص
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSessionKind('theory')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-extrabold border transition-all cursor-pointer ${
                      sessionKind === 'theory'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50'
                    }`}
                  >
                    الحصص النظرية ({theoryCompleted}/20)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSessionKind('practical')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-extrabold border transition-all cursor-pointer ${
                      sessionKind === 'practical'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-amber-50'
                    }`}
                  >
                    الحصص التطبيقية ({practicalCompleted}/20)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    عدد الحصص المراد إضافتها
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={sessionsToAdd}
                    onChange={(e) => setSessionsToAdd(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 text-sm font-extrabold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      تاريخ الإنجاز
                    </span>
                  </label>
                  <input
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-sm cursor-pointer"
                >
                  تأكيد تسجيل الحصص
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
