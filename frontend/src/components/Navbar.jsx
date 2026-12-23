import React from 'react';

export default function Navbar({ onOpenAuth }) {
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="h-20 border-b border-slate-200 px-8 flex items-center justify-between bg-white/90 backdrop-blur-md sticky top-0 z-50">
      <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <img src="/logo.png" alt="RouteHub" className="h-9 object-contain" />
      </div>
      <nav className="hidden md:flex items-center gap-8 font-semibold text-slate-600 text-sm">
        <button onClick={() => scrollToSection('features')} className="hover:text-blue-600 transition">Features</button>
        <button onClick={() => scrollToSection('about')} className="hover:text-blue-600 transition">About Us</button>
        <button onClick={() => scrollToSection('reviews')} className="hover:text-blue-600 transition">Reviews</button>
        <button onClick={() => scrollToSection('contact')} className="hover:text-blue-600 transition">Contact</button>
      </nav>
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onOpenAuth('login')}
          className="text-blue-600 font-bold text-sm px-4 py-2 hover:bg-blue-50 rounded-xl transition"
        >
          Login
        </button>
        <button 
          onClick={() => onOpenAuth('signup')}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-lg shadow-blue-600/25 transition"
        >
          Sign Up
        </button>
      </div>
    </header>
  );
}