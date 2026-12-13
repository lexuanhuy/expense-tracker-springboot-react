import { FiHome, FiList, FiLogOut, FiTag } from 'react-icons/fi';

const NAV_ITEMS = [
  { id: 'home', label: 'Trang chính', icon: FiHome },
  { id: 'transactions', label: 'Giao dịch', icon: FiList },
  { id: 'categories', label: 'Danh mục', icon: FiTag },
];

export default function SidebarNav({ activeTab, onChangeTab, user, onLogout }) {
  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-slate-800/80 md:bg-slate-900/40 md:p-4">
      <div>
        <div className="mb-6 px-2 pt-1">
          <p className="text-base font-bold tracking-tight text-emerald-400">ExpenseTracker</p>
          <p className="mt-0.5 truncate text-xs text-slate-400">{user?.fullName || user?.username}</p>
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
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`}
              >
                <Icon className="text-base" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="flex w-full items-center gap-3 rounded-xl border border-slate-800 px-3.5 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800/70"
      >
        <FiLogOut className="text-base" />
        <span>Đăng xuất</span>
      </button>
    </aside>
  );
}