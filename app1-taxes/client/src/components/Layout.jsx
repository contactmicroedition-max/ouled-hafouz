import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const nav = [
  { to: '/dashboard', label: 'Tableau de bord' },
  { to: '/locals', label: 'Locaux' },
  { to: '/taxes/tcl', label: 'TCL' },
  { to: '/taxes/opvp', label: 'OPVP' },
  { to: '/taxes/tp', label: 'TP' },
  { to: '/taxes/bareme', label: 'Barèmes', admin: true },
  { to: '/titres', label: 'Titres' },
  { to: '/recettes', label: 'Encaissement' },
  { to: '/recettes/journalier', label: 'État journalier' },
  { to: '/impressions', label: 'Impressions' },
  { to: '/stats', label: 'Statistiques' },
  { to: '/admin/users', label: 'Utilisateurs', admin: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-64 bg-brand-500 text-white flex flex-col">
        <div className="p-4 border-b border-brand-600">
          <div className="font-bold">Commune Ouled Haffouz</div>
          <div className="text-xs text-brand-100">Gestion des taxes</div>
        </div>
        <nav className="flex-1 overflow-y-auto py-2">
          {nav
            .filter((n) => !n.admin || user?.role === 'admin')
            .map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) =>
                  `block px-4 py-2 text-sm hover:bg-brand-600 ${isActive ? 'bg-brand-700 font-semibold' : ''}`
                }
              >
                {n.label}
              </NavLink>
            ))}
        </nav>
        <div className="p-4 border-t border-brand-600 text-xs">
          <div className="font-semibold">{user?.prenom} {user?.nom}</div>
          <div className="text-brand-100">{user?.role}</div>
          <button onClick={handleLogout} className="mt-2 text-brand-100 hover:text-white underline">
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
