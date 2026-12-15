import React from 'react';
import { Shield, User as UserIcon, LogOut, LayoutDashboard, Settings } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  currentView: string;
  onNavigate: (view: 'introduction' | 'home' | 'dashboard' | 'admin' | 'blog' | 'offers' | 'utilities' | 'contact' | 'privacy') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onOpenAuth,
  onLogout,
  currentView,
  onNavigate
}) => {
  const [activeNav, setActiveNav] = React.useState<string>('home');

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          onClick={() => {
            setActiveNav('home');
            onNavigate('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 text-left group focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white font-bold text-sm tracking-tight shadow-sm group-hover:bg-indigo-600 transition-colors">
            MA
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            MyDigitAsset
          </span>
        </button>

        {/* Zone 2: Navigation links */}
        <nav className="hidden xl:flex items-center gap-3.5 text-xs font-semibold text-slate-600">
          <button onClick={() => { onNavigate('introduction'); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'introduction' ? 'text-indigo-600 font-bold' : ''}`}>
            Introduction
          </button>
          <button onClick={() => { setActiveNav('home'); onNavigate('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'home' && (activeNav === 'home' || activeNav === '') ? 'text-indigo-600 font-bold' : ''}`}>
            Home
          </button>
          <button onClick={() => { setActiveNav('categories'); onNavigate('home'); setTimeout(() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'home' && activeNav === 'categories' ? 'text-indigo-600 font-bold' : ''}`}>
            Categories
          </button>
          <button onClick={() => { setActiveNav('pricing'); onNavigate('home'); setTimeout(() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'home' && activeNav === 'pricing' ? 'text-indigo-600 font-bold' : ''}`}>
            Pricing
          </button>
          <button onClick={() => { setActiveNav('blog'); onNavigate('blog'); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'blog' || activeNav === 'blog' ? 'text-indigo-600 font-bold' : ''}`}>
            Blog
          </button>
          <button onClick={() => { setActiveNav('offers'); onNavigate('offers'); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'offers' || activeNav === 'offers' ? 'text-indigo-600 font-bold' : ''}`}>
            Offers
          </button>
          <button onClick={() => { setActiveNav('utilities'); onNavigate('utilities'); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'utilities' || activeNav === 'utilities' ? 'text-indigo-600 font-bold' : ''}`}>
            Utilities
          </button>
          <button onClick={() => { setActiveNav('how-it-works'); onNavigate('home'); setTimeout(() => { document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }); }, 100); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'home' && activeNav === 'how-it-works' ? 'text-indigo-600 font-bold' : ''}`}>
            How It Works
          </button>
          <button onClick={() => { setActiveNav('faq'); onNavigate('home'); setTimeout(() => { document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }); }, 100); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'home' && activeNav === 'faq' ? 'text-indigo-600 font-bold' : ''}`}>
            FAQ
          </button>
          <button onClick={() => { setActiveNav('contact'); onNavigate('contact'); }} className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${currentView === 'contact' || activeNav === 'contact' ? 'text-indigo-600 font-bold' : ''}`}>
            Contact Us
          </button>
        </nav>

        {/* Zone 3: Primary action / Auth state */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-3">
              {currentUser.email === 'mihirkapuria@gmail.com' && (
                <button
                  onClick={() => onNavigate('admin')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    currentView === 'admin' ? 'bg-indigo-600 text-white' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  <Settings className="w-3.5 h-3.5" />
                  Admin Portal
                </button>
              )}
              <button
                onClick={() => onNavigate('dashboard')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  currentView === 'dashboard' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </button>
              <button
                onClick={onLogout}
                title="Sign out"
                className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shadow-sm"
              >
                Start Free Trial
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
