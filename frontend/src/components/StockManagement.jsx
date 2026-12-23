import React, { useState, useEffect } from 'react';
import { Package, Plus, AlertCircle, Trash2, Send, Edit3, Check, Lock, X } from 'lucide-react';
import { PackagePlus } from 'lucide-react';

export default function StockManagement({ user }) {
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const [stocks, setStocks] = useState([]);
  const [stockSummary, setStockSummary] = useState([]);
  
  const [actionType, setActionType] = useState('In Stock'); 
  const [companyName, setCompanyName] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [warehouseLocation, setWarehouseLocation] = useState('');
  const [supplierPhone, setSupplierPhone] = useState('');
  const [stockDate, setStockDate] = useState(''); // <--- Stock date ko blank kar diya gaya hai

  const [editingItem, setEditingItem] = useState(null);
  const [tempThreshold, setTempThreshold] = useState('');

  // Security password verification states (Exact match with Billing Hub)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  useEffect(() => {
    fetchStockData();
  }, [user]);

  const fetchStockData = async () => {
    const userId = user?.id || 1;
    try {
      const res = await fetch(`${API_URL}/api/stocks?user_id=${userId}`);
      const data = await res.json();
      if (res.ok) setStocks(data.stocks);

      const summaryRes = await fetch(`${API_URL}/api/stocks/summary?user_id=${userId}`);
      const summaryData = await summaryRes.json();
      if (summaryRes.ok) setStockSummary(summaryData.summary);
    } catch (err) {
      console.error("Error fetching stock data:", err);
    }
  };

  const handleQuantityChange = (e) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) setQuantity(val);
  };

  const handlePriceChange = (e) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) setUnitPrice(val);
  };

  const handleStockSubmit = (e) => {
    e.preventDefault();
    if (!itemName || !quantity) return;

    setPendingAction({ type: 'save' });
    setAdminPassword('');
    setPasswordError('');
    setIsPasswordModalOpen(true);
  };

  const executeSaveStockBatch = async () => {
    const userId = user?.id || 1;
    try {
      const res = await fetch(`${API_URL}/api/stocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          company_name: companyName || (actionType === 'Dispatched' ? 'Customer Dispatch' : 'Supplier'),
          item_name: itemName,
          quantity: parseFloat(quantity),
          unit_price: unitPrice ? parseFloat(unitPrice) : 0.0,
          warehouse_location: warehouseLocation,
          supplier_phone: supplierPhone,
          status: actionType,
          stock_date: stockDate 
        })
      });

      if (res.ok) {
        setCompanyName('');
        setItemName('');
        setQuantity('');
        setUnitPrice('');
        setWarehouseLocation('');
        setSupplierPhone('');
        setStockDate(''); // <--- Submit hone ke baad reset karke blank kar diya
        fetchStockData();
      }
    } catch (err) {
      console.error("Error submitting stock entry:", err);
    }
  };

  const handleUpdateThreshold = async (itemName) => {
    const userId = user?.id || 1;
    try {
      const res = await fetch(`${API_URL}/api/stocks/threshold`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          item_name: itemName,
          alert_threshold: parseFloat(tempThreshold || 50)
        })
      });
      if (res.ok) {
        setEditingItem(null);
        setTempThreshold('');
        fetchStockData();
      }
    } catch (err) {
      console.error("Error updating threshold:", err);
    }
  };

  const handleDeleteStockTrigger = (id) => {
    setPendingAction({ type: 'delete', id });
    setAdminPassword('');
    setPasswordError('');
    setIsPasswordModalOpen(true);
  };

  const executeDeleteStock = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/stocks/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchStockData();
    } catch (err) {
      console.error("Error deleting stock:", err);
    }
  };

  const handleVerifyPassword = async () => {
    if (!adminPassword) {
      setPasswordError('Please enter account password.');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/verify-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user?.id || 1, password: adminPassword })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsPasswordModalOpen(false);
        setPasswordError('');
        if (pendingAction?.type === 'save') {
          executeSaveStockBatch();
        } else if (pendingAction?.type === 'delete') {
          executeDeleteStock(pendingAction.id);
        }
      } else {
        setPasswordError(data.error || 'Galat password! Dobara koshish karein.');
      }
    } catch (err) {
      setPasswordError('Verification failed. Server error.');
    }
  };

  return (
    <div className="space-y-6">

      {/* Creative UI Header Banner with Glowing Inventory Icon */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-950 p-8 rounded-3xl border border-blue-500/30 shadow-2xl text-white relative overflow-hidden flex items-center justify-between mb-6">
        <div className="space-y-2 z-10">
          <span className="px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
            Warehouse & Inventory
          </span>
          <h2 className="text-2xl font-black tracking-tight">Stock Control & Management</h2>
          <p className="text-slate-300 text-xs font-medium max-w-xl">Real-time inventory tracking, batch monitoring, and automated low-stock alerts.</p>
        </div>
        <div className="hidden md:flex p-5 bg-blue-600/10 border border-blue-500/30 rounded-3xl text-blue-400 items-center justify-center shadow-inner relative">
          <div className="absolute inset-0 bg-blue-500/30 rounded-3xl blur-md animate-pulse"></div>
          <PackagePlus size={28} className="relative z-10 text-cyan-400 animate-pulse" />
        </div>
      </div>
      
      {/* OVERALL CONSOLIDATED STOCK SUMMARY */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
          <Package className="text-emerald-600" size={20} />
          Overall Consolidated Stock & Custom Stock Alerts
        </h3>
        
        {stockSummary && stockSummary.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stockSummary.map((item, idx) => {
              const currentQty = item.total_quantity || 0;
              const threshold = item.alert_threshold ?? 50;
              const isLow = currentQty <= threshold;

              return (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md uppercase">
                        {item.warehouse_location || 'Main Depot'}
                      </span>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                        {item.total_batches} Batches
                      </span>
                    </div>
                    <h4 className="font-black text-base text-slate-900 mt-1">{item.item_name}</h4>
                    <p className={`text-xl font-black mt-1 ${isLow ? 'text-rose-600' : 'text-emerald-600'}`}>
                      Total Stock: {currentQty} Units
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      {isLow ? (
                        <span className="font-black bg-rose-100 text-rose-700 px-2 py-1 rounded-lg text-[10px] flex items-center gap-1">
                          <AlertCircle size={12} /> Low Stock (Limit: {threshold})
                        </span>
                      ) : (
                        <span className="font-bold text-slate-500 text-[10px]">
                          Stock Safe (Limit: {threshold})
                        </span>
                      )}
                    </div>

                    {editingItem === item.item_name ? (
                      <div className="flex items-center gap-1">
                        <input 
                          type="number" 
                          value={tempThreshold}
                          onChange={(e) => setTempThreshold(e.target.value)}
                          placeholder={threshold}
                          className="w-16 bg-white border border-slate-300 px-2 py-1 rounded-lg text-xs font-black text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                        />
                        <button onClick={() => handleUpdateThreshold(item.item_name)} className="bg-emerald-600 text-white p-1.5 rounded-lg shadow-sm hover:bg-emerald-700">
                          <Check size={14} />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => { setEditingItem(item.item_name); setTempThreshold(threshold); }} 
                        className="text-blue-600 font-bold hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <Edit3 size={12} /> Set Alert
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">No consolidated stock available.</p>
        )}
      </div>

      {/* STOCK SUBMIT & DISPATCH FORM */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <Plus className="text-blue-600" size={20} />
            {actionType === 'In Stock' ? 'Add Stock Entry (Supplier Wise)' : 'Dispatch Stock to Customer'}
          </h3>

          <div className="bg-slate-100 p-1 rounded-xl flex gap-1 text-xs font-bold">
            <button 
              type="button"
              onClick={() => setActionType('In Stock')}
              className={`px-3 py-1.5 rounded-lg transition ${actionType === 'In Stock' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'}`}
            >
              + In Stock (Supplier)
            </button>
            <button 
              type="button"
              onClick={() => setActionType('Dispatched')}
              className={`px-3 py-1.5 rounded-lg transition ${actionType === 'Dispatched' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600'}`}
            >
              - Dispatch to Customer
            </button>
          </div>
        </div>

        <form onSubmit={handleStockSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input 
            type="text" 
            placeholder={actionType === 'In Stock' ? "Supplier / Company Name" : "Customer Name"} 
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
          />
          <input 
            type="text" 
            placeholder="Item Name (e.g. Bricks)" 
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
            required
          />
          <input 
            type="text" 
            placeholder="Quantity (e.g. 100)" 
            value={quantity}
            onChange={handleQuantityChange}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
            required
          />
          <input 
            type="text" 
            placeholder="Unit Price / Value (₹)" 
            value={unitPrice}
            onChange={handlePriceChange}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
          />
          <input 
            type="text" 
            placeholder="Warehouse Location" 
            value={warehouseLocation}
            onChange={(e) => setWarehouseLocation(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
          />
          <input 
            type="text" 
            placeholder={actionType === 'In Stock' ? "Supplier Phone No" : "Customer Phone No"} 
            value={supplierPhone}
            onChange={(e) => setSupplierPhone(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
          />
          {/* Blank Stock Date Input Field */}
          <input 
            type="date" 
            value={stockDate}
            onChange={(e) => setStockDate(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
            required
          />

          <button 
            type="submit"
            className={`md:col-span-4 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md flex items-center justify-center gap-2 transition mt-2 cursor-pointer ${
              actionType === 'In Stock' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {actionType === 'In Stock' ? <Plus size={16} /> : <Send size={16} />}
            <span>{actionType === 'In Stock' ? 'Save Stock Batch (Add to Overall)' : 'Confirm Dispatch (Minus from Overall)'}</span>
          </button>
        </form>
      </div>

      {/* TRANSACTION LOGS */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-black text-slate-900 mb-4">Stock Transaction Logs & History</h3>
        {stocks && stocks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stocks.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase">
                      {item.company_name || 'Warehouse'}
                    </span>
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                      item.status === 'Dispatched' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <h4 className="font-black text-sm text-slate-900">{item.item_name}</h4>
                  <p className="text-xs text-slate-600 font-bold mt-1">Qty: {item.quantity} Units</p>
                  <p className="text-[11px] text-emerald-600 font-black mt-0.5">Price: ₹{item.unit_price} | Total: ₹{(item.quantity * item.unit_price).toLocaleString()}</p>
                  <p className="text-[11px] text-slate-500 mt-1">Location: {item.warehouse_location || 'Main Depot'}</p>
                  {item.supplier_phone && <p className="text-[11px] text-slate-500">Phone: {item.supplier_phone}</p>}
                  
                  {/* Stable Database Date Display */}
                  <p className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg w-fit mt-2">
                    📅 Date: {item.stock_date ? String(item.stock_date).substring(0, 10) : 'N/A'}
                  </p>
                </div>

                <div className="flex items-center justify-end pt-2 border-t border-slate-200">
                  <button
                    onClick={() => handleDeleteStockTrigger(item.id)}
                    className="text-xs font-bold text-rose-600 hover:text-rose-700 p-2 bg-rose-50 rounded-xl border border-rose-100 transition cursor-pointer"
                    title="Delete Log"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertCircle size={32} className="mx-auto text-slate-300 mb-2" />
            <p className="text-xs font-bold text-slate-600">No stock logs found.</p>
          </div>
        )}
      </div>

      {/* EXACT BILLING HUB STYLE PASSWORD VERIFICATION MODAL */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-5 text-slate-800 animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-slate-100 rounded-xl text-slate-700">
                  <Lock size={16} />
                </div>
                <h3 className="font-bold text-sm text-slate-900">Password Verification Required</h3>
              </div>
              <button 
                onClick={() => setIsPasswordModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 bg-slate-100 p-1.5 rounded-xl cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-3 pt-1">
              <input 
                type="password" 
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleVerifyPassword();
                  }
                }}
                placeholder="Enter account password"
                className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              {passwordError && <p className="text-[10px] font-bold text-rose-600 px-1">{passwordError}</p>}
            </div>

            <button 
              type="button"
              onClick={handleVerifyPassword}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-2xl text-xs font-bold transition shadow-md shadow-blue-500/20 cursor-pointer"
            >
              Verify & Confirm
            </button>
          </div>
        </div>
      )}

    </div>
  );
}