import React from 'react';
import { ArrowRight, ShieldCheck, Zap, Award, Route, Truck, Cpu, PackageCheck, BarChart3 } from 'lucide-react';

export default function LandingHero({ onOpenAuth }) {
  return (
    <section className="relative pt-16 pb-20 px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Background Subtle Tech Pattern Glow */}
      <div className="absolute top-10 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Text Content */}
        <div className="lg:col-span-7 text-left">
          <span className="bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full border border-blue-200/80 inline-flex items-center gap-2 shadow-sm">
            <Zap size={14} className="animate-pulse" /> AI-Powered Logistics & Transportation SaaS
          </span>
          <h1 className="text-4xl lg:text-6xl font-extrabold text-slate-900 mt-6 tracking-tight leading-tight">
            Smart Freight Analytics, AI Dynamic Billing
          </h1>
          <p className="text-base lg:text-lg text-slate-600 mt-6 leading-relaxed">
            Integrated enterprise platform for tracking logistics materials, predicting transport expenses using AI regression models, and managing secure MySQL database workflows.
          </p>
          <div className="mt-8 flex flex-wrap gap-4 items-center">
            <button 
              onClick={() => onOpenAuth('signup')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-blue-600/30 flex items-center gap-3 transition text-base hover:-translate-y-0.5 active:translate-y-0"
            >
              Access RouteHub Platform <ArrowRight size={20} />
            </button>
            <button 
              onClick={() => onOpenAuth('login')}
              className="border border-slate-300 hover:border-slate-400 bg-white text-slate-700 font-bold px-7 py-4 rounded-xl transition text-base shadow-sm hover:bg-slate-50"
            >
              Sign In
            </button>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-200 flex items-center gap-8 text-xs text-slate-500 font-semibold">
            <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-500" /> MySQL Enterprise Security</span>
            <span className="flex items-center gap-2"><Award size={16} className="text-blue-500" /> 99.9% Route Telemetry Uptime</span>
          </div>
        </div>

        {/* Right Minimalist Animated Doodle Canvas Vector Visual */}
        <div className="lg:col-span-5 relative">
          <div className="relative rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 p-8 shadow-2xl min-h-[420px] flex flex-col justify-between overflow-hidden">
            {/* Minimalist Tech Background Grid Doodle */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40"></div>

            {/* Header Badge */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg border border-blue-500/20">
                <Route size={14} /> Live Supply Chain Matrix
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
            </div>

            {/* Central Vector SVG Illustration Graphic */}
            <div className="relative z-10 my-auto py-6 flex items-center justify-center">
              <svg className="w-full h-44 text-blue-400/90" viewBox="0 0 320 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Curved Route Lines */}
                <path d="M 20 120 Q 80 20 160 80 T 300 40" stroke="url(#gradient-line)" strokeWidth="3" strokeDasharray="6 6" className="animate-pulse" />
                <path d="M 30 140 Q 120 100 200 130 T 290 90" stroke="#38bdf8" strokeWidth="2" opacity="0.4" />
                
                {/* Node Icons / Doodles */}
                <circle cx="20" cy="120" r="10" fill="#3b82f6" />
                <circle cx="160" cy="80" r="14" fill="#0d9488" />
                <circle cx="300" cy="40" r="10" fill="#6366f1" />

                <defs>
                  <linearGradient id="gradient-line" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#14b8a6" />
                    <stop offset="100%" stopColor="#818cf8" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Floating Feature Floating Badges */}
              <div className="absolute top-2 left-2 bg-slate-800/90 border border-slate-700/80 p-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs text-slate-200 backdrop-blur-md">
                <Truck size={16} className="text-blue-400" /> Fleet Active
              </div>
              <div className="absolute bottom-2 right-2 bg-slate-800/90 border border-slate-700/80 p-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs text-slate-200 backdrop-blur-md">
                <Cpu size={16} className="text-teal-400" /> ML Cost Predictor
              </div>
            </div>

            {/* Bottom Realtime SaaS Footer Card */}
            <div className="relative z-10 bg-slate-800/80 backdrop-blur-md p-3.5 rounded-xl border border-slate-700/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                  <PackageCheck size={18} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200">System Integration</p>
                  <p className="text-[10px] text-slate-400 font-medium">Synced with MySQL Workbench</p>
                </div>
              </div>
              <BarChart3 size={18} className="text-slate-400" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}