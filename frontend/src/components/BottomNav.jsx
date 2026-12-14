import { FiHome, FiList, FiPieChart, FiTag } from 'react-icons/fi';

const NAV_ITEMS = [
  { id: 'home', label: 'Trang chính', icon: FiHome },
  { id: 'transactions', label: 'Giao dịch', icon: FiList },
  { id: 'reports', label: 'Báo cáo', icon: FiPieChart },
  { id: 'categories', label: 'Danh mục', icon: FiTag },
];

export default function BottomNav({ activeTab, onChangeTab }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur md:hidden">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              className={`flex flex-1 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition ${
                active ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="text-lg" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}