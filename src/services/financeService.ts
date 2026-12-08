import type {
  NewTransactionInput,
  Transaction,
  UpdateTransactionInput,
} from '../types/finance';

/**
 * Contrato da camada de persistência financeira.
 *
 * Todos os métodos são assíncronos (Promise) de propósito:
 * para migrar futuramente do localStorage para o Supabase, basta criar uma classe
 * `SupabaseFinanceRepository implements FinanceRepository` usando `supabase.from('transactions')`
 * e exportar a nova instância em `financeService`, sem alterar hooks ou componentes.
 *
 * Schema sugerido no Supabase (PostgreSQL):
 * create table public.transactions (
 *   id uuid primary key default gen_random_uuid(),
 *   user_id uuid references auth.users(id),
 *   type text not null check (type in ('income', 'expense')),
 *   amount numeric(12, 2) not null,
 *   description text not null,
 *   date date not null,
 *   category text not null,
 *   payment_method text,
 *   created_at timestamptz not null default now(),
 *   updated_at timestamptz
 * );
 */
export interface FinanceRepository {
  listTransactions(): Promise<Transaction[]>;
  createTransaction(input: NewTransactionInput): Promise<Transaction>;
  updateTransaction(id: string, input: UpdateTransactionInput): Promise<Transaction>;
  deleteTransaction(id: string): Promise<void>;
  clearAll(): Promise<void>;
  seedDemoData(): Promise<Transaction[]>;
}

const STORAGE_KEY = 'finpulse:transactions:v1';
const INITIALIZED_KEY = 'finpulse:initialized:v1';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function sortTransactionsDesc(items: Transaction[]): Transaction[] {
  return [...items].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

function makeDateOffset(monthsAgo: number, day: number): string {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(day, lastDay);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const dayStr = String(clampedDay).padStart(2, '0');
  return `${year}-${month}-${dayStr}`;
}

function buildDemoTransactions(): Transaction[] {
  const nowIso = new Date().toISOString();
  const demo: NewTransactionInput[] = [
    // Mês atual
    {
      type: 'income',
      amount: 6850.0,
      description: 'Salário Mensal',
      date: makeDateOffset(0, 5),
      category: 'Salário',
    },
    {
      type: 'income',
      amount: 1450.0,
      description: 'Projeto Landing Page',
      date: makeDateOffset(0, 12),
      category: 'Freela',
    },
    {
      type: 'expense',
      amount: 1850.0,
      description: 'Aluguel e Condomínio',
      date: makeDateOffset(0, 6),
      category: 'Casa',
      paymentMethod: 'Pix',
    },
    {
      type: 'expense',
      amount: 642.8,
      description: 'Supermercado Pão de Açúcar',
      date: makeDateOffset(0, 8),
      category: 'Mercado',
      paymentMethod: 'Crédito',
    },
    {
      type: 'expense',
      amount: 189.5,
      description: 'Restaurante Bistrô Central',
      date: makeDateOffset(0, 10),
      category: 'Alimentação',
      paymentMethod: 'Crédito',
    },
    {
      type: 'expense',
      amount: 240.0,
      description: 'Combustível Posto Shell',
      date: makeDateOffset(0, 11),
      category: 'Transporte',
      paymentMethod: 'Débito',
    },
    {
      type: 'expense',
      amount: 145.9,
      description: 'Farmácia Drogasil',
      date: makeDateOffset(0, 14),
      category: 'Saúde',
      paymentMethod: 'Pix',
    },
    {
      type: 'expense',
      amount: 129.9,
      description: 'Cinema e Streaming',
      date: makeDateOffset(0, 15),
      category: 'Lazer',
      paymentMethod: 'Crédito',
    },

    // Mês anterior (-1)
    {
      type: 'income',
      amount: 6850.0,
      description: 'Salário Mensal',
      date: makeDateOffset(1, 5),
      category: 'Salário',
    },
    {
      type: 'income',
      amount: 900.0,
      description: 'Consultoria UI/UX',
      date: makeDateOffset(1, 18),
      category: 'Projetos',
    },
    {
      type: 'expense',
      amount: 1850.0,
      description: 'Aluguel e Condomínio',
      date: makeDateOffset(1, 6),
      category: 'Casa',
      paymentMethod: 'Pix',
    },
    {
      type: 'expense',
      amount: 790.4,
      description: 'Compras do Mês - Carrefour',
      date: makeDateOffset(1, 9),
      category: 'Mercado',
      paymentMethod: 'Crédito',
    },
    {
      type: 'expense',
      amount: 420.0,
      description: 'Almoços e Cafés',
      date: makeDateOffset(1, 16),
      category: 'Alimentação',
      paymentMethod: 'Débito',
    },
    {
      type: 'expense',
      amount: 310.0,
      description: 'Uber e Estacionamento',
      date: makeDateOffset(1, 22),
      category: 'Transporte',
      paymentMethod: 'Crédito',
    },

    // 2 meses atrás (-2)
    {
      type: 'income',
      amount: 6500.0,
      description: 'Salário Mensal',
      date: makeDateOffset(2, 5),
      category: 'Salário',
    },
    {
      type: 'income',
      amount: 1200.0,
      description: 'Freela Dashboard Web',
      date: makeDateOffset(2, 20),
      category: 'Freela',
    },
    {
      type: 'expense',
      amount: 1850.0,
      description: 'Aluguel e Condomínio',
      date: makeDateOffset(2, 6),
      category: 'Casa',
      paymentMethod: 'Pix',
    },
    {
      type: 'expense',
      amount: 880.0,
      description: 'Supermercado Assaí',
      date: makeDateOffset(2, 11),
      category: 'Mercado',
      paymentMethod: 'Débito',
    },
    {
      type: 'expense',
      amount: 510.0,
      description: 'Viagem Fim de Semana',
      date: makeDateOffset(2, 24),
      category: 'Lazer',
      paymentMethod: 'Crédito',
    },

    // 3 meses atrás (-3)
    {
      type: 'income',
      amount: 6500.0,
      description: 'Salário Mensal',
      date: makeDateOffset(3, 5),
      category: 'Salário',
    },
    {
      type: 'expense',
      amount: 1850.0,
      description: 'Aluguel e Condomínio',
      date: makeDateOffset(3, 6),
      category: 'Casa',
      paymentMethod: 'Pix',
    },
    {
      type: 'expense',
      amount: 960.0,
      description: 'Mercado e Açougue',
      date: makeDateOffset(3, 12),
      category: 'Mercado',
      paymentMethod: 'Crédito',
    },
    {
      type: 'expense',
      amount: 480.0,
      description: 'Plano de Saúde e Exames',
      date: makeDateOffset(3, 19),
      category: 'Saúde',
      paymentMethod: 'Pix',
    },
  ];

  return sortTransactionsDesc(
    demo.map((item, idx) => ({
      ...item,
      id: generateId(),
      createdAt: new Date(Date.parse(nowIso) - idx * 60_000).toISOString(),
    }))
  );
}

class LocalStorageFinanceRepository implements FinanceRepository {
  private readRaw(): Transaction[] {
    try {
      const initialized = localStorage.getItem(INITIALIZED_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);

      if (!initialized && !raw) {
        const seeded = buildDemoTransactions();
        this.writeRaw(seeded);
        localStorage.setItem(INITIALIZED_KEY, 'true');
        return seeded;
      }

      if (!raw) return [];
      const parsed = JSON.parse(raw) as Transaction[];
      if (!Array.isArray(parsed)) return [];
      return sortTransactionsDesc(parsed);
    } catch {
      return [];
    }
  }

  private writeRaw(items: Transaction[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sortTransactionsDesc(items)));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  }

  async listTransactions(): Promise<Transaction[]> {
    return this.readRaw();
  }

  async createTransaction(input: NewTransactionInput): Promise<Transaction> {
    const items = this.readRaw();
    const created: Transaction = {
      ...input,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    this.writeRaw([created, ...items]);
    return created;
  }

  async updateTransaction(id: string, input: UpdateTransactionInput): Promise<Transaction> {
    const items = this.readRaw();
    const index = items.findIndex((tx) => tx.id === id);
    if (index === -1) {
      throw new Error('Lançamento não encontrado.');
    }

    const updated: Transaction = {
      ...items[index],
      ...input,
      updatedAt: new Date().toISOString(),
    };

    const next = [...items];
    next[index] = updated;
    this.writeRaw(next);
    return updated;
  }

  async deleteTransaction(id: string): Promise<void> {
    const items = this.readRaw();
    const next = items.filter((tx) => tx.id !== id);
    this.writeRaw(next);
  }

  async clearAll(): Promise<void> {
    this.writeRaw([]);
  }

  async seedDemoData(): Promise<Transaction[]> {
    const seeded = buildDemoTransactions();
    this.writeRaw(seeded);
    return seeded;
  }
}

export const financeService: FinanceRepository = new LocalStorageFinanceRepository();
