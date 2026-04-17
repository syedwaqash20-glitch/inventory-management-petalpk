
import React, { useRef } from 'react';
import { Campaign } from '../types';

interface CampaignsProps {
  campaigns: Campaign[];
  onImport: (file: File) => void;
  onUpdateSpend: (id: string, spend: number) => void;
  avgOrderValue: number;
  avgOrderCost: number;
}

const Campaigns: React.FC<CampaignsProps> = ({ campaigns, onImport, onUpdateSpend, avgOrderValue, avgOrderCost }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const totalSpend = campaigns.reduce((acc, c) => acc + c.spend, 0);

  const calculateProfit = (c: Campaign) => {
    const estimatedRev = c.purchases * avgOrderValue;
    const estimatedCost = c.purchases * avgOrderCost;
    return estimatedRev - estimatedCost - c.spend;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Ads Intelligence</h2>
          <p className="text-sm text-gray-500">Facebook Meta Campaign Analysis using AOV Benchmark: Rs. {avgOrderValue.toLocaleString()}</p>
        </div>
        <div className="flex space-x-3">
          <input type="file" ref={fileInputRef} onChange={(e) => e.target.files?.[0] && onImport(e.target.files[0])} className="hidden" accept=".csv,.xlsx" />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-sm font-black text-gray-700 hover:bg-gray-50 transition-all flex items-center shadow-sm"
          >
            <span className="mr-2">📈</span> Upload Meta Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="p-8 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Total Meta Spend</p>
          <p className="text-3xl font-black text-gray-900">Rs. {totalSpend.toLocaleString()}</p>
        </div>
        <div className="p-8 bg-emerald-600 rounded-[2rem] shadow-xl shadow-emerald-100">
          <p className="text-emerald-200 text-[10px] font-black uppercase tracking-widest mb-2">Direct FB ROAS</p>
          <p className="text-3xl font-black text-white">
            {totalSpend > 0 ? (campaigns.reduce((a,c) => a + c.purchases, 0) * avgOrderValue / totalSpend).toFixed(2) : '0'}x
          </p>
        </div>
        <div className="p-8 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Messaging Leads</p>
          <p className="text-3xl font-black text-blue-600">{campaigns.reduce((a,c) => a + c.clicks, 0)}</p>
        </div>
        <div className="p-8 bg-white border border-gray-100 rounded-[2rem] shadow-sm">
          <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Avg CPL (Messaging)</p>
          <p className="text-3xl font-black text-purple-600">
            {campaigns.reduce((a,c) => a + c.clicks, 0) > 0 
              ? `Rs. ${Math.round(totalSpend / campaigns.reduce((a,c) => a + c.clicks, 0))}` 
              : 'N/A'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black tracking-widest">
                <th className="px-8 py-5">Campaign Info</th>
                <th className="px-8 py-5">Budget (PKR)</th>
                <th className="px-8 py-5">Purchases</th>
                <th className="px-8 py-5">Leads (MSG)</th>
                <th className="px-8 py-5">Est. Net Profit</th>
                <th className="px-8 py-5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-8 py-20 text-center text-gray-400 italic font-medium">No live advertising data. Import your Meta Business report to see efficiency.</td>
                </tr>
              ) : (
                campaigns.map((c) => {
                  const profit = calculateProfit(c);
                  const isProfitable = profit > 0;
                  const roas = c.spend > 0 ? (c.purchases * avgOrderValue / c.spend) : 0;
                  
                  return (
                    <tr key={c.id} className="hover:bg-gray-50/50 transition-all group">
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-gray-900 text-sm tracking-tight">{c.name}</span>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mt-1">{c.date}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] text-gray-400 font-black">PKR</span>
                          <input 
                            type="number"
                            value={Math.round(c.spend)}
                            onChange={(e) => onUpdateSpend(c.id, parseFloat(e.target.value) || 0)}
                            className="w-24 px-2 py-1 bg-gray-50 border border-gray-100 rounded-lg font-black text-xs outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white transition-all"
                          />
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-gray-800">{c.purchases}</span>
                          <span className="text-[10px] text-emerald-500 font-bold">{roas.toFixed(1)}x ROAS</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-black text-blue-600">{c.clicks}</span>
                          <span className="text-[10px] text-gray-400 font-bold">Leads</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className={`font-black text-sm ${isProfitable ? 'text-emerald-600' : 'text-red-500'}`}>
                            {isProfitable ? '▲' : '▼'} Rs. {Math.abs(Math.round(profit)).toLocaleString()}
                          </span>
                          <span className="text-[10px] text-gray-400 font-medium">After Spend & COGS</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                          isProfitable ? 'bg-emerald-100 text-emerald-700' : 'bg-red-50 text-red-600'
                        }`}>
                          {isProfitable ? 'Scaling' : 'Optimizing'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Campaigns;
