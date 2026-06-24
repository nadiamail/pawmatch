import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Login from './Login'
import Signup from './Signup'
import DogProfiles from './DogProfiles'
import './App.css'

const Home = () => {
  const { user } = useAuth();
  
  return (
    <div className="home-container">
      <div className="card">
        <h2>Hi, {user.name}! 🐾</h2>
        <p>Ready to find some playmates?</p>
      </div>
      
      <div className="card">
        <h3>Your Activity</h3>
        <p style={{ color: 'var(--text-secondary)' }}>You haven't matched with any pups yet. Go to Discover to start swiping!</p>
        <Link to="/discover" className="btn btn-primary" style={{ marginTop: '16px', width: '100%', textDecoration: 'none' }}>Start Swiping</Link>
      </div>
    </div>
  )
}

const BottomNav = () => {
  const location = useLocation();
  const { logout } = useAuth();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="bottom-nav">
      <Link to="/" className={`nav-item ${isActive('/')}`}>
        <span>🏠</span>
        <span>Home</span>
      </Link>
      <Link to="/discover" className={`nav-item ${isActive('/discover')}`}>
        <span>🔍</span>
        <span>Discover</span>
      </Link>
      <Link to="/matches" className={`nav-item ${isActive('/matches')}`}>
        <span>❤️</span>
        <span>Matches</span>
      </Link>
      <Link to="/profiles" className={`nav-item ${isActive('/profiles')}`}>
        <span>🐕</span>
        <span>My Pups</span>
      </Link>
      <button onClick={logout} className="nav-item" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
        <span>👋</span>
        <span>Logout</span>
      </button>
    </nav>
  )
}

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  return (
    <>
      {children}
      <BottomNav />
    </>
  );
}

function AppContent() {
  return (
    <div className="App">
      <header style={{ padding: '20px 0', borderBottom: '1px solid var(--border)', background: 'white' }}>
        <h1 style={{ fontSize: '24px', margin: 0, color: 'var(--primary)', fontWeight: 800 }}>PawMatch</h1>
      </header>
      <main style={{ padding: '20px', paddingBottom: '100px' }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />
          <Route path="/profiles" element={
            <ProtectedRoute>
              <DogProfiles />
            </ProtectedRoute>
          } />
          <Route path="/discover" element={
            <ProtectedRoute>
              <div className="card"><h3>Discover</h3><p>Coming soon!</p></div>
            </ProtectedRoute>
          } />
          <Route path="/matches" element={
            <ProtectedRoute>
              <div className="card"><h3>Matches</h3><p>Coming soon!</p></div>
            </ProtectedRoute>
          } />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  )
}

export default App
