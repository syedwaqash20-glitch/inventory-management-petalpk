
import React, { useState } from 'react';
import { FinanceSubView, Transaction, Partner, Order, DashboardStats } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface FinanceProps {
  subView: FinanceSubView;
  transactions: Transaction[];
  partners: Partner[];
  orders: Order[];
  stats: DashboardStats;
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  onAddPartner: (name: string) => void;
  onRemovePartner: (id: string) => void;
}

const Finance: React.FC<FinanceProps> = ({ 
  subView, transactions, partners, orders, stats, 
  onAddTransaction, onAddPartner, onRemovePartner 
}) => {
  
  const renderSubView = () => {
    switch (subView) {
      case FinanceSubView.OVERVIEW:
        return <FinanceHub stats={stats} transactions={transactions} orders={orders} />;
      case FinanceSubView.EQUITY:
        return <PartnersView partners={partners} transactions={transactions} onAddPartner={onAddPartner} onRemovePartner={onRemovePartner} />;
      case FinanceSubView.TRANSACTIONS:
        return <LedgerLogsView transactions={transactions} partners={partners} onAddTransaction={onAddTransaction} />;
      case FinanceSubView.PL_STATEMENT:
        return <ProfitLossStatement stats={stats} orders={orders} />;
      default:
        return <FinanceHub stats={stats} transactions={transactions} orders={orders} />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {renderSubView()}
    </div>
  );
};

const FinanceHub = ({ stats, transactions, orders }: { stats: DashboardStats, transactions: Transaction[], orders: Order[] }) => {
  const totalInvestment = transactions.reduce((acc, t) => acc + t.amount, 0);
  
  // Simulated trend data based on orders
  const cashflowData = orders.slice(-20).map((o, i) => ({
    name: o.orderNumber,
    cash: (stats.totalRevenue / 20) * (i + 1)
  }));

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm hover:border-emerald-200 transition-colors group">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 group-hover:text-emerald-500 transition-colors">Capital Pool</p>
           <p className="text-4xl font-black text-gray-900">Rs. {totalInvestment.toLocaleString()}</p>
           <div className="mt-6 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Total Seed Capital</p>
           </div>
        </div>
        <div className="bg-emerald-600 p-10 rounded-[3rem] shadow-2xl shadow-emerald-100 text-white relative overflow-hidden">
           <div className="relative z-10">
             <p className="text-emerald-100 text-[10px] font-black uppercase tracking-widest mb-2">Net Cash Surplus</p>
             <p className="text-4xl font-black">Rs. {Math.round(stats.totalProfit).toLocaleString()}</p>
             <div className="mt-6 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest">Available Liquidity</p>
             </div>
           </div>
           <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
        </div>
        <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Operational GMV</p>
           <p className="text-4xl font-black text-gray-900">Rs. {Math.round(stats.totalRevenue).toLocaleString()}</p>
           <div className="mt-6 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Cumulative Revenue</p>
           </div>
        </div>
      </div>

      <div className="bg-white p-12 rounded-[3.5rem] border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h3 className="text-xl font-black text-gray-900 tracking-tight">Liquidity Accumulation</h3>
            <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">Growth Curve over last {orders.length} orders</p>
          </div>
          <div className="flex space-x-2">
            <div className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest">Daily Trend</div>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cashflowData}>
              <defs>
                <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" hide />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '20px' }}
                itemStyle={{ fontWeight: '900', color: '#065f46' }}
              />
              <Area 
                type="monotone" 
                dataKey="cash" 
                stroke="#10b981" 
                strokeWidth={4} 
                fillOpacity={1} 
                fill="url(#colorCash)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const PartnersView = ({ partners, transactions, onAddPartner, onRemovePartner }: { 
  partners: Partner[], 
  transactions: Transaction[],
  onAddPartner: (n: string) => void,
  onRemovePartner: (id: string) => void
}) => {
  const [newPartnerName, setNewPartnerName] = useState('');
  const totalInvestment = transactions.reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="space-y-12">
      <div className="bg-emerald-50 p-10 rounded-[3rem] border border-emerald-100 flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-black text-emerald-900 tracking-tighter">Partner Registry</h3>
          <p className="text-emerald-600 font-bold text-sm">Managing active stakeholders and ownership distribution.</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Total Assets Locked</p>
          <p className="text-3xl font-black text-emerald-900">Rs. {totalInvestment.toLocaleString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white p-12 rounded-[3rem] border border-gray-100 shadow-sm">
          <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-10">Active Stakes</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {partners.length === 0 ? (
              <div className="col-span-full py-12 text-center text-gray-400 font-bold border-2 border-dashed border-gray-50 rounded-[2rem]">
                No partners found. Register below.
              </div>
            ) : (
              partners.map(p => {
                const pInv = transactions.filter(t => t.partnerId === p.id).reduce((a, b) => a + b.amount, 0);
                const pShare = totalInvestment > 0 ? (pInv / totalInvestment) * 100 : 0;
                return (
                  <div key={p.id} className="group p-6 bg-gray-50 rounded-[2rem] border border-gray-100 hover:bg-white hover:shadow-xl transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-xl font-black text-gray-900 tracking-tight">{p.name}</h4>
                        <p className="text-emerald-600 font-black text-sm">Rs. {pInv.toLocaleString()}</p>
                      </div>
                      <button 
                        onClick={() => onRemovePartner(p.id)} 
                        className="w-8 h-8 flex items-center justify-center rounded-full text-red-300 hover:text-red-500 hover:bg-red-50 transition-all font-black"
                      >
                        &times;
                      </button>
                    </div>
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full transition-all duration-700" style={{ width: `${pShare}%` }}></div>
                    </div>
                    <p className="text-right text-[10px] font-black text-gray-400 mt-2 uppercase tracking-widest">{pShare.toFixed(1)}% Share</p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-gray-900 p-10 rounded-[3rem] shadow-2xl text-white">
          <h3 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-6">Register New Stakeholder</h3>
          <input 
            className="w-full bg-gray-800 border-none rounded-2xl px-6 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition-all mb-4"
            placeholder="Partner Full Name..."
            value={newPartnerName}
            onChange={e => setNewPartnerName(e.target.value)}
          />
          <button 
            onClick={() => { if(newPartnerName) { onAddPartner(newPartnerName); setNewPartnerName(''); }}}
            className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-emerald-500 transition-all shadow-lg"
          >
            Add to Registry
          </button>
        </div>
      </div>
    </div>
  );
};

const LedgerLogsView = ({ transactions, partners, onAddTransaction }: { 
  transactions: Transaction[], 
  partners: Partner[],
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void 
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newT, setNewT] = useState<Omit<Transaction, 'id'>>({
    description: '', amount: 0, date: new Date().toISOString().split('T')[0], partnerId: '', category: 'Investment'
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-3xl font-black text-gray-900 tracking-tighter">Ledger Logs</h3>
          <p className="text-gray-400 font-bold text-sm">Chronological history of all capital transactions.</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-xl"
        >
          New Transaction
        </button>
      </div>

      <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] text-gray-400 uppercase font-black tracking-widest border-b border-gray-50">
              <th className="pb-6">Date</th>
              <th className="pb-6">Contributor</th>
              <th className="pb-6">Memo</th>
              <th className="pb-6 text-right">Amount (PKR)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {transactions.length === 0 ? (
              <tr><td colSpan={4} className="py-20 text-center text-gray-400 italic">No historical transactions logged yet.</td></tr>
            ) : (
              transactions.map(t => (
                <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="py-6 text-xs font-bold text-gray-400">{t.date}</td>
                  <td className="py-6 font-black text-sm">{partners.find(p => p.id === t.partnerId)?.name || 'Former Partner'}</td>
                  <td className="py-6 text-sm text-gray-500">{t.description}</td>
                  <td className="py-6 text-right font-black text-emerald-600 text-lg">Rs. {t.amount.toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden animate-in zoom-in-95">
              <div className="p-10 border-b border-gray-50 flex justify-between items-center bg-gray-50">
                 <h3 className="text-xl font-black uppercase tracking-widest text-gray-900">Log Capital Entry</h3>
                 <button onClick={() => setShowAdd(false)} className="text-3xl text-gray-400 hover:text-gray-900 transition-colors">&times;</button>
              </div>
              <div className="p-12 space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Source Partner</label>
                    <select 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none font-bold"
                      value={newT.partnerId}
                      onChange={e => setNewT({...newT, partnerId: e.target.value})}
                    >
                      <option value="">Choose partner...</option>
                      {partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Transaction Amount</label>
                    <input 
                      type="number" 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-black text-2xl text-emerald-600 outline-none"
                      value={newT.amount}
                      onChange={e => setNewT({...newT, amount: parseFloat(e.target.value) || 0})}
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Memo / Note</label>
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-bold outline-none"
                      placeholder="e.g. Initial Seed Funding"
                      value={newT.description}
                      onChange={e => setNewT({...newT, description: e.target.value})}
                    />
                 </div>
                 <button 
                   onClick={() => { if(newT.partnerId && newT.amount > 0) { onAddTransaction(newT); setShowAdd(false); }}}
                   className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all"
                 >
                   Verify & Commit Entry
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

const ProfitLossStatement = ({ stats, orders }: { stats: DashboardStats, orders: Order[] }) => {
  const totalCOGS = orders.reduce((acc, o) => acc + (o.totalCost - (o.totalRevenue * 0.1)), 0); 
  const grossProfit = stats.totalRevenue - totalCOGS;

  return (
    <div className="max-w-4xl mx-auto bg-white p-16 rounded-[4rem] border border-gray-100 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
      
      <div className="flex justify-between items-start mb-16">
        <div>
          <h3 className="text-4xl font-black text-gray-900 tracking-tighter">P&L Performance Audit</h3>
          <p className="text-emerald-500 font-black text-xs uppercase tracking-widest mt-2">Fiscal Period Analysis</p>
        </div>
        <div className="text-right">
          <div className="px-4 py-2 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">CONFIDENTIAL</div>
        </div>
      </div>
      
      <div className="space-y-4">
        <div className="flex justify-between items-center py-6 border-b border-gray-50 group hover:bg-gray-50/50 px-6 rounded-2xl transition-colors">
           <span className="font-bold text-gray-400 text-sm uppercase tracking-widest">Total Sales Revenue (GMV)</span>
           <span className="font-black text-gray-900 text-xl">Rs. {stats.totalRevenue.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center py-6 border-b border-gray-50 group hover:bg-gray-50/50 px-6 rounded-2xl transition-colors">
           <span className="font-bold text-gray-400 text-sm uppercase tracking-widest">Cost of Goods Sold (COGS)</span>
           <span className="font-black text-red-500 text-lg">(Rs. {Math.round(totalCOGS).toLocaleString()})</span>
        </div>
        <div className="flex justify-between items-center py-10 bg-emerald-50 px-10 rounded-[2.5rem] border border-emerald-100">
           <span className="font-black text-emerald-900 text-sm uppercase tracking-widest">Gross Profit Margin</span>
           <span className="font-black text-emerald-600 text-3xl">Rs. {Math.round(grossProfit).toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center py-6 border-b border-gray-50 group hover:bg-gray-50/50 px-6 rounded-2xl transition-colors">
           <span className="font-bold text-gray-400 text-sm uppercase tracking-widest">Facebook Meta Ad Spend</span>
           <span className="font-black text-red-500 text-lg">(Rs. {stats.totalAdSpend.toLocaleString()})</span>
        </div>
        <div className="flex justify-between items-center py-6 border-b border-gray-50 group hover:bg-gray-50/50 px-6 rounded-2xl transition-colors">
           <span className="font-bold text-gray-400 text-sm uppercase tracking-widest">Operational Overheads (Est.)</span>
           <span className="font-black text-red-400 text-lg">(Rs. {Math.round(stats.totalRevenue * 0.05).toLocaleString()})</span>
        </div>
        
        <div className="pt-12 mt-12 border-t-4 border-double border-gray-100 flex justify-between items-center">
           <div>
             <span className="font-black text-[12px] uppercase tracking-[0.2em] text-emerald-500 block mb-2">Net Bottom-Line Profit</span>
             <span className="text-6xl font-black text-gray-900 tracking-tighter">Rs. {Math.round(stats.totalProfit).toLocaleString()}</span>
           </div>
           <div className="text-right">
             <span className="font-black text-[10px] uppercase tracking-widest text-gray-400 block mb-1">Efficiency Ratio</span>
             <div className="text-4xl font-black text-emerald-600">
               {stats.totalRevenue > 0 ? ((stats.totalProfit / stats.totalRevenue) * 100).toFixed(1) : 0}%
             </div>
           </div>
        </div>
      </div>
      
      <div className="mt-16 p-8 bg-gray-50 rounded-[2rem] border border-gray-100 flex items-center space-x-4">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 font-black">!</div>
        <p className="text-xs text-gray-500 leading-relaxed">
          <strong>Advisor Note:</strong> Your current net margin is healthy. To optimize further, consider bundling plants with higher cost items to spread the fixed logistics overhead.
        </p>
      </div>
    </div>
  );
};

export default Finance;
