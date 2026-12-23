import React, { useState } from 'react';
import { X } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AuthModal({ authMode, setAuthMode, onClose, onLoginSuccess }) {
  const [formData, setFormData] = useState({ full_name: '', company: '', email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch(`${API_URL}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (response.ok) {
        setSuccessMessage('Registration successful! Please login.');
        setAuthMode('login');
      } else {
        setErrorMessage(data.error || 'Signup failed');
      }
    } catch (err) {
      setErrorMessage('Backend server is not running or unreachable.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });
      const data = await response.json();
      if (response.ok) {
        onLoginSuccess(data.user);
      } else {
        setErrorMessage(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setErrorMessage('Backend server is not running or unreachable.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 relative shadow-2xl border border-slate-100">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition">
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex justify-center mb-4">
            <img src="/logo.png" alt="RouteHub" className="h-8 object-contain" />
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">
            {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {authMode === 'login' ? 'Enter credentials to access your workspace' : 'Register to start managing logistics & billing'}
          </p>
        </div>

        {errorMessage && <div className="mb-6 bg-rose-50 border border-rose-200 text-rose-600 p-3.5 rounded-xl text-sm font-medium">{errorMessage}</div>}
        {successMessage && <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-600 p-3.5 rounded-xl text-sm font-medium">{successMessage}</div>}

        <form onSubmit={authMode === 'login' ? handleLogin : handleSignup} className="space-y-4">
          {authMode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Full Name</label>
                <input type="text" name="full_name" required value={formData.full_name} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:outline-none text-slate-800 font-medium text-sm" placeholder="Adityavardhan" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Company / Organization</label>
                <input type="text" name="company" value={formData.company} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:outline-none text-slate-800 font-medium text-sm" placeholder="Logistics Pvt Ltd" />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Email Address</label>
            <input type="email" name="email" required value={formData.email} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:outline-none text-slate-800 font-medium text-sm" placeholder="name@company.com" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleInputChange} className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:outline-none text-slate-800 font-medium text-sm" placeholder="••••••••" />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-600/30 transition text-sm mt-2">
            {authMode === 'login' ? 'Login to Platform' : 'Sign Up & Continue'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600 font-medium">
          {authMode === 'login' ? (
            <p>Don't have an account? <button onClick={() => setAuthMode('signup')} className="text-blue-600 font-bold hover:underline">Sign up here</button></p>
          ) : (
            <p>Already registered? <button onClick={() => setAuthMode('login')} className="text-blue-600 font-bold hover:underline">Login here</button></p>
          )}
        </div>
      </div>
    </div>
  );
}
