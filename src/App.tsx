import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ArchiveCard } from './components/ArchiveCard';
import { DocumentAndActionModals } from './components/DocumentAndActionModals';
import { FinanceAndStatsView } from './components/FinanceAndStatsView';
import { HomeDashboardView } from './components/HomeDashboardView';
import { PaymentHistoryCard } from './components/PaymentHistoryCard';
import { SessionsCard } from './components/SessionsCard';
import { SettingsPage } from './components/SettingsPage';
import { TopActionBar } from './components/TopActionBar';
import { TraineeProfileCard } from './components/TraineeProfileCard';
import {
  INITIAL_FINANCE_ENTRIES,
  INITIAL_INSTRUCTORS,
  INITIAL_MANAGERS,
  INITIAL_TRAINEES,
  INITIAL_VEHICLES,
} from './data/initialData';
import {
  AppView,
  ArchiveFile,
  DEFAULT_SCHOOL_INFO,
  DocumentModalType,
  EXAM_STATUS_META,
  ExamStatusKey,
  FinanceEntry,
  InstructorRecord,
  ManagerAccount,
  PaymentRecord,
  SchoolSettings,
  Trainee,
  VehicleRecord,
} from './types';

const STORAGE_KEYS = {
  trainees: 'siya9a_tadbir_trainees_v2',
  school: 'siya9a_tadbir_school_v2',
  managers: 'siya9a_tadbir_managers_v2',
  vehicles: 'siya9a_tadbir_vehicles_v2',
  instructors: 'siya9a_tadbir_instructors_v2',
  finance: 'siya9a_tadbir_finance_v2',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed !== null && parsed !== undefined) return parsed;
    }
  } catch {
    // Fallback to defaults
  }
  return fallback;
}

export function App() {
  const [trainees, setTrainees] = useState<Trainee[]>(() =>
    loadJson(STORAGE_KEYS.trainees, INITIAL_TRAINEES)
  );
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(() => ({
    ...DEFAULT_SCHOOL_INFO,
    ...loadJson<Partial<SchoolSettings>>(STORAGE_KEYS.school, {}),
  }));
  const [managers, setManagers] = useState<ManagerAccount[]>(() =>
    loadJson(STORAGE_KEYS.managers, INITIAL_MANAGERS)
  );
  const [vehicles, setVehicles] = useState<VehicleRecord[]>(() =>
    loadJson(STORAGE_KEYS.vehicles, INITIAL_VEHICLES)
  );
  const [instructors, setInstructors] = useState<InstructorRecord[]>(() =>
    loadJson(STORAGE_KEYS.instructors, INITIAL_INSTRUCTORS)
  );
  const [financeEntries, setFinanceEntries] = useState<FinanceEntry[]>(() =>
    loadJson(STORAGE_KEYS.finance, INITIAL_FINANCE_ENTRIES)
  );

  const [view, setView] = useState<AppView>('home');
  const [selectedTraineeId, setSelectedTraineeId] = useState<string>(
    trainees[0]?.id || 'tr-youssef'
  );
  const [activeModal, setActiveModal] = useState<DocumentModalType>(null);
  const [receiptPayment, setReceiptPayment] = useState<PaymentRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.trainees, JSON.stringify(trainees));
    } catch {
      // Ignore storage quota errors
    }
  }, [trainees]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.school, JSON.stringify(schoolSettings));
    } catch {
      // Ignore
    }
    document.title = `${schoolSettings.nameAr} | SIYA9A TADBIR`;
  }, [schoolSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.managers, JSON.stringify(managers));
    } catch {
      // Ignore
    }
  }, [managers]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.vehicles, JSON.stringify(vehicles));
    } catch {
      // Ignore
    }
  }, [vehicles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.instructors, JSON.stringify(instructors));
    } catch {
      // Ignore
    }
  }, [instructors]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.finance, JSON.stringify(financeEntries));
    } catch {
      // Ignore
    }
  }, [financeEntries]);

  const notify = (msg: string) => setToastMessage(msg);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const currentTrainee =
    trainees.find((t) => t.id === selectedTraineeId) || trainees[0];

  const updateCurrentTrainee = (updater: (prev: Trainee) => Trainee) => {
    setTrainees((prevList) =>
      prevList.map((t) => (t.id === currentTrainee.id ? updater(t) : t))
    );
  };

  const nowStamp = () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
      now.getDate()
    )} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  };

  // Trainee Handlers
  const handleUpdateField = <K extends keyof Trainee>(field: K, value: Trainee[K]) => {
    updateCurrentTrainee((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddPayment = (paymentInput: Omit<PaymentRecord, 'id' | 'receiptNumber'>) => {
    const receiptNumber = `REC-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const newPayment: PaymentRecord = {
      ...paymentInput,
      id: `pay-${Date.now()}`,
      receiptNumber,
    };
    updateCurrentTrainee((prev) => ({
      ...prev,
      payments: [newPayment, ...prev.payments],
      trackingLogs: [
        {
          id: `log-${Date.now()}`,
          date: nowStamp(),
          title: `تسجيل دفعة مالية (${paymentInput.amount.toFixed(2)} DH)`,
          description: `طريقة الأداء: ${paymentInput.method} — وصل رقم ${receiptNumber}.`,
          type: 'payment',
        },
        ...prev.trackingLogs,
      ],
    }));
    notify(`تم تسجيل دفعة بمبلغ ${paymentInput.amount.toFixed(2)} DH بنجاح`);
  };

  const handleEditPayment = (updated: PaymentRecord) => {
    updateCurrentTrainee((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === updated.id ? updated : p)),
    }));
    notify('تم تحديث الدفعة المالية بنجاح');
  };

  const handleDeletePayment = (id: string) => {
    updateCurrentTrainee((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== id),
    }));
    notify('تم حذف الدفعة المالية');
  };

  const handleUploadArchiveFile = (file: Omit<ArchiveFile, 'id'>) => {
    const newFile: ArchiveFile = {
      ...file,
      id: `arc-${Date.now()}`,
    };
    updateCurrentTrainee((prev) => ({
      ...prev,
      archive: [newFile, ...prev.archive],
      trackingLogs: [
        {
          id: `log-${Date.now()}`,
          date: nowStamp(),
          title: `إضافة وثيقة إلى الأرشيف`,
          description: `تمت أرشفة الملف: ${file.name}`,
          type: 'document',
        },
        ...prev.trackingLogs,
      ],
    }));
    notify(`تم حفظ "${file.name}" في الأرشيف`);
  };

  const handleDeleteArchiveFile = (id: string) => {
    updateCurrentTrainee((prev) => ({
      ...prev,
      archive: prev.archive.filter((f) => f.id !== id),
    }));
  };

  const handleToggleSession = (
    kind: 'theory' | 'practical',
    sessionNumber: number,
    customDate?: string
  ) => {
    const today = customDate || new Date().toISOString().slice(0, 10);
    const key = kind === 'theory' ? 'theorySessions' : 'practicalSessions';
    const label = kind === 'theory' ? 'النظرية' : 'التطبيقية';

    updateCurrentTrainee((prev) => ({
      ...prev,
      [key]: prev[key].map((slot) => {
        if (slot.number !== sessionNumber) return slot;
        const nextCompleted = !slot.completed;
        return {
          ...slot,
          completed: nextCompleted,
          date: nextCompleted ? today : undefined,
        };
      }),
    }));
    notify(`تم تحديث الحصة ${label} رقم ${sessionNumber}`);
  };

  const handleBatchCompleteSessions = (
    kind: 'theory' | 'practical',
    count: number,
    date: string
  ) => {
    const key = kind === 'theory' ? 'theorySessions' : 'practicalSessions';
    const label = kind === 'theory' ? 'نظرية' : 'تطبيقية';

    updateCurrentTrainee((prev) => {
      let remainingToMark = count;
      const updatedSlots = prev[key].map((slot) => {
        if (!slot.completed && remainingToMark > 0) {
          remainingToMark -= 1;
          return { ...slot, completed: true, date };
        }
        return slot;
      });
      return {
        ...prev,
        [key]: updatedSlots,
        trackingLogs: [
          {
            id: `log-${Date.now()}`,
            date: nowStamp(),
            title: `تسجيل ${count} حصة ${label}`,
            description: `تم تأكيد إنجاز ${count} حصة ${label} بتاريخ ${date}.`,
            type: 'session',
          },
          ...prev.trackingLogs,
        ],
      };
    });
    notify(`تم تسجيل ${count} حصة ${label} بتاريخ ${date}`);
  };

  const handleUpdateStatus = (
    status: ExamStatusKey,
    appointment: string,
    examCenter: string,
    vehiclePlate: string
  ) => {
    updateCurrentTrainee((prev) => ({
      ...prev,
      examStatus: status,
      examAppointment: appointment,
      examCenter,
      vehiclePlate,
      trackingLogs: [
        {
          id: `log-${Date.now()}`,
          date: nowStamp(),
          title: `تحديث الحالة: ${EXAM_STATUS_META[status].label}`,
          description: `موعد الامتحان: ${appointment || 'غير محدد'} — المركز: ${examCenter} (${vehiclePlate}).`,
          type: 'exam',
        },
        ...prev.trackingLogs,
      ],
    }));
    notify(`تم تحديث حالة الملف إلى "${EXAM_STATUS_META[status].label}"`);
  };

  const handleAddTrackingNote = (title: string, description: string) => {
    updateCurrentTrainee((prev) => ({
      ...prev,
      trackingLogs: [
        {
          id: `log-${Date.now()}`,
          date: nowStamp(),
          title,
          description,
          type: 'info',
        },
        ...prev.trackingLogs,
      ],
    }));
    notify('تمت إضافة الملاحظة إلى سجل التتبع');
  };

  const handleAddTrainee = (newTrainee: Trainee) => {
    setTrainees((prev) => [newTrainee, ...prev]);
    setSelectedTraineeId(newTrainee.id);
    setView('profile');
    notify(`تم إنشاء ملف المتدرب "${newTrainee.arabicName}" بنجاح`);
  };

  // Managers, Vehicles, Instructors, Finance Handlers
  const handleSaveManager = (
    managerData: Omit<ManagerAccount, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      setManagers((prev) =>
        prev.map((m) => (m.id === existingId ? { ...managerData, id: existingId } : m))
      );
      notify(`تم تحديث صلاحيات المسير "${managerData.username}"`);
    } else {
      setManagers((prev) => [...prev, { ...managerData, id: `mgr-${Date.now()}` }]);
      notify(`تمت إضافة المسير "${managerData.username}" بنجاح`);
    }
  };

  const handleDeleteManager = (id: string) => {
    setManagers((prev) => prev.filter((m) => m.id !== id));
    notify('تم حذف المسير');
  };

  const handleAddVehicle = (v: Omit<VehicleRecord, 'id'>) => {
    setVehicles((prev) => [{ ...v, id: `veh-${Date.now()}` }, ...prev]);
    notify(`تمت إضافة المركبة ${v.plate}`);
  };

  const handleDeleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
    notify('تم حذف المركبة');
  };

  const handleAddInstructor = (inst: Omit<InstructorRecord, 'id'>) => {
    setInstructors((prev) => [{ ...inst, id: `inst-${Date.now()}` }, ...prev]);
    notify(`تمت إضافة المدرب ${inst.name}`);
  };

  const handleDeleteInstructor = (id: string) => {
    setInstructors((prev) => prev.filter((i) => i.id !== id));
    notify('تم حذف المدرب');
  };

  const handleAddFinanceEntry = (entry: Omit<FinanceEntry, 'id'>) => {
    setFinanceEntries((prev) => [{ ...entry, id: `fin-${Date.now()}` }, ...prev]);
    notify(
      entry.type === 'income'
        ? `تم تسجيل مدخول بقيمة ${entry.amount.toFixed(2)} DH`
        : `تم تسجيل مصروف بقيمة ${entry.amount.toFixed(2)} DH`
    );
  };

  const handleDeleteFinanceEntry = (id: string) => {
    setFinanceEntries((prev) => prev.filter((e) => e.id !== id));
    notify('تم حذف السجل المالي');
  };

  const totalPaid = currentTrainee.payments.reduce((acc, p) => acc + p.amount, 0);
  const remainingAmount = Math.max(0, currentTrainee.licensePrice - totalPaid);

  return (
    <div className="min-h-screen bg-[#eef2f7] flex flex-col">
      {/* 1. HOME DASHBOARD PAGE (Screenshot 3) */}
      {view === 'home' && (
        <HomeDashboardView
          trainees={trainees}
          schoolSettings={schoolSettings}
          financeEntries={financeEntries}
          vehicles={vehicles}
          onSelectTrainee={(id) => {
            setSelectedTraineeId(id);
            setView('profile');
          }}
          onAddTrainee={handleAddTrainee}
          onNavigate={(target) => setView(target)}
          onNotify={notify}
        />
      )}

      {/* 2. FULL SETTINGS PAGE (Screenshot 2 + Screenshot 1 Modal) */}
      {view === 'settings' && (
        <SettingsPage
          settings={schoolSettings}
          managers={managers}
          vehicles={vehicles}
          instructors={instructors}
          onSaveSettings={(updated) => {
            setSchoolSettings(updated);
            notify('تم حفظ إعدادات المؤسسة والشعار بنجاح');
          }}
          onSaveManager={handleSaveManager}
          onDeleteManager={handleDeleteManager}
          onAddVehicle={handleAddVehicle}
          onDeleteVehicle={handleDeleteVehicle}
          onAddInstructor={handleAddInstructor}
          onDeleteInstructor={handleDeleteInstructor}
          onBack={() => setView('home')}
        />
      )}

      {/* 3. INCOME / EXPENSES / STATS PAGES */}
      {(view === 'income' || view === 'expenses' || view === 'stats') && (
        <FinanceAndStatsView
          mode={view}
          trainees={trainees}
          financeEntries={financeEntries}
          onAddFinanceEntry={handleAddFinanceEntry}
          onDeleteFinanceEntry={handleDeleteFinanceEntry}
          onBack={() => setView('home')}
          onSelectTrainee={(id) => {
            setSelectedTraineeId(id);
            setView('profile');
          }}
        />
      )}

      {/* 4. TRAINEE PROFILE WORKSPACE (Original Screenshot) */}
      {view === 'profile' && (
        <>
          <TopActionBar
            view="profile"
            schoolSettings={schoolSettings}
            onBackToList={() => setView('home')}
            onOpenModal={(type) => {
              setReceiptPayment(null);
              setActiveModal(type);
            }}
            onOpenSchoolSettings={() => setView('settings')}
            traineeCount={trainees.length}
          />

          <main className="flex-1">
            <div className="max-w-[1600px] mx-auto px-3 sm:px-5 py-4">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-5 xl:col-span-4">
                  <TraineeProfileCard
                    trainee={currentTrainee}
                    onUpdateField={handleUpdateField}
                    onOpenStatusModal={() => {
                      setReceiptPayment(null);
                      setActiveModal('status');
                    }}
                    onNotify={notify}
                  />
                </div>

                <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PaymentHistoryCard
                      payments={currentTrainee.payments}
                      remainingAmount={remainingAmount}
                      onAddPayment={handleAddPayment}
                      onEditPayment={handleEditPayment}
                      onDeletePayment={handleDeletePayment}
                      onPrintReceipt={(payment) => {
                        setActiveModal(null);
                        setReceiptPayment(payment);
                      }}
                    />

                    <ArchiveCard
                      files={currentTrainee.archive}
                      onUploadFile={handleUploadArchiveFile}
                      onDeleteFile={handleDeleteArchiveFile}
                      onOpenDocument={(docType) => {
                        setReceiptPayment(null);
                        setActiveModal(docType);
                      }}
                      onNotify={notify}
                    />
                  </div>

                  <SessionsCard
                    theorySessions={currentTrainee.theorySessions}
                    practicalSessions={currentTrainee.practicalSessions}
                    onToggleSession={handleToggleSession}
                    onBatchComplete={handleBatchCompleteSessions}
                  />
                </div>
              </div>
            </div>
          </main>

          <DocumentAndActionModals
            key={`${currentTrainee.id}-${activeModal || ''}-${receiptPayment?.id || ''}`}
            activeModal={activeModal}
            receiptPayment={receiptPayment}
            trainee={currentTrainee}
            schoolSettings={schoolSettings}
            onClose={() => {
              setActiveModal(null);
              setReceiptPayment(null);
            }}
            onUpdateStatus={handleUpdateStatus}
            onAddTrackingNote={handleAddTrackingNote}
            onSaveToArchive={handleUploadArchiveFile}
          />
        </>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 left-5 z-50 no-print">
          <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0f2547] text-white text-xs sm:text-sm font-bold shadow-xl border border-white/15">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
