import { useCallback, useEffect, useState } from 'react';
import { transactionApi } from '../api/transactionApi';
import QuickEntryCard from '../components/QuickEntryCard';
import TransactionCard from '../components/TransactionCard';
import { formatVND } from '../utils/format';

export default function HomePage({ refreshKey, onMutated }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    expenseByCategory: [],
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sumRes, txRes] = await Promise.all([
        transactionApi.getSummary({ year, month }),
        transactionApi.getByMonth({ year, month }),
      ]);
      setSummary({
        totalIncome: sumRes?.totalIncome ?? 0,
        totalExpense: sumRes?.totalExpense ?? 0,
        balance: sumRes?.balance ?? 0,
        expenseByCategory: sumRes?.expenseByCategory ?? [],
      });
      setRecentTransactions(Array.isArray(txRes) ? txRes.slice(0, 6) : []);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  const handleDelete = async (id) => {
    await transactionApi.remove(id);
    onMutated?.();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-100">Trang chính</h1>
          <p className="text-xs text-slate-400">Nhập nhanh số tiền và theo dõi tháng hiện tại</p>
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <QuickEntryCard onSaved={onMutated} />

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
              <p className="text-[11px] text-slate-400">Tổng thu</p>
              <p className="mt-1 truncate text-sm font-bold text-emerald-400">
                {formatVND(summary.totalIncome)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
              <p className="text-[11px] text-slate-400">Tổng chi</p>
              <p className="mt-1 truncate text-sm font-bold text-rose-400">
                {formatVND(summary.totalExpense)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
              <p className="text-[11px] text-slate-400">Số dư</p>
              <p className="mt-1 truncate text-sm font-bold text-slate-100">
                {formatVND(summary.balance)}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-200">Cơ cấu chi theo danh mục</h2>
            {summary.expenseByCategory.length === 0 ? (
              <p className="text-xs text-slate-500">Chưa có dữ liệu chi tiêu trong tháng này.</p>
            ) : (
              <div className="space-y-2.5">
                {summary.expenseByCategory.map((item) => {
                  const total = Number(summary.totalExpense || 0);
                  const pct = total > 0 ? Math.min(100, Math.round((Number(item.totalAmount || item.amount || 0) / total) * 100)) : 0;
                  const val = Number(item.totalAmount ?? item.amount ?? 0);
                  return (
                    <div key={item.categoryId || item.categoryName}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">{item.categoryName}</span>
                        <span className="text-slate-400">
                          {formatVND(val)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950">
                        <div
                          className="h-full rounded-full bg-rose-400"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: item.categoryColor || undefined,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">Giao dịch gần đây</h2>
              {loading && <span className="text-xs text-slate-500">Đang tải...</span>}
            </div>

            {recentTransactions.length === 0 && !loading ? (
              <div className="rounded-2xl border border-dashed border-slate-800 p-6 text-center text-xs text-slate-500">
                Chưa có giao dịch nào trong tháng {month}/{year}.
              </div>
            ) : (
              <div className="space-y-2">
                {recentTransactions.map((tx) => (
                  <TransactionCard key={tx.id} item={tx} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}