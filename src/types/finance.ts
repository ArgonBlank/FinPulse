export type TransactionType = 'income' | 'expense';

export type IncomeCategory = 'Salário' | 'Freela' | 'Projetos' | 'Investimentos' | 'Outros';

export type ExpenseCategory =
  | 'Alimentação'
  | 'Mercado'
  | 'Transporte'
  | 'Casa'
  | 'Lazer'
  | 'Saúde'
  | 'Outros';

export type TransactionCategory = IncomeCategory | ExpenseCategory;

export type PaymentMethod = 'Pix' | 'Crédito' | 'Débito' | 'Dinheiro';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
  category: TransactionCategory;
  paymentMethod?: PaymentMethod;
  createdAt: string; // ISO string
  updatedAt?: string; // ISO string
}

export type NewTransactionInput = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateTransactionInput = Partial<NewTransactionInput>;

export interface ReceiptExtractionResult {
  valor_total: number | null;
  estabelecimento: string;
  data: string | null; // YYYY-MM-DD
  categoria_sugerida: ExpenseCategory;
}

export type AppTab = 'dashboard' | 'income' | 'expense' | 'statement';

export interface MonthFilter {
  year: number;
  month: number; // 0-11 (igual Date.getMonth)
}
