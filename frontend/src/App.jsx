import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import BottomNav from './components/BottomNav';
import SidebarNav from './components/SidebarNav';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import TransactionsPage from './pages/TransactionsPage';
import ReportsPage from './pages/ReportsPage';
import CategoriesPage from './pages/CategoriesPage';

function ExpenseAppShell() {
  const { isAuthenticated, user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [refreshKey, setRefreshKey] = useState(0);

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 md:flex">
      <SidebarNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        user={user}
        onLogout={logout}
      />

      <div className="flex min-w-0 flex-1 flex-col pb-20 md:pb-8">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/90 md:hidden">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <div className="min-w-0">
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                ETracker
              </span>
              <span className="ml-2 truncate text-xs text-slate-500 dark:text-slate-400">
                • {user?.fullName}
              </span>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              Đăng xuất
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 md:px-6 md:pt-6">
          {activeTab === 'home' && (
            <HomePage refreshKey={refreshKey} onMutated={triggerRefresh} />
          )}
          {activeTab === 'transactions' && (
            <TransactionsPage refreshKey={refreshKey} onMutated={triggerRefresh} />
          )}
          {activeTab === 'reports' && <ReportsPage refreshKey={refreshKey} />}
          {activeTab === 'categories' && <CategoriesPage />}
        </main>
      </div>

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ExpenseAppShell />
      </AuthProvider>
    </ThemeProvider>
  );
}