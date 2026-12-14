import { useCallback, useEffect, useState } from 'react';
import { transactionApi } from '../api/transactionApi';
import TransactionCard from '../components/TransactionCard';
import { formatVND } from '../utils/format';

export default function TransactionsPage({ refreshKey, onMutated }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [typeFilter, setTypeFilter] = useState(''); // '' | 'EXPENSE' | 'INCOME'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await transactionApi.getByMonth({
        year,
        month,
        type: typeFilter || undefined,
      });
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được danh sách giao dịch');
    } finally {
      setLoading(false);
    }
  }, [year, month, typeFilter]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions, refreshKey]);

  const handleDelete = async (id) => {
    try {
      await transactionApi.remove(id);
      onMutated?.();
    } catch (err) {
      setError(err.response?.data?.message || 'Xóa giao dịch thất bại');
    }
  };

  const filteredTotal = items.reduce((sum, tx) => {
    const amt = Number(tx.amount || 0);
    if (typeFilter === 'INCOME') return sum + amt;
    if (typeFilter === 'EXPENSE') return sum + amt;
    return tx.type === 'INCOME' ? sum + amt : sum - amt;
  }, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-100">Lịch sử giao dịch</h1>
          <p className="text-xs text-slate-400">Lọc theo tháng và loại thu/chi</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="h-9 rounded-xl border border-slate-800 bg-slate-900 px-3 text-xs text-slate-200 outline-none focus:border-emerald-400"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || now.getFullYear())}
            className="h-9 w-20 rounded-xl border border-slate-800 bg-slate-900 px-2.5 text-xs text-slate-200 outline-none focus:border-emerald-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="flex gap-1.5 rounded-xl bg-slate-950 p-1">
          {[
            { value: '', label: 'Tất cả' },
            { value: 'EXPENSE', label: 'Chi tiêu' },
            { value: 'INCOME', label: 'Thu nhập' },
          ].map((tab) => (
            <button
              key={tab.value || 'ALL'}
              type="button"
              onClick={() => setTypeFilter(tab.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === tab.value
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-right">
          <span className="text-[11px] text-slate-400">Tổng mục đang lọc: </span>
          <span className="text-xs font-bold text-slate-100">{formatVND(filteredTotal)}</span>
        </div>
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {loading ? (
        <p className="py-6 text-center text-xs text-slate-500">Đang tải giao dịch...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-500">
          Không có giao dịch nào phù hợp với bộ lọc.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {items.map((tx) => (
            <TransactionCard key={tx.id} item={tx} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}