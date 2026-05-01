import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/admin/dashboard',  label: 'Tableau de bord', roles: ['admin','responsable','commission_financiere','bureau_conseil','conseil','tutelle','subordonne'] },
  { to: '/admin/articles',   label: 'Articles',        roles: ['admin'] },
  { to: '/admin/import',     label: 'Import ADAB',     roles: ['admin'] },
  { to: '/admin/commune',    label: 'Commune',         roles: ['admin'] },
  { to: '/admin/users',      label: 'Utilisateurs',    roles: ['admin'] },
  { to: '/prep/service',     label: 'Saisie service',  roles: ['admin','responsable','subordonne'] },
  { to: '/prep/commission',  label: 'Commission',      roles: ['admin','commission_financiere'] },
  { to: '/prep/bureau',      label: 'Bureau conseil',  roles: ['admin','bureau_conseil'] },
  { to: '/prep/conseil',     label: 'Conseil',         roles: ['admin','conseil'] },
  { to: '/prep/tutelle',     label: 'Tutelle',         roles: ['admin','tutelle'] },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visible = navItems.filter((n) => n.roles.includes(user?.role));

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className="w-60 bg-slate-800 text-white flex flex-col">
        <div className="p-4 border-b border-slate-700">
          <div className="font-bold text-sm">Commune Ouled Haffouz</div>
          <div className="text-xs text-slate-400">Administration budgétaire</div>
        </div>
        <nav className="flex-1 py-2 overflow-y-auto">
          {visible.map((n) => (
            <NavLink key={n.to} to={n.to}
              className={({ isActive }) =>
                `block px-4 py-2 text-sm hover:bg-slate-700 ${isActive ? 'bg-slate-700 font-semibold text-white' : 'text-slate-300'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700 text-xs">
          <div className="font-semibold">{user?.prenom} {user?.nom}</div>
          <div className="text-slate-400">{user?.role}</div>
          <button onClick={() => { logout(); navigate('/admin/login'); }} className="mt-2 text-slate-400 hover:text-white underline">Déconnexion</button>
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
