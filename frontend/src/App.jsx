import { Routes, Route, Link, Navigate } from 'react-router-dom';
import AdminPage from './pages/AdminPage';
import ClientPage from './pages/ClientPage';

export default function App() {
  return (
    <div>
      <nav className="topbar">
        <div className="topbar__inner">
          <h1>Sofa Configurator</h1>
          <div className="topbar__links">
            <Link to="/admin">Admin</Link>
            <Link to="/client">Client</Link>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/client" element={<ClientPage />} />
        <Route path="*" element={<Navigate to="/client" replace />} />
      </Routes>
    </div>
  );
}

