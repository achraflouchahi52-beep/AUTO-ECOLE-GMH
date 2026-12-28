import React, { useState } from 'react';
import {
  Banknote,
  Calendar,
  CreditCard,
  Pencil,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { PaymentMethod, PaymentRecord } from '../types';

interface PaymentHistoryCardProps {
  payments: PaymentRecord[];
  remainingAmount: number;
  onAddPayment: (payment: Omit<PaymentRecord, 'id' | 'receiptNumber'>) => void;
  onEditPayment: (payment: PaymentRecord) => void;
  onDeletePayment: (id: string) => void;
  onPrintReceipt: (payment: PaymentRecord) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['نقدي', 'تحويل بنكي', 'شيك', 'بطاقة بنكية'];

export const PaymentHistoryCard: React.FC<PaymentHistoryCardProps> = ({
  payments,
  remainingAmount,
  onAddPayment,
  onEditPayment,
  onDeletePayment,
  onPrintReceipt,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentRecord | null>(null);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [method, setMethod] = useState<PaymentMethod>('نقدي');
  const [note, setNote] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const openAddModal = () => {
    setEditingPayment(null);
    setAmount(remainingAmount > 0 ? String(Math.min(500, remainingAmount)) : '300');
    setDate(new Date().toISOString().slice(0, 10));
    setMethod('نقدي');
    setNote('');
    setModalOpen(true);
  };

  const openEditModal = (p: PaymentRecord) => {
    setEditingPayment(p);
    setAmount(String(p.amount));
    setDate(p.date);
    setMethod(p.method);
    setNote(p.note || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) return;

    if (editingPayment) {
      onEditPayment({
        ...editingPayment,
        amount: numericAmount,
        date,
        method,
        note: note.trim() || undefined,
      });
    } else {
      onAddPayment({
        amount: numericAmount,
        date,
        method,
        note: note.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  return (
    <>
      <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden flex flex-col h-[380px]">
        {/* Vibrant Blue Header */}
        <div className="bg-gradient-to-l from-[#1d4ed8] via-[#0284c7] to-[#0369a1] px-4 py-3 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-[15px] tracking-tight">سجل الدفعات</h2>
            <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-white/20 tabular-nums">
              {payments.length}
            </span>
          </div>
          <button
            onClick={openAddModal}
            className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors cursor-pointer"
            title="إضافة دفعة جديدة"
          >
            <Plus className="w-4 h-4 stroke-[2.75]" />
          </button>
        </div>

        {/* Payments List */}
        <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-100 px-3 py-1">
          {payments.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-8 text-center">
              <CreditCard className="w-10 h-10 mb-2 opacity-40" />
              <p className="text-sm font-bold text-slate-500">لا توجد دفعات مسجلة بعد</p>
              <button
                onClick={openAddModal}
                className="mt-3 px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
              >
                + إضافة أول دفعة
              </button>
            </div>
          ) : (
            payments.map((payment) => (
              <div
                key={payment.id}
                className="py-3 px-1.5 flex items-center justify-between gap-2 hover:bg-slate-50/90 rounded-xl transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm shadow-blue-500/25 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div
                      className="text-[15px] font-black text-emerald-600 leading-tight tabular-nums text-right"
                      dir="ltr"
                    >
                      {payment.amount.toFixed(2)} DH
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span dir="ltr">{payment.date}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 px-1.5 py-0.2 rounded">
                        <Banknote className="w-3 h-3" />
                        {payment.method}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Icons: Print, Edit, Delete */}
                <div className="flex items-center gap-1 shrink-0">
                  {confirmDeleteId === payment.id ? (
                    <div className="flex items-center gap-1 bg-rose-50 px-2 py-1 rounded-lg border border-rose-200">
                      <button
                        onClick={() => {
                          onDeletePayment(payment.id);
                          setConfirmDeleteId(null);
                        }}
                        className="text-[11px] font-extrabold text-rose-600 hover:underline cursor-pointer"
                      >
                        تأكيد
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[11px] font-bold text-slate-500 hover:underline cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => onPrintReceipt(payment)}
                        className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 transition-colors cursor-pointer"
                        title="طباعة وصل الأداء"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(payment)}
                        className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-50 transition-colors cursor-pointer"
                        title="تعديل الدفعة"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(payment.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="حذف الدفعة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Add / Edit Payment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-l from-blue-700 to-sky-600 px-5 py-3.5 flex items-center justify-between text-white">
              <h3 className="font-extrabold text-base">
                {editingPayment ? 'تعديل دفعة مالية' : 'إضافة دفعة مالية جديدة'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {!editingPayment && remainingAmount > 0 && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 flex items-center justify-between">
                  <span>المبلغ المتبقي حالياً:</span>
                  <span className="text-sm font-black tabular-nums" dir="ltr">
                    {remainingAmount.toFixed(2)} DH
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  المبلغ المؤدى (درهم)
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  dir="ltr"
                  placeholder="400.00"
                  className="w-full px-3.5 py-2.5 text-base font-extrabold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    تاريخ الدفعة
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    dir="ltr"
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">
                    طريقة الأداء
                  </label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-sm font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  ملاحظة (اختياري)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="مثال: دفعة لحصص السياقة التطبيقية"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                />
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
                  className="px-5 py-2 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 shadow-sm cursor-pointer"
                >
                  {editingPayment ? 'حفظ التعديلات' : 'تسجيل الدفعة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
