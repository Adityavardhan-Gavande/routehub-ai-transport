import React from 'react';
import { Star } from 'lucide-react';

export default function Reviews() {
  const reviewsList = [
    { quote: "RouteHub help us to increase our revenue by 30% with precise analytics and tracking .", role: "Transport Logistics Owner", company: "Gurukrupa Transport", rating: 5 },
    { quote: "Very clean interface and simple tracking options connected directly with MySQL.", role: "Fleet Owner", company: "Metro Transports", rating: 4 },
    { quote: "The AI Freight cost estimator saved us over ₹2 Lakhs in route planning within two months.", role: "Supply Chain Director", company: "Vanguard Logistics", rating: 5 },
    { quote: "Automated  billing eliminated our manual entry mistakes completely.", role: "Operations Manager", company: "Western Freight Hub", rating: 4 },
    { quote: "Seamless user access and live shipment tracking make this our daily core platform.", role: "Regional Transport Officer", company: "National Movers", rating: 3 },
    { quote: "Intuitive dashboard with zero clutter. Highly recommended for enterprise logistics.", role: "Managing Director", company: "BlueLine Express", rating: 4 }
  ];

  return (
    <section id="reviews" className="py-20 px-8 bg-slate-50 border-b border-slate-200 scroll-mt-20">
      <div className="max-w-6xl mx-auto text-center">
        <span className="text-blue-600 font-bold text-xs uppercase tracking-widest bg-blue-100/60 px-3.5 py-1.5 rounded-full">Client Testimonials</span>
        <h2 className="text-3xl font-extrabold text-slate-900 mt-3 mb-12">Trusted by Logistics Leaders</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviewsList.map((rev, idx) => (
            <div key={idx} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-md text-left flex flex-col justify-between hover:shadow-xl transition duration-300">
              <div>
                <div className="flex gap-1 text-amber-500 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={16} 
                      fill={i < rev.rating ? "currentColor" : "none"} 
                      className={i >= rev.rating ? "text-slate-300" : ""} 
                    />
                  ))}
                </div>
                <p className="text-slate-700 italic font-medium mb-6 text-sm leading-relaxed">"{rev.quote}"</p>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{rev.role}</h4>
                <p className="text-slate-500 text-xs font-semibold">{rev.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}