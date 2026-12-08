import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTH_NAMES_PT } from '../constants/categories';
import type { MonthFilter } from '../types/finance';

interface MonthPickerProps {
  value: MonthFilter;
  onChange: (next: MonthFilter) => void;
}

export function MonthPicker({ value, onChange }: MonthPickerProps) {
  const now = new Date();
  const isCurrentMonth =
    value.year === now.getFullYear() && value.month === now.getMonth();

  const handlePrev = () => {
    if (value.month === 0) {
      onChange({ year: value.year - 1, month: 11 });
    } else {
      onChange({ year: value.year, month: value.month - 1 });
    }
  };

  const handleNext = () => {
    if (value.month === 11) {
      onChange({ year: value.year + 1, month: 0 });
    } else {
      onChange({ year: value.year, month: value.month + 1 });
    }
  };

  const handleResetToday = () => {
    onChange({ year: now.getFullYear(), month: now.getMonth() });
  };

  const years = Array.from({ length: 7 }, (_, idx) => now.getFullYear() - 4 + idx);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center rounded-xl bg-zinc-900/90 border border-zinc-800/90 p-1">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Mês anterior"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5 px-2">
          <Calendar className="h-3.5 w-3.5 text-cyan-400 hidden sm:block" />
          <select
            aria-label="Selecionar mês"
            value={value.month}
            onChange={(e) => onChange({ ...value, month: Number(e.target.value) })}
            className="bg-transparent text-sm font-semibold text-zinc-100 focus:outline-none cursor-pointer pr-1"
          >
            {MONTH_NAMES_PT.map((name, index) => (
              <option key={name} value={index} className="bg-zinc-900 text-zinc-100">
                {name}
              </option>
            ))}
          </select>

          <select
            aria-label="Selecionar ano"
            value={value.year}
            onChange={(e) => onChange({ ...value, year: Number(e.target.value) })}
            className="bg-transparent text-sm font-semibold text-zinc-300 tabular-nums focus:outline-none cursor-pointer"
          >
            {years.map((yr) => (
              <option key={yr} value={yr} className="bg-zinc-900 text-zinc-100">
                {yr}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Próximo mês"
          className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 transition"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {!isCurrentMonth && (
        <button
          type="button"
          onClick={handleResetToday}
          className="px-3 py-2 rounded-xl text-xs font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 hover:bg-cyan-500/20 transition"
        >
          Mês atual
        </button>
      )}
    </div>
  );
}
