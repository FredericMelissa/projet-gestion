import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Pages
import Login        from './pages/Login';
import Dashboard    from './pages/Dashboard';
import Projets      from './pages/Projets';
import ProjetDetail from './pages/ProjetDetail';
import Profil       from './pages/Profil';

// Composants
import Sidebar from './components/Sidebar';
import Navbar  from './components/Navbar';

// Contexte + CSS
import { AuthProvider, useAuth } from './context/AuthContext';
import './styles/global.css';

// ── Route protégée ──
const RouteProtegee = ({ children }) => {
    const { estConnecte } = useAuth();
    if (!estConnecte) return <Navigate to="/login" replace />;
    return children;
};

// ── Layout global ──
const Layout = ({ children }) => {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#0F1117' }}>
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Navbar />
                <main style={{ flex: 1 }}>
                    {children}
                </main>
            </div>
        </div>
    );
};

// ── Application principale ──
function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Login : sans layout */}
                    <Route path="/login" element={<Login />} />

                    {/* Pages protégées : avec Sidebar + Navbar */}
                    <Route path="/dashboard" element={
                        <RouteProtegee>
                            <Layout><Dashboard /></Layout>
                        </RouteProtegee>
                    }/>

                    <Route path="/projets" element={
                        <RouteProtegee>
                            <Layout><Projets /></Layout>
                        </RouteProtegee>
                    }/>

                    <Route path="/projets/:id" element={
                        <RouteProtegee>
                            <Layout><ProjetDetail /></Layout>
                        </RouteProtegee>
                    }/>

                    {/* ← La route Profil est maintenant au bon endroit ! */}
                    <Route path="/profil" element={
                        <RouteProtegee>
                            <Layout><Profil /></Layout>
                        </RouteProtegee>
                    }/>

                    {/* Redirection par défaut */}
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;