import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const handleLogin = (token, user) => {
    setToken(token);
    setUser(user);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={!token ? <Login onLogin={handleLogin} /> : <Navigate to={user.role === 'admin' ? '/dashboard' : '/home'} />}
        />
        <Route
          path="/signup"
          element={!token ? <Signup onSignup={handleLogin} /> : <Navigate to={user.role === 'admin' ? '/dashboard' : '/home'} />}
        />
        <Route
          path="/dashboard"
          element={token && user.role === 'admin' ? <Dashboard token={token} user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
        />
        <Route
          path="/home"
          element={token && user.role === 'user' ? <Home token={token} user={user} onLogout={handleLogout} /> : <Navigate to="/" />}
        />
      </Routes>
    </Router>
  );
}
