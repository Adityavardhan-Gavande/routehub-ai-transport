import React, { useState } from 'react';
import { LogOut } from 'lucide-react';
import Navbar from './components/Navbar';
import LandingHero from './components/LandingHero';
import Features from './components/Features';
import Reviews from './components/Reviews';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import DashboardSidebar from './components/DashboardSidebar';
import DashboardOverview from './components/DashboardOverview';
import Settings from './components/Settings';

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setAuthMode(null);
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('overview');
    setIsChatOpen(false);
  };

  if (user) {
    return (
      <div className="h-screen w-screen overflow-hidden text-slate-900 flex flex-col font-sans relative bg-slate-950">
        {/* Background Image with Dark Overlay Layer */}
        <div
          className="fixed inset-0 w-full h-full bg-cover bg-center bg-no-repeat z-0 pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=2000&q=80')`
          }}
        />
        <div className="fixed inset-0 w-full h-full bg-slate-900/85 z-0 pointer-events-none" />

        {/* Global Persistent Header Bar */}
        <header className="bg-slate-900/80 backdrop-blur-md text-slate-100 px-8 py-3 flex items-center justify-end border-b border-slate-800/80 shrink-0 z-30 shadow-md">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300 bg-slate-800/90 border border-slate-700/80 px-4 py-2 rounded-full">
              <span>✨</span>
              <span>Welcome, <strong className="text-white">{user?.email || 'admin@routehub.com'}</strong></span>
            </div>

            <button
              onClick={handleLogout}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-rose-600/30 flex items-center gap-2 transition duration-150 cursor-pointer"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Dashboard Workspace Frame with Stable Sidebar & Scrollable Content */}
        <div className="flex-1 flex overflow-hidden relative z-10 p-3 gap-3">
          <DashboardSidebar activeTab={activeTab} setActiveTab={setActiveTab} />

          <div className="flex-1 h-full overflow-y-auto pr-2">
            {activeTab === 'settings' ? (
              <Settings user={user} />
            ) : (
              <DashboardOverview
                user={user}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isChatOpen={isChatOpen}
                setIsChatOpen={setIsChatOpen}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      <Navbar onOpenAuth={(mode) => setAuthMode(mode)} />
      <LandingHero onOpenAuth={(mode) => setAuthMode(mode)} />
      <Features />
      <Reviews />
      <Footer onOpenAuth={(mode) => setAuthMode(mode)} />

      {authMode && (
        <AuthModal
          authMode={authMode}
          setAuthMode={setAuthMode}
          onClose={() => setAuthMode(null)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}
    </div>
  );
}