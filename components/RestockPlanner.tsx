
import React from 'react';
import { InventoryItem } from '../types';

interface RestockPlannerProps {
  inventory: InventoryItem[];
}

const RestockPlanner: React.FC<RestockPlannerProps> = ({ inventory }) => {
  const shortItems = inventory.filter(item => item.stock <= item.reorderThreshold);
  const healthyItems = inventory.filter(item => item.stock > item.reorderThreshold);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Restock Planner</h2>
        <p className="text-gray-500">Inventory items currently below their reorder threshold.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-red-50 border border-red-100 rounded-2xl">
          <p className="text-red-800 text-xs font-bold uppercase tracking-widest mb-1">Critical Shortage</p>
          <p className="text-3xl font-black text-red-900">{shortItems.length}</p>
        </div>
        <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-2xl">
          <p className="text-emerald-800 text-xs font-bold uppercase tracking-widest mb-1">Healthy Stock</p>
          <p className="text-3xl font-black text-emerald-900">{healthyItems.length}</p>
        </div>
        <div className="p-6 bg-blue-50 border border-blue-100 rounded-2xl">
          <p className="text-blue-800 text-xs font-bold uppercase tracking-widest mb-1">Estimated Reorder Cost</p>
          <p className="text-3xl font-black text-blue-900">
            Rs. {shortItems.reduce((acc, item) => acc + ((item.targetStock - item.stock) * item.cost), 0).toLocaleString()}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Supplier Order Recommendations</h3>
          <button className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-bold hover:bg-black transition-all">
            Generate Purchase Order
          </button>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">Item & SKU</th>
              <th className="px-6 py-4 font-semibold">Current Stock</th>
              <th className="px-6 py-4 font-semibold">Threshold</th>
              <th className="px-6 py-4 font-semibold">Order Quantity</th>
              <th className="px-6 py-4 font-semibold">Est. Cost</th>
              <th className="px-6 py-4 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shortItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                  All inventory levels are within healthy parameters.
                </td>
              </tr>
            ) : (
              shortItems.map(item => {
                const qtyToOrder = Math.max(0, item.targetStock - item.stock);
                return (
                  <tr key={item.id} className="hover:bg-red-50/30">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800">{item.name}</span>
                        <span className="text-xs text-gray-400">{item.sku}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-red-600">{item.stock}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{item.reorderThreshold}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-gray-900 text-white rounded font-bold text-sm">
                        +{qtyToOrder}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold">
                      Rs. {(qtyToOrder * item.cost).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-emerald-600 font-bold text-xs hover:underline uppercase">Mark Ordered</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RestockPlanner;
