export type Lang = 'ar' | 'en' | 'de' | 'fr' | 'ru';
export type Currency = 'EGP' | 'USD' | 'EUR';
export type Role = 'manager' | 'cashier' | 'staff';
export type OrderStatus = 'paid' | 'pending' | 'cancelled';
export type PayMethod = 'cash' | 'card';
export type ExpenseType = 'supply' | 'personal' | 'custody';
export type TonePreset = 'chime' | 'bell' | 'custom';
export type TabKey = 'home' | 'menu' | 'invoice' | 'orders' | 'reports' | 'settings';
export type ReportPreset = 'today' | 'week' | 'month' | 'all';
export type ReportCurrencyMode = 'egp' | 'original';

export type LocalizedNames = Record<Lang, string>;

export interface Category {
  id: string;
  names: LocalizedNames;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  priceEGP: number;
  prices?: Partial<Record<Currency, number>>;
  defaultImage: string;
  image: string;
  names: LocalizedNames;
}

export type CurrencyTotals = Record<Currency, number>;

export interface CartLine {
  itemId: string;
  name: string;
  currency: Currency;
  unitPrice: number;
  priceEGP: number;
  qty: number;
  size?: string;
  sugar?: string;
  ice?: string;
  note?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  dateStr: string;
  timeStr: string;
  room: string;
  note?: string;
  payMethod: PayMethod | string;
  status: OrderStatus;
  totalEGP: number;
  subtotalByCurrency?: CurrencyTotals;
  discountsByCurrency?: CurrencyTotals;
  taxesByCurrency?: CurrencyTotals;
  totalByCurrency?: CurrencyTotals;
  fxAtSale?: FxRates;
  settledAt?: string;
  source?: string;
  items: CartLine[];
}

export interface Expense {
  id: string;
  type: ExpenseType | string;
  title: string;
  amountEGP: number;
  dateStr: string;
}

export interface Account {
  id: string;
  name: string;
  role: Role;
  pin: string;
}

export interface AuditEntry {
  id: string;
  by: string;
  role: Role;
  text: string;
  at: string;
}

export interface ShiftState {
  shiftId: string;
  dateStr: string;
  isClosed: boolean;
  closedAt: string | null;
}

export interface ShiftArchive {
  shiftId: string;
  dateStr: string;
  closedAt: string;
  closedBy: string;
  paidOrdersCount: number;
  pendingCarriedCount: number;
  totalPaidEGP: number;
  totalExpensesEGP: number;
}

export interface FxRates {
  USD: number;
  EUR: number;
}

export interface AppState {
  lang: Lang;
  curr: Currency;
  fx: FxRates;
  items: MenuItem[];
  dailyIds: string[];
  orders: Order[];
  expenses: Expense[];
  accounts: Account[];
  currentAccountId: string;
  auditLog: AuditEntry[];
  tonePreset: TonePreset;
  customAudioData: string;
  externalQrUrl: string;
  reportFrom: string;
  reportTo: string;
  shiftState?: ShiftState;
  shiftArchives?: ShiftArchive[];
}

export interface DialogRequest {
  type: 'alert' | 'confirm' | 'prompt';
  title?: string;
  message: string;
  placeholder?: string;
  inputType?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: (value?: string) => void;
  onCancel?: () => void;
}
