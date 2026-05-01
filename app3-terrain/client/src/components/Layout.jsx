import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NetworkIndicator from './NetworkIndicator';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const doLogout = () => {
    logout();
    nav('/login');
  };

  const isSup = user?.role === 'superviseur_terrain' || user?.role === 'admin';

  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-brand-500 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold">R</div>
          <div>
            <div className="text-sm font-semibold leading-tight">Recensement</div>
            <div className="text-xs opacity-80 leading-tight">Commune de Ouled Haffouz</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <NetworkIndicator />
          <button onClick={doLogout} className="text-xs bg-white/10 px-2 py-1 rounded">↩</button>
        </div>
      </header>

      <main className="flex-1 p-4 pb-24 max-w-xl w-full mx-auto">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 flex justify-around text-xs py-2 z-10">
        <NavLink to="/home"        className={({ isActive }) => `flex flex-col items-center px-3 py-1 ${isActive ? 'text-brand-600 font-semibold' : 'text-gray-500'}`}>
          <span className="text-xl">🏠</span>Accueil
        </NavLink>
        <NavLink to="/census/new"  className={({ isActive }) => `flex flex-col items-center px-3 py-1 ${isActive ? 'text-brand-600 font-semibold' : 'text-gray-500'}`}>
          <span className="text-xl">➕</span>Nouveau
        </NavLink>
        <NavLink to="/census/list" className={({ isActive }) => `flex flex-col items-center px-3 py-1 ${isActive ? 'text-brand-600 font-semibold' : 'text-gray-500'}`}>
          <span className="text-xl">📋</span>Mes saisies
        </NavLink>
        {isSup && (
          <NavLink to="/supervisor" className={({ isActive }) => `flex flex-col items-center px-3 py-1 ${isActive ? 'text-brand-600 font-semibold' : 'text-gray-500'}`}>
            <span className="text-xl">👁️</span>Superviseur
          </NavLink>
        )}
      </nav>
    </div>
  );
}
