import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu');
      return;
    }
    if (mode === 'register' && !fullName.trim()) {
      setError('Vui lòng nhập họ tên hiển thị');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ username: username.trim(), password });
      } else {
        await register({
          username: username.trim(),
          password,
          fullName: fullName.trim(),
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Xác thực thất bại, kiểm tra lại thông tin');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-8 text-slate-100">
      <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl">
        <div className="mb-6">
          <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
            ETracker
          </span>
          <h1 className="mt-3 text-xl font-bold">
            {mode === 'login' ? 'Đăng nhập để ghi chi tiêu' : 'Tạo tài khoản mới'}
          </h1>
          {/* <p className="mt-1 text-xs text-slate-400">
            {mode === 'login'
              ? 'Vào thẳng màn hình nhập số tiền nhanh sau khi đăng nhập.'
              : 'Đăng ký xong hệ thống tự khởi tạo danh mục mặc định.'}
          </p> */}
        </div>

        <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`h-9 rounded-lg text-xs font-semibold transition ${
              mode === 'login' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`h-9 rounded-lg text-xs font-semibold transition ${
              mode === 'register' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
            }`}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-xs text-slate-400">Họ tên</label>
              <input
                type="text"
                placeholder="Ví dụ: Nguyễn Văn A"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white outline-none focus:border-emerald-400"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs text-slate-400">Tên đăng nhập</label>
            <input
              type="text"
              autoComplete="username"
              placeholder="Ví dụ: nguyenvana"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-400">Mật khẩu</label>
            <input
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-white outline-none focus:border-emerald-400"
            />
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 h-11 w-full rounded-xl bg-emerald-500 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {submitting
              ? 'Đang xử lý...'
              : mode === 'login'
                ? 'Đăng nhập'
                : 'Đăng ký & bắt đầu'}
          </button>
        </form>
      </div>
    </div>
  );
}