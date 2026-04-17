import React, { useState } from 'react';
import { Transaction, Partner } from '../types';

interface TransactionsProps {
  transactions: Transaction[];
  partners: Partner[];
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  onAddPartner: (name: string) => void;
  onRemovePartner: (id: string) => void;
  onImportLedger: (file: File) => void;
}

const Transactions: React.FC<TransactionsProps> = ({ 
  transactions, partners, onAddTransaction, onAddPartner, onRemovePartner, onImportLedger
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newPartnerName, setNewPartnerName] = useState('');
  const [newT, setNewT] = useState<Omit<Transaction, 'id'>>({
    description: '', amount: 0, date: new Date().toISOString().split('T')[0], partnerId: '', category: 'Investment'
  });

  const totalInvestment = transactions.reduce((acc, t) => acc + t.amount, 0);

  const confirmDeletePartner = (p: Partner) => {
     // Safe deletion confirmation
     if (window.confirm(`Are you absolutely sure you want to remove ${p.name} from the active registry? Their historical transaction data will be kept but attributed to a "Former Partner".`)) {
        onRemovePartner(p.id);
     }
  };

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Equity Ledger</h2>
          <p className="text-gray-500 font-medium">Manage partner registry and capital infusions.</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all">
          New Entry
        </button>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 bg-white p-12 rounded-[3rem] border border-gray-100 shadow-sm">
            <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-10">Partner Registry</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
               {partners.length === 0 ? (
                  <div className="col-span-full py-12 text-center text-gray-400 font-bold border-2 border-dashed border-gray-50 rounded-[2rem]">
                    No partners registered. Add your first partner on the right.
                  </div>
               ) : (
                  partners.map(p => {
                     const pInv = transactions.filter(t => t.partnerId === p.id).reduce((a,b) => a + b.amount, 0);
                     const pShare = totalInvestment > 0 ? (pInv / totalInvestment) * 100 : 0;
                     return (
                        <div key={p.id} className="group relative">
                           <div className="flex justify-between items-start mb-4">
                              <div>
                                 <h4 className="text-xl font-black text-gray-900 tracking-tight">{p.name}</h4>
                                 <p className="text-emerald-600 font-black text-sm">Rs. {pInv.toLocaleString()}</p>
                              </div>
                              <button 
                                onClick={() => confirmDeletePartner(p)} 
                                className="w-8 h-8 flex items-center justify-center rounded-full text-red-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all font-black text-lg"
                                title="Remove Partner"
                              >
                                &times;
                              </button>
                           </div>
                           <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                              <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${pShare}%` }}></div>
                           </div>
                           <p className="text-right text-[10px] font-black text-gray-400 mt-2 uppercase tracking-widest">{pShare.toFixed(1)}% Share</p>
                        </div>
                     );
                  })
               )}
            </div>
         </div>

         <div className="bg-gray-900 p-12 rounded-[3rem] shadow-2xl text-white flex flex-col justify-center">
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Aggregate Capital</p>
            <p className="text-4xl font-black mb-10 tracking-tighter">Rs. {totalInvestment.toLocaleString()}</p>
            <div className="space-y-4">
               <input 
                 className="w-full bg-gray-800 border-none rounded-2xl px-6 py-4 text-white font-bold outline-none focus:ring-2 focus:ring-emerald-500 transition-all placeholder:text-gray-600"
                 placeholder="Enter Partner Name..."
                 value={newPartnerName}
                 onChange={e => setNewPartnerName(e.target.value)}
                 onKeyDown={e => { if(e.key === 'Enter' && newPartnerName) { onAddPartner(newPartnerName); setNewPartnerName(''); }}}
               />
               <button onClick={() => { if(newPartnerName) { onAddPartner(newPartnerName); setNewPartnerName(''); }}} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-black hover:bg-emerald-500 transition-all">Add Partner</button>
            </div>
         </div>
      </section>

      <section className="bg-white rounded-[3rem] border border-gray-100 shadow-sm overflow-hidden">
         <table className="w-full text-left">
            <thead>
               <tr className="bg-gray-50 text-gray-400 text-[9px] uppercase font-black tracking-widest">
                  <th className="px-10 py-5">History Log</th>
                  <th className="px-10 py-5">Investor</th>
                  <th className="px-10 py-5">Nature</th>
                  <th className="px-10 py-5 text-right">Credit</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
               {transactions.length === 0 ? (
                 <tr><td colSpan={4} className="px-10 py-20 text-center text-gray-400 italic font-bold">No investment transactions recorded.</td></tr>
               ) : (
                 transactions.map(t => {
                   const partner = partners.find(p => p.id === t.partnerId);
                   return (
                      <tr key={t.id} className="hover:bg-gray-50/50">
                         <td className="px-10 py-6 text-xs font-black text-gray-400">{t.date}</td>
                         <td className="px-10 py-6 font-black text-gray-900 text-sm tracking-tight">{partner ? partner.name : 'Former Partner'}</td>
                         <td className="px-10 py-6 text-xs font-bold text-gray-500 italic">{t.description}</td>
                         <td className="px-10 py-6 text-right font-black text-emerald-600">Rs. {t.amount.toLocaleString()}</td>
                      </tr>
                   );
                 })
               )}
            </tbody>
         </table>
      </section>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden animate-in zoom-in-95">
              <div className="p-10 border-b border-gray-50 flex justify-between items-center">
                 <h3 className="text-xl font-black uppercase tracking-widest">Log Investment</h3>
                 <button onClick={() => setShowAdd(false)} className="text-3xl text-gray-400 hover:text-gray-900">&times;</button>
              </div>
              <div className="p-12 space-y-6">
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Source Partner</label>
                    <select 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 outline-none font-bold appearance-none"
                      value={newT.partnerId}
                      onChange={e => setNewT({...newT, partnerId: e.target.value})}
                    >
                      <option value="">Select Investor...</option>
                      {partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Amount (PKR)</label>
                    <input 
                      type="number" 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 font-black text-2xl text-emerald-600 outline-none"
                      value={newT.amount}
                      onChange={e => setNewT({...newT, amount: parseFloat(e.target.value) || 0})}
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">Description/Note</label>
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
                   Verify & Commit Log
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;