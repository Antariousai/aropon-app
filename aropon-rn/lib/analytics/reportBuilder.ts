import type {
  DashboardSummary,
  Loan,
  Party,
  Product,
  ReportSummary,
  Transaction,
} from '@/types/schema';
import { todayISO } from '@/utils/bn-numerals';

const EXPENSE_COLORS = ['#D32F2F', '#0A6EB4', '#F9A825', '#8B5CF6', '#2E7D32', '#6A1B9A'];
const BN_DAY_LABELS = ['র', 'শ', 'ম', 'ব', 'বু', 'বৃ', 'শু'] as const;

function isoDateDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function bnDayLabel(isoDate: string): string {
  const day = new Date(`${isoDate}T12:00:00`).getDay();
  return BN_DAY_LABELS[day] ?? isoDate.slice(5);
}

export function buildDashboard(
  cashInHand: number,
  parties: Party[],
  products: Product[],
  transactions: Transaction[],
  loans: Loan[],
  businessId: string,
): DashboardSummary {
  const bizParties = parties.filter((p) => p.business_id === businessId && !p.deleted_at);
  const receivable = bizParties.filter((p) => p.balance > 0).reduce((s, p) => s + p.balance, 0);
  const payable = bizParties
    .filter((p) => p.balance < 0)
    .reduce((s, p) => s + Math.abs(p.balance), 0);

  const today = todayISO();
  const txs = transactions.filter(
    (t) => t.business_id === businessId && !t.deleted_at && t.transaction_date === today,
  );
  const sum = (type: Transaction['type']) =>
    txs.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);

  const bizProducts = products.filter((p) => p.business_id === businessId && !p.deleted_at);
  const lowStock = bizProducts.filter((p) => p.qty <= p.low_stock_threshold).length;

  const activeLoans = loans.filter(
    (l) => l.business_id === businessId && !l.deleted_at && l.status === 'active',
  );
  const dueLoans = activeLoans.filter((l) => l.next_due_date === today).length;

  const todaySales = sum('sale');
  const todayPurchases = sum('purchase');
  const todayCollections = sum('payment_in');
  const todayExpenses = sum('expense');

  return {
    cashInHand,
    totalReceivable: receivable,
    totalPayable: payable,
    todaySales,
    todayPurchases,
    todayCollections,
    todayExpenses,
    todayDelta: todaySales + todayCollections - todayPurchases - todayExpenses,
    lowStockCount: lowStock,
    dueInstallmentCount: dueLoans,
  };
}

export function buildReport(
  parties: Party[],
  transactions: Transaction[],
  businessId: string,
  rangeDays = 30,
): ReportSummary {
  const cutoff = isoDateDaysAgo(rangeDays);
  const txs = transactions.filter(
    (t) =>
      t.business_id === businessId &&
      !t.deleted_at &&
      t.transaction_date >= cutoff,
  );

  const sales = txs.filter((t) => t.type === 'sale').reduce((s, t) => s + t.amount, 0);
  const purchases = txs.filter((t) => t.type === 'purchase').reduce((s, t) => s + t.amount, 0);
  const expenses = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const dailySales: { label: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = isoDateDaysAgo(i);
    if (date < cutoff) continue;
    const amount = txs
      .filter((t) => t.type === 'sale' && t.transaction_date === date)
      .reduce((s, t) => s + t.amount, 0);
    dailySales.push({ label: bnDayLabel(date), amount });
  }

  const expenseMap = new Map<string, number>();
  for (const t of txs.filter((tx) => tx.type === 'expense')) {
    const label = t.note?.trim() || 'অন্যান্য';
    expenseMap.set(label, (expenseMap.get(label) ?? 0) + t.amount);
  }
  const expenseBreakdown = [...expenseMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, amount], i) => ({
      label,
      amount,
      color: EXPENSE_COLORS[i % EXPENSE_COLORS.length],
    }));

  const topCustomers = parties
    .filter((p) => p.business_id === businessId && !p.deleted_at && p.type === 'customer' && p.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5)
    .map((p) => ({ name: p.name, amount: p.balance }));

  return {
    profit: sales - purchases - expenses,
    sales,
    purchases,
    expenses,
    dailySales,
    expenseBreakdown,
    topCustomers,
  };
}
