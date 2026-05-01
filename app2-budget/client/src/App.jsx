import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from './api/client';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import PublicNav from './components/PublicNav';

// Public pages
import Home from './pages/public/Home';
import Recettes from './pages/public/Recettes';
import Depenses from './pages/public/Depenses';
import Indicateurs from './pages/public/Indicateurs';

// Admin pages
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminArticles from './pages/admin/Articles';
import AdminImport from './pages/admin/ImportAdab';
import AdminUsers from './pages/admin/Users';
import AdminCommune from './pages/admin/Commune';

// Prep workflow
import PrepService from './pages/prep/Service';
import PrepCommission from './pages/prep/Commission';
import PrepBureau from './pages/prep/Bureau';
import PrepConseil from './pages/prep/Conseil';
import PrepTutelle from './pages/prep/Tutelle';

function PublicLayout() {
  const [commune, setCommune] = useState(null);
  useEffect(() => { api.get('/public/commune').then((r) => setCommune(r.data)).catch(() => {}); }, []);
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicNav commune={commune} />
      <main className="max-w-6xl mx-auto px-4 py-8"><Outlet context={commune} /></main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/"                  element={<Home />} />
        <Route path="/budget/recettes"   element={<Recettes />} />
        <Route path="/budget/depenses"   element={<Depenses />} />
        <Route path="/budget/indicateurs"element={<Indicateurs />} />
      </Route>

      {/* Admin login */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin back-office */}
      <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/articles"  element={<AdminArticles />} />
        <Route path="/admin/import"    element={<AdminImport />} />
        <Route path="/admin/commune"   element={<AdminCommune />} />
        <Route path="/admin/users"     element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />

        {/* Prep workflow */}
        <Route path="/prep/service"    element={<PrepService />} />
        <Route path="/prep/commission" element={<PrepCommission />} />
        <Route path="/prep/bureau"     element={<PrepBureau />} />
        <Route path="/prep/conseil"    element={<PrepConseil />} />
        <Route path="/prep/tutelle"    element={<PrepTutelle />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
