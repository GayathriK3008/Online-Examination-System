import React, { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ExamsPage from './pages/ExamsPage';
import TakeExamPage from './pages/TakeExamPage';
import ResultsPage from './pages/ResultsPage';
import ManageExamsPage from './pages/ManageExamsPage';

const AuthContext = React.createContext(null);

export function useAuth() {
  return React.useContext(AuthContext);
}

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-logo">
        <div className="navbar-logo-mark">OE</div>
        <span>Online Exams</span>
      </Link>
      <div className="navbar-links">
        {user && (
          <>
            {user.role === 'student' && (
              <>
                <Link to="/exams">Available exams</Link>
                <Link to="/results">My results</Link>
              </>
            )}
            {(user.role === 'teacher' || user.role === 'admin') && (
              <Link to="/manage-exams">Manage exams</Link>
            )}
          </>
        )}
        {!user && (
          <>
            <button onClick={() => navigate('/login')} className="primary">
              Sign in
            </button>
          </>
        )}
        {user && (
          <>
            <span style={{ fontSize: '0.8rem', color: '#c4b5fd' }}>
              {user.name} • <span style={{ textTransform: 'capitalize' }}>{user.role}</span>
            </span>
            <button onClick={logout}>Logout</button>
          </>
        )}
      </div>
    </header>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('oe_auth');
    if (stored) {
      const { user, token } = JSON.parse(stored);
      setUser(user);
      setToken(token);
    }
  }, []);

  const login = (data) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('oe_auth', JSON.stringify(data));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('oe_auth');
  };

  const authValue = { user, token, login, logout };

  return (
    <AuthContext.Provider value={authValue}>
      <div className="layout-root">
        <Navbar />
        <main className="page">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/exams" element={<ExamsPage />} />
            <Route path="/exams/:id/take" element={<TakeExamPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/manage-exams" element={<ManageExamsPage />} />
          </Routes>
        </main>
      </div>
    </AuthContext.Provider>
  );
}

export default App;

