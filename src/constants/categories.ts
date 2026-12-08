import type { ExpenseCategory, IncomeCategory, PaymentMethod } from '../types/finance';

export const INCOME_CATEGORIES: IncomeCategory[] = [
  'Salário',
  'Freela',
  'Projetos',
  'Investimentos',
  'Outros',
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Alimentação',
  'Mercado',
  'Transporte',
  'Casa',
  'Lazer',
  'Saúde',
  'Outros',
];

export const PAYMENT_METHODS: PaymentMethod[] = ['Pix', 'Crédito', 'Débito', 'Dinheiro'];

export const EXPENSE_CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Alimentação: '#fb7185', // rose-400
  Mercado: '#38bdf8', // sky-400
  Transporte: '#22d3ee', // cyan-400
  Casa: '#a78bfa', // violet-400
  Lazer: '#f59e0b', // amber-500
  Saúde: '#34d399', // emerald-400
  Outros: '#94a3b8', // slate-400
};

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const MONTH_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];
