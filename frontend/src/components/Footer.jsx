import React from 'react';

export default function Footer({ onOpenAuth }) {
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer id="contact" className="bg-[#0b192c] text-white py-16 px-8 mt-auto scroll-mt-20">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-3 mb-6 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <img src="/logo.png" alt="RouteHub" className="h-8 object-contain filter brightness-0 invert" />
          </div>
          <p className="text-slate-400 text-sm leading-relaxed">Next-generation logistics and material management platform powered by AI.</p>
        </div>
        <div>
          <h4 className="font-bold mb-4 text-slate-200 text-sm uppercase tracking-wider">Navigation</h4>
          <ul className="space-y-3 text-sm text-slate-400 font-medium">
            <li><button onClick={() => scrollToSection('features')} className="hover:text-white transition">Features</button></li>
            <li><button onClick={() => scrollToSection('about')} className="hover:text-white transition">About Us</button></li>
            <li><button onClick={() => scrollToSection('reviews')} className="hover:text-white transition">Reviews</button></li>
            <li><button onClick={() => scrollToSection('contact')} className="hover:text-white transition">Contact Us</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4 text-slate-200 text-sm uppercase tracking-wider">Account</h4>
          <ul className="space-y-3 text-sm text-slate-400 font-medium">
            <li><button onClick={() => onOpenAuth('login')} className="hover:text-white transition">Login to Workspace</button></li>
            <li><button onClick={() => onOpenAuth('signup')} className="hover:text-white transition">Create New Account</button></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4 text-slate-200 text-sm uppercase tracking-wider">Contact & Support</h4>
          <p className="text-sm text-slate-300 mb-1 font-semibold">Route Hub</p>
          <p className="text-sm text-slate-400 mb-1 font-medium">support@routehub.com</p>
          <p className="text-sm text-slate-400 font-medium">+91 9665901890, +91 8975454739</p>
          <p className="text-xs text-slate-500 mt-4 leading-relaxed font-medium">Pune • Mumbai • Nagpur • Chhatrapati Sambhajinagar</p>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-16 pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 font-medium gap-4">
        <p>© 2026 RouteHub Systems Inc. All Rights Reserved.</p>
        <div className="flex gap-6">
          <button onClick={() => alert("Privacy Policy: All RouteHub customer data is encrypted and handled in compliance with standard enterprise security guidelines.")} className="hover:text-slate-300 transition">Privacy Policy</button>
          <button onClick={() => alert("Terms of Service: Service availability is subject to system SLA guidelines and terms of subscription.")} className="hover:text-slate-300 transition">Terms of Service</button>
        </div>
      </div>
    </footer>
  );
}