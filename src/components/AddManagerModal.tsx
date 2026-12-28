import React, { useState } from 'react';
import {
  BarChart3,
  Check,
  CreditCard,
  Download,
  FileEdit,
  ListX,
  Lock,
  PlusCircle,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
  TrendingDown,
  TrendingUp,
  User,
  UserMinus,
  Wallet,
  X,
} from 'lucide-react';
import { ManagerAccount, PERMISSIONS_LIST, PermissionKey } from '../types';

interface AddManagerModalProps {
  open: boolean;
  editingManager: ManagerAccount | null;
  onClose: () => void;
  onSave: (manager: Omit<ManagerAccount, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const PERMISSION_ICONS: Record<PermissionKey, React.ReactNode> = {
  open_settings: <Settings className="w-5 h-5" />,
  delete_trainee: <UserMinus className="w-5 h-5" />,
  delete_payment: <CreditCard className="w-5 h-5" />,
  delete_finance: <Trash2 className="w-5 h-5" />,
  add_finance: <PlusCircle className="w-5 h-5" />,
  add_payment: <Wallet className="w-5 h-5" />,
  edit_trainee: <FileEdit className="w-5 h-5" />,
  edit_license_price: <Tag className="w-5 h-5" />,
  export_documents: <Download className="w-5 h-5" />,
  open_income: <TrendingUp className="w-5 h-5" />,
  open_expenses: <TrendingDown className="w-5 h-5" />,
  open_stats: <BarChart3 className="w-5 h-5" />,
};

export const AddManagerModal: React.FC<AddManagerModalProps> = ({
  open,
  editingManager,
  onClose,
  onSave,
  onDelete,
}) => {
  const [username, setUsername] = useState(editingManager?.username || '');
  const [password, setPassword] = useState(editingManager?.password || '');
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionKey[]>(
    editingManager?.permissions || []
  );
  const [error, setError] = useState('');

  if (!open) return null;

  const togglePermission = (key: PermissionKey) => {
    setSelectedPermissions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectAll = () => {
    setSelectedPermissions(PERMISSIONS_LIST.map((p) => p.key));
  };

  const clearAll = () => {
    setSelectedPermissions([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('المرجو إدخال اسم المستخدم');
      return;
    }
    if (!password.trim()) {
      setError('المرجو إدخال رمز الدخول');
      return;
    }
    onSave(
      {
        username: username.trim(),
        password: password.trim(),
        active: editingManager ? editingManager.active : true,
        isSuperAdmin: editingManager?.isSuperAdmin || false,
        permissions: selectedPermissions,
      },
      editingManager?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#f3f6fb] rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden border border-slate-200 my-auto">
        {/* Vibrant Sky-Blue Header matching Screenshot 1 */}
        <div className="bg-gradient-to-l from-[#1d75c8] via-[#1c85df] to-[#1a96f0] px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-black leading-tight">
                {editingManager ? `تعديل المسير (${editingManager.username})` : 'إضافة مسير جديد'}
              </h3>
              <p className="text-xs text-sky-100/95 font-medium mt-0.5">
                حدد معلومات الدخول والصلاحيات التي يمكن لهذا المسير استعمالها.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto custom-scrollbar">
          {/* Credentials Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="relative">
              <User className="w-4 h-4 text-[#1d75c8] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError('');
                }}
                disabled={editingManager?.isSuperAdmin}
                placeholder="اسم المستخدم"
                className="w-full pr-10 pl-4 py-2.5 text-sm font-bold bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-[#1d75c8] absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                placeholder="رمز الدخول"
                dir="ltr"
                className="w-full pr-10 pl-4 py-2.5 text-sm font-bold bg-white border border-slate-200 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          </div>

          {error && (
            <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600">
              {error}
            </div>
          )}

          {/* Permissions Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 text-[#123061] font-black text-sm">
              <ShieldCheck className="w-4 h-4 text-[#1d75c8]" />
              <span>الصلاحيات</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[11px] font-extrabold tabular-nums">
                {selectedPermissions.length}/{PERMISSIONS_LIST.length}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs font-extrabold">
              <button
                type="button"
                onClick={selectAll}
                className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 px-2.5 py-1 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                اختيار الكل
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700 px-2.5 py-1 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
              >
                <ListX className="w-3.5 h-3.5" />
                إلغاء الكل
              </button>
            </div>
          </div>

          {/* Exact 12 Permission Cards in 3x4 Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {PERMISSIONS_LIST.map((perm) => {
              const checked = selectedPermissions.includes(perm.key);
              return (
                <button
                  type="button"
                  key={perm.key}
                  onClick={() => togglePermission(perm.key)}
                  className={`group text-right p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-2.5 min-h-[104px] ${
                    checked
                      ? 'bg-blue-50/90 border-blue-500 shadow-sm ring-1 ring-blue-500/20'
                      : 'bg-white border-slate-200/90 hover:border-blue-300 hover:bg-white shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        checked
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-600'
                      }`}
                    >
                      {PERMISSION_ICONS[perm.key]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[12.5px] font-extrabold leading-snug ${
                          checked ? 'text-blue-900' : 'text-slate-800'
                        }`}
                      >
                        {perm.title}
                      </div>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed mt-1">
                        {perm.description}
                      </p>
                    </div>
                  </div>

                  {/* Radio / Check Indicator on the Left */}
                  <span
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 transition-all ${
                      checked
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white group-hover:border-blue-400'
                    }`}
                  >
                    {checked && <Check className="w-2.5 h-2.5 stroke-[3.5]" />}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
            <div>
              {editingManager && !editingManager.isSuperAdmin && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(editingManager.id);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف هذا المسير
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
                إلغاء
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-[#1d75c8] to-[#1a96f0] hover:from-[#1662ac] hover:to-[#1383d6] shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                حفظ المسير
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
