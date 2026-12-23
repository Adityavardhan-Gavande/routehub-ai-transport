import React, { useState, useEffect } from 'react';
import { Truck, Plus, AlertCircle, History, Trash2, CheckCircle2, Lock, X } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function TruckManagement({ user }) {
  const [trucks, setTrucks] = useState([]);
  const [activeSubTab, setActiveSubTab] = useState('active'); 
  
  const [companyName, setCompanyName] = useState('');
  const [newTruckNumber, setNewTruckNumber] = useState('');
  const [newDriverName, setNewDriverName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRoute, setNewRoute] = useState('');
  const [newMaterial, setNewMaterial] = useState('');
  const [newFreight, setNewFreight] = useState('');
  const [newStatus, setNewStatus] = useState('Active');
  const [truckDate, setTruckDate] = useState(''); // <--- Truck date ko blank kar diya gaya hai

  // Security password verification states (Exact match with Stock & Billing Hub)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  useEffect(() => {
    fetchTrucks();
  }, [user]);

  const fetchTrucks = async () => {
    const userId = user?.id || 1;
    try {
      const res = await fetch(`${API_URL}/api/trucks?user_id=${userId}`);
      const data = await res.json();
      if (res.ok) setTrucks(data.trucks);
    } catch (err) {
      console.error("Error fetching trucks:", err);
    }
  };

  const handleFreightChange = (e) => {
    const val = e.target.value;
    if (val === '' || /^\d*\.?\d*$/.test(val)) {
      setNewFreight(val);
    }
  };

  const handleAddTruckSubmit = (e) => {
    e.preventDefault();
    if (!newTruckNumber || !newDriverName) return;

    setPendingAction({ type: 'save' });
    setAdminPassword('');
    setPasswordError('');
    setIsPasswordModalOpen(true);
  };

  const executeSaveTruck = async () => {
    const userId = user?.id || 1;
    const currentSelectedDate = truckDate;
    try {
      const res = await fetch(`${API_URL}/api/trucks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          company_name: companyName,
          truck_number: newTruckNumber,
          driver_name: newDriverName,
          phone_number: newPhone,
          route: newRoute,
          material_description: newMaterial,
          freight_amount: newFreight ? parseFloat(newFreight) : 0.0,
          status: newStatus,
          truck_date: currentSelectedDate
        })
      });

      if (res.ok) {
        setCompanyName('');
        setNewTruckNumber('');
        setNewDriverName('');
        setNewPhone('');
        setNewRoute('');
        setNewMaterial('');
        setNewFreight('');
        setNewStatus('Active');
        setTruckDate(''); // <--- Submit hone ke baad date reset karke blank kar di
        fetchTrucks();
      } else {
        const errData = await res.json();
        console.error("Failed to add truck:", errData.error);
      }
    } catch (err) {
      console.error("Error adding truck:", err);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_URL}/api/trucks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchTrucks();
    } catch (err) {
      console.error("Error updating truck status:", err);
    }
  };

  const handleDeleteTruckTrigger = (id) => {
    setPendingAction({ type: 'delete', id });
    setAdminPassword('');
    setPasswordError('');
    setIsPasswordModalOpen(true);
  };

  const executeDeleteTruck = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/trucks/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) fetchTrucks();
    } catch (err) {
      console.error("Error deleting truck:", err);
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
          executeSaveTruck();
        } else if (pendingAction?.type === 'delete') {
          executeDeleteTruck(pendingAction.id);
        }
      } else {
        setPasswordError(data.error || 'Galat password! Dobara koshish karein.');
      }
    } catch (err) {
      setPasswordError('Verification failed. Server error.');
    }
  };

  const activeTrucks = trucks.filter(t => t.status !== 'Completed');
  const historyTrucks = trucks.filter(t => t.status === 'Completed');

  return (
    <div className="space-y-6">

      {/* Creative UI Header Banner for Truck Management matching Stock & AI Cost Prediction */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-950 p-8 rounded-3xl border border-blue-500/30 shadow-2xl text-white relative overflow-hidden flex items-center justify-between mb-6">
        <div className="space-y-2 z-10">
          <span className="px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
            Fleet & Logistics
          </span>
          <h2 className="text-2xl font-black tracking-tight">Truck Management & Operations</h2>
          <p className="text-slate-300 text-xs font-medium max-w-xl">Real-time fleet tracking, driver assignments, route monitoring, and freight dispatch logs.</p>
        </div>
        <div className="hidden md:flex p-5 bg-blue-600/10 border border-blue-500/30 rounded-3xl text-blue-400 items-center justify-center shadow-inner relative">
          <div className="absolute inset-0 bg-blue-500/30 rounded-3xl blur-md animate-pulse"></div>
          <Truck size={28} className="relative z-10 text-cyan-400 animate-pulse" />
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
          <Truck className="text-blue-600" size={20} />
          Register New Transport Dispatch Unit
        </h3>
        <form onSubmit={handleAddTruckSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input 
            type="text" 
            placeholder="Company Name" 
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
          />
          <input 
            type="text" 
            placeholder="Vehicle No (e.g. MH-12-AB)" 
            value={newTruckNumber}
            onChange={(e) => setNewTruckNumber(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
            required
          />
          <input 
            type="text" 
            placeholder="Driver Name" 
            value={newDriverName}
            onChange={(e) => setNewDriverName(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
            required
          />
          <input 
            type="text" 
            placeholder="Driver Phone No" 
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
          />
          <input 
            type="text" 
            placeholder="Route (Mumbai - Delhi)" 
            value={newRoute}
            onChange={(e) => setNewRoute(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
          />
          <input 
            type="text" 
            placeholder="Material Description (e.g. Steel Coils)" 
            value={newMaterial}
            onChange={(e) => setNewMaterial(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
          />
          <input 
            type="text" 
            placeholder="Freight Amount (₹ e.g. 10 or 10.15)" 
            value={newFreight}
            onChange={handleFreightChange}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
          />
          <select
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500"
          >
            <option value="Active">Active</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Halt">Halt</option>
          </select>

          {/* Blank Truck Date Input Field */}
          <input 
            type="date" 
            value={truckDate}
            onChange={(e) => setTruckDate(e.target.value)}
            className="bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-blue-500 md:col-span-4"
            required
          />

          <button 
            type="submit"
            className="md:col-span-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-md flex items-center justify-center gap-2 transition mt-2 cursor-pointer"
          >
            <Plus size={16} />
            <span>Save Dispatch Unit</span>
          </button>
        </form>
      </div>

      <div className="flex items-center justify-between bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSubTab('active')}
            className={`px-5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              activeSubTab === 'active' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Active Trucks ({activeTrucks.length})
          </button>
          <button
            onClick={() => setActiveSubTab('history')}
            className={`px-5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
              activeSubTab === 'history' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Dispatch History ({historyTrucks.length})
          </button>
        </div>
      </div>

      {activeSubTab === 'active' && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-black text-slate-900 mb-4">Active Truck Telemetry & Status</h3>
          {activeTrucks && activeTrucks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeTrucks.map((truck) => {
                const displayDate = truck.truck_date || truck.date || truck.created_at || 'N/A';
                return (
                  <div key={truck.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase">
                          {truck.company_name || 'Independent'}
                        </span>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                          truck.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {truck.status}
                        </span>
                      </div>
                      <h4 className="font-black text-sm text-slate-900">{truck.truck_number}</h4>
                      <p className="text-xs text-slate-600 font-bold mt-1">Driver: {truck.driver_name} {truck.phone_number ? `(${truck.phone_number})` : ''}</p>
                      <p className="text-[11px] text-slate-500">Route: {truck.route || 'Not Assigned'}</p>
                      <p className="text-[11px] text-slate-700 font-semibold mt-1">Material: {truck.material_description || 'General Cargo'}</p>
                      <p className="text-[11px] text-emerald-600 font-black mt-0.5">Freight: ₹{truck.freight_amount || 0}</p>
                      
                      {/* Stable Truck Date Display */}
                      <p className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg w-fit mt-2">
                        📅 Date: {String(displayDate).substring(0, 10)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <button
                        onClick={() => handleUpdateStatus(truck.id, 'Completed')}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 transition cursor-pointer"
                      >
                        <CheckCircle2 size={14} />
                        <span>Mark Complete</span>
                      </button>

                      <button
                        onClick={() => handleDeleteTruckTrigger(truck.id)}
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 p-2 bg-rose-50 rounded-xl border border-rose-100 transition cursor-pointer"
                        title="Delete Entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <AlertCircle size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-bold text-slate-600">No active trucks found for your account.</p>
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'history' && (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
            <History size={18} className="text-slate-600" />
            Completed Dispatch History
          </h3>
          {historyTrucks && historyTrucks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {historyTrucks.map((truck) => {
                const displayDate = truck.truck_date || truck.date || truck.created_at || 'N/A';
                return (
                  <div key={truck.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-extrabold text-slate-600 bg-slate-200 px-2 py-0.5 rounded-md uppercase">
                          {truck.company_name || 'Independent'}
                        </span>
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
                          Completed
                        </span>
                      </div>
                      <h4 className="font-black text-sm text-slate-900">{truck.truck_number}</h4>
                      <p className="text-xs text-slate-600 font-bold mt-1">Driver: {truck.driver_name}</p>
                      <p className="text-[11px] text-slate-500">Route: {truck.route || 'Not Assigned'}</p>
                      <p className="text-[11px] text-slate-700 font-semibold mt-1">Material: {truck.material_description || 'General Cargo'}</p>
                      <p className="text-[11px] text-emerald-600 font-black mt-0.5">Freight: ₹{truck.freight_amount || 0}</p>
                      
                      {/* Stable Truck Date Display */}
                      <p className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg w-fit mt-2">
                        📅 Date: {String(displayDate).substring(0, 10)}
                      </p>
                    </div>

                    <div className="flex items-center justify-end pt-2 border-t border-slate-200">
                      <button
                        onClick={() => handleDeleteTruckTrigger(truck.id)}
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                        <span>Delete History</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <History size={32} className="mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-bold text-slate-600">No completed dispatch history available.</p>
            </div>
          )}
        </div>
      )}

      {/* EXACT BILLING & STOCK STYLE PASSWORD VERIFICATION MODAL */}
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
                placeholder="Enter account password"
                className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-500"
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