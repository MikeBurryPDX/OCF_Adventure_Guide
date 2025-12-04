import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import MapView from './pages/MapView';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import UserManagement from './pages/UserManagement';
import Crews from './pages/Crews';
import CreateCrew from './pages/CreateCrew';
import ViewCrew from './pages/ViewCrew';
import CrewManagement from './pages/CrewManagement';
import Teams from './pages/Teams';
import TeamDetail from './pages/TeamDetail';
import TeamForm from './pages/TeamForm';
// Admin Pages
import AdminSettings from './pages/admin/Settings';
import AdminReports from './pages/admin/Reports';
import AdminSecurity from './pages/admin/Security';
import AdminVendors from './pages/admin/Vendors';
import AdminContent from './pages/admin/Content';
import './App.css';

function HomePage() {
  return (
    <div className="home-page">
      <div className="home-hero">
        <img src="/ocf-logo.png" alt="Oregon Country Fair" className="home-logo" />
        <h1>OCF Adventure Guide</h1>
        <p>Welcome to the Oregon Country Fair Adventure Guide</p>
      </div>
      <div className="home-actions">
        <Link to="/map" className="btn btn-primary">
          View Interactive Map
        </Link>
        <Link to="/register" className="btn btn-secondary">
          Register
        </Link>
        <Link to="/login" className="btn btn-secondary">
          Login
        </Link>
      </div>
      <div className="status" style={{ marginTop: 'auto', fontSize: '0.9em', opacity: 0.8 }}>
        <h3>System Status</h3>
        <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
          <span>✓ Backend API</span>
          <span>✓ Map Service</span>
          <span>✓ Database</span>
        </div>
      </div>
    </div>
  );
}

function Navigation() {
  // Remove useNavigate from here since it needs Router context
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Check if user is logged in
    const checkUser = () => {
      const userData = localStorage.getItem('user');
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch (e) {
          console.error('Failed to parse user data:', e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
    };

    // Check immediately
    checkUser();

    // Listen for storage events (from other tabs/windows)
    window.addEventListener('storage', checkUser);

    // Check on focus (when tab becomes active)
    window.addEventListener('focus', checkUser);

    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('focus', checkUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  // Check if user can see admin navigation
  const canSeeAdmin = user?.role === 'admin';

  // Check if user can see crews navigation (Staff and above)
  const canSeeCrews = user && ['staff', 'lead', 'admin', 'developer'].includes(user.role);

  return (
    <header className="App-header">
      <nav className="main-nav">
        <Link to="/" className="nav-brand">
          <img src="/ocf-logo.png" alt="OCF" className="nav-logo" />
          OCF Adventure Guide
        </Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/map">Map</Link>
          {user && <Link to="/teams">Teams</Link>}
          {canSeeCrews && <Link to="/crews">Crews</Link>}
          {!user ? (
            <>
              <Link to="/register">Register</Link>
              <Link to="/login">Login</Link>
            </>
          ) : (
            <>
              {canSeeAdmin && <Link to="/admin">Admin</Link>}
              {!canSeeAdmin && <Link to="/dashboard">Dashboard</Link>}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleLogout();
                }}
                style={{ cursor: 'pointer' }}
              >
                Logout
              </a>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navigation />
          <main className="App-main">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/map" element={<MapView />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/security" element={<AdminSecurity />} />
              <Route path="/admin/vendors" element={<AdminVendors />} />
              <Route path="/admin/content" element={<AdminContent />} />
              <Route path="/teams" element={<Teams />} />
              <Route path="/teams/new" element={<TeamForm />} />
              <Route path="/teams/:id" element={<TeamDetail />} />
              <Route path="/teams/:id/edit" element={<TeamForm />} />
              <Route path="/crews" element={<Crews />} />
              <Route path="/crews/new" element={<CreateCrew />} />
              <Route path="/crews/:id" element={<ViewCrew />} />
              <Route path="/crews/:id/edit" element={<CreateCrew />} />
              <Route path="/crews/:id/manage" element={<CrewManagement />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;