import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { transactionApi } from '../api/transactionApi';
import { formatVND } from '../utils/format';

const FALLBACK_COLORS = ['#F43F5E', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];

function formatShortVND(value) {
  const num = Number(value || 0);
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}tr`;
  if (Math.abs(num) >= 1_000) return `${Math.round(num / 1_000)}k`;
  return String(num);
}

function getLastNMonths(baseYear, baseMonth, count = 6) {
  const result = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(baseYear, baseMonth - 1 - i, 1);
    result.push({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      label: `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(-2)}`,
    });
  }
  return result;
}

export default function ReportsPage({ refreshKey }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    expenseByCategory: [],
  });
  const [expenses, setExpenses] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const recentMonths = getLastNMonths(year, month, 6);

      const [currentSummary, monthExpenses, sixMonthSummaries] = await Promise.all([
        transactionApi.getSummary({ year, month }),
        transactionApi.getByMonth({ year, month, type: 'EXPENSE' }),
        Promise.all(
          recentMonths.map((m) =>
            transactionApi
              .getSummary({ year: m.year, month: m.month })
              .then((res) => ({
                label: m.label,
                income: Number(res?.totalIncome ?? 0),
                expense: Number(res?.totalExpense ?? 0),
              }))
              .catch(() => ({ label: m.label, income: 0, expense: 0 }))
          )
        ),
      ]);

      setSummary({
        totalIncome: Number(currentSummary?.totalIncome ?? 0),
        totalExpense: Number(currentSummary?.totalExpense ?? 0),
        balance: Number(currentSummary?.balance ?? 0),
        expenseByCategory: Array.isArray(currentSummary?.expenseByCategory)
          ? currentSummary.expenseByCategory
          : [],
      });
      setExpenses(Array.isArray(monthExpenses) ? monthExpenses : []);
      setMonthlyTrend(sixMonthSummaries);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được dữ liệu báo cáo');
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    loadReports();
  }, [loadReports, refreshKey]);

  const donutData = useMemo(() => {
    return summary.expenseByCategory
      .map((item, idx) => ({
        name: item.categoryName || 'Khác',
        value: Number(item.totalAmount ?? item.amount ?? 0),
        color: item.categoryColor || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
      }))
      .filter((item) => item.value > 0);
  }, [summary.expenseByCategory]);

  const dailyData = useMemo(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    const mapByDay = new Map();
    for (let d = 1; d <= daysInMonth; d++) {
      mapByDay.set(d, 0);
    }
    expenses.forEach((tx) => {
      if (!tx.spentDate) return;
      const dayNum = Number(String(tx.spentDate).slice(8, 10));
      if (mapByDay.has(dayNum)) {
        mapByDay.set(dayNum, mapByDay.get(dayNum) + Number(tx.amount || 0));
      }
    });
    return Array.from(mapByDay.entries()).map(([day, total]) => ({
      day: String(day),
      total,
    }));
  }, [expenses, year, month]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-100">Báo cáo trực quan</h1>
          <p className="text-xs text-slate-400">
            Phân tích cơ cấu chi tiêu, nhịp độ theo ngày và xu hướng 6 tháng
          </p>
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

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {loading ? (
        <p className="py-10 text-center text-xs text-slate-500">Đang tổng hợp biểu đồ...</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* 1. Donut Chart: Cơ cấu chi theo danh mục */}
          <section className="rounded-3xl border border-slate-800 bg-slate-900/85 p-4 sm:p-5 lg:col-span-6">
            <div className="mb-2">
              <h2 className="text-sm font-bold text-slate-100">
                Cơ cấu chi tiêu tháng {month}/{year}
              </h2>
              <p className="text-xs text-slate-400">Tỷ trọng từng danh mục trên tổng chi</p>
            </div>

            {donutData.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-xs text-slate-500">
                Chưa có dữ liệu chi tiêu trong tháng {month}/{year}.
              </div>
            ) : (
              <>
                <div className="relative h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={92}
                        paddingAngle={3}
                      >
                        {donutData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => formatVND(val)}
                        contentStyle={{
                          backgroundColor: '#0f172a',
                          borderColor: '#1e293b',
                          borderRadius: '12px',
                          fontSize: '12px',
                          color: '#f8fafc',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] text-slate-400">Tổng chi</span>
                    <span className="mt-0.5 max-w-[110px] truncate text-xs font-bold text-rose-400">
                      {formatVND(summary.totalExpense)}
                    </span>
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {donutData.map((item) => {
                    const pct =
                      summary.totalExpense > 0
                        ? Math.round((item.value / summary.totalExpense) * 100)
                        : 0;
                    return (
                      <div
                        key={item.name}
                        className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate text-slate-200">{item.name}</span>
                        </div>
                        <span className="shrink-0 font-semibold text-slate-300">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {/* 2. Grouped Bar Chart: So sánh Thu vs Chi 6 tháng gần nhất */}
          <section className="rounded-3xl border border-slate-800 bg-slate-900/85 p-4 sm:p-5 lg:col-span-6">
            <div className="mb-3">
              <h2 className="text-sm font-bold text-slate-100">Thu nhập vs. Chi tiêu (6 tháng)</h2>
              <p className="text-xs text-slate-400">
                Đối chiếu dòng tiền 6 tháng tính đến {month}/{year}
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatShortVND}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => formatVND(val)}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="income"
                    name="Thu nhập"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="expense"
                    name="Chi tiêu"
                    fill="#f43f5e"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* 3. Daily Trend: Nhịp độ chi tiêu theo từng ngày trong tháng */}
          <section className="rounded-3xl border border-slate-800 bg-slate-900/85 p-4 sm:p-5 lg:col-span-12">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-100">
                  Nhịp độ chi tiêu theo ngày (Tháng {month}/{year})
                </h2>
                <p className="text-xs text-slate-400">
                  Phát hiện các ngày cao điểm chi tiêu trong tháng
                </p>
              </div>
              <span className="text-xs font-semibold text-rose-400">
                Tổng chi: {formatVND(summary.totalExpense)}
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: '#94a3b8', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval={1}
                  />
                  <YAxis
                    tickFormatter={formatShortVND}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    labelFormatter={(day) => `Ngày ${day}/${month}/${year}`}
                    formatter={(val) => [formatVND(val), 'Chi tiêu']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '12px',
                      fontSize: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Bar
                    dataKey="total"
                    name="Chi tiêu"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}