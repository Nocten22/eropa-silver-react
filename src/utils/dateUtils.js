const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function toLocalDate(input) {
  if (input instanceof Date) {
    return new Date(input.getFullYear(), input.getMonth(), input.getDate());
  }
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [y, m, d] = input.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getTodayIsoDate(date = new Date()) {
  const d = toLocalDate(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftIsoDate(baseDate = new Date(), offsetDays = 0) {
  const d = toLocalDate(baseDate);
  d.setDate(d.getDate() + Number(offsetDays || 0));
  return getTodayIsoDate(d);
}

export function formatMonthYearId(date = new Date()) {
  const d = toLocalDate(date);
  return `${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function getMonthRangeIso(date = new Date()) {
  const d = toLocalDate(date);
  const start = getTodayIsoDate(new Date(d.getFullYear(), d.getMonth(), 1));
  const end = getTodayIsoDate(d);
  return { start, end };
}

export function getLastNDaysRangeIso(days = 30, date = new Date()) {
  const d = toLocalDate(date);
  const safeDays = Math.max(1, Number(days) || 1);
  const start = shiftIsoDate(d, -(safeDays - 1));
  const end = getTodayIsoDate(d);
  return { start, end };
}
