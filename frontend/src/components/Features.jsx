import React from 'react';
import { Truck, Cpu, FileText, Database, BarChart3, Bot, FileCheck, ShieldCheck, Zap, Globe, Sparkles, Layers, CheckCircle2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Features() {
  const systemFeatures = [
    {
      srNo: "01",
      title: "Transportation Management Systems",
      approach: "Web-based transport management",
      contribution: "Centralized management of vehicles, trips, drivers, and transport operations.",
      icon: Truck,
      color: "bg-blue-50 text-blue-600 border-blue-200"
    },
    {
      srNo: "02",
      title: "Freight Cost Prediction",
      approach: "Machine Learning regression models",
      contribution: "Predicts freight cost using historical transportation parameters.",
      icon: Cpu,
      color: "bg-teal-50 text-teal-600 border-teal-200"
    },
    {
      srNo: "03",
      title: "Invoice Automated Systems",
      approach: "Digital document processing",
      contribution: "Extracts invoice information automatically from uploaded receipts.",
      icon: FileText,
      color: "bg-indigo-50 text-indigo-600 border-indigo-200"
    },
    {
      srNo: "04",
      title: "Inventory & Material Management",
      approach: "Database-based management",
      contribution: "Maintains material, quantity, supplier, and transaction records securely.",
      icon: Database,
      color: "bg-amber-50 text-amber-600 border-amber-200"
    },
    {
      srNo: "05",
      title: "Business Analytics",
      approach: "Data visualization & KPIs",
      contribution: "Provides graphical operational and financial real-time dashboard analytics.",
      icon: BarChart3,
      color: "bg-purple-50 text-purple-600 border-purple-200"
    },
    {
      srNo: "06",
      title: "AI Chatbot Systems",
      approach: "Natural Language Processing (NLP)",
      contribution: "Allows natural-language interaction for query handling and transport help.",
      icon: Bot,
      color: "bg-rose-50 text-rose-600 border-rose-200"
    },
    {
      srNo: "07",
      title: "Automated Billing Engine",
      approach: "Rule-based billing algorithms",
      contribution: "Calculates charges and generates official customer invoices automatically.",
      icon: FileCheck,
      color: "bg-emerald-50 text-emerald-600 border-emerald-200"
    }
  ];

  return (
    <div className="space-y-0">
      {/* Features Section */}
      <section id="features" className="py-20 bg-slate-50 px-8 border-t border-b border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest bg-blue-100/70 px-4 py-1.5 rounded-full border border-blue-200">
              Technical Capabilities
            </span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-slate-900 mt-4">
              Integrated System Architecture & Features
            </h2>
            <p className="text-slate-600 mt-3 text-sm max-w-2xl mx-auto">
              Our enterprise platform combines machine learning,  automated billing, and live MySQL tracking into one unified workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {systemFeatures.map((feat) => {
              const IconComponent = feat.icon;
              return (
                <div 
                  key={feat.srNo} 
                  className="bg-white p-8 rounded-2xl shadow-lg shadow-slate-200/60 border border-slate-200 hover:-translate-y-1.5 transition duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${feat.color}`}>
                        <IconComponent size={24} />
                      </div>
                      <span className="text-xs font-black text-slate-300 tracking-wider">#{feat.srNo}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{feat.title}</h3>
                    <span className="inline-block text-[11px] font-bold text-slate-500 uppercase tracking-wide bg-slate-100 px-2.5 py-1 rounded-md mb-4">
                      {feat.approach}
                    </span>
                    <p className="text-slate-600 text-sm leading-relaxed mb-4">
                      {feat.contribution}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Us Section with Doodle Vector Graphic */}
      <section id="about" className="py-24 px-8 bg-white border-b border-slate-200 scroll-mt-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-blue-600 font-bold text-xs uppercase tracking-widest bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200">About RouteHub</span>
            <h2 className="text-4xl font-extrabold text-slate-900 mt-4 leading-tight">Empowering Modern Supply Chains With Intelligence</h2>
            <p className="text-slate-600 mt-6 leading-relaxed">
              RouteHub is an enterprise-grade SaaS platform engineered to eliminate operational bottlenecks in transport and logistics. By combining predictive machine learning models with real-time MySQL database synchronization, we provide total visibility over freight expenses, vehicle fleets, and material inventories.
            </p>
            <div className="grid grid-cols-2 gap-6 mt-8">
              <div className="border-l-4 border-blue-600 pl-4">
                <h4 className="text-2xl font-black text-slate-900">99.9%</h4>
                <p className="text-xs text-slate-500 uppercase font-semibold mt-1">Uptime SLA</p>
              </div>
              <div className="border-l-4 border-teal-500 pl-4">
                <h4 className="text-2xl font-black text-slate-900">30% +</h4>
                <p className="text-xs text-slate-500 uppercase font-semibold mt-1">Freight Cost Savings</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Minimalist Tech Vector Art Illustration Card */}
            <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/80 via-white to-slate-50 p-8 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[220px]">
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-blue-600" size={20} />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700"> Architecture</span>
                </div>
                <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2.5 py-1 rounded-full">v2.4 Live</span>
              </div>

              {/* Minimal Vector Lines & Badges */}
              <div className="grid grid-cols-3 gap-3 my-6 relative z-10">
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                  <Layers className="text-blue-600 mx-auto mb-1" size={18} />
                  <p className="text-[11px] font-bold text-slate-800">React Frontend</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                  <Cpu className="text-teal-600 mx-auto mb-1" size={18} />
                  <p className="text-[11px] font-bold text-slate-800">Flask Backend</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-center">
                  <Database className="text-indigo-600 mx-auto mb-1" size={18} />
                  <p className="text-[11px] font-bold text-slate-800">MySQL DB</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 relative z-10">
                <CheckCircle2 size={16} /> End-to-End Realtime Synchronization
              </div>
            </div>

            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden border border-slate-800">
              <h3 className="text-xl font-bold mb-4">Core Platform Pillars</h3>
              <ul className="space-y-4 text-sm text-slate-300">
                <li className="flex items-start gap-3">
                  <ShieldCheck className="text-blue-400 shrink-0 mt-0.5" size={20} />
                  <span>Enterprise Security with encrypted passwords & MySQL transactional integrity.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Zap className="text-teal-400 shrink-0 mt-0.5" size={20} />
                  <span>Instant automated invoice extraction reducing billing time by 80%.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Globe className="text-indigo-400 shrink-0 mt-0.5" size={20} />
                  <span>Multi-region transport routing and real-time fleet telemetry monitoring.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
