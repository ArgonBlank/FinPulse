import { MONTH_NAMES_PT, MONTH_SHORT_PT } from '../constants/categories';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCurrency(value: number): string {
  return brlFormatter.format(value);
}

export function formatCompactCurrency(value: number): string {
  if (Math.abs(value) >= 1000) {
    return `R$ ${(value / 1000).toLocaleString('pt-BR', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })}k`;
  }
  return brlFormatter.format(value);
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatMonthYear(year: number, month: number): string {
  return `${MONTH_NAMES_PT[month]} ${year}`;
}

export function formatShortMonth(month: number, year?: number): string {
  if (year !== undefined) {
    return `${MONTH_SHORT_PT[month]}/${String(year).slice(-2)}`;
  }
  return MONTH_SHORT_PT[month];
}

export function parseCurrencyInput(raw: string): number {
  const cleaned = raw.replace(/[^\d.,]/g, '').trim();
  if (!cleaned) return NaN;

  // Se houver vírgula e ponto (ex: 1.250,50), remove pontos de milhar e troca vírgula por ponto
  if (cleaned.includes(',') && cleaned.includes('.')) {
    return Number(cleaned.replace(/\./g, '').replace(',', '.'));
  }

  // Se houver apenas vírgula (ex: 49,90)
  if (cleaned.includes(',')) {
    return Number(cleaned.replace(',', '.'));
  }

  return Number(cleaned);
}

export function formatNumberForInput(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

export function getYearMonthFromISO(isoDate: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
  };
}
