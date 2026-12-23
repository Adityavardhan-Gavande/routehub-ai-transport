import React, { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  Sparkles,
  X,
  Send,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Truck,
  Calendar,
  AlertCircle,
  Package,
  BrainCircuit,
  AlertTriangle,
  BarChart3
} from 'lucide-react';

import TruckManagement from './TruckManagement';
import StockManagement from './StockManagement';
import AiCostPrediction from './AiCostPrediction';
import BillingHub from './BillingHub';
import Settings from './Settings';
import OsirisChatDrawer from './OsirisChatDrawer';
import SearchBar from './SearchBar';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function DashboardOverview({ user, activeTab, setActiveTab, isChatOpen, setIsChatOpen }) {
  const [analyticsPeriod, setAnalyticsPeriod] = useState('monthly');
  const [analyticsData, setAnalyticsData] = useState({ total_revenue: 0, total_expense: 0, net_profit: 0, breakdown: [] });

  const [billingSummary, setBillingSummary] = useState({ total_receivable: 0, total_payable: 0, active_invoices: [], history_invoices: [] });
  const [isBillingModalOpen, setIsBillingModalOpen] = useState(false);
  const [billingModalTab, setBillingModalTab] = useState('receivable');

  const [isProfitLossModalOpen, setIsProfitLossModalOpen] = useState(false);

  const [trucksList, setTrucksList] = useState([]);
  const [stockSummary, setStockSummary] = useState([]);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: `Greetings ${user?.full_name || 'Admin'}! Main Osiris AI Assistant hoon. Aapke account ka live MySQL data synchronized hai.` }
  ]);
  const [inputMessage, setInputMessage] = useState('');

  useEffect(() => {
    fetchLiveData();
  }, [analyticsPeriod, activeTab, user]);

  const fetchLiveData = async () => {
    const userId = user?.id || 1;
    try {
      const analyticsRes = await fetch(`${API_URL}/api/analytics/overview?period=${analyticsPeriod}&user_id=${userId}`);
      const analyticsJson = await analyticsRes.json();
      if (analyticsRes.ok) setAnalyticsData(analyticsJson);

      const billingRes = await fetch(`${API_URL}/api/billing/summary?user_id=${userId}`);
      const billingJson = await billingRes.json();
      if (billingRes.ok) setBillingSummary(billingJson);

      const trucksRes = await fetch(`${API_URL}/api/trucks?user_id=${userId}`);
      const trucksJson = await trucksRes.json();
      if (trucksRes.ok) setTrucksList(trucksJson.trucks);

      const stockRes = await fetch(`${API_URL}/api/stocks/summary?user_id=${userId}`);
      const stockJson = await stockRes.json();
      if (stockRes.ok) setStockSummary(stockJson.summary);

    } catch (err) {
      console.error("Error fetching live database data:", err);
    }
  };

  const getInvoiceDateObj = (inv) => {
    try {
      const parsed = JSON.parse(inv.product_description);
      if (parsed.invoiceDate) return new Date(parsed.invoiceDate);
    } catch (e) { }
    if (inv.due_date) return new Date(inv.due_date);
    return new Date();
  };

  const filterInvoicesByPeriod = (invoices) => {
    const now = new Date();
    return invoices.filter(inv => {
      const d = getInvoiceDateObj(inv);
      if (isNaN(d.getTime())) return true;

      if (analyticsPeriod === 'daily') {
        return d.toDateString() === now.toDateString();
      } else if (analyticsPeriod === 'weekly') {
        const diffTime = Math.abs(now - d);
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        return diffDays <= 7;
      } else if (analyticsPeriod === 'monthly') {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      } else if (analyticsPeriod === 'yearly') {
        return d.getFullYear() === now.getFullYear();
      }
      return true;
    });
  };

  const allInvoices = [...(billingSummary.active_invoices || []), ...(billingSummary.history_invoices || [])];
  const filteredInvoices = filterInvoicesByPeriod(allInvoices);

  const calculateTotalProfitLoss = (invoicesList) => {
    let totalRev = 0;
    let totalExp = 0;
    const defaultName = (user?.company || user?.full_name || '').toLowerCase();
    const breakdownMap = {};

    invoicesList.forEach(inv => {
      try {
        const parsed = JSON.parse(inv.product_description);
        const senderName = (parsed.billFrom?.name || '').toLowerCase();
        const amt = Number(inv.amount || 0);
        const isReceivable = defaultName && senderName.includes(defaultName);

        if (isReceivable) {
          totalRev += amt;
        } else {
          totalExp += amt;
        }

        const d = getInvoiceDateObj(inv);
        let key = d.toISOString().substring(0, 10);
        if (analyticsPeriod === 'yearly') key = String(d.getFullYear());
        else if (analyticsPeriod === 'monthly') key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

        if (!breakdownMap[key]) {
          breakdownMap[key] = { label: key, revenue: 0, expense: 0 };
        }
        if (isReceivable) breakdownMap[key].revenue += amt;
        else breakdownMap[key].expense += amt;

      } catch (e) {
        totalRev += Number(inv.amount || 0);
      }
    });

    const breakdown = Object.values(breakdownMap);
    const netProfit = totalRev - totalExp;

    return { totalRev, totalExp, netProfit, breakdown };
  };

  const plData = calculateTotalProfitLoss(filteredInvoices);

  const calculatePendingReceivablePayable = () => {
    let receivable = 0;
    let payable = 0;
    const defaultName = (user?.company || user?.full_name || '').toLowerCase();

    (billingSummary.active_invoices || []).forEach(inv => {
      try {
        const parsed = JSON.parse(inv.product_description);
        const senderName = (parsed.billFrom?.name || '').toLowerCase();
        const amt = Number(inv.amount || 0);

        if (defaultName && senderName.includes(defaultName)) {
          receivable += amt;
        } else {
          payable += amt;
        }
      } catch (e) {
        receivable += Number(inv.amount || 0);
      }
    });

    return { receivable, payable };
  };

  const { receivable: dynamicReceivable, payable: dynamicPayable } = calculatePendingReceivablePayable();

  const activeTrucksOnly = trucksList.filter(t => t.status !== 'Completed');

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMessages = [...chatMessages, { sender: 'user', text: inputMessage }];
    setChatMessages(newMessages);
    setInputMessage('');

    setTimeout(() => {
      setChatMessages([...newMessages, { sender: 'bot', text: "Osiris AI: Query executed securely against your RouteHub account." }]);
    }, 450);
  };

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.toISOString().substring(0, 10);
      }
      return dateStr.substring(0, 10);
    } catch (e) {
      return dateStr;
    }
  };

  // Search Bar Result Click Handler for Tab Redirection
  const [targetInvoiceId, setTargetInvoiceId] = useState(null);

  useEffect(() => {
    if (activeTab !== 'billing_hub') {
      setTargetInvoiceId(null);
    }
  }, [activeTab]);

  // Search Bar Result Click Handler for Sidebar Tab Redirection
  const handleSelectResult = (type, data) => {
    if (type === 'truck') {
      setTargetInvoiceId(null);
      if (typeof setActiveTab === 'function') {
        setActiveTab('truck_management');
      }
    } else if (type === 'stock') {
      setTargetInvoiceId(null);
      if (typeof setActiveTab === 'function') {
        setActiveTab('stock_management');
      }
    } else if (type === 'invoice') {
      setTargetInvoiceId(data?.id ?? null); // Save specific bill ID
      if (typeof setActiveTab === 'function') {
        setActiveTab('billing_hub'); // Redirect to BillingHub tab
      }
    }
  };

  return (
    <div className="flex-1 min-w-0 pr-3 py-2 space-y-4 overflow-y-auto min-h-screen">

      {/* 1. Top Search Bar & Notifications */}
      <div className="flex items-center justify-between gap-4">
        <SearchBar
          trucksList={trucksList}
          stockSummary={stockSummary}
          billingSummary={billingSummary}
          onSelectResult={handleSelectResult}
        />
      </div>

      {/* 2. Dynamic Title */}
      <div className="pt-1">
        <h1 className="text-3xl font-black text-slate-200 tracking-tight drop-shadow-sm">
          {activeTab === 'overview' ? 'Overview Dashboard' : activeTab.replace(/_/g, ' ').toUpperCase()}
        </h1>
      </div>

      {/* 3. MAIN OVERVIEW TAB MODULES (3 Columns) */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* Card 1: Profit & Loss Analysis */}
          <div
            onClick={() => setIsProfitLossModalOpen(true)}
            className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between cursor-pointer hover:border-blue-500 transition"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-emerald-600" />
                  Profit & Loss Analysis
                </h3>

                <div className="bg-slate-100 p-1 rounded-xl flex gap-0.5 text-[10px] font-bold" onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setAnalyticsPeriod('daily')} className={`px-2 py-1 rounded-lg transition ${analyticsPeriod === 'daily' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>Daily</button>
                  <button onClick={() => setAnalyticsPeriod('weekly')} className={`px-2 py-1 rounded-lg transition ${analyticsPeriod === 'weekly' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>Weekly</button>
                  <button onClick={() => setAnalyticsPeriod('monthly')} className={`px-2 py-1 rounded-lg transition ${analyticsPeriod === 'monthly' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>Monthly</button>
                  <button onClick={() => setAnalyticsPeriod('yearly')} className={`px-2 py-1 rounded-lg transition ${analyticsPeriod === 'yearly' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>Yearly</button>
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-2xl border border-slate-100 mb-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Net Balance</span>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${plData.netProfit >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  ₹{plData.netProfit.toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-3 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400">Total Revenue</p>
                  <p className="text-sm font-black text-emerald-600">+₹{plData.totalRev.toLocaleString()}</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400">Total Expense</p>
                  <p className="text-sm font-black text-rose-600">-₹{plData.totalExp.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Visual Graph / Breakdown Bars based on real billing data */}
            <div className="h-36 overflow-y-auto space-y-2 pr-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Visual Breakdown Graph </p>
              {plData.breakdown && plData.breakdown.length > 0 ? (
                plData.breakdown.map((item, idx) => {
                  const rev = Number(item.revenue || 0);
                  const exp = Number(item.expense || 0);
                  const maxVal = Math.max(rev, exp, 1);
                  const revPercent = Math.min(Math.round((rev / maxVal) * 100), 100);
                  const expPercent = Math.min(Math.round((exp / maxVal) * 100), 100);

                  return (
                    <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between font-bold text-slate-700">
                        <span>{item.label}</span>
                        <div className="flex gap-2 text-[10px]">
                          <span className="text-emerald-600">+₹{rev}</span>
                          <span className="text-rose-600">-₹{exp}</span>
                        </div>
                      </div>
                      {/* Graph Progress Bars */}
                      <div className="space-y-1">
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden flex">
                          <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${revPercent}%` }} />
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden flex">
                          <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${expPercent}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-[11px] text-slate-400 text-center py-4">No billing records found for this period.</p>
              )}
            </div>
          </div>

          {/* Card 2: Billing Summary Integrated with Live Dynamic Receivable & Payable */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                <DollarSign size={14} className="text-blue-600" />
                Billing Due & Pending
              </h3>
              <button onClick={() => { setBillingModalTab('receivable'); setIsBillingModalOpen(true); }} className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg hover:bg-blue-100 transition cursor-pointer">
                View Details ↗
              </button>
            </div>

            <div className="space-y-3 my-2">
              <div
                onClick={() => { setBillingModalTab('receivable'); setIsBillingModalOpen(true); }}
                className="bg-emerald-50 p-3 rounded-2xl border border-emerald-100 flex items-center justify-between cursor-pointer hover:bg-emerald-100/60 transition"
              >
                <div>
                  <p className="text-[10px] font-bold text-emerald-800 uppercase">Pending Receivable</p>
                  <p className="text-base font-black text-emerald-700">₹{dynamicReceivable.toLocaleString()}</p>
                </div>
                <TrendingUp size={20} className="text-emerald-600" />
              </div>

              <div
                onClick={() => { setBillingModalTab('payable'); setIsBillingModalOpen(true); }}
                className="bg-rose-50 p-3 rounded-2xl border border-rose-100 flex items-center justify-between cursor-pointer hover:bg-rose-100/60 transition"
              >
                <div>
                  <p className="text-[10px] font-bold text-rose-800 uppercase">Pending Payable</p>
                  <p className="text-base font-black text-rose-700">₹{dynamicPayable.toLocaleString()}</p>
                </div>
                <TrendingDown size={20} className="text-rose-600" />
              </div>
            </div>

            <p className="text-[10px] font-bold text-slate-400 text-center">Click 'View Details' for exact due dates & breakdown.</p>
          </div>

          {/* Card 3: Real-Time Fleet & Truck Status (Uniform height matching P&L and Billing cards) */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <Truck size={14} className="text-amber-500" />
                  Real-Time Fleet & Truck Status
                </h3>
                <span className="text-[10px] font-bold text-slate-400">{activeTrucksOnly.length} Units Active</span>
              </div>
            </div>

            <div className="max-h-44 overflow-y-auto space-y-2 pr-1 my-2">
              {activeTrucksOnly && activeTrucksOnly.length > 0 ? (
                activeTrucksOnly.map((truck) => (
                  <div key={truck.id} className="bg-slate-50 p-2.5 rounded-2xl flex items-center justify-between border border-slate-100">
                    <div>
                      <p className="text-xs font-bold text-slate-800">{truck.truck_number}</p>
                      <p className="text-[10px] text-slate-400">{truck.driver_name} {truck.material_description ? `• ${truck.material_description}` : ''}</p>
                    </div>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${truck.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                        truck.status === 'Maintenance' ? 'bg-rose-100 text-rose-700' :
                          'bg-amber-100 text-amber-700'
                      }`}>
                      {truck.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-xs font-bold text-slate-600">No active trucks found.</p>
                </div>
              )}
            </div>

            <p className="text-[10px] font-bold text-slate-400 text-center">Real-time telemetry synced with active fleet logs.</p>
          </div>

        </div>
      )}

      {/* 4th Card: Warehouse Stock Summary with Low Stock Indicators */}
      {activeTab === 'overview' && (
        <div
          onClick={() => setIsStockModalOpen(true)}
          className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between cursor-pointer hover:border-emerald-500 transition max-w-md"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
              <Package size={14} className="text-emerald-600" />
              Warehouse Stock Summary
            </h3>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">Details ↗</span>
          </div>

          <div className="h-28 overflow-y-auto space-y-1.5 pr-1">
            {stockSummary && stockSummary.length > 0 ? (
              stockSummary.map((s, idx) => {
                const isLow = (s.total_quantity || 0) <= (s.alert_threshold ?? 50);
                return (
                  <div key={idx} className="bg-slate-50 p-2 rounded-xl flex items-center justify-between border border-slate-100 text-[11px]">
                    <span className="font-bold text-slate-800">{s.item_name}</span>
                    <div className="flex items-center gap-2">
                      {isLow && <span className="text-[9px] font-black bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded">Low</span>}
                      <span className={`font-black ${isLow ? 'text-rose-600' : 'text-emerald-600'}`}>{s.total_quantity} Qty</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-[10px] text-slate-400 text-center py-4">No stock inventory found.</p>
            )}
          </div>
          <p className="text-[9px] text-slate-400 text-center mt-2">Click card for supplier breakdown & alerts.</p>
        </div>
      )}

      {/* TABS ROUTING */}
      {activeTab === 'truck_management' && <TruckManagement user={user} />}
      {activeTab === 'stock_management' && <StockManagement user={user} />}
      {activeTab === 'ai_cost_prediction' && <AiCostPrediction user={user} />}
      {activeTab === 'settings' && <Settings user={user} />}
      {activeTab === 'billing_hub' && (
        <BillingHub
          user={user}
          targetInvoiceId={targetInvoiceId}
          onClearTargetInvoice={() => setTargetInvoiceId(null)}
        />
      )}

      {/* PROFIT & LOSS IN-DETAIL MODAL */}
      {isProfitLossModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl p-8 space-y-6 text-slate-800 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between border-b pb-4 items-center">
              <div>
                <h3 className="font-black text-xl text-slate-900">Profit & Loss Detailed Analysis</h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Comprehensive breakdown based on all bills and filter: {analyticsPeriod.toUpperCase()}.</p>
              </div>
              <button
                onClick={() => setIsProfitLossModalOpen(false)}
                className="text-slate-500 hover:text-slate-900 font-bold bg-slate-100 px-3 py-1.5 rounded-xl text-xs cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Total Revenue</p>
                <p className="text-lg font-black text-emerald-600 mt-1">+₹{plData.totalRev.toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Total Expense</p>
                <p className="text-lg font-black text-rose-600 mt-1">-₹{plData.totalExp.toLocaleString()}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="text-[10px] font-bold text-slate-400 uppercase">Net Balance</p>
                <p className={`text-lg font-black mt-1 ${plData.netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>₹{plData.netProfit.toLocaleString()}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">Detailed Graph Breakdown Logs</h4>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden p-4 space-y-3">
                {plData.breakdown && plData.breakdown.length > 0 ? (
                  plData.breakdown.map((item, idx) => {
                    const rev = Number(item.revenue || 0);
                    const exp = Number(item.expense || 0);
                    const maxVal = Math.max(rev, exp, 1);
                    const revPercent = Math.min(Math.round((rev / maxVal) * 100), 100);
                    const expPercent = Math.min(Math.round((exp / maxVal) * 100), 100);

                    return (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 space-y-2 text-xs shadow-sm">
                        <div className="flex items-center justify-between font-bold text-slate-800">
                          <span>Timeframe: {item.label}</span>
                          <div className="flex gap-4">
                            <span className="text-emerald-600">Revenue: +₹{rev.toLocaleString()}</span>
                            <span className="text-rose-600">Expense: -₹{exp.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                            <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${revPercent}%` }} />
                          </div>
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                            <div className="bg-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${expPercent}%` }} />
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-slate-400 text-center py-6">No billing transactions recorded for this period filter.</p>
                )}
              </div>
            </div>

            <button
              onClick={() => setIsProfitLossModalOpen(false)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-2xl text-xs font-bold transition cursor-pointer"
            >
              Close Analysis
            </button>
          </div>
        </div>
      )}

      {/* STOCK DETAIL MODAL */}
      {isStockModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[85vh]">
            <div className="bg-emerald-600 px-6 py-4 flex items-center justify-between text-white">
              <h3 className="font-black text-sm flex items-center gap-2">
                <Package size={18} /> Detailed Warehouse Stock & Supplier Summary
              </h3>
              <button onClick={() => setIsStockModalOpen(false)} className="hover:bg-white/20 p-1 rounded-lg cursor-pointer"><X size={18} /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-3 flex-1">
              {stockSummary.map((item, idx) => {
                const isLow = (item.total_quantity || 0) <= (item.alert_threshold ?? 50);
                return (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-sm text-slate-900">{item.item_name}</p>
                      <p className="text-xs text-slate-500">Batches from {item.total_batches} Suppliers | Depot: {item.warehouse_location || 'Main'}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-black text-base ${isLow ? 'text-rose-600' : 'text-emerald-600'}`}>{item.total_quantity} Units</p>
                      {isLow && <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">Low Stock Alert (Limit: {item.alert_threshold})</span>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 text-right">
              <button onClick={() => setIsStockModalOpen(false)} className="bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILED BILLING & DUE ALERTS MODAL WITH TOGGLE SWITCH */}
      {isBillingModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl p-8 space-y-6 text-slate-800 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between border-b pb-4 items-center">
              <div>
                <h3 className="font-black text-xl text-slate-900">Billing & Due Breakdown</h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Detailed view of active receivables and payables with due alerts.</p>
              </div>
              <button
                onClick={() => setIsBillingModalOpen(false)}
                className="text-slate-500 hover:text-slate-900 font-bold bg-slate-100 px-3 py-1.5 rounded-xl text-xs cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            {/* TOGGLE SWITCH TABS */}
            <div className="flex gap-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
              <button
                onClick={() => setBillingModalTab('receivable')}
                className={`px-6 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${billingModalTab === 'receivable' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Receivable Bills ({(() => {
                  const defaultName = (user?.company || user?.full_name || '').toLowerCase();
                  return (billingSummary.active_invoices || []).filter(inv => {
                    try {
                      const parsed = JSON.parse(inv.product_description);
                      const senderName = (parsed.billFrom?.name || '').toLowerCase();
                      return defaultName && senderName.includes(defaultName);
                    } catch (e) { return true; }
                  }).length;
                })()})
              </button>
              <button
                onClick={() => setBillingModalTab('payable')}
                className={`px-6 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${billingModalTab === 'payable' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Payable Bills ({(() => {
                  const defaultName = (user?.company || user?.full_name || '').toLowerCase();
                  return (billingSummary.active_invoices || []).filter(inv => {
                    try {
                      const parsed = JSON.parse(inv.product_description);
                      const senderName = (parsed.billFrom?.name || '').toLowerCase();
                      return !defaultName || !senderName.includes(defaultName);
                    } catch (e) { return false; }
                  }).length;
                })()})
              </button>
            </div>

            {/* CONDITIONAL CONTENT BASED ON TOGGLE */}
            <div className="space-y-4">
              {billingModalTab === 'receivable' ? (
                <div className="space-y-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="p-3">Invoice #</th>
                          <th className="p-3">Client</th>
                          <th className="p-3">Due Date / Alert</th>
                          <th className="p-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {(() => {
                          const defaultName = (user?.company || user?.full_name || '').toLowerCase();
                          const recList = (billingSummary.active_invoices || []).filter(inv => {
                            try {
                              const parsed = JSON.parse(inv.product_description);
                              const senderName = (parsed.billFrom?.name || '').toLowerCase();
                              return defaultName && senderName.includes(defaultName);
                            } catch (e) { return true; }
                          });

                          if (recList.length === 0) {
                            return <tr><td colSpan="4" className="p-6 text-center text-slate-400 font-semibold">No receivable bills found.</td></tr>;
                          }

                          return recList.map(inv => {
                            const cleanDueDate = formatDisplayDate(inv.due_date);
                            const isOverdue = inv.due_date && new Date(inv.due_date) < new Date();
                            return (
                              <tr key={inv.id} className="hover:bg-slate-100/50">
                                <td className="p-3 font-bold text-slate-900">{inv.invoice_number}</td>
                                <td className="p-3 font-medium">{inv.client_name}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-slate-700">{cleanDueDate}</span>
                                    {isOverdue && (
                                      <span className="flex items-center gap-1 bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full text-[9px] font-black animate-pulse">
                                        <AlertTriangle size={10} /> Overdue
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-3 text-right font-black text-emerald-600">₹{Number(inv.amount).toLocaleString()}</td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider">
                        <tr>
                          <th className="p-3">Invoice #</th>
                          <th className="p-3">Vendor / Sender</th>
                          <th className="p-3">Due Date / Alert</th>
                          <th className="p-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {(() => {
                          const defaultName = (user?.company || user?.full_name || '').toLowerCase();
                          const payList = (billingSummary.active_invoices || []).filter(inv => {
                            try {
                              const parsed = JSON.parse(inv.product_description);
                              const senderName = (parsed.billFrom?.name || '').toLowerCase();
                              return !defaultName || !senderName.includes(defaultName);
                            } catch (e) { return false; }
                          });

                          if (payList.length === 0) {
                            return <tr><td colSpan="4" className="p-6 text-center text-slate-400 font-semibold">No payable bills found.</td></tr>;
                          }

                          return payList.map(inv => {
                            const cleanDueDate = formatDisplayDate(inv.due_date);
                            const isOverdue = inv.due_date && new Date(inv.due_date) < new Date();
                            return (
                              <tr key={inv.id} className="hover:bg-slate-100/50">
                                <td className="p-3 font-bold text-slate-900">{inv.invoice_number}</td>
                                <td className="p-3 font-medium">{inv.client_name}</td>
                                <td className="p-3">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-slate-700">{cleanDueDate}</span>
                                    {isOverdue && (
                                      <span className="flex items-center gap-1 bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full text-[9px] font-black animate-pulse">
                                        <AlertTriangle size={10} /> Overdue
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-3 text-right font-black text-rose-600">₹{Number(inv.amount).toLocaleString()}</td>
                              </tr>
                            );
                          });
                        })()}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsBillingModalOpen(false)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-2xl text-xs font-bold transition cursor-pointer"
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* AI Drawer */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        <button onClick={() => setIsChatOpen(!isChatOpen)} className="bg-slate-900 text-white shadow-xl px-4 py-2 rounded-full flex items-center gap-2 text-xs font-black hover:bg-slate-800 transition">
          <Sparkles size={15} className="text-cyan-400 animate-pulse" />
          <span>Osiris AI</span>
        </button>
        <button onClick={() => setIsChatOpen(!isChatOpen)} className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition">
          <BrainCircuit size={20} />
        </button>
      </div>

      {isChatOpen && (
        <div className="fixed bottom-20 right-6 w-80 bg-white rounded-3xl shadow-2xl z-50 overflow-hidden border border-slate-200 flex flex-col h-96 text-slate-800">
          <OsirisChatDrawer user={user} isChatOpen={isChatOpen} setIsChatOpen={setIsChatOpen} />
        </div>
      )}
    </div>
  );
}