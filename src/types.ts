export type LicenseCategory = 'A' | 'A1' | 'B' | 'C' | 'D' | 'EB' | 'EC' | 'ED';

export type PaymentMethod = 'نقدي' | 'تحويل بنكي' | 'شيك' | 'بطاقة بنكية';

export type ExamStatusKey =
  | 'in_training'
  | 'waiting_appointment'
  | 'theory_passed'
  | 'passed'
  | 'retake';

export type AppView =
  | 'home'
  | 'profile'
  | 'settings'
  | 'income'
  | 'expenses'
  | 'stats';

export interface PaymentRecord {
  id: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  receiptNumber: string;
  note?: string;
}

export interface ArchiveFile {
  id: string;
  name: string;
  timestamp: string;
  type: 'image' | 'pdf';
  url?: string;
  docKind?: 'card' | 'contract' | 'completion' | 'success' | 'photo' | 'other';
  size?: string;
}

export interface SessionSlot {
  number: number;
  completed: boolean;
  date?: string;
  note?: string;
}

export interface TrackingLog {
  id: string;
  date: string;
  title: string;
  description: string;
  type: 'info' | 'payment' | 'session' | 'exam' | 'document';
}

export interface Trainee {
  id: string;
  arabicName: string;
  latinName: string;
  firstName?: string;
  lastName?: string;
  avatar: string;
  cin: string;
  phone: string;
  licenseType: LicenseCategory;
  registrationDate: string;
  birthDate: string;
  birthPlace: string;
  referenceWeb: string;
  theoryInstructor: string;
  practicalInstructor: string;
  examCenter: string;
  examCenterType: string;
  vehiclePlate: string;
  licensePrice: number;
  examStatus: ExamStatusKey;
  examAppointment: string;
  active?: boolean;
  payments: PaymentRecord[];
  archive: ArchiveFile[];
  theorySessions: SessionSlot[];
  practicalSessions: SessionSlot[];
  trackingLogs: TrackingLog[];
}

export type DocumentModalType =
  | null
  | 'tracking'
  | 'card'
  | 'contract'
  | 'completion'
  | 'success'
  | 'status';

export type PermissionKey =
  | 'open_settings'
  | 'delete_trainee'
  | 'delete_payment'
  | 'delete_finance'
  | 'add_finance'
  | 'add_payment'
  | 'edit_trainee'
  | 'edit_license_price'
  | 'export_documents'
  | 'open_income'
  | 'open_expenses'
  | 'open_stats';

export interface PermissionMeta {
  key: PermissionKey;
  title: string;
  description: string;
}

export const PERMISSIONS_LIST: PermissionMeta[] = [
  {
    key: 'open_settings',
    title: 'فتح صفحة الإعدادات',
    description: 'يسمح بالدخول إلى صفحة الإعدادات وتغيير معلومات البرنامج.',
  },
  {
    key: 'delete_trainee',
    title: 'حذف متدرب',
    description: 'يسمح بحذف ملف متدرب من البرنامج.',
  },
  {
    key: 'delete_payment',
    title: 'حذف دفعة',
    description: 'يسمح بحذف دفعات المتدربين.',
  },
  {
    key: 'delete_finance',
    title: 'حذف مدخول أو مصروف',
    description: 'يسمح بحذف المداخيل أو المصاريف المسجلة.',
  },
  {
    key: 'add_finance',
    title: 'إضافة مدخول أو مصروف',
    description: 'يسمح بإضافة مدخول جديد أو مصروف جديد.',
  },
  {
    key: 'add_payment',
    title: 'إضافة دفعة جديدة',
    description: 'يسمح بإضافة دفعة جديدة للمتدرب.',
  },
  {
    key: 'edit_trainee',
    title: 'تعديل معلومات المتدرب',
    description: 'يسمح بتعديل معلومات ملف المتدرب مثل الاسم والصنف والمعلومات الشخصية والمدربين.',
  },
  {
    key: 'edit_license_price',
    title: 'تعديل مبلغ الرخصة في ملف المتدرب',
    description: 'يسمح بتعديل مبلغ الرخصة داخل ملف المتدرب.',
  },
  {
    key: 'export_documents',
    title: 'استخراج وثائق المتدرب',
    description: 'يسمح باستخراج بطاقة المتدرب والعقد والشهادة وتنزيل وثائق المتدرب.',
  },
  {
    key: 'open_income',
    title: 'فتح صفحة المداخيل',
    description: 'يسمح بفتح صفحة المداخيل ومراجعة سجلاتها.',
  },
  {
    key: 'open_expenses',
    title: 'فتح صفحة المصاريف',
    description: 'يسمح بفتح صفحة المصاريف ومراجعة سجلاتها.',
  },
  {
    key: 'open_stats',
    title: 'فتح صفحة الإحصائيات',
    description: 'يسمح بفتح صفحة الإحصائيات ولوحة المؤشرات.',
  },
];

export interface ManagerAccount {
  id: string;
  username: string;
  password: string;
  active: boolean;
  isSuperAdmin?: boolean;
  permissions: PermissionKey[];
}

export interface VehicleRecord {
  id: string;
  plate: string;
  brand: string;
  model: string;
  category: LicenseCategory;
  insuranceExpiry: string;
  inspectionExpiry: string;
  status: 'نشطة' | 'صيانة' | 'متوقفة';
}

export interface InstructorRecord {
  id: string;
  name: string;
  badgeNumber: string;
  phone: string;
  specialty: 'نظري وتطبيقي' | 'نظري' | 'تطبيقي';
  categories: LicenseCategory[];
  active: boolean;
}

export interface FinanceEntry {
  id: string;
  type: 'income' | 'expense';
  title: string;
  category: string;
  amount: number;
  date: string;
  method: PaymentMethod;
  note?: string;
  addedBy?: string;
}

export interface SchoolFeatures {
  drivingAppointments: boolean;
  autoReceiptNumbering: boolean;
  blankHoursInContract: boolean;
}

export interface SchoolSettings {
  nameAr: string;
  nameFr: string;
  logo: string;
  authorizationNo: string;
  registrationNo: string;
  commercialRegister: string;
  taxId: string;
  city: string;
  address: string;
  phone: string;
  fax: string;
  email: string;
  legalRep: string;
  adminPassword: string;
  multiUserEnabled: boolean;
  language: 'العربية' | 'Français';
  licenseFees: Record<LicenseCategory, number>;
  features: SchoolFeatures;
}

export const EXAM_STATUS_META: Record<
  ExamStatusKey,
  { label: string; badgeClass: string; textClass: string; bgClass: string }
> = {
  in_training: {
    label: 'في طور التكوين',
    badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
    textClass: 'text-blue-700',
    bgClass: 'bg-blue-50/80 border-blue-100',
  },
  waiting_appointment: {
    label: 'ينتظر موعد',
    badgeClass: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    textClass: 'text-indigo-700',
    bgClass: 'bg-indigo-50/80 border-indigo-100',
  },
  theory_passed: {
    label: 'اجتاز النظري',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50/80 border-amber-100',
  },
  passed: {
    label: 'ناجح',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50/80 border-emerald-100',
  },
  retake: {
    label: 'إعادة الامتحان',
    badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50/80 border-rose-100',
  },
};

export const DEFAULT_SCHOOL_INFO: SchoolSettings = {
  nameAr: 'AUTO ECOLE ALI LAKOUIDSSI',
  nameFr: 'AUTO ECOLE ALI LAKOUIDSSI',
  logo: '',
  authorizationNo: 'رخصة رقم: 6369 - طانطان',
  registrationNo: '6369',
  commercialRegister: '30262',
  taxId: '45936945',
  city: 'TANTAN',
  address: 'BLOC 8 N° 128 LOTISSEMENT BIR ANZARANE EL HAY EL JADID',
  phone: '0528765739',
  fax: '0528765739',
  email: 'autoecoleali21@gmail.com',
  legalRep: 'ALI LAKOUIDSSI',
  adminPassword: 'admin',
  multiUserEnabled: true,
  language: 'العربية',
  licenseFees: {
    A: 2000,
    A1: 2000,
    B: 2500,
    C: 4500,
    D: 4000,
    EB: 3500,
    EC: 5000,
    ED: 5000,
  },
  features: {
    drivingAppointments: true,
    autoReceiptNumbering: true,
    blankHoursInContract: false,
  },
};
