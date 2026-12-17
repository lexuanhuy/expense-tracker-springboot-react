import { useEffect, useRef, useState } from 'react';
import { categoryApi } from '../api/categoryApi';
import { transactionApi } from '../api/transactionApi';
import { todayISO } from '../utils/format';
import SuccessPopup from './SuccessPopup';

const QUICK_AMOUNTS = [
  { label: '20k', value: 20000 },
  { label: '50k', value: 50000 },
  { label: '100k', value: 100000 },
  { label: '200k', value: 200000 },
  { label: '500k', value: 500000 },
];

export default function QuickEntryCard({ onSaved }) {
  const amountInputRef = useRef(null);

  const [type, setType] = useState('EXPENSE');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [spentDate, setSpentDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [savedPopup, setSavedPopup] = useState(null);

  useEffect(() => {
    setError('');
    categoryApi
      .getAll(type)
      .then((list) => {
        setCategories(list);
        setCategoryId((prev) => (list.some((c) => c.id === prev) ? prev : list[0]?.id ?? null));
      })
      .catch(() => setError('Không tải được danh mục'));
  }, [type]);

  const handleContinueNext = () => {
    setSavedPopup(null);
    requestAnimationFrame(() => {
      amountInputRef.current?.focus();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      setError('Nhập số tiền lớn hơn 0');
      amountInputRef.current?.focus();
      return;
    }
    if (!categoryId) {
      setError('Chọn một danh mục trước khi lưu');
      return;
    }

    const chosenCat = categories.find((c) => c.id === categoryId);

    setSubmitting(true);
    try {
      await transactionApi.create({
        type,
        amount: numericAmount,
        categoryId,
        spentDate,
        note: note.trim(),
      });

      setAmount('');
      setNote('');
      onSaved?.();

      setSavedPopup({
        type,
        amount: numericAmount,
        categoryName: chosenCat?.name || 'Danh mục',
        spentDate,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Lưu giao dịch thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-100">Nhập nhanh số tiền</h2>
            <p className="text-xs text-slate-400">Lưu xong hiện thông báo, tắt là nhập tiếp ngay</p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setType('EXPENSE')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                type === 'EXPENSE' ? 'bg-rose-500 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Chi tiêu
            </button>
            <button
              type="button"
              onClick={() => setType('INCOME')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                type === 'INCOME'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Thu nhập
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <input
              ref={amountInputRef}
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-14 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 text-2xl font-bold tracking-tight text-white outline-none transition focus:border-emerald-400"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setAmount(String(preset.value))}
                  className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                >
                  +{preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-slate-400">Danh mục</label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const selected = categoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Ngày</label>
              <input
                type="date"
                value={spentDate}
                onChange={(e) => setSpentDate(e.target.value)}
                className="[color-scheme:dark] h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100 outline-none focus:border-emerald-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Ghi chú (tuỳ chọn)</label>
              <input
                type="text"
                placeholder="Ăn sáng, cà phê..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100 outline-none focus:border-emerald-400"
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="h-12 w-full rounded-xl bg-emerald-500 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {submitting ? 'Đang lưu...' : type === 'EXPENSE' ? 'Lưu khoản chi' : 'Lưu khoản thu'}
          </button>
        </form>
      </section>

      <SuccessPopup info={savedPopup} onContinue={handleContinueNext} />
    </>
  );
}