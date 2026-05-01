import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LocalsList from './pages/locals/LocalsList';
import LocalNew from './pages/locals/LocalNew';
import LocalDetail from './pages/locals/LocalDetail';
import TCLPage from './pages/taxes/TCL';
import OPVPPage from './pages/taxes/OPVP';
import TPPage from './pages/taxes/TP';
import Bareme from './pages/taxes/Bareme';
import TitresList from './pages/titres/TitresList';
import TitresGenerate from './pages/titres/TitresGenerate';
import Recettes from './pages/recettes/Recettes';
import Journalier from './pages/recettes/Journalier';
import Recap from './pages/recettes/Recap';
import Impressions from './pages/impressions/Impressions';
import Stats from './pages/stats/Stats';
import Users from './pages/admin/Users';
import Articles from './pages/admin/Articles';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/locals" element={<LocalsList />} />
        <Route path="/locals/new" element={<LocalNew />} />
        <Route path="/locals/:id" element={<LocalDetail />} />

        <Route path="/taxes/tcl" element={<TCLPage />} />
        <Route path="/taxes/opvp" element={<OPVPPage />} />
        <Route path="/taxes/tp" element={<TPPage />} />
        <Route
          path="/taxes/bareme"
          element={
            <ProtectedRoute roles={['admin']}>
              <Bareme />
            </ProtectedRoute>
          }
        />

        <Route path="/titres" element={<TitresList />} />
        <Route path="/titres/generate" element={<TitresGenerate />} />

        <Route path="/recettes" element={<Recettes />} />
        <Route path="/recettes/journalier" element={<Journalier />} />
        <Route path="/recettes/recap" element={<Recap />} />

        <Route path="/impressions" element={<Impressions />} />
        <Route path="/stats" element={<Stats />} />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['admin']}>
              <Users />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/articles"
          element={
            <ProtectedRoute roles={['admin']}>
              <Articles />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
