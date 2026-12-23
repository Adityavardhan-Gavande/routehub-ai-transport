import React, { useState, useRef, useEffect } from 'react';
import { X, Send, BrainCircuit, Sparkles, Truck, Package, DollarSign, TrendingUp, Headphones, ArrowRight, Download, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function OsirisChatDrawer({ user, isChatOpen, setIsChatOpen }) {
  const [chatMessages, setChatMessages] = useState([
    { 
      sender: 'bot', 
      text: `Hi ${user?.full_name || 'Admin'}, welcome to Osiris AI Assistant! Aapke live MySQL database se synchronized hoon.` 
    },
    { 
      sender: 'bot', 
      isOptions: true,
      menuType: 'main',
      text: 'Select a category below or type your query:' 
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, loading]);

  const handleOptionClick = async (optionId) => {
    let userQueryText = '';
    if (optionId === 'fleet') userQueryText = 'Active Fleet & Trucks';
    else if (optionId === 'stock') userQueryText = 'Warehouse Stock Summary';
    else if (optionId === 'billing') userQueryText = 'Billing, Dues & Payments';
    else if (optionId === 'profit') userQueryText = 'Profit & Loss Detailed Analysis';
    else if (optionId === 'support') userQueryText = 'Support, Phone & Email';

    const newMessages = [...chatMessages, { sender: 'user', text: userQueryText }];
    setChatMessages(newMessages);
    setLoading(true);

    try {
      const userId = user?.id || 1;

      if (optionId === 'support') {
        setTimeout(() => {
          setChatMessages([
            ...newMessages, 
            { 
              sender: 'bot', 
              text: "📞 RouteHub Support Helpdesk:\n\n• Phone: +91 9665901890 / +91 20 2700 8899\n• Email: support@routehub.com\n\nOur team is available 24x7 for logistics & billing assistance." 
            },
            {
              sender: 'bot',
              isOptions: true,
              menuType: 'main',
              text: 'Aapko aur kis cheez mein madad chahiye?'
            }
          ]);
          setLoading(false);
        }, 300);
        return;
      }

      if (optionId === 'profit') {
        const analyticsRes = await fetch(`${API_URL}/api/analytics/overview?period=monthly&user_id=${userId}`);
        const analyticsJson = await analyticsRes.json();

        const totalRev = Number(analyticsJson.total_revenue || 0);
        const totalExp = Number(analyticsJson.total_expense || 0);
        const netProfit = Number(analyticsJson.net_profit || (totalRev - totalExp));

        setTimeout(() => {
          let profitAnalysisText = `📊 Detailed Profit & Loss Analysis (BillingHub Synced):\n\n`;
          profitAnalysisText += `• Total Revenue: +₹${totalRev.toLocaleString()}\n`;
          profitAnalysisText += `• Total Expense: -₹${totalExp.toLocaleString()}\n`;
          profitAnalysisText += `• Net Balance / Profit: ₹${netProfit.toLocaleString()}\n`;
          profitAnalysisText += `• Status: ${netProfit >= 0 ? '🟢 Profitable Operation' : '🔴 Loss Running (Expense is higher than revenue)'}\n\n`;
          
          profitAnalysisText += `💡 Pro-Tips to Boost Profit & Cut Costs:\n`;
          profitAnalysisText += `1. Optimize Fuel & Route Planning: AI routing reduces transit fuel expenses by up to 12%.\n`;
          profitAnalysisText += `2. Track Overdue Receivables: Follow up faster on pending client invoices to improve cash flow.\n`;
          profitAnalysisText += `3. Warehouse Stock Thresholds: Avoid dead stock by maintaining optimum inventory batches.\n`;
          profitAnalysisText += `4. Fleet Maintenance: Regular servicing prevents sudden breakdowns and high repair costs.`;

          setChatMessages([
            ...newMessages,
            { sender: 'bot', text: profitAnalysisText },
            {
              sender: 'bot',
              isOptions: true,
              menuType: 'profit_sub',
              text: 'Would you like to explore related financial options?'
            }
          ]);
          setLoading(false);
        }, 400);
        return;
      }

      if (optionId === 'fleet') {
        const res = await fetch(`${API_URL}/api/trucks?user_id=${userId}`);
        const data = await res.json();
        const activeTrucks = (data.trucks || []).filter(t => t.status !== 'Completed');

        setTimeout(() => {
          let truckText = `🚚 Active Fleet Status (${activeTrucks.length} Units):\n\n`;
          activeTrucks.forEach(t => {
            truckText += `• Truck #${t.truck_number} | Driver: ${t.driver_name} | Status: ${t.status}\n`;
          });

          setChatMessages([
            ...newMessages,
            { sender: 'bot', text: truckText || "No active trucks found right now." },
            {
              sender: 'bot',
              isOptions: true,
              menuType: 'main',
              text: 'Select next action:'
            }
          ]);
          setLoading(false);
        }, 300);
        return;
      }

      if (optionId === 'stock') {
        const stockRes = await fetch(`${API_URL}/api/stocks/summary?user_id=${userId}`);
        const stockJson = await stockRes.json();
        const stockList = stockJson.summary || [];

        setTimeout(() => {
          let stockText = `📦 Warehouse Stock Summary:\n\n`;
          stockList.forEach(s => {
            const isLow = (s.total_quantity || 0) <= (s.alert_threshold ?? 50);
            stockText += `• ${s.item_name}: ${s.total_quantity} Qty ${isLow ? '⚠️ [Low Stock]' : ''}\n`;
          });

          setChatMessages([
            ...newMessages,
            { sender: 'bot', text: stockText || "No stock items found." },
            {
              sender: 'bot',
              isOptions: true,
              menuType: 'main',
              text: 'Aap aur kya dekhna chahte hain?'
            }
          ]);
          setLoading(false);
        }, 300);
        return;
      }

      if (optionId === 'billing') {
        const billingRes = await fetch(`${API_URL}/api/ai/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: userId, message: 'dues' })
        });
        const billingJson = await billingRes.json();

        setChatMessages([
          ...newMessages,
          {
            sender: 'bot',
            text: billingJson.reply || "Billing Dues & Payments data not available."
          },
          {
            sender: 'bot',
            isOptions: true,
            menuType: 'main',
            text: 'Select another option:'
          }
        ]);
        setLoading(false);
        return;
      }

    } catch (err) {
      setChatMessages([...newMessages, { sender: 'bot', text: "Osiris AI: Server connection error or database sync failed." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;
    const msg = inputMessage;
    setInputMessage('');
    const newMessages = [...chatMessages, { sender: 'user', text: msg }];
    setChatMessages(newMessages);
    setLoading(true);

    try {
      const userId = user?.id || 1;
      const res = await fetch(`${API_URL}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, message: msg })
      });
      const data = await res.json();
      setChatMessages([
        ...newMessages, 
        { sender: 'bot', text: data.reply || "Query executed against RouteHub database." },
        { sender: 'bot', isOptions: true, menuType: 'main', text: 'Anything else I can help with?' }
      ]);
    } catch (err) {
      setChatMessages([...newMessages, { sender: 'bot', text: "Osiris AI: Error connecting to server." }]);
    } finally {
      setLoading(false);
    }
  };

  const exportChatHistory = () => {
    const textContent = chatMessages.map(m => `[${m.sender.toUpperCase()}]: ${m.text}`).join('\n\n');
    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OsirisAI_Chat_${new Date().toISOString().substring(0, 10)}.txt`;
    link.click();
  };

  const clearChat = () => {
    setChatMessages([
      { sender: 'bot', text: `Chat history cleared. Hi ${user?.full_name || 'Admin'}, how can I help you today?` },
      { sender: 'bot', isOptions: true, menuType: 'main', text: 'Select a category below:' }
    ]);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
        <button onClick={() => setIsChatOpen(!isChatOpen)} className="bg-slate-900 text-white shadow-xl px-4 py-2 rounded-full flex items-center gap-2 text-xs font-black hover:bg-slate-800 transition cursor-pointer">
          <Sparkles size={15} className="text-cyan-400 animate-pulse" />
          <span>Osiris AI Chat</span>
        </button>
        <button onClick={() => setIsChatOpen(!isChatOpen)} className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition cursor-pointer">
          <BrainCircuit size={20} />
        </button>
      </div>

      {/* Expanded & Bada Interactive Chat Drawer Box */}
      {isChatOpen && (
        <div className="fixed bottom-20 right-6 w-96 bg-white rounded-3xl shadow-2xl z-50 overflow-hidden border border-slate-200 flex flex-col h-[600px] text-slate-800 animate-in fade-in slide-in-from-bottom-4 duration-200">
          
          {/* Header */}
          <div className="bg-slate-900 px-5 py-3.5 flex items-center justify-between text-white shrink-0">
            <div>
              <h3 className="font-black text-sm flex items-center gap-2">
                <BrainCircuit size={18} className="text-blue-400" /> Osiris AI Assistant
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">Live MySQL & Logistics Data Synced</p>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={exportChatHistory} title="Export Chat History" className="hover:bg-white/10 p-1.5 rounded-xl cursor-pointer transition text-slate-300 hover:text-white">
                <Download size={16} />
              </button>
              <button onClick={clearChat} title="Reset Chat" className="hover:bg-white/10 p-1.5 rounded-xl cursor-pointer transition text-slate-300 hover:text-white">
                <RefreshCw size={15} />
              </button>
              <button onClick={() => setIsChatOpen(false)} className="hover:bg-white/10 p-1.5 rounded-xl cursor-pointer transition text-slate-300 hover:text-white">
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Quick Action Chips Bar */}
          <div className="bg-slate-100 px-3 py-2 border-b border-slate-200 flex gap-1.5 overflow-x-auto shrink-0 no-scrollbar">
            <button onClick={() => handleOptionClick('fleet')} className="bg-white hover:bg-blue-50 text-blue-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-blue-200 shadow-xs whitespace-nowrap cursor-pointer transition">
              🚛 Fleet Status
            </button>
            <button onClick={() => handleOptionClick('stock')} className="bg-white hover:bg-emerald-50 text-emerald-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-emerald-200 shadow-xs whitespace-nowrap cursor-pointer transition">
              📦 Warehouse Stock
            </button>
            <button onClick={() => handleOptionClick('billing')} className="bg-white hover:bg-amber-50 text-amber-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-amber-200 shadow-xs whitespace-nowrap cursor-pointer transition">
              💳 Dues & Bills
            </button>
            <button onClick={() => handleOptionClick('profit')} className="bg-white hover:bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-full text-[10px] border border-indigo-200 shadow-xs whitespace-nowrap cursor-pointer transition">
              📊 P&L Analysis
            </button>
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs bg-slate-50">
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.isOptions ? (
                  <div className="bg-white border border-blue-100 rounded-2xl p-3.5 shadow-sm space-y-2 w-full">
                    <p className="font-bold text-slate-700 text-xs">{msg.text}</p>
                    
                    <div className="space-y-1.5 pt-1">
                      {msg.menuType === 'main' && (
                        <>
                          <button onClick={() => handleOptionClick('fleet')} className="w-full text-left px-3 py-2 rounded-xl bg-blue-50/70 hover:bg-blue-100 text-blue-700 font-extrabold flex items-center justify-between transition cursor-pointer text-xs">
                            <span className="flex items-center gap-2"><Truck size={14} /> Active Fleet & Trucks</span>
                            <ArrowRight size={13} />
                          </button>
                          <button onClick={() => handleOptionClick('stock')} className="w-full text-left px-3 py-2 rounded-xl bg-blue-50/70 hover:bg-blue-100 text-blue-700 font-extrabold flex items-center justify-between transition cursor-pointer text-xs">
                            <span className="flex items-center gap-2"><Package size={14} /> Warehouse Stock Summary</span>
                            <ArrowRight size={13} />
                          </button>
                          <button onClick={() => handleOptionClick('billing')} className="w-full text-left px-3 py-2 rounded-xl bg-blue-50/70 hover:bg-blue-100 text-blue-700 font-extrabold flex items-center justify-between transition cursor-pointer text-xs">
                            <span className="flex items-center gap-2"><DollarSign size={14} /> Billing, Dues & Payments</span>
                            <ArrowRight size={13} />
                          </button>
                          <button onClick={() => handleOptionClick('profit')} className="w-full text-left px-3 py-2 rounded-xl bg-emerald-50/80 hover:bg-emerald-100 text-emerald-700 font-extrabold flex items-center justify-between transition cursor-pointer text-xs">
                            <span className="flex items-center gap-2"><TrendingUp size={14} /> Profit & Loss Analysis</span>
                            <ArrowRight size={13} />
                          </button>
                          <button onClick={() => handleOptionClick('support')} className="w-full text-left px-3 py-2 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 text-indigo-700 font-extrabold flex items-center justify-between transition cursor-pointer text-xs">
                            <span className="flex items-center gap-2"><Headphones size={14} /> Support, Phone & Email</span>
                            <ArrowRight size={13} />
                          </button>
                        </>
                      )}

                      {msg.menuType === 'profit_sub' && (
                        <>
                          <button onClick={() => handleOptionClick('billing')} className="w-full text-left px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold flex items-center justify-between transition cursor-pointer text-xs">
                            <span>📄 View Pending Invoices & Dues</span>
                            <ArrowRight size={13} />
                          </button>
                          <button onClick={() => handleOptionClick('fleet')} className="w-full text-left px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold flex items-center justify-between transition cursor-pointer text-xs">
                            <span>🚛 Check Active Fleet Status</span>
                            <ArrowRight size={13} />
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                ) : (
                  <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed whitespace-pre-line ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'}`}>
                    {msg.text}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-blue-600 font-bold p-3 rounded-2xl border border-slate-200 text-xs shadow-sm animate-pulse flex items-center gap-2">
                  <Sparkles size={14} className="animate-spin" /> Fetching live database records...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 bg-white flex gap-2 shrink-0">
            <input 
              type="text" 
              value={inputMessage} 
              onChange={(e) => setInputMessage(e.target.value)} 
              placeholder="Ask Osiris AI anything..." 
              className="flex-1 bg-slate-100 border border-slate-200 px-4 py-2.5 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-medium" 
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2.5 rounded-xl shrink-0 cursor-pointer transition shadow-md flex items-center justify-center">
              <Send size={15} />
            </button>
          </form>

        </div>
      )}
    </>
  );
}