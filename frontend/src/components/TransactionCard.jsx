import { FiTrash2 } from 'react-icons/fi';
import { formatVND } from '../utils/format';

export default function TransactionCard({ item, onDelete }) {
  const isIncome = item.type === 'INCOME';

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/80 p-3">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
          style={{ backgroundColor: item.categoryColor || '#475569' }}
        >
          {item.categoryName?.slice(0, 2).toUpperCase() || 'CT'}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-100">{item.categoryName}</p>
          <p className="truncate text-xs text-slate-400">
            {item.spentDate}
            {item.note ? ` • ${item.note}` : ''}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className={`text-sm font-semibold ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isIncome ? '+' : '-'}
          {formatVND(item.amount)}
        </span>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(item.id)}
            aria-label="Xóa giao dịch"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
          >
            <FiTrash2 className="text-sm" />
          </button>
        )}
      </div>
    </div>
  );
}