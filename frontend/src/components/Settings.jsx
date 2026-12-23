import React, { useState, useEffect } from 'react';
import { User, Lock, Shield, Building2, Save, CheckCircle2, AlertCircle } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Settings({ user }) {
  const [formData, setFormData] = useState({
    fullName: user?.full_name || '',
    company: user?.company || '',
    email: user?.email || '',
    phone: user?.phone || '',
    gstin: user?.gstin || '',
    address: user?.address || '',
    currency: user?.currency || 'INR'
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Fetch latest user details on mount to prevent blank fields on refresh
  useEffect(() => {
    const fetchUserData = async () => {
      const userId = user?.id || 1;
      try {
        const res = await fetch(`${API_URL}/api/users/${userId}`);
        const data = await res.json();
        if (res.ok && data.user) {
          setFormData({
            fullName: data.user.full_name || '',
            company: data.user.company || '',
            email: data.user.email || '',
            phone: data.user.phone || '',
            gstin: data.user.gstin || '',
            address: data.user.address || '',
            currency: data.user.currency || 'INR'
          });
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }
    };
    fetchUserData();
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch(`${API_URL}/api/users/${user?.id || 1}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (res.ok) {
        setMessage('Profile and business details updated successfully!');
      } else {
        setError(data.error || 'Failed to update profile.');
      }
    } catch (err) {
      setError('Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setLoading(true);
    setPasswordMessage('');
    setPasswordError('');

    try {
      const res = await fetch(`${API_URL}/api/users/${user?.id || 1}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: passwords.currentPassword,
          new_password: passwords.newPassword
        })
      });
      const data = await res.json();

      if (res.ok) {
        setPasswordMessage('Password updated successfully!');
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setPasswordError(data.error || 'Failed to update password.');
      }
    } catch (err) {
      setPasswordError('Server connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 pr-3 py-2 space-y-6 overflow-y-auto min-h-screen">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-950 p-6 rounded-3xl border border-blue-500/30 shadow-xl text-white relative overflow-hidden flex items-center justify-between">
        <div className="space-y-1.5 z-10">
          <span className="px-3 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
            Account Management
          </span>
          <h1 className="text-2xl font-black tracking-tight">System Settings</h1>
          <p className="text-slate-300 text-xs font-medium max-w-xl">Manage your RouteHub profile, GSTIN tax details, security credentials, and system preferences.</p>
        </div>
        <div className="hidden md:flex p-4 bg-blue-600/10 border border-blue-500/30 rounded-2xl text-blue-400 items-center justify-center">
          <Shield size={28} />
        </div>
      </div>

      {/* Grid Settings Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Profile & Business Details Form */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building2 size={16} className="text-blue-600" />
            <h3 className="font-extrabold text-slate-900 text-xs">Profile & Business Details</h3>
          </div>

          {message && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={15} /> {message}
            </div>
          )}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <AlertCircle size={15} /> {error}
            </div>
          )}

          <form onSubmit={handleProfileUpdate} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Full Name</label>
                <input 
                  type="text" 
                  value={formData.fullName} 
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Company Name</label>
                <input 
                  type="text" 
                  value={formData.company} 
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Email Address</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Phone Number</label>
                <input 
                  type="text" 
                  value={formData.phone} 
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Company GSTIN</label>
                <input 
                  type="text" 
                  placeholder="e.g. 27AAAAA0000A1Z5"
                  value={formData.gstin} 
                  onChange={(e) => setFormData({ ...formData, gstin: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 uppercase"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">Currency</label>
                <select 
                  value={formData.currency} 
                  onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                >
                  <option value="INR">₹ INR (Rupees)</option>
                  <option value="USD">$ USD (Dollars)</option>
                  <option value="EUR">€ EUR (Euros)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Business Address</label>
              <textarea 
                rows="2"
                placeholder="Enter complete office/warehouse address..."
                value={formData.address} 
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer mt-1"
            >
              <Save size={15} /> Save Business & Profile Details
            </button>
          </form>
        </div>

        {/* Security & Password Update Form */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 flex flex-col justify-between space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock size={16} className="text-indigo-600" />
            <h3 className="font-extrabold text-slate-900 text-xs">Security & Password</h3>
          </div>

          {passwordMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={15} /> {passwordMessage}
            </div>
          )}
          {passwordError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <AlertCircle size={15} /> {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordUpdate} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Current Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={passwords.currentPassword} 
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">New Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={passwords.newPassword} 
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-600">Confirm New Password</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={passwords.confirmPassword} 
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs shadow-md transition flex items-center justify-center gap-2 cursor-pointer mt-6"
            >
              <Lock size={15} /> Update Password
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}