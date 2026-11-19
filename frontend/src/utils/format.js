export function formatMoney(amount, currency = 'USD') {
  const num = Number(amount || 0);
  const code = (currency || 'USD').toUpperCase();
  const absFormatted = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  const prefix = code === 'USD' ? '$' : `${code} `;
  return num < 0 ? `-${prefix}${absFormatted}` : `${prefix}${absFormatted}`;
}

export function formatMonthShort(ym) {
  if (!ym || !ym.includes('-')) return ym || '';
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
}

export const DEFAULT_CATEGORIES = {
  revenue: ['SaaS Subscriptions', 'Onboarding Services', 'Consulting & Setup', 'Product Sales', 'Other Income'],
  expense: [
    'Payroll & Founders',
    'Cloud & Infrastructure',
    'Marketing & Growth',
    'Software & SaaS Tools',
    'Operations & Legal',
    'Other Expense',
  ],
};
