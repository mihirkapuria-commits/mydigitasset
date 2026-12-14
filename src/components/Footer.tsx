import React from 'react';
import { Shield, Mail } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: 'home' | 'dashboard' | 'admin' | 'blog' | 'offers' | 'utilities' | 'contact' | 'privacy') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-950 text-white py-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-4 md:col-span-2">
          <button
            onClick={() => {
              onNavigate('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-left group focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm tracking-tight group-hover:bg-indigo-500 transition-colors">
              MA
            </div>
            <span className="text-lg font-bold tracking-tight text-white group-hover:text-indigo-300 transition-colors">
              MyDigitAsset
            </span>
          </button>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            The right news. The right categories. Delivered directly to you through Telegram. Built for students, investment/business learners, founders, investors, and business professionals.
          </p>
          <div className="space-y-1 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400" />
              <span>Contact: <strong>support@mydigitasset.com</strong></span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Quick Links</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><button onClick={() => { onNavigate('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Home & Categories</button></li>
            <li><button onClick={() => { onNavigate('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Blog & AdSense</button></li>
            <li><button onClick={() => { onNavigate('offers'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Offers & Advertisements</button></li>
            <li><button onClick={() => { onNavigate('utilities'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Utilities & Calculators</button></li>
            <li><button onClick={() => { onNavigate('contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="hover:text-white transition-colors">Contact Us</button></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Privacy & Compliance</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><span className="text-slate-400">Never sell phone numbers</span></li>
            <li>
              <button
                onClick={() => {
                  onNavigate('privacy');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-slate-400 hover:text-white transition-colors text-left focus:outline-none"
              >
                Website Privacy Policy
              </button>
            </li>
            <li><span className="text-slate-400">Secure password recovery</span></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-10 mt-10 border-t border-slate-900 text-[11px] text-slate-400 leading-relaxed space-y-3">
        <p>
          You are bound by our Terms of Service and Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 (as updated from time to time), issued by Ministry of Information and Technology, Government of India.
        </p>
        <p>
          By using our website and Telegram Channels you agree that we may terminate your access without any notice or reason if found violating our terms of service or any laws including non-refundable payments if it is non-acceptable behavior on our website and/or Telegram or found violating any laws. We may respond to any misuse or harmful conduct. By following these guidelines, you contribute to a safe, respectful and positive community where everyone can enjoy their experience on our website and Telegram Channels.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-6 mt-6 border-t border-slate-900/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
        <p>© {new Date().getFullYear()} MyDigitAsset (mydigitasset.com). All rights reserved.</p>
        <p className="mt-2 sm:mt-0">Designed for reliability, simplicity, and data privacy.</p>
      </div>
    </footer>
  );
};
