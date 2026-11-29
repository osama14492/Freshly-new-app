import { INITIAL_ITEMS } from '../data/menuData';
import {
  Account,
  AppState,
  Currency,
  CurrencyTotals,
  Expense,
  FxRates,
  MenuItem,
  Order,
  ReportCurrencyMode,
  ShiftState,
} from '../types/pos';

export const STORAGE_KEY = 'freshly_premier_state_v1';
export const FRESHLY_CURRENCIES: Currency[] = ['EGP', 'USD', 'EUR'];

export function toEnglishDigits(str: unknown): string {
  return String(str ?? '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
}

export function todayISO(): string {
  return toEnglishDigits(new Date().toISOString().slice(0, 10));
}

export function shiftDays(iso: string, delta: number): string {
  const [y, m, d] = toEnglishDigits(iso).split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return toEnglishDigits(dt.toISOString().slice(0, 10));
}

export function freshlySymbol(c: Currency): string {
  return c === 'USD' ? '$' : c === 'EUR' ? '€' : 'EGP';
}

export function freshlyToEGP(amount: number | string, currency: Currency, fx: FxRates): number {
  const n = Number(toEnglishDigits(amount) || 0);
  if (currency === 'USD') return n * Number(fx.USD || 50);
  if (currency === 'EUR') return n * Number(fx.EUR || 54);
  return n;
}

export function freshlyFromEGP(amount: number | string, currency: Currency, fx: FxRates): number {
  const n = Number(toEnglishDigits(amount) || 0);
  if (currency === 'USD') return n / Number(fx.USD || 50);
  if (currency === 'EUR') return n / Number(fx.EUR || 54);
  return n;
}

export function formatMoneyFromEGP(egpAmount: number, curr: Currency, fx: FxRates): string {
  const num = Number(egpAmount || 0);
  if (curr === 'USD') {
    return '$' + toEnglishDigits((num / (fx.USD || 50)).toFixed(2));
  }
  if (curr === 'EUR') {
    return '€' + toEnglishDigits((num / (fx.EUR || 54)).toFixed(2));
  }
  return toEnglishDigits(Math.round(num).toLocaleString('en-US')) + ' EGP';
}

export function freshlyMoney(amount: number | string, currency: Currency): string {
  const n = Number(toEnglishDigits(amount) || 0);
  return currency === 'EGP'
    ? toEnglishDigits(n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })) + ' EGP'
    : freshlySymbol(currency) + toEnglishDigits(n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
}

export function freshlyItemPrice(item: MenuItem | undefined, currency: Currency, fx: FxRates): number {
  if (
    item &&
    item.prices &&
    item.prices[currency] !== undefined &&
    Number.isFinite(Number(item.prices[currency])) &&
    Number(item.prices[currency]) >= 0
  ) {
    return Number(item.prices[currency]);
  }
  return freshlyFromEGP(item ? item.priceEGP : 0, currency, fx);
}

export function freshlyOrderTotals(order: Order | undefined): CurrencyTotals {
  if (order && order.totalByCurrency && typeof order.totalByCurrency === 'object') {
    return {
      EGP: Number(toEnglishDigits(order.totalByCurrency.EGP) || 0),
      USD: Number(toEnglishDigits(order.totalByCurrency.USD) || 0),
      EUR: Number(toEnglishDigits(order.totalByCurrency.EUR) || 0),
    };
  }
  return { EGP: Number(toEnglishDigits(order?.totalEGP) || 0), USD: 0, EUR: 0 };
}

export function freshlyOrderEGP(order: Order | undefined, fx: FxRates): number {
  if (order && Number.isFinite(Number(toEnglishDigits(order.totalEGP)))) {
    return Number(toEnglishDigits(order.totalEGP));
  }
  const t = freshlyOrderTotals(order);
  return (
    freshlyToEGP(t.EGP, 'EGP', fx) +
    freshlyToEGP(t.USD, 'USD', fx) +
    freshlyToEGP(t.EUR, 'EUR', fx)
  );
}

export function freshlyTotalsText(totals: CurrencyTotals): string {
  return (
    FRESHLY_CURRENCIES.filter((c) => Number(totals[c] || 0) !== 0)
      .map((c) => freshlyMoney(totals[c], c))
      .join(' + ') || '0 EGP'
  );
}

export function repFormatEgp(n: number): string {
  return toEnglishDigits(Math.round(Number(n || 0)).toLocaleString('en-US')) + ' EGP';
}

export function elapsedMinutesText(isoStr: string): string {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(isoStr).getTime()) / 60000));
  if (mins < 60) return `منذ ${toEnglishDigits(mins)} دقيقة`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `منذ ${toEnglishDigits(h)} ساعة و ${toEnglishDigits(m)} دقيقة`;
}

export function getActiveShift(shiftState?: ShiftState): ShiftState {
  const today = todayISO();
  if (shiftState && shiftState.dateStr === today) {
    return shiftState;
  }
  return {
    shiftId: 'SHIFT-' + today,
    dateStr: today,
    isClosed: false,
    closedAt: null,
  };
}

export function isOrderInActiveTodayShift(order: Order, shiftState?: ShiftState): boolean {
  if (!order) return false;
  const today = todayISO();
  const ordDate = toEnglishDigits(
    String(order.dateStr || (order.createdAt ? String(order.createdAt).slice(0, 10) : ''))
  ).slice(0, 10);
  if (ordDate !== today) return false;
  const shift = getActiveShift(shiftState);
  if (shift.isClosed && shift.dateStr === today && shift.closedAt) {
    const ordTime = new Date(order.createdAt || 0).getTime();
    const closedTime = new Date(shift.closedAt).getTime();
    if (ordTime && closedTime && ordTime <= closedTime) return false;
  }
  return true;
}

export function mergeItemsWithCurrentImages(savedItems: MenuItem[] | undefined, defaultItems: MenuItem[]): MenuItem[] {
  const defaultsById = new Map(defaultItems.map((item) => [item.id, item]));
  return (Array.isArray(savedItems) ? savedItems : []).map((savedItem) => {
    const base = defaultsById.get(savedItem.id);
    if (!base) return savedItem;
    const savedImage = String(savedItem.image || '');
    const isLegacyDefault =
      !savedImage ||
      savedImage === savedItem.defaultImage ||
      savedImage === `https://raw.githubusercontent.com/osama14492/FRESHLY-MENU-/main/images/${savedItem.id}.webp` ||
      savedImage === `images/${savedItem.id}.webp` ||
      savedImage === `images/${savedItem.id}.jpg` ||
      savedImage === `/images/${savedItem.id}.webp` ||
      savedImage === `/images/${savedItem.id}.jpg` ||
      savedImage.startsWith('images/');
    return {
      ...base,
      ...savedItem,
      defaultImage: base.defaultImage,
      image: isLegacyDefault ? base.image : savedImage,
    };
  });
}

export function defaultState(): AppState {
  const todayStr = todayISO();
  return {
    lang: 'ar',
    curr: 'EGP',
    fx: { USD: 50, EUR: 54 },
    items: INITIAL_ITEMS,
    dailyIds: ['mj_classic', 'ic_caramel', 'mc_pistachio', 'ms_lotus'],
    orders: [],
    expenses: [],
    accounts: [
      { id: 'acc_mgr', name: 'المدير العام', role: 'manager', pin: '1111' },
      { id: 'acc_csh', name: 'كاشير الوردية', role: 'cashier', pin: '2222' },
      { id: 'acc_stf', name: 'موظف البار والخدمة', role: 'staff', pin: '3333' },
    ],
    currentAccountId: 'acc_mgr',
    auditLog: [],
    tonePreset: 'chime',
    customAudioData: '',
    externalQrUrl: '',
    reportFrom: todayStr,
    reportTo: todayStr,
    shiftState: {
      shiftId: 'SHIFT-' + todayStr,
      dateStr: todayStr,
      isClosed: false,
      closedAt: null,
    },
    shiftArchives: [],
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const defaults = defaultState();
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...defaults,
      ...parsed,
      items: mergeItemsWithCurrentImages(parsed.items, defaults.items),
      fx: { ...defaults.fx, ...(parsed.fx || {}) },
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getCurrentAccount(state: AppState): Account {
  return state.accounts.find((a) => a.id === state.currentAccountId) || state.accounts[0];
}

export function canManagerAction(state: AppState): boolean {
  return getCurrentAccount(state).role === 'manager';
}

export function canCashierOrManagerAction(state: AppState): boolean {
  const r = getCurrentAccount(state).role;
  return r === 'manager' || r === 'cashier';
}

export function buildLandscapeReportHtml(params: {
  from: string;
  to: string;
  orders: Order[];
  expenses: Expense[];
  currMode: ReportCurrencyMode;
  fx: FxRates;
}): string {
  const { from, to, orders, expenses, currMode, fx } = params;
  const paid = orders.filter((o) => o.status === 'paid');
  const pending = orders.filter((o) => o.status === 'pending');
  const paidEgp = paid.reduce((s, o) => s + freshlyOrderEGP(o, fx), 0);
  const pendingEgp = pending.reduce((s, o) => s + freshlyOrderEGP(o, fx), 0);
  const expEgp = expenses.reduce((s, e) => s + Number(toEnglishDigits(e.amountEGP) || 0), 0);
  const netEgp = paidEgp - expEgp;

  const esc = (s: string) =>
    s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const rows = orders
    .map((o) => {
      const st = o.status === 'paid' ? 'مدفوع' : o.status === 'pending' ? 'معلق' : 'ملغي';
      const items = (o.items || []).map((i) => `${esc(i.name)} ×${toEnglishDigits(i.qty)}`).join(' ، ');
      const tot = currMode === 'egp' ? repFormatEgp(freshlyOrderEGP(o, fx)) : freshlyTotalsText(freshlyOrderTotals(o));
      return `<tr>
      <td>${esc(toEnglishDigits(o.id))}</td>
      <td>${esc(toEnglishDigits(o.dateStr || ''))} ${esc(toEnglishDigits(o.timeStr || ''))}</td>
      <td>${esc(toEnglishDigits(o.room || ''))}</td>
      <td>${st}</td>
      <td>${items}</td>
      <td><b>${esc(tot)}</b></td>
    </tr>`;
    })
    .join('');

  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
    <title>FRESHLY Report ${esc(from)} to ${esc(to)}</title>
    <style>
      @page { size: landscape; margin: 10mm; }
      body { font-family: Arial, Tahoma, sans-serif; color: #0f172a; margin: 12px; }
      h1 { color: #063d70; margin: 0 0 4px; font-size: 20px; }
      .sub { color: #475569; font-size: 12px; margin-bottom: 12px; }
      .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 14px; }
      .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; background: #f8fafc; }
      .box span { display: block; font-size: 11px; color: #475569; }
      .box b { font-size: 15px; color: #063d70; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: right; }
      th { background: #063d70; color: #fff; }
      tbody tr:nth-child(even) { background: #eef8ff; }
    </style></head><body>
    <h1>FRESHLY · PREMIER BEVERIDGE CO</h1>
    <div class="sub">تقرير الفترة من <b>${esc(from)}</b> إلى <b>${esc(to)}</b></div>
    <div class="grid">
      <div class="box"><span>المبيعات المحصلة</span><b>${repFormatEgp(paidEgp)}</b></div>
      <div class="box"><span>المصروفات</span><b>${repFormatEgp(expEgp)}</b></div>
      <div class="box"><span>الأوردرات المعلقة</span><b>${repFormatEgp(pendingEgp)}</b></div>
      <div class="box"><span>صافي الفترة</span><b>${repFormatEgp(netEgp)}</b></div>
    </div>
    <table>
      <thead><tr><th>رقم الطلب</th><th>التاريخ والوقت</th><th>الغرفة / الطاولة</th><th>الحالة</th><th>الأصناف</th><th>الإجمالي</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" style="text-align:center;">لا توجد بيانات في هذه الفترة</td></tr>'}</tbody>
    </table>
    </body></html>`;
}
