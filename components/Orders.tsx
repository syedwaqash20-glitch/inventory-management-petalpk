
import React, { useRef, useState } from 'react';
import { Order, UnitCosts } from '../types';

interface OrdersProps {
  orders: Order[];
  unitCosts: UnitCosts;
  onImport: (file: File) => void;
  onUpdateNote: (id: string, note: string) => void;
}

const Orders: React.FC<OrdersProps> = ({ orders, unitCosts, onImport, onUpdateNote }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Financial Audits</h2>
          <p className="text-gray-500 text-sm">Click an order row to view itemized breakdown and add notes.</p>
        </div>
        <div className="flex space-x-3">
          <input type="file" ref={fileInputRef} onChange={e => e.target.files?.[0] && onImport(e.target.files[0])} accept=".csv,.xlsx" className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-100">
            Import Shopify Data
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black tracking-widest">
              <th className="px-10 py-5">Order Reference</th>
              <th className="px-10 py-5">Date</th>
              <th className="px-10 py-5">Customer</th>
              <th className="px-10 py-5">Revenue</th>
              <th className="px-10 py-5">Profit</th>
              <th className="px-10 py-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {orders.length === 0 ? (
              <tr><td colSpan={6} className="px-10 py-24 text-center text-gray-400 font-bold italic tracking-wide">No orders synced yet. Upload your Shopify CSV.</td></tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} onClick={() => setSelectedOrder(order)} className="hover:bg-emerald-50/50 transition-all group cursor-pointer">
                  <td className="px-10 py-6 font-black text-gray-900 tracking-tight">{order.orderNumber}</td>
                  <td className="px-10 py-6 text-sm font-bold text-gray-500">{order.date.split(' ')[0]}</td>
                  <td className="px-10 py-6 text-sm font-bold text-gray-600">{order.customer}</td>
                  <td className="px-10 py-6 text-sm font-black text-gray-900">Rs. {order.totalRevenue.toLocaleString()}</td>
                  <td className="px-10 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
                      order.netProfit > 0 ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100'
                    }`}>
                      {order.netProfit > 0 ? '+' : ''}Rs. {Math.round(order.netProfit).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-emerald-600 font-black text-xs uppercase opacity-0 group-hover:opacity-100 tracking-widest transition-opacity">View Details</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[100] flex items-center justify-end p-6">
          <div className="bg-white h-full w-full max-w-2xl rounded-[3rem] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-12 flex justify-between items-center border-b border-gray-50">
               <div>
                  <h3 className="text-3xl font-black text-gray-900 tracking-tighter">Order {selectedOrder.orderNumber}</h3>
                  <p className="text-emerald-500 font-black text-xs uppercase tracking-widest mt-1">Full Logistics Audit</p>
               </div>
               <button onClick={() => setSelectedOrder(null)} className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl text-gray-500 hover:bg-gray-200 transition-all">&times;</button>
            </div>
            
            <div className="flex-1 p-12 space-y-10 overflow-y-auto">
               <section>
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Line Items Breakdown</h4>
                  <div className="space-y-3">
                     {selectedOrder.lineItems.map((li, idx) => (
                        <div key={idx} className="flex justify-between items-center p-5 bg-gray-50 rounded-2xl border border-gray-100">
                           <div>
                              <p className="font-black text-gray-900 text-sm tracking-tight">{li.name}</p>
                              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Qty: {li.quantity} • SKU: {li.sku}</p>
                           </div>
                           <div className="text-right">
                              <p className="font-black text-gray-900 text-sm">Rs. {li.price.toLocaleString()}</p>
                              <p className="text-[10px] text-red-500 font-bold uppercase">Cost: Rs. {li.calculatedCost}</p>
                           </div>
                        </div>
                     ))}
                  </div>
               </section>

               <div className="grid grid-cols-2 gap-8">
                  <div className="p-8 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                     <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Net Margin</p>
                     <p className="text-2xl font-black text-emerald-900">Rs. {Math.round(selectedOrder.netProfit).toLocaleString()}</p>
                  </div>
                  <div className="p-8 bg-gray-50 rounded-[2rem] border border-gray-100">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Logistics & Ads</p>
                     <p className="text-2xl font-black text-gray-900">Rs. {(unitCosts.box + unitCosts.advertising + unitCosts.shipping).toLocaleString()}</p>
                  </div>
               </div>

               <section>
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Internal Notes</h4>
                  <textarea 
                    className="w-full h-40 p-8 bg-gray-50 border border-gray-100 rounded-[2rem] outline-none focus:bg-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all font-bold text-gray-800 text-sm leading-relaxed"
                    placeholder="Add operational notes (e.g., 'Customer requested red pot instead of blue', 'Package delivered early')..."
                    value={selectedOrder.notes || ''}
                    onChange={(e) => onUpdateNote(selectedOrder.id, e.target.value)}
                  />
               </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
