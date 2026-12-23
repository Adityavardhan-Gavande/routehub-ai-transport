import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Truck, Package, FileText, Command, Sparkles } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function SearchBar({ trucksList, stockSummary, billingSummary, onSelectResult, onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef(null);

  // Keyboard shortcut Ctrl+K or Cmd+K to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const query = searchQuery.trim().toLowerCase();

  const allInvoices = [
    ...(billingSummary?.active_invoices || []), 
    ...(billingSummary?.history_invoices || [])
  ];

  // Filtering logic
  const isTruckKeyword = query.includes('truck') || query.includes('vehicle') || query.includes('fleet');
  const filteredTrucks = (trucksList || []).filter(t => {
    if (isTruckKeyword) return true;
    return (
      t.truck_number?.toLowerCase().includes(query) ||
      t.driver_name?.toLowerCase().includes(query) ||
      t.route?.toLowerCase().includes(query)
    );
  });

  const isStockKeyword = query === 'stock' || query === 'stocks' || query === 'inventory';
  const filteredStocks = (stockSummary || []).filter(s => {
    if (isStockKeyword) return true;
    return (
      s.item_name?.toLowerCase().includes(query) ||
      s.warehouse_location?.toLowerCase().includes(query)
    );
  });

  const isBillKeyword = query === 'bill' || query === 'bills' || query === 'invoice' || query === 'invoices';
  const filteredInvoicesList = allInvoices.filter(inv => {
    if (isBillKeyword) return true;
    return (
      inv.invoice_number?.toLowerCase().includes(query) ||
      inv.client_name?.toLowerCase().includes(query) ||
      inv.product_description?.toLowerCase().includes(query)
    );
  });

  const totalResultsCount = filteredTrucks.length + filteredStocks.length + filteredInvoicesList.length;
  const hasSearchResults = query !== '' && totalResultsCount > 0;

  const handleResultNavigate = (category, item) => {
    setIsSearchFocused(false);
    setSearchQuery('');

    const tabMap = {
      truck: 'trucks',
      stock: 'stocks',
      invoice: 'billing'
    };

    try {
      if (typeof onSelectResult === 'function') {
        onSelectResult(category, item);
      }
      if (typeof onNavigate === 'function') {
        onNavigate(tabMap[category] || category, item);
      }
      window.dispatchEvent(
        new CustomEvent('routehub:navigate', {
          detail: { category, tab: tabMap[category] || category, item }
        })
      );
    } catch (err) {
      console.error('Search navigation error:', err);
    }
  };

  return (
    <div className="relative max-w-xl flex-1">
      <div className="relative flex items-center">
        <Search size={18} className="absolute left-4 text-slate-400 pointer-events-none" />
        <input 
          ref={searchRef}
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setTimeout(() => setIsSearchFocused(false), 250)}
          placeholder="Quick search trucks, stock items, invoices, clients..." 
          className="w-full bg-white/90 backdrop-blur-md pl-12 pr-16 py-3 rounded-full text-xs font-bold text-slate-800 border border-slate-200/80 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
        />
        
        <div className="absolute right-3 flex items-center gap-1.5">
          {searchQuery ? (
            <button 
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:text-slate-700 cursor-pointer p-1.5 rounded-full hover:bg-slate-100 transition"
            >
              <X size={14} />
            </button>
          ) : (
            <span className="hidden sm:flex items-center gap-1 text-[10px] font-black text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
              <Command size={10} /> K
            </span>
          )}
        </div>
      </div>

      {/* Interactive Live Results Dropdown */}
      {isSearchFocused && query !== '' && (
        <div className="absolute left-0 right-0 top-14 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-200 z-50 overflow-hidden p-4 space-y-4 text-xs animate-in fade-in zoom-in-95 duration-150">
          
          <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100 text-[11px] font-extrabold text-slate-400">
            <span className="flex items-center gap-1.5 text-slate-600">
              <Sparkles size={13} className="text-blue-500 animate-pulse" /> Live Database Results
            </span>
            <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-black">{totalResultsCount} found</span>
          </div>

          <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
            
            {/* Trucks Section */}
            {filteredTrucks.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-blue-600 px-1 flex items-center gap-1">
                  <Truck size={12} /> Trucks & Vehicles ({filteredTrucks.length})
                </p>
                {filteredTrucks.map((t) => (
                  <div 
                    key={t.id}
                    onMouseDown={() => handleResultNavigate('truck', t)}
                    className="bg-slate-50 hover:bg-blue-50/60 p-3 rounded-2xl flex items-center justify-between transition border border-slate-100 shadow-2xs cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center font-black">🚛</div>
                      <div>
                        <p className="font-extrabold text-slate-800">#{t.truck_number} — {t.driver_name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Route: {t.route || 'General'}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">{t.status}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Stocks Section */}
            {filteredStocks.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 px-1 flex items-center gap-1">
                  <Package size={12} /> Warehouse Stock ({filteredStocks.length})
                </p>
                {filteredStocks.map((s, idx) => {
                  const isLow = (s.total_quantity || 0) <= (s.alert_threshold ?? 50);
                  return (
                    <div 
                      key={idx}
                      onMouseDown={() => handleResultNavigate('stock', s)}
                      className="bg-slate-50 hover:bg-emerald-50/60 p-3 rounded-2xl flex items-center justify-between transition border border-slate-100 shadow-2xs cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-black">📦</div>
                        <div>
                          <p className="font-extrabold text-slate-800">{s.item_name}</p>
                          <p className="text-[10px] text-slate-400 font-medium">Depot: {s.warehouse_location || 'Main'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-black ${isLow ? 'text-rose-600' : 'text-emerald-600'}`}>{s.total_quantity} Qty</p>
                        {isLow && <span className="text-[9px] font-black text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">Low Stock</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Invoices Section */}
            {filteredInvoicesList.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-black uppercase tracking-wider text-indigo-600 px-1 flex items-center gap-1">
                  <FileText size={12} /> Billing Invoices ({filteredInvoicesList.length})
                </p>
                {filteredInvoicesList.map((inv) => (
                  <div 
                    key={inv.id}
                    onMouseDown={() => handleResultNavigate('invoice', inv)}
                    className="bg-slate-50 hover:bg-indigo-50/60 p-3 rounded-2xl flex items-center justify-between transition border border-slate-100 shadow-2xs cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-black">📄</div>
                      <div>
                        <p className="font-extrabold text-slate-800">{inv.invoice_number} — {inv.client_name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Status: <span className="uppercase font-bold text-slate-600">{inv.status}</span></p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-indigo-600 text-xs">₹{Number(inv.amount).toLocaleString()}</p>
                      <p className="text-[9px] text-slate-400">{inv.due_date ? inv.due_date.substring(0, 10) : ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!hasSearchResults && (
              <div className="text-center py-10 space-y-1">
                <p className="font-extrabold text-slate-600">No matching records found for "{searchQuery}"</p>
                <p className="text-[10px] text-slate-400">Try searching for truck numbers, stock names, or client bills.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
