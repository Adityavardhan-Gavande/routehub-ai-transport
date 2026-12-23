import React, { useState, useEffect, useRef } from 'react';
import { FileText, PlusCircle, TrendingUp, TrendingDown, Clock, CheckCircle2, Trash2, Check, Download, Image as ImageIcon, Lock, AlertTriangle, Edit3, ArrowLeftRight, Eye, RotateCcw, Receipt, X } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function BillingHub({ user, targetInvoiceId, onClearTargetInvoice }) {
  const [activeTabSub, setActiveTabSub] = useState('active'); // 'active' or 'history'

  const [billFrom, setBillFrom] = useState({ name: user?.company || user?.full_name || '', phone: '' });
  const [billTo, setBillTo] = useState({ name: '', phone: '' });

  const handleSwapParties = () => {
    const temp = billFrom;
    setBillFrom(billTo);
    setBillTo(temp);
  };

  const [summary, setSummary] = useState({ total_receivable: 0, total_payable: 0, active_invoices: [], history_invoices: [] });

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(''); // <--- Yahan blank kar diya hai
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const [products, setProducts] = useState([
    { product_name: '', hsn: '', qty: 1, mrp: '', rate: '', tax: '' }
  ]);

  const [customFields, setCustomFields] = useState([]);
  const [billProofFile, setBillProofFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [highlightedInvoiceId, setHighlightedInvoiceId] = useState(null);
  const invoiceRowRefs = useRef({});

  // Modals
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [modalError, setModalError] = useState('');
  const [selectedPdfInvoice, setSelectedPdfInvoice] = useState(null);
  const [viewProofUrl, setViewProofUrl] = useState(null);

  const fetchBilling = async () => {
    try {
      const res = await fetch(`${API_URL}/api/billing/summary?user_id=${user?.id || 1}`);
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBilling();
  }, [user]);

  useEffect(() => {
    if (!targetInvoiceId) return;

    const inActive = (summary.active_invoices || []).some(
      (inv) => String(inv.id) === String(targetInvoiceId)
    );
    const inHistory = (summary.history_invoices || []).some(
      (inv) => String(inv.id) === String(targetInvoiceId)
    );

    if (inHistory && !inActive) {
      setActiveTabSub('history');
    } else if (inActive) {
      setActiveTabSub('active');
    }

    setHighlightedInvoiceId(targetInvoiceId);

    const scrollTimer = setTimeout(() => {
      const rowEl = invoiceRowRefs.current[targetInvoiceId];
      if (rowEl && typeof rowEl.scrollIntoView === 'function') {
        rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 180);

    const clearHighlightTimer = setTimeout(() => {
      setHighlightedInvoiceId(null);
      if (typeof onClearTargetInvoice === 'function') {
        onClearTargetInvoice();
      }
    }, 2600);

    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearHighlightTimer);
    };
  }, [targetInvoiceId, summary, onClearTargetInvoice]);

  const handleProductChange = (index, field, value) => {
    const updated = [...products];
    updated[index][field] = value;
    setProducts(updated);
    setFieldErrors({});
  };

  const addProductRow = () => {
    setProducts([...products, { product_name: '', hsn: '', qty: 1, mrp: '', rate: '', tax: '' }]);
  };

  const removeProductRow = (index) => {
    setProducts(products.filter((_, i) => i !== index));
  };

  const parseCleanDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.toISOString().split('T')[0];
      }
      return dateStr.substring(0, 10);
    } catch (e) {
      return '';
    }
  };

  // Calculations
  const calculateItemBase = (item) => Number(item.qty || 0) * Number(item.rate || 0);
  const calculateItemTax = (item) => calculateItemBase(item) * (Number(item.tax || 0) / 100);
  const calculateItemAmount = (item) => calculateItemBase(item) + calculateItemTax(item);

  const calculateSubTotal = () => products.reduce((acc, p) => acc + calculateItemBase(p), 0);
  const calculateTotalTax = () => products.reduce((acc, p) => acc + calculateItemTax(p), 0);
  const calculateGrandTotal = () => products.reduce((acc, p) => acc + calculateItemAmount(p), 0);

  // Dynamic calculation for Receivable vs Payable based on active bills & sender/receiver swap
  const calculateReceivablePayable = () => {
    let receivable = 0;
    let payable = 0;
    const defaultName = (user?.company || user?.full_name || '').toLowerCase();

    (summary.active_invoices || []).forEach(inv => {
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

  const { receivable: dynamicReceivable, payable: dynamicPayable } = calculateReceivablePayable();

  const handleSubmitForm = (e) => {
    e.preventDefault();
    let errors = {};

    if (!billFrom.name.trim()) errors.fromName = true;
    if (!billFrom.phone.trim()) errors.fromPhone = true;
    if (!billTo.name.trim()) errors.clientName = true;
    if (!billTo.phone.trim()) errors.clientPhone = true;
    if (!invoiceNumber.trim()) errors.invoiceNo = true;
    if (!invoiceDate.trim()) errors.invoiceDate = true;
    if (!dueDate.trim()) errors.dueDate = true;

    products.forEach((prod, idx) => {
      if (!prod.product_name.trim()) errors[`prodName_${idx}`] = true;
      if (!prod.qty || Number(prod.qty) <= 0) errors[`prodQty_${idx}`] = true;
      if (!prod.rate || Number(prod.rate) <= 0) errors[`prodRate_${idx}`] = true;
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    requestActionWithPassword('add', null, null);
  };

  const requestActionWithPassword = (actionType, id = null, invoice = null) => {
    setPendingAction({ type: actionType, id, invoice });
    setPasswordInput('');
    setModalError('');
    setIsPasswordModalOpen(true);
  };

  const handleVerifyPasswordAndExecute = async (e) => {
    e.preventDefault();
    if (!passwordInput) return;

    try {
      const res = await fetch(`${API_URL}/api/verify-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user?.id || 1, password: passwordInput })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setIsPasswordModalOpen(false);
        executeConfirmedAction(pendingAction);
      } else {
        setModalError(data.error || 'Incorrect password. Try again.');
      }
    } catch (err) {
      setModalError('Verification failed. Server error.');
    }
  };

  const executeConfirmedAction = async (action) => {
    if (action.type === 'add') {
      submitInvoiceToDB();
    } else if (action.type === 'settle') {
      await fetch(`${API_URL}/api/billing/${action.id}/settle`, { method: 'PUT' });
      fetchBilling();
    } else if (action.type === 'unsettle') {
      await fetch(`${API_URL}/api/billing/${action.id}/unsettle`, { method: 'PUT' });
      fetchBilling();
    } else if (action.type === 'delete') {
      await fetch(`${API_URL}/api/billing/${action.id}`, { method: 'DELETE' });
      fetchBilling();
    } else if (action.type === 'pdf') {
      setSelectedPdfInvoice(action.invoice);
    } else if (action.type === 'edit') {
      loadInvoiceForEdit(action.invoice);
    } else if (action.type === 'proof') {
      setViewProofUrl(action.invoice.bill_photo_path);
    }
  };

  const readFileAsBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });

  const submitInvoiceToDB = async () => {
    setLoading(true);
    try {
      const grandTotal = calculateGrandTotal();
      let proofDataUrl = '';

      if (billProofFile) {
        proofDataUrl = await readFileAsBase64(billProofFile);
      } else if (editingId) {
        const existing = [...(summary.active_invoices || []), ...(summary.history_invoices || [])].find(
          (item) => item.id === editingId
        );
        proofDataUrl = existing?.bill_photo_path || '';
      }

      const payload = {
        user_id: user?.id || 1,
        client_name: billTo.name,
        invoice_number: invoiceNumber,
        product_description: JSON.stringify({ products, billFrom, billTo, invoiceDate: parseCleanDate(invoiceDate) }),
        quantity: products.reduce((acc, p) => acc + Number(p.qty || 0), 1),
        unit_price: grandTotal,
        amount: grandTotal,
        custom_field: JSON.stringify(customFields),
        bill_photo_path: proofDataUrl,
        status: 'pending_receive',
        due_date: parseCleanDate(dueDate)
      };

      const endpoint = editingId ? `${API_URL}/api/billing/${editingId}` : `${API_URL}/api/billing/summary`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setBillTo({ name: '', phone: '' });
        setInvoiceNumber('');
        setInvoiceDate(''); // <--- Reset par bhi blank
        setProducts([{ product_name: '', hsn: '', qty: 1, mrp: '', rate: '', tax: '' }]);
        setCustomFields([]);
        setBillProofFile(null);
        setDueDate('');
        setEditingId(null);
        setFieldErrors({});
        fetchBilling();
      } else {
        const errData = await res.json().catch(() => ({}));
        console.error('Failed to save/update invoice:', errData);
      }
    } catch (err) {
      console.error('Network or server error during invoice update:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadInvoiceForEdit = (inv) => {
    setEditingId(inv.id);
    setInvoiceNumber(inv.invoice_number);
    setDueDate(parseCleanDate(inv.due_date));
    try {
      const parsed = JSON.parse(inv.product_description);
      if (parsed.products) setProducts(parsed.products);
      if (parsed.billFrom) setBillFrom(parsed.billFrom);
      if (parsed.billTo) setBillTo(parsed.billTo);
      if (parsed.invoiceDate) {
        setInvoiceDate(parseCleanDate(parsed.invoiceDate));
      } else {
        setInvoiceDate('');
      }
      if (inv.custom_field) setCustomFields(JSON.parse(inv.custom_field));
    } catch (e) {
      setBillTo({ name: inv.client_name, phone: '' });
      setInvoiceDate('');
    }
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

  return (
    <div className="space-y-6 pb-12">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          #printable-invoice {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: 100% !important;
            margin: 0;
            padding: 20px;
            background: white !important;
            box-shadow: none !important;
            border: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="bg-gradient-to-r from-blue-950 via-indigo-950 to-slate-950 p-8 rounded-3xl border border-blue-500/30 shadow-2xl text-white relative overflow-hidden flex items-center justify-between">
        <div className="space-y-2 z-5">
          <span className="px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded-full text-[10px] font-black uppercase tracking-widest inline-block">
            Professional Ledger
          </span>
          <h1 className="text-3xl font-black tracking-tight">Billing & Payments Hub</h1>
          <p className="text-slate-300 text-xs font-medium max-w-xl">Professional invoice generation with active & history ledger management.</p>
        </div>
        <div className="hidden md:flex p-5 bg-blue-600/10 border border-blue-500/30 rounded-3xl text-blue-400 items-center justify-center shadow-inner">
          <Receipt size={32} className="animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-emerald-950 to-slate-950 p-6 rounded-3xl border border-emerald-500/30 shadow-xl text-white flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-emerald-400">Total Receivable (Active)</p>
            <h2 className="text-3xl font-black mt-1">₹{dynamicReceivable.toLocaleString()}</h2>
          </div>
          <div className="p-4 bg-emerald-500/20 rounded-2xl text-emerald-400">
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-950 to-slate-950 p-6 rounded-3xl border border-rose-500/30 shadow-xl text-white flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-rose-400">Total Payable (Active)</p>
            <h2 className="text-3xl font-black mt-1">₹{dynamicPayable.toLocaleString()}</h2>
          </div>
          <div className="p-4 bg-rose-500/20 rounded-2xl text-rose-400">
            <TrendingDown size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center bg-slate-50 p-4 rounded-3xl border border-slate-200">
            <div className="md:col-span-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-blue-600 tracking-wider">Bill From (Sender)</span>
                {fieldErrors.fromName && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="text"
                placeholder="Company Name"
                value={billFrom.name}
                onChange={(e) => { setBillFrom({ ...billFrom, name: e.target.value }); setFieldErrors({ ...fieldErrors, fromName: false }); }}
                className={`w-full bg-white border px-3 py-2.5 rounded-xl text-xs font-bold text-slate-900 outline-none ${fieldErrors.fromName ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
              <div className="flex justify-between items-center pt-1">
                <span className="text-[10px] font-bold text-slate-500">Phone</span>
                {fieldErrors.fromPhone && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="text"
                placeholder="Phone Number"
                value={billFrom.phone}
                onChange={(e) => { setBillFrom({ ...billFrom, phone: e.target.value }); setFieldErrors({ ...fieldErrors, fromPhone: false }); }}
                className={`w-full bg-white border px-3 py-2 rounded-xl text-xs text-slate-700 outline-none ${fieldErrors.fromPhone ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
            </div>

            <div className="md:col-span-1 flex justify-center">
              <button
                type="button"
                onClick={handleSwapParties}
                className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-md transition transform hover:rotate-180 duration-300"
                title="Swap Bill From & Bill To"
              >
                <ArrowLeftRight size={16} />
              </button>
            </div>

            <div className="md:col-span-5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider">Bill To (Client)</span>
                {fieldErrors.clientName && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="text"
                placeholder="Client Name"
                value={billTo.name}
                onChange={(e) => { setBillTo({ ...billTo, name: e.target.value }); setFieldErrors({ ...fieldErrors, clientName: false }); }}
                className={`w-full bg-white border px-3 py-2.5 rounded-xl text-xs font-bold text-slate-900 outline-none ${fieldErrors.clientName ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
              <div className="flex justify-between items-center pt-1">
                <span className="text-[10px] font-bold text-slate-500">Phone</span>
                {fieldErrors.clientPhone && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="text"
                placeholder="Phone Number"
                value={billTo.phone}
                onChange={(e) => { setBillTo({ ...billTo, phone: e.target.value }); setFieldErrors({ ...fieldErrors, clientPhone: false }); }}
                className={`w-full bg-white border px-3 py-2 rounded-xl text-xs text-slate-700 outline-none ${fieldErrors.clientPhone ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700">INVOICE NO</label>
                {fieldErrors.invoiceNo && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="text"
                placeholder="e.g. INV-001"
                value={invoiceNumber}
                onChange={(e) => { setInvoiceNumber(e.target.value); setFieldErrors({ ...fieldErrors, invoiceNo: false }); }}
                className={`w-full bg-slate-50 border px-4 py-2.5 rounded-xl text-xs font-bold outline-none ${fieldErrors.invoiceNo ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700">INVOICE DATE</label>
                {fieldErrors.invoiceDate && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="date"
                value={invoiceDate}
                onChange={(e) => { setInvoiceDate(e.target.value); setFieldErrors({ ...fieldErrors, invoiceDate: false }); }}
                className={`w-full bg-slate-50 border px-4 py-2.5 rounded-xl text-xs outline-none ${fieldErrors.invoiceDate ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700">DUE DATE</label>
                {fieldErrors.dueDate && <span className="text-[10px] font-bold text-rose-600">Required</span>}
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => { setDueDate(e.target.value); setFieldErrors({ ...fieldErrors, dueDate: false }); }}
                className={`w-full bg-slate-50 border px-4 py-2.5 rounded-xl text-xs outline-none ${fieldErrors.dueDate ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
              />
            </div>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-800 uppercase tracking-wider">Product Line Items</label>
              <button type="button" onClick={addProductRow} className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl hover:bg-blue-100 transition">
                + Add Item
              </button>
            </div>

            {products.map((prod, index) => {
              const itemAmount = calculateItemAmount(prod);
              const isNameErr = fieldErrors[`prodName_${index}`];
              const isQtyErr = fieldErrors[`prodQty_${index}`];
              const isRateErr = fieldErrors[`prodRate_${index}`];

              return (
                <div key={index} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs font-bold text-slate-600">Item #{index + 1}</span>
                    {products.length > 1 && (
                      <button type="button" onClick={() => removeProductRow(index)} className="text-rose-500 hover:text-rose-700 text-xs font-bold flex items-center gap-1">
                        <Trash2 size={14} /> Remove Item
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center text-xs">
                    <div className="md:col-span-3 space-y-1">
                      <div className="flex justify-between">
                        <label className="font-bold text-slate-700">Item Name</label>
                        {isNameErr && <span className="text-[10px] font-bold text-rose-600">Required</span>}
                      </div>
                      <input
                        type="text"
                        placeholder="Product Name"
                        value={prod.product_name}
                        onChange={(e) => handleProductChange(index, 'product_name', e.target.value)}
                        className={`w-full bg-white border px-3 py-2 rounded-xl outline-none ${isNameErr ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
                      />
                    </div>
                    <div className="md:col-span-1 space-y-1">
                      <label className="font-bold text-slate-700">HSN</label>
                      <input
                        type="text"
                        placeholder="HSN"
                        value={prod.hsn}
                        onChange={(e) => handleProductChange(index, 'hsn', e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl outline-none"
                      />
                    </div>
                    <div className="md:col-span-1 space-y-1">
                      <div className="flex justify-between">
                        <label className="font-bold text-slate-700">Qty</label>
                        {isQtyErr && <span className="text-[10px] font-bold text-rose-600">Req</span>}
                      </div>
                      <input
                        type="number"
                        placeholder="Qty"
                        value={prod.qty}
                        onChange={(e) => handleProductChange(index, 'qty', e.target.value)}
                        className={`w-full bg-white border px-3 py-2 rounded-xl outline-none ${isQtyErr ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
                      />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-bold text-slate-700">MRP (₹)</label>
                      <input
                        type="number"
                        placeholder="MRP"
                        value={prod.mrp}
                        onChange={(e) => handleProductChange(index, 'mrp', e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl outline-none"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <div className="flex justify-between">
                        <label className="font-bold text-slate-700">Rate (₹)</label>
                        {isRateErr && <span className="text-[10px] font-bold text-rose-600">Valid Rate</span>}
                      </div>
                      <input
                        type="number"
                        placeholder="Rate"
                        value={prod.rate}
                        onChange={(e) => handleProductChange(index, 'rate', e.target.value)}
                        className={`w-full bg-white border px-3 py-2 rounded-xl outline-none ${isRateErr ? 'border-rose-500 ring-2 ring-rose-100' : 'border-slate-200'}`}
                      />
                    </div>
                    <div className="md:col-span-1 space-y-1">
                      <label className="font-bold text-slate-700">Tax (%)</label>
                      <input
                        type="number"
                        placeholder="Tax%"
                        value={prod.tax}
                        onChange={(e) => handleProductChange(index, 'tax', e.target.value)}
                        className="w-full bg-white border border-slate-200 px-3 py-2 rounded-xl outline-none"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-1">
                      <label className="font-bold text-slate-700">Amount (₹)</label>
                      <input
                        type="text"
                        value={`₹${itemAmount.toFixed(2)}`}
                        disabled
                        className="w-full bg-slate-100 border border-slate-200 px-3 py-2 rounded-xl font-black text-slate-900 outline-none cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="bg-slate-900 text-white p-6 rounded-3xl space-y-2 text-xs">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-400">Total Amount (SubTotal):</span>
                <span>₹{calculateSubTotal().toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span className="text-slate-400">Total Tax:</span>
                <span>₹{calculateTotalTax().toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-800 pt-2 flex justify-between text-sm font-black">
                <span className="text-emerald-400">Grand Total:</span>
                <span className="text-emerald-400 text-base">₹{calculateGrandTotal().toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">ATTACH BILL PROOF (PDF/JPG/PNG)</label>
            <input
              type="file"
              accept=".pdf, .jpg, .jpeg, .png"
              onChange={(e) => setBillProofFile(e.target.files[0])}
              className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-600 file:bg-blue-600 file:text-white file:border-0 file:px-4 file:py-2 file:rounded-xl cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={handleSubmitForm}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl text-sm shadow-lg shadow-blue-600/30 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock size={16} />
            <span>{loading ? 'Processing...' : (editingId ? 'Update Invoice (Password Required)' : 'Save & Record Invoice (Password Required)')}</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl w-fit">
          <button
            onClick={() => setActiveTabSub('active')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition ${activeTabSub === 'active' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
          >
            Active Bills ({summary.active_invoices?.length || 0})
          </button>
          <button
            onClick={() => setActiveTabSub('history')}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition ${activeTabSub === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
          >
            History Bills ({summary.history_invoices?.length || 0})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 text-xs uppercase tracking-wider">
                <th className="pb-3 px-4">Invoice #</th>
                <th className="pb-3 px-4">Client Name</th>
                <th className="pb-3 px-4">Total Amount</th>
                <th className="pb-3 px-4">Due Date / Alert</th>
                <th className="pb-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeTabSub === 'active' ? (
                [...(summary.active_invoices || [])].reverse().length > 0 ? (
                  [...(summary.active_invoices || [])].reverse().map((inv) => {
                    const cleanDueDate = formatDisplayDate(inv.due_date);
                    const isOverdue = inv.due_date && new Date(inv.due_date) < new Date();
                    const isHighlighted = String(highlightedInvoiceId) === String(inv.id);
                    return (
                      <tr
                        key={inv.id}
                        ref={(el) => { invoiceRowRefs.current[inv.id] = el; }}
                        className={`hover:bg-slate-50 transition ${isHighlighted ? 'bg-blue-50/80 ring-2 ring-inset ring-blue-500' : ''}`}
                      >
                        <td className="py-4 px-4 font-bold text-slate-900">{inv.invoice_number}</td>
                        <td className="py-4 px-4">{inv.client_name}</td>
                        <td className="py-4 px-4 font-bold text-slate-900">₹{Number(inv.amount).toLocaleString()}</td>
                        <td className="py-4 px-4 text-xs">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-700">{cleanDueDate}</span>
                            {isOverdue && (
                              <span className="flex items-center gap-1 bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full text-[10px] font-black animate-pulse">
                                <AlertTriangle size={12} /> Overdue
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end flex-wrap gap-2">
                            {inv.bill_photo_path && (
                              <button onClick={() => requestActionWithPassword('proof', null, inv)} className="px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs inline-flex items-center gap-1">
                                <Eye size={12} /> View Proof
                              </button>
                            )}
                            <button onClick={() => requestActionWithPassword('pdf', null, inv)} className="px-2.5 py-1.5 bg-blue-50 text-blue-600 rounded-xl font-bold text-xs">Generate Bill</button>
                            <button onClick={() => requestActionWithPassword('edit', null, inv)} className="px-2.5 py-1.5 bg-amber-50 text-amber-600 rounded-xl font-bold text-xs">Edit Bill</button>
                            <button onClick={() => requestActionWithPassword('settle', inv.id, null)} className="px-2.5 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl font-bold text-xs">Settle Bill</button>
                            <button onClick={() => requestActionWithPassword('delete', inv.id, null)} className="px-2.5 py-1.5 bg-rose-50 text-rose-600 rounded-xl font-bold text-xs">Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan="5" className="py-6 text-center text-slate-400 text-xs">No active bills found.</td></tr>
                )
              ) : (
                [...(summary.history_invoices || [])].reverse().length > 0 ? (
                  [...(summary.history_invoices || [])].reverse().map((inv) => {
                    const cleanDueDate = formatDisplayDate(inv.due_date);
                    const isHighlighted = String(highlightedInvoiceId) === String(inv.id);
                    return (
                      <tr
                        key={inv.id}
                        ref={(el) => { invoiceRowRefs.current[inv.id] = el; }}
                        className={`hover:bg-slate-50 transition ${isHighlighted ? 'bg-blue-50/90 ring-2 ring-inset ring-blue-500 opacity-100' : 'opacity-80'}`}
                      >
                        <td className="py-4 px-4 font-bold text-slate-900">{inv.invoice_number}</td>
                        <td className="py-4 px-4">{inv.client_name}</td>
                        <td className="py-4 px-4 font-bold text-slate-900">₹{Number(inv.amount).toLocaleString()}</td>
                        <td className="py-4 px-4 text-xs">
                          <span className="font-semibold text-slate-700">{cleanDueDate}</span>
                          <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Settled</span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end flex-wrap gap-2">
                            {inv.bill_photo_path && (
                              <button onClick={() => requestActionWithPassword('proof', null, inv)} className="px-2.5 py-1.5 bg-slate-100 text-slate-700 rounded-xl font-bold text-xs inline-flex items-center gap-1">
                                <Eye size={12} /> View Proof
                              </button>
                            )}
                            <button onClick={() => requestActionWithPassword('pdf', null, inv)} className="px-2.5 py-1.5 bg-blue-50 text-blue-600 rounded-xl font-bold text-xs">Generate Bill</button>
                            <button onClick={() => requestActionWithPassword('edit', null, inv)} className="px-2.5 py-1.5 bg-amber-50 text-amber-600 rounded-xl font-bold text-xs">Edit Bill</button>
                            <button onClick={() => requestActionWithPassword('unsettle', inv.id, null)} className="px-2.5 py-1.5 bg-purple-50 text-purple-600 rounded-xl font-bold text-xs inline-flex items-center gap-1">
                              <RotateCcw size={12} /> Unsettle Bill
                            </button>
                            <button onClick={() => requestActionWithPassword('delete', inv.id, null)} className="px-2.5 py-1.5 bg-rose-50 text-rose-600 rounded-xl font-bold text-xs">Delete</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan="5" className="py-6 text-center text-slate-400 text-xs">No history bills found.</td></tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 relative">
            <button
              onClick={() => setIsPasswordModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-full bg-slate-100 hover:bg-slate-200 transition"
              title="Close"
            >
              <X size={16} />
            </button>
            <h3 className="font-black text-sm text-slate-900 flex items-center gap-2 pr-6">
              <Lock size={16} className="text-blue-600" /> Password Verification Required
            </h3>
            <form onSubmit={handleVerifyPasswordAndExecute} className="space-y-3">
              <input
                type="password"
                placeholder="Enter account password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm outline-none"
                autoFocus
                required
              />
              {modalError && <p className="text-xs text-rose-600 font-bold">{modalError}</p>}
              <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-2xl text-xs">Verify & Confirm</button>
            </form>
          </div>
        </div>
      )}

      {selectedPdfInvoice && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div id="printable-invoice" className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl p-8 space-y-6 text-slate-800 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between border-b pb-4 items-center">
              <div>
                <h3 className="font-black text-2xl text-slate-900">Tax Invoice</h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">Invoice No: {selectedPdfInvoice.invoice_number}</p>
              </div>
              <button onClick={() => setSelectedPdfInvoice(null)} className="no-print text-slate-500 hover:text-slate-900 font-bold bg-slate-100 px-3 py-1.5 rounded-xl text-xs">✕ Close</button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <p className="font-bold text-blue-600 uppercase tracking-wide text-[10px]">Bill From (Sender)</p>
                <p className="font-extrabold text-slate-900 mt-1 text-sm">{(() => { try { return JSON.parse(selectedPdfInvoice.product_description).billFrom.name; } catch (e) { return 'N/A'; } })()}</p>
                <p className="text-slate-500 mt-0.5">Phone: {(() => { try { return JSON.parse(selectedPdfInvoice.product_description).billFrom.phone || 'N/A'; } catch (e) { return 'N/A'; } })()}</p>
              </div>
              <div>
                <p className="font-bold text-indigo-600 uppercase tracking-wide text-[10px]">Bill To (Client)</p>
                <p className="font-extrabold text-slate-900 mt-1 text-sm">{selectedPdfInvoice.client_name}</p>
                <p className="text-slate-500 mt-0.5">Phone: {(() => { try { return JSON.parse(selectedPdfInvoice.product_description).billTo.phone || 'N/A'; } catch (e) { return 'N/A'; } })()}</p>
              </div>
            </div>

            <div className="flex justify-between text-xs font-bold px-1 text-slate-600">
              <span>Invoice Date: {(() => { try { return formatDisplayDate(JSON.parse(selectedPdfInvoice.product_description).invoiceDate); } catch (e) { return 'N/A'; } })()}</span>
              <span>Due Date: {formatDisplayDate(selectedPdfInvoice.due_date)}</span>
            </div>

            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-orange-500 text-white rounded-xl">
                  <th className="p-2.5 rounded-l-xl">#</th>
                  <th className="p-2.5">Items</th>
                  <th className="p-2.5">HSN</th>
                  <th className="p-2.5">Qty</th>
                  <th className="p-2.5">MRP</th>
                  <th className="p-2.5">Rate</th>
                  <th className="p-2.5">Tax</th>
                  <th className="p-2.5 rounded-r-xl">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(() => {
                  try {
                    const parsed = JSON.parse(selectedPdfInvoice.product_description);
                    return (parsed.products || []).map((item, i) => {
                      const itemBase = Number(item.qty || 0) * Number(item.rate || 0);
                      const itemTax = itemBase * (Number(item.tax || 0) / 100);
                      const itemAmt = itemBase + itemTax;
                      return (
                        <tr key={i} className="border-b border-slate-100">
                          <td className="p-2.5">{i + 1}</td>
                          <td className="p-2.5 font-bold text-slate-900">{item.product_name}</td>
                          <td className="p-2.5">{item.hsn || '-'}</td>
                          <td className="p-2.5">{item.qty}</td>
                          <td className="p-2.5">₹{item.mrp || 0}</td>
                          <td className="p-2.5">₹{item.rate}</td>
                          <td className="p-2.5">{item.tax || 0}%</td>
                          <td className="p-2.5 font-bold text-slate-900">₹{itemAmt.toFixed(2)}</td>
                        </tr>
                      );
                    });
                  } catch (e) {
                    return <tr><td colSpan="8" className="p-2.5">{selectedPdfInvoice.product_description}</td></tr>;
                  }
                })()}
              </tbody>
            </table>

            <div className="bg-slate-50 p-4 rounded-2xl space-y-2 text-xs border border-slate-100">
              <div className="flex justify-between font-semibold text-slate-600">
                <span>SubTotal:</span>
                <span>₹{(() => {
                  try {
                    const parsed = JSON.parse(selectedPdfInvoice.product_description);
                    return (parsed.products || []).reduce((acc, p) => acc + (Number(p.qty || 0) * Number(p.rate || 0)), 0).toFixed(2);
                  } catch (e) { return Number(selectedPdfInvoice.amount).toFixed(2); }
                })()}</span>
              </div>
              <div className="flex justify-between font-semibold text-slate-600">
                <span>Total Tax:</span>
                <span>₹{(() => {
                  try {
                    const parsed = JSON.parse(selectedPdfInvoice.product_description);
                    return (parsed.products || []).reduce((acc, p) => {
                      const b = Number(p.qty || 0) * Number(p.rate || 0);
                      return acc + (b * (Number(p.tax || 0) / 100));
                    }, 0).toFixed(2);
                  } catch (e) { return '0.00'; }
                })()}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t text-sm font-black text-slate-900">
                <span className="text-emerald-600">Grand Total:</span>
                <span className="text-emerald-600 text-lg">₹{Number(selectedPdfInvoice.amount).toLocaleString()}</span>
              </div>
            </div>

            <button onClick={() => window.print()} className="no-print w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-2xl text-xs font-bold shadow-md transition">
              Print / Save PDF Invoice
            </button>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-semibold">
              <span>Thank you for your business!</span>
              <div className="flex items-center gap-1.5">
                <span>Powered by</span>
                <div className="flex items-center gap-1.5 font-black text-slate-900">
                  <img src="/logo.png" alt="RouteHub Logo" className="h-6 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewProofUrl && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 space-y-4 text-center">
            <h3 className="font-black text-sm text-slate-900">Attached Bill Proof</h3>
            <div className="p-2 bg-slate-50 rounded-2xl border">
              <img src={viewProofUrl} alt="Bill Proof" className="max-h-[60vh] mx-auto rounded-xl object-contain" />
            </div>
            <button onClick={() => setViewProofUrl(null)} className="w-full bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold">Close Proof</button>
          </div>
        </div>
      )}
    </div>
  );
}
