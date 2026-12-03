
import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import NotificationToast from './components/NotificationToast';

// Pages
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import ElectionsPage from './pages/ElectionsPage';
import ElectionDetailsPage from './pages/ElectionDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ResultsPage from './pages/ResultsPage';
import VoterPortal from './pages/VoterPortal';
import AdminPortal from './pages/AdminPortal';

// Data
import { initialMockData } from './pages/mockData';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const [currentUserRole, setCurrentUserRole] = useState('guest');

  // Authenticated student details
  const [currentUser, setCurrentUser] = useState(null);

  // JWT token received from FastAPI
  const [accessToken, setAccessToken] = useState(null);

  const [mockData, setMockData] = useState(initialMockData);
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast({ message, id: Date.now() });

    setTimeout(() => {
      setToast((prev) =>
        prev?.message === message ? null : prev
      );
    }, 3200);
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle successful login
  
  const handleLogin = (role, user = null, token = null) => {

    // Both voter and admin must have valid login details and JWT.
    if (
      (role === 'voter' || role === 'admin') &&
      (!user || !token)
    ) {
      showToast('Authentication failed. Please log in again.');
      return;
    }

    setCurrentUserRole(role);
    setCurrentUser(user);
    setAccessToken(token);

    if (role === 'voter') {
      setCurrentPage('voter-portal');
    } else if (role === 'admin') {
      setCurrentPage('admin-portal');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  // Handle logout
  const handleLogout = () => {
    setCurrentUserRole('guest');
    setCurrentUser(null);
    setAccessToken(null);
    setCurrentPage('home');

    showToast('Signed out. Returned to campus public portal.');

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine whether to show public footer
  const isPortalView =
    currentPage === 'voter-portal' ||
    currentPage === 'voter-vote-flow' ||
    currentPage === 'admin-portal';

  return (
    <div className="bg-[#F8FAFC] text-[#111827] min-h-screen flex flex-col font-sans selection:bg-indigo-500 selection:text-white">

      {/* Institutional Top Navbar */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        currentUserRole={currentUserRole}
        currentUser={currentUser}
        onLogout={handleLogout}
        onQuickLogin={handleLogin}
      />

      {/* Main View Router */}
      <main className="flex-1 flex flex-col">

        {/* Public pages */}
        {currentPage === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            mockData={mockData}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'elections' && (
          <ElectionsPage
            onNavigate={handleNavigate}
            mockData={mockData}
            currentUserRole={currentUserRole}
          />
        )}

        {currentPage === 'election-details' && (
          <ElectionDetailsPage
            onNavigate={handleNavigate}
            mockData={mockData}
            currentUserRole={currentUserRole}
          />
        )}

        {/* Student login */}
        {currentPage === 'login' && (
          <LoginPage
            onNavigate={handleNavigate}
            onLogin={handleLogin}
            showToast={showToast}
          />
        )}

        {/* Student registration */}
        {currentPage === 'register' && (
          <RegisterPage
            onNavigate={handleNavigate}
            showToast={showToast}
          />
        )}

        {currentPage === 'results' && (
          <ResultsPage
            onNavigate={handleNavigate}
            mockData={mockData}
          />
        )}

        {/* Voter portal */}
        {currentPage === 'voter-portal' && currentUserRole === 'voter' && accessToken && (
          <VoterPortal
            onNavigate={handleNavigate}
            mockData={mockData}
            onLogout={handleLogout}
            showToast={showToast}
            initialView="dashboard"
            currentUser={currentUser}
            accessToken={accessToken}
          />
        )}

        {/* Voting flow */}
        {currentPage === 'voter-vote-flow' && currentUserRole === 'voter' && accessToken && (
          <VoterPortal
            onNavigate={handleNavigate}
            mockData={mockData}
            onLogout={handleLogout}
            showToast={showToast}
            initialView="voting-booth"
            currentUser={currentUser}
            accessToken={accessToken}
          />
        )}

        {/* Admin login */}
        {currentPage === 'admin-login' && (
          <AdminPortal
            onNavigate={handleNavigate}
            mockData={mockData}
            onLogout={handleLogout}
            showToast={showToast}
            isLoggedIn={false}
            onAdminLogin={(user, token) =>
              handleLogin('admin', user, token)
            }
            initialView="dashboard"
          />
        )}

        {/* Admin dashboard */}
        {currentPage === 'admin-portal' && currentUserRole === 'admin' && accessToken && (
          <AdminPortal
            onNavigate={handleNavigate}
            mockData={mockData}
            onLogout={handleLogout}
            showToast={showToast}
            isLoggedIn={true}
            onAdminLogin={(user, token) =>
              handleLogin('admin', user, token)
            }
            initialView="dashboard"
            currentUser={currentUser}
            accessToken={accessToken}
          />
        )}


      </main>

      {/* Institutional Footer */}
      {!isPortalView && (
        <Footer onNavigate={handleNavigate} />
      )}

      {/* Global Notification Toast */}
      <NotificationToast toast={toast} />

    </div>
  );
}
