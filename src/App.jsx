import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import WheelPage from './pages/WheelPage';
import FamilyWheelPage from './pages/FamilyWheelPage';
import FrancineGiftPage from './pages/FrancineGiftPage';
import MilesGiftPage from './pages/MilesGiftPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/wheel" element={<WheelPage />} />
        <Route path="/family" element={<FamilyWheelPage />} />
        <Route path="/family/wheel" element={<FamilyWheelPage />} />
        <Route path="/francine" element={<FrancineGiftPage />} />
        <Route path="/miles" element={<MilesGiftPage />} />

        <Route path="/admin/login" element={<AdminLogin groupType="friends" />} />
        <Route element={<ProtectedRoute groupType="friends" />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard groupType="friends" />}
          />
        </Route>

        <Route
          path="/family/admin/login"
          element={<AdminLogin groupType="family" />}
        />
        <Route element={<ProtectedRoute groupType="family" />}>
          <Route
            path="/family/admin/dashboard"
            element={<AdminDashboard groupType="family" />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
