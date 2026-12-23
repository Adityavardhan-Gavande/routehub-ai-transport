import React from 'react';
import { 
  BarChart2, 
  Truck, 
  Package, 
  Cpu, 
  FileText, 
  Settings 
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function DashboardSidebar({ activeTab, setActiveTab }) {
  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: BarChart2, color: 'text-blue-600' },
    { id: 'truck_management', label: 'Truck Management', icon: Truck, color: 'text-amber-500' },
    { id: 'stock_management', label: 'Stock Management', icon: Package, color: 'text-emerald-500' },
    { id: 'ai_cost_prediction', label: 'AI Cost Prediction', icon: Cpu, color: 'text-purple-500' },
    { id: 'billing_hub', label: 'Billing Hub', icon: FileText, color: 'text-indigo-500' },
  ];

  return (
    <aside className="w-64 bg-white/95 backdrop-blur-xl p-6 shadow-2xl border-r border-slate-200/80 flex flex-col justify-between shrink-0 select-none h-full sticky top-0 z-20 text-slate-800 rounded-3xl">
      <div>
        {/* RouteHub Logo */}
        <div className="flex items-center gap-3 pb-6 px-2 border-b border-slate-100">
          <img src="/logo.png" alt="RouteHub" className="h-8 object-contain" />
        </div>

        {/* Sidebar Nav Items */}
        <nav className="space-y-2 mt-4">
          {sidebarItems.map((item) => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-xs transition duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <IconComp size={18} className={isActive ? 'text-white' : item.color} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Settings at Bottom */}
      <div className="pt-4 border-t border-slate-100">
        <button
          onClick={() => setActiveTab('settings')}
          className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-2xl font-bold text-xs transition cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
          }`}
        >
          <Settings size={18} className={activeTab === 'settings' ? 'text-white' : 'text-slate-500'} />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
