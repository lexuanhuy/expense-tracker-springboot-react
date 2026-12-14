import { FiHome, FiList, FiLogOut, FiMoon, FiPieChart, FiSun, FiTag } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { id: 'home', label: 'Trang chính', icon: FiHome },
  { id: 'transactions', label: 'Giao dịch', icon: FiList },
  { id: 'reports', label: 'Báo cáo', icon: FiPieChart },
  { id: 'categories', label: 'Danh mục', icon: FiTag },
];

export default function SidebarNav({ activeTab, onChangeTab, user, onLogout }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-slate-200 md:bg-white md:p-4 dark:md:border-slate-800/80 dark:md:bg-slate-900/40">
      <div>
        <div className="mb-6 px-2 pt-1">
          <p className="text-base font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
            ETracker
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
            {user?.fullName || user?.username}
          </p>
        </div>

        <nav className="space-y-1.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="text-base" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2">
        {/* <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/70"
        >
          {isDark ? <FiSun className="text-base text-amber-400" /> : <FiMoon className="text-base" />}
          <span>{isDark ? 'Giao diện sáng' : 'Giao diện tối'}</span>
        </button> */}

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/70"
        >
          <FiLogOut className="text-base" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </aside>
  );
}