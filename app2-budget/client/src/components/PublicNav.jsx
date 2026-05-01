import { NavLink, Link } from 'react-router-dom';

export default function PublicNav({ commune }) {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {commune?.logo_url && <img src={commune.logo_url} alt="logo" className="h-10" />}
          <div>
            <div className="font-bold text-gray-800">{commune?.nom || 'Commune de Ouled Haffouz'}</div>
            <div className="text-xs text-gray-500">Transparence budgétaire</div>
          </div>
        </div>
        <nav className="flex gap-4 text-sm">
          {[
            ['/', 'Accueil'],
            ['/budget/recettes', 'Recettes'],
            ['/budget/depenses', 'Dépenses'],
            ['/budget/indicateurs', 'Indicateurs'],
          ].map(([to, label]) => (
            <NavLink key={to} to={to} end
              className={({ isActive }) => isActive ? 'text-brand-600 font-semibold' : 'text-gray-600 hover:text-brand-600'}>
              {label}
            </NavLink>
          ))}
          <Link to="/admin/login" className="btn-primary text-xs">Administration</Link>
        </nav>
      </div>
    </header>
  );
}
