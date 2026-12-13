import { useCallback, useEffect, useState } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { categoryApi } from '../api/categoryApi';

const PRESET_COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await categoryApi.getAll();
      setCategories(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tải được danh mục');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nhập tên danh mục');
      return;
    }

    setSubmitting(true);
    try {
      await categoryApi.create({
        name: name.trim(),
        type,
        icon: 'tag',
        color,
      });
      setName('');
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Tạo danh mục thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await categoryApi.remove(id);
      await loadCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể xóa danh mục đang có giao dịch');
    }
  };

  const expenseCats = categories.filter((c) => c.type === 'EXPENSE');
  const incomeCats = categories.filter((c) => c.type === 'INCOME');

  const renderGroup = (title, list, badgeClass) => (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-200">{title}</h2>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
          {list.length}
        </span>
      </div>

      {list.length === 0 ? (
        <p className="text-xs text-slate-500">Chưa có danh mục nào.</p>
      ) : (
        <div className="space-y-2">
          {list.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/70 px-3 py-2"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full"
                  style={{ backgroundColor: cat.color || '#64748B' }}
                />
                <span className="text-sm text-slate-100">{cat.name}</span>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(cat.id)}
                aria-label={`Xóa ${cat.name}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
              >
                <FiTrash2 className="text-sm" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-bold text-slate-100">Danh mục thu & chi</h1>
        <p className="text-xs text-slate-400">Thêm danh mục mới để chọn nhanh ở màn hình chính</p>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs text-slate-400">Tên danh mục</label>
            <input
              type="text"
              placeholder="Ví dụ: Cà phê sáng, Tiền nhà..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Loại</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-white outline-none focus:border-emerald-400"
            >
              <option value="EXPENSE">Chi tiêu (EXPENSE)</option>
              <option value="INCOME">Thu nhập (INCOME)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Màu:</span>
            {PRESET_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColor(hex)}
                aria-label={`Chọn màu ${hex}`}
                className={`h-6 w-6 rounded-full transition ${
                  color === hex ? 'scale-110 ring-2 ring-white' : 'opacity-75 hover:opacity-100'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <FiPlus className="text-sm" />
            <span>{submitting ? 'Đang thêm...' : 'Thêm danh mục'}</span>
          </button>
        </div>

        {error && <p className="text-xs text-rose-400">{error}</p>}
      </form>

      {loading ? (
        <p className="py-4 text-center text-xs text-slate-500">Đang tải danh mục...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderGroup('Danh mục chi tiêu', expenseCats, 'bg-rose-500/15 text-rose-300')}
          {renderGroup('Danh mục thu nhập', incomeCats, 'bg-emerald-500/15 text-emerald-300')}
        </div>
      )}
    </div>
  );
}