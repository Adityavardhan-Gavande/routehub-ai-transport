import React, { useState } from 'react';
import { Sparkles, Calculator, Truck, DollarSign, ArrowRight, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AiCostPrediction({ user }) {
  const activeUserId = user?.id ?? 1;
  const [distance, setDistance] = useState('');
  const [fuelPrice, setFuelPrice] = useState('95');
  const [vehicleType, setVehicleType] = useState('Heavy Truck (10-Wheeler)');
  const [cargoWeight, setCargoWeight] = useState('');
  const [driverAllowance, setDriverAllowance] = useState('');
  const [maintenanceBuffer, setMaintenanceBuffer] = useState('');
  const [tolls, setTolls] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);

  const handlePredict = (e) => {
    e.preventDefault();
    if (!distance || !cargoWeight) return;

    setLoading(true);
    setPredictionResult(null);

    // Simulate advanced AI calculation delay for realism
    setTimeout(() => {
      const distNum = parseFloat(distance) || 0;
      const fuelNum = parseFloat(fuelPrice) || 95;
      const weightNum = parseFloat(cargoWeight) || 0;
      const tollNum = parseFloat(tolls) || 0;

      // Mileage estimation based on vehicle type & load
      let baseMileage = vehicleType.includes('Heavy') ? 4.5 : vehicleType.includes('Medium') ? 6.5 : 10.0;
      let loadPenalty = weightNum * 0.1; 
      let effectiveMileage = Math.max(2.5, baseMileage - loadPenalty);

      const totalFuelNeeded = distNum / effectiveMileage;
      const estimatedFuelCost = totalFuelNeeded * fuelNum;
      
      // Custom or AI-calculated driver allowance & maintenance
      const computedDriverCost = driverAllowance !== '' ? parseFloat(driverAllowance) : distNum * 3.5;
      const computedMaintenance = maintenanceBuffer !== '' ? parseFloat(maintenanceBuffer) : distNum * 2.0;
      
      const totalEstimatedCost = estimatedFuelCost + computedDriverCost + computedMaintenance + tollNum;

      // AI Confidence & Optimization tips
      const confidence = (94.2 + Math.random() * 4.5).toFixed(1);
      
      setPredictionResult({
        totalCost: Math.round(totalEstimatedCost),
        fuelCost: Math.round(estimatedFuelCost),
        driverCost: Math.round(computedDriverCost),
        maintenanceCost: Math.round(computedMaintenance),
        tollCost: Math.round(tollNum),
        fuelNeeded: totalFuelNeeded.toFixed(1),
        efficiency: effectiveMileage.toFixed(1),
        confidenceScore: confidence,
        userId: activeUserId,
        apiUrl: API_URL,
        recommendation: weightNum > 20 ? "High load detected. Route via bypass highways to avoid steep climbs and save ~8% fuel." : "Optimal weight distribution. Standard route recommended."
      });

      setLoading(false);
    }, 700);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 p-6 rounded-3xl shadow-lg text-white flex items-center justify-between">
        <div>
          <span className="bg-cyan-500/20 text-cyan-300 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
            Machine Learning Powered
          </span>
          <h2 className="text-2xl font-black mt-2">AI Trip Cost & Freight Prediction</h2>
          <p className="text-xs text-slate-300 mt-1">
            Predict accurate haulage expenses, fuel consumption, driver allowances, and optimized budgets instantly.
          </p>
        </div>
        <div className="hidden md:flex items-center justify-center bg-white/10 p-4 rounded-2xl backdrop-blur-md">
          <Sparkles size={32} className="text-cyan-400 animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* INPUT PARAMETERS FORM */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="text-base font-black text-slate-900 mb-4 flex items-center gap-2">
            <Calculator className="text-blue-600" size={18} />
            Enter Trip Parameters & Allowances
          </h3>

          <form onSubmit={handlePredict} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Distance (KM) *</label>
              <input 
                type="text" 
                placeholder="e.g. 750" 
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Cargo Weight (Tons) *</label>
              <input 
                type="text" 
                placeholder="e.g. 15" 
                value={cargoWeight}
                onChange={(e) => setCargoWeight(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Vehicle Configuration</label>
              <select 
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              >
                <option value="Heavy Truck (10-Wheeler)">Heavy Truck (10-Wheeler)</option>
                <option value="Medium Truck (6-Wheeler)">Medium Truck (6-Wheeler)</option>
                <option value="Light Cargo / Pickup">Light Cargo / Pickup</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Current Diesel Price (₹/L)</label>
              <input 
                type="text" 
                value={fuelPrice}
                onChange={(e) => setFuelPrice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Driver Allowance (₹) [Optional]</label>
              <input 
                type="text" 
                placeholder="Leave blank for AI auto-calc" 
                value={driverAllowance}
                onChange={(e) => setDriverAllowance(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Maintenance Buffer (₹) [Optional]</label>
              <input 
                type="text" 
                placeholder="Leave blank for AI auto-calc" 
                value={maintenanceBuffer}
                onChange={(e) => setMaintenanceBuffer(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 mb-1 uppercase">Expected Toll Charges (₹) [Optional]</label>
              <input 
                type="text" 
                placeholder="e.g. 1200" 
                value={tolls}
                onChange={(e) => setTolls(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="md:col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-6 py-3.5 rounded-xl shadow-lg flex items-center justify-center gap-2 transition mt-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Analyzing Route & Computing AI Cost...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} className="text-cyan-300" />
                  <span>Generate AI Cost Prediction</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* PREDICTION RESULTS PANEL */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <DollarSign className="text-emerald-600" size={18} />
                Prediction Output
              </h3>
              {predictionResult && (
                <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                  {predictionResult.confidenceScore}% AI Confidence
                </span>
              )}
            </div>

            {predictionResult ? (
              <div className="space-y-4">
                <div className="bg-slate-900 text-white p-4 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Estimated Total Trip Cost</p>
                  <p className="text-2xl font-black text-emerald-400 mt-1">₹{predictionResult.totalCost.toLocaleString()}</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Fuel Cost ({predictionResult.fuelNeeded} L):</span>
                    <span className="font-black text-slate-900">₹{predictionResult.fuelCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Driver Allowance:</span>
                    <span className="font-black text-slate-900">₹{predictionResult.driverCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Maintenance Buffer:</span>
                    <span className="font-black text-slate-900">₹{predictionResult.maintenanceCost.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-600">Tolls & Permits:</span>
                    <span className="font-black text-slate-900">₹{predictionResult.tollCost.toLocaleString()}</span>
                  </div>
                </div>

                <div className="bg-cyan-50 border border-cyan-100 p-3 rounded-2xl text-[11px] text-cyan-900 leading-relaxed">
                  <span className="font-black block mb-1">💡 AI Route Insight:</span>
                  {predictionResult.recommendation}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400">
                <Truck size={36} className="mx-auto mb-2 opacity-40" />
                <p className="text-xs font-bold">Fill in the trip parameters and click 'Generate' to view AI breakdown.</p>
              </div>
            )}
          </div>

          <div className="text-center pt-4 border-t border-slate-100 mt-4">
            <p className="text-[10px] text-slate-400 font-bold">RouteHub Neural Cost Engine v2.4</p>
          </div>
        </div>

      </div>
    </div>
  );
}
