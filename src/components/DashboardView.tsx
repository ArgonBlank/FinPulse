import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  PieChart as PieChartIcon,
  Plus,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { EXPENSE_CATEGORY_COLORS } from '../constants/categories';
import type { AppTab, ExpenseCategory, MonthFilter, Transaction } from '../types/finance';
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateBR,
  formatMonthYear,
  formatShortMonth,
  getYearMonthFromISO,
} from '../utils/formatters';
import { MonthPicker } from './MonthPicker';

interface DashboardViewProps {
  transactions: Transaction[];
  monthFilter: MonthFilter;
  onChangeMonth: (next: MonthFilter) => void;
  onNavigate: (tab: AppTab) => void;
}

interface MonthlyPoint {
  label: string;
  entradas: number;
  saidas: number;
  saldo: number;
}

interface CategorySlice {
  name: ExpenseCategory;
  value: number;
  percentage: number;
  color: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    dataKey?: string;
  }>;
  label?: string;
}

function CustomComparisonTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-zinc-950/95 border border-zinc-800 px-3.5 py-2.5 shadow-xl backdrop-blur-xl">
      <p className="text-xs font-semibold text-zinc-300 mb-1.5">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-zinc-100 tabular-nums">
              {formatCurrency(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface DonutTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: CategorySlice;
  }>;
}

function CustomDonutTooltip({ active, payload }: DonutTooltipProps) {
  const slice = payload?.[0]?.payload;
  if (!active || !slice) return null;

  return (
    <div className="rounded-xl bg-zinc-950/95 border border-zinc-800 px-3.5 py-2.5 shadow-xl backdrop-blur-xl">
      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-100">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
        <span>{slice.name}</span>
      </div>
      <p className="mt-1 text-sm font-bold text-zinc-50 tabular-nums">
        {formatCurrency(slice.value)}
      </p>
      <p className="text-[11px] text-zinc-400 tabular-nums">
        {slice.percentage.toFixed(1).replace('.', ',')}% das saídas
      </p>
    </div>
  );
}

export function DashboardView({
  transactions,
  monthFilter,
  onChangeMonth,
  onNavigate,
}: DashboardViewProps) {
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');

  // Saldo acumulado geral de todos os lançamentos
  const overallBalance = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => (tx.type === 'income' ? acc + tx.amount : acc - tx.amount),
      0
    );
  }, [transactions]);

  // Lançamentos do mês selecionado
  const monthTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const ym = getYearMonthFromISO(tx.date);
      return ym !== null && ym.year === monthFilter.year && ym.month === monthFilter.month;
    });
  }, [transactions, monthFilter]);

  const monthIncome = useMemo(
    () =>
      monthTransactions
        .filter((tx) => tx.type === 'income')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [monthTransactions]
  );

  const monthExpense = useMemo(
    () =>
      monthTransactions
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0),
    [monthTransactions]
  );

  const monthNet = monthIncome - monthExpense;
  const incomeCount = monthTransactions.filter((t) => t.type === 'income').length;
  const expenseCount = monthTransactions.filter((t) => t.type === 'expense').length;
  const expenseRatio = monthIncome > 0 ? Math.min(999, (monthExpense / monthIncome) * 100) : 0;

  // Série dos últimos 6 meses terminando no mês selecionado
  const sixMonthSeries = useMemo<MonthlyPoint[]>(() => {
    const points: MonthlyPoint[] = [];
    for (let offset = 5; offset >= 0; offset--) {
      const ref = new Date(monthFilter.year, monthFilter.month - offset, 1);
      const y = ref.getFullYear();
      const m = ref.getMonth();

      let entradas = 0;
      let saidas = 0;

      for (const tx of transactions) {
        const ym = getYearMonthFromISO(tx.date);
        if (ym && ym.year === y && ym.month === m) {
          if (tx.type === 'income') entradas += tx.amount;
          else saidas += tx.amount;
        }
      }

      points.push({
        label: formatShortMonth(m, y),
        entradas: Math.round(entradas * 100) / 100,
        saidas: Math.round(saidas * 100) / 100,
        saldo: Math.round((entradas - saidas) * 100) / 100,
      });
    }
    return points;
  }, [transactions, monthFilter]);

  // Distribuição de saídas por categoria no mês selecionado
  const categoryBreakdown = useMemo<CategorySlice[]>(() => {
    const totals = new Map<ExpenseCategory, number>();

    for (const tx of monthTransactions) {
      if (tx.type !== 'expense') continue;
      const cat = (tx.category in EXPENSE_CATEGORY_COLORS
        ? tx.category
        : 'Outros') as ExpenseCategory;
      totals.set(cat, (totals.get(cat) ?? 0) + tx.amount);
    }

    if (monthExpense <= 0) return [];

    return Array.from(totals.entries())
      .map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
        percentage: (value / monthExpense) * 100,
        color: EXPENSE_CATEGORY_COLORS[name],
      }))
      .sort((a, b) => b.value - a.value);
  }, [monthTransactions, monthExpense]);

  const recentMonthTransactions = monthTransactions.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Filtro de Mês */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Visão Geral
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50 mt-0.5">
            {formatMonthYear(monthFilter.year, monthFilter.month)}
          </h2>
        </div>

        <MonthPicker value={monthFilter} onChange={onChangeMonth} />
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Saldo Atual */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Saldo Atual
            </span>
            <div className="h-9 w-9 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center">
              <Wallet className="h-4 w-4 text-cyan-400" />
            </div>
          </div>
          <p
            className={`mt-3 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
              overallBalance >= 0 ? 'text-zinc-50' : 'text-rose-400'
            }`}
          >
            {formatCurrency(overallBalance)}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-zinc-400">Balanço do mês</span>
            <span
              className={`font-semibold tabular-nums ${
                monthNet >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {monthNet >= 0 ? '+' : ''}
              {formatCurrency(monthNet)}
            </span>
          </div>
        </div>

        {/* Total de Entradas (mês) */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Entradas (mês)
            </span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-emerald-400 tabular-nums">
            {formatCurrency(monthIncome)}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
            <span>
              {incomeCount} {incomeCount === 1 ? 'lançamento' : 'lançamentos'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('income')}
              className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          </div>
        </div>

        {/* Total de Saídas (mês) */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-rose-400/50 to-transparent" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Saídas (mês)
            </span>
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center">
              <TrendingDown className="h-4 w-4 text-rose-400" />
            </div>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-rose-400 tabular-nums">
            {formatCurrency(monthExpense)}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
            <span className="tabular-nums">
              {monthIncome > 0
                ? `${expenseRatio.toFixed(0)}% das entradas`
                : `${expenseCount} ${expenseCount === 1 ? 'lançamento' : 'lançamentos'}`}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('expense')}
              className="text-cyan-400 hover:text-cyan-300 font-semibold inline-flex items-center gap-1 transition"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Escanear NF
            </button>
          </div>
        </div>
      </div>

      {/* Gráficos Principais */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Comparativo Entradas vs Saídas */}
        <section className="xl:col-span-7 glass-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-cyan-400" />
                Entradas vs. Saídas
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Evolução dos últimos 6 meses
              </p>
            </div>

            <div className="inline-flex rounded-lg bg-zinc-950/90 border border-zinc-800 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  chartType === 'bar'
                    ? 'bg-zinc-800 text-cyan-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Barras
              </button>
              <button
                type="button"
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  chartType === 'area'
                    ? 'bg-zinc-800 text-cyan-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Área
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart
                  data={sixMonthSeries}
                  margin={{ top: 8, right: 6, left: -12, bottom: 0 }}
                  barGap={6}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCompactCurrency(Number(v))}
                  />
                  <Tooltip
                    content={<CustomComparisonTooltip />}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  />
                  <Bar
                    dataKey="entradas"
                    name="Entradas"
                    fill="#34d399"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    dataKey="saidas"
                    name="Saídas"
                    fill="#fb7185"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={sixMonthSeries}
                  margin={{ top: 8, right: 6, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#34d399" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fb7185" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#fb7185" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatCompactCurrency(Number(v))}
                  />
                  <Tooltip content={<CustomComparisonTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="entradas"
                    name="Entradas"
                    stroke="#34d399"
                    strokeWidth={2.5}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="saidas"
                    name="Saídas"
                    stroke="#fb7185"
                    strokeWidth={2.5}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-center justify-center gap-6 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Entradas
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              Saídas
            </span>
          </div>
        </section>

        {/* Gráfico Donut de Saídas por Categoria */}
        <section className="xl:col-span-5 glass-card rounded-2xl p-5 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
              <PieChartIcon className="h-4 w-4 text-cyan-400" />
              Saídas por Categoria
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Distribuição percentual em {formatMonthYear(monthFilter.year, monthFilter.month)}
            </p>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <div className="h-12 w-12 rounded-2xl bg-zinc-800/70 border border-zinc-700/60 flex items-center justify-center mb-3">
                <PieChartIcon className="h-5 w-5 text-zinc-500" />
              </div>
              <p className="text-sm font-medium text-zinc-300">
                Nenhuma saída neste mês
              </p>
              <p className="text-xs text-zinc-500 mt-1 max-w-xs">
                Registre um gasto manual ou escaneie uma nota fiscal para visualizar a distribuição.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-4">
              <div className="relative h-52 w-52 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={86}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryBreakdown.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomDonutTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                    Total
                  </span>
                  <span className="text-sm font-bold text-zinc-100 tabular-nums mt-0.5">
                    {formatCurrency(monthExpense)}
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2.5 flex-1">
                {categoryBreakdown.map((slice) => (
                  <div key={slice.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="flex items-center gap-2 text-zinc-200 font-medium truncate">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: slice.color }}
                        />
                        <span className="truncate">{slice.name}</span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span className="text-zinc-400">
                          {slice.percentage.toFixed(1).replace('.', ',')}%
                        </span>
                        <span className="font-semibold text-zinc-100">
                          {formatCurrency(slice.value)}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-zinc-800/80 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(4, slice.percentage)}%`,
                          backgroundColor: slice.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Últimos Lançamentos do Mês */}
      <section className="glass-card rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-zinc-100">
              Atividade Recente
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Últimos registros de {formatMonthYear(monthFilter.year, monthFilter.month)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('statement')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 transition"
          >
            Ver extrato
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentMonthTransactions.length === 0 ? (
          <div className="py-8 text-center text-sm text-zinc-400">
            Nenhum lançamento registrado neste mês ainda.
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/70">
            {recentMonthTransactions.map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isIncome
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-100 truncate">
                        {tx.description}
                      </p>
                      <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-0.5">
                        <span>{tx.category}</span>
                        {tx.paymentMethod && (
                          <>
                            <span className="text-zinc-600">•</span>
                            <span>{tx.paymentMethod}</span>
                          </>
                        )}
                        <span className="text-zinc-600">•</span>
                        <span className="tabular-nums">{formatDateBR(tx.date)}</span>
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums shrink-0 ${
                      isIncome ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
