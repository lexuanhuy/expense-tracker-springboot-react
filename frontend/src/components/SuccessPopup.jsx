import { useEffect } from 'react';
import { FiCheckCircle, FiX } from 'react-icons/fi';
import { formatVND } from '../utils/format';

export default function SuccessPopup({ info, onContinue }) {
  useEffect(() => {
    if (!info) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onContinue?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [info, onContinue]);

  if (!info) return null;

  const isIncome = info.type === 'INCOME';

  return (
    <div
      onClick={onContinue}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs rounded-3xl border border-slate-800 bg-slate-900 p-5 text-center shadow-2xl"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            aria-label="Đóng thông báo"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <FiX />
          </button>
        </div>

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
          <FiCheckCircle className="text-2xl" />
        </div>

        <h3 className="mt-3 text-base font-bold text-slate-100">Đã lưu giao dịch</h3>
        <p className={`mt-1 text-lg font-bold ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
          {isIncome ? '+' : '-'}
          {formatVND(info.amount)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {info.categoryName} • {info.spentDate}
        </p>

        <button
          type="button"
          autoFocus
          onClick={onContinue}
          className="mt-5 h-11 w-full rounded-xl bg-emerald-500 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          Nhập tiếp
        </button>
      </div>
    </div>
  );
}